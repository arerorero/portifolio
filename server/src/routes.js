import {
  SESSION_COOKIE,
  checkCredentials,
  createSession,
  destroySession,
  isValidSession,
  requireAdmin,
  sessionCookieOptions,
} from './auth.js'
import { config } from './config.js'
import { UploadError, deleteImage, deleteProjectFiles, publishBuild, pruneBuilds, saveImage } from './files.js'
import {
  ValidationError,
  createProject,
  deleteProject,
  getProjectById,
  getProjectBySlug,
  listProjects,
  setBuild,
  setCapa,
  setEstado,
  setGaleria,
  toPublic,
  updateProject,
  validateProjectInput,
} from './projects.js'
import { RESERVED_SLUGS } from './slugs.js'

const MAX_GALLERY = 20

function loadProject(request, reply) {
  const project = getProjectById(Number(request.params.id))
  if (!project) {
    reply.code(404).send({ error: 'Projeto não encontrado.' })
    return null
  }
  return project
}

/** Lê o único arquivo de um pedido multipart, respeitando o limite de tamanho. */
async function readSingleFile(request, maxBytes) {
  const part = await request.file({ limits: { fileSize: maxBytes, files: 1 } })
  if (!part) throw new UploadError('Nenhum arquivo enviado.')
  return part.toBuffer()
}

export async function publicRoutes(app) {
  app.get('/api/meta', async () => ({
    reservedSlugs: RESERVED_SLUGS,
    projectUrlTemplate: config.projectUrlTemplate,
  }))

  // RF-02, RF-03: lista com ativos e selados, mais o contador.
  app.get('/api/projects', async () => {
    const projects = listProjects()
    return {
      ativos: projects.filter((p) => p.estado === 'ativo').length,
      total: projects.length,
      projects: projects.map((p) => {
        const { descricao, descricao_en, galeria, ...card } = toPublic(p, config.projectUrlTemplate)
        return card
      }),
    }
  })

  // RF-05, RF-08, RF-09
  app.get('/api/projects/:slug', async (request, reply) => {
    const project = getProjectBySlug(request.params.slug)
    if (!project) return reply.code(404).send({ error: 'Projeto não encontrado.' })
    if (project.estado === 'selado') {
      return { slug: project.slug, titulo: project.titulo, titulo_en: project.titulo_en, estado: 'selado' }
    }
    return toPublic(project, config.projectUrlTemplate)
  })
}

export async function authRoutes(app) {
  // RNF-02: no máximo 5 tentativas de login por minuto por IP.
  app.post(
    '/api/auth/login',
    { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const { usuario, senha } = request.body ?? {}
      if (!(await checkCredentials(String(usuario ?? ''), senha))) {
        return reply.code(401).send({ error: 'Usuário ou senha incorretos.' })
      }
      const { token, expira } = createSession()
      reply.setCookie(SESSION_COOKIE, token, sessionCookieOptions(expira))
      return { ok: true }
    },
  )

  app.post('/api/auth/logout', async (request, reply) => {
    destroySession(request.cookies[SESSION_COOKIE])
    reply.clearCookie(SESSION_COOKIE, sessionCookieOptions())
    return { ok: true }
  })

  app.get('/api/auth/me', async (request, reply) => {
    if (!isValidSession(request.cookies[SESSION_COOKIE])) return reply.code(401).send({ error: 'Sem sessão.' })
    return { ok: true }
  })
}

export async function adminRoutes(app) {
  app.addHook('preHandler', requireAdmin) // RF-11

  app.get('/api/admin/projects', async () => ({ projects: listProjects() }))

  app.get('/api/admin/projects/:id', async (request, reply) => loadProject(request, reply) ?? reply)

  app.post('/api/admin/projects', async (request, reply) => {
    const project = createProject(validateProjectInput(request.body))
    return reply.code(201).send(project)
  })

  app.put('/api/admin/projects/:id', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    return updateProject(project.id, validateProjectInput(request.body, project.id))
  })

  // RF-12
  app.patch('/api/admin/projects/:id/estado', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    const estado = request.body?.estado
    if (estado !== 'ativo' && estado !== 'selado') throw new ValidationError('estado', 'Estado inválido.')
    return setEstado(project.id, estado)
  })

  // RF-13
  app.delete('/api/admin/projects/:id', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    deleteProject(project.id)
    deleteProjectFiles(project.id)
    return { ok: true }
  })

  // RF-16: capa
  app.put('/api/admin/projects/:id/capa', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    const buffer = await readSingleFile(request, config.maxImageBytes)
    const capa = saveImage(project.id, buffer)
    deleteImage(project.capa)
    return setCapa(project.id, capa)
  })

  app.delete('/api/admin/projects/:id/capa', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    deleteImage(project.capa)
    return setCapa(project.id, null)
  })

  // RF-16: galeria (aceita várias imagens de uma vez)
  app.post('/api/admin/projects/:id/galeria', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    const saved = []
    try {
      for await (const part of request.files({ limits: { fileSize: config.maxImageBytes, files: MAX_GALLERY } })) {
        if (project.galeria.length + saved.length >= MAX_GALLERY) {
          throw new UploadError(`A galeria aceita no máximo ${MAX_GALLERY} imagens.`)
        }
        saved.push(saveImage(project.id, await part.toBuffer()))
      }
    } catch (error) {
      saved.forEach(deleteImage)
      throw error
    }
    if (saved.length === 0) throw new UploadError('Nenhum arquivo enviado.')
    return setGaleria(project.id, [...project.galeria, ...saved])
  })

  app.delete('/api/admin/projects/:id/galeria', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    const imagem = request.body?.imagem
    if (!project.galeria.includes(imagem)) return reply.code(404).send({ error: 'Imagem não encontrada.' })
    deleteImage(imagem)
    return setGaleria(
      project.id,
      project.galeria.filter((img) => img !== imagem),
    )
  })

  // RF-17, RF-21, RF-22: build do projeto tipo site
  app.post('/api/admin/projects/:id/build', async (request, reply) => {
    const project = loadProject(request, reply)
    if (!project) return reply
    if (project.tipo !== 'site') throw new UploadError('Só projetos do tipo Site recebem build.')
    const buffer = await readSingleFile(request, config.maxZipBytes)
    const novo = publishBuild(project.id, buffer)
    const updated = setBuild(project.id, novo, project.build_atual)
    pruneBuilds(project.id, [updated.build_atual, updated.build_anterior])
    return updated
  })
}
