import { db, now } from './db.js'
import { slugFormatError } from './slugs.js'

const LINK_KEYS = ['github', 'download', 'loja']

function fromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    slug: row.slug,
    titulo: row.titulo,
    resumo: row.resumo,
    descricao: row.descricao,
    titulo_en: row.titulo_en,
    resumo_en: row.resumo_en,
    descricao_en: row.descricao_en,
    tipo: row.tipo,
    estado: row.estado,
    capa: row.capa,
    galeria: JSON.parse(row.galeria),
    tecnologias: JSON.parse(row.tecnologias),
    links: JSON.parse(row.links),
    build_atual: row.build_atual,
    build_anterior: row.build_anterior,
    criado_em: row.criado_em,
    atualizado_em: row.atualizado_em,
  }
}

export class ValidationError extends Error {
  constructor(field, message) {
    super(message)
    this.field = field
  }
}

function cleanText(value, field, { max, required = false }) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (required && !text) throw new ValidationError(field, 'Campo obrigatório.')
  if (text.length > max) throw new ValidationError(field, `Máximo de ${max} caracteres.`)
  return text
}

function cleanUrl(value, field) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return null
  let url
  try {
    url = new URL(text)
  } catch {
    throw new ValidationError(field, 'Link inválido.')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ValidationError(field, 'O link precisa começar com http:// ou https://.')
  }
  return url.toString()
}

/** Valida e normaliza o corpo de criar/editar projeto. `id` é o projeto sendo editado. */
export function validateProjectInput(body, id = null) {
  if (!body || typeof body !== 'object') throw new ValidationError(null, 'Dados inválidos.')

  const slug = typeof body.slug === 'string' ? body.slug.trim() : ''
  const slugError = slugFormatError(slug)
  if (slugError) throw new ValidationError('slug', slugError)
  const owner = db.prepare('SELECT id FROM projects WHERE slug = ?').get(slug)
  if (owner && owner.id !== id) throw new ValidationError('slug', 'Já existe um projeto com esse slug.')

  const tipo = body.tipo
  if (tipo !== 'site' && tipo !== 'vitrine') throw new ValidationError('tipo', 'Escolha Site ou Vitrine.')

  const estado = body.estado ?? 'selado'
  if (estado !== 'ativo' && estado !== 'selado') throw new ValidationError('estado', 'Estado inválido.')

  const tecnologias = Array.isArray(body.tecnologias) ? body.tecnologias : []
  const techs = [
    ...new Set(
      tecnologias.map((t) => (typeof t === 'string' ? t.trim() : '')).filter((t) => t && t.length <= 40),
    ),
  ].slice(0, 20)

  // RF-14 / RF-07: links só existem em projeto tipo vitrine.
  const links = {}
  if (tipo === 'vitrine') {
    for (const key of LINK_KEYS) {
      const url = cleanUrl(body.links?.[key], `links.${key}`)
      if (url) links[key] = url
    }
  }

  return {
    slug,
    titulo: cleanText(body.titulo, 'titulo', { max: 120, required: true }),
    resumo: cleanText(body.resumo, 'resumo', { max: 240 }),
    descricao: cleanText(body.descricao, 'descricao', { max: 20000 }),
    // RF-24: versão em inglês opcional
    titulo_en: cleanText(body.titulo_en, 'titulo_en', { max: 120 }),
    resumo_en: cleanText(body.resumo_en, 'resumo_en', { max: 240 }),
    descricao_en: cleanText(body.descricao_en, 'descricao_en', { max: 20000 }),
    tipo,
    estado,
    tecnologias: techs,
    links,
  }
}

export function listProjects() {
  return db.prepare('SELECT * FROM projects ORDER BY criado_em DESC').all().map(fromRow)
}

export function getProjectBySlug(slug) {
  return fromRow(db.prepare('SELECT * FROM projects WHERE slug = ?').get(slug))
}

export function getProjectById(id) {
  return fromRow(db.prepare('SELECT * FROM projects WHERE id = ?').get(id))
}

export function createProject(input) {
  const stamp = now()
  const result = db
    .prepare(
      `INSERT INTO projects (slug, titulo, resumo, descricao, titulo_en, resumo_en, descricao_en,
         tipo, estado, tecnologias, links, criado_em, atualizado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.slug,
      input.titulo,
      input.resumo,
      input.descricao,
      input.titulo_en,
      input.resumo_en,
      input.descricao_en,
      input.tipo,
      input.estado,
      JSON.stringify(input.tecnologias),
      JSON.stringify(input.links),
      stamp,
      stamp,
    )
  return getProjectById(Number(result.lastInsertRowid))
}

export function updateProject(id, input) {
  db.prepare(
    `UPDATE projects SET slug = ?, titulo = ?, resumo = ?, descricao = ?, titulo_en = ?, resumo_en = ?,
       descricao_en = ?, tipo = ?, estado = ?, tecnologias = ?, links = ?, atualizado_em = ? WHERE id = ?`,
  ).run(
    input.slug,
    input.titulo,
    input.resumo,
    input.descricao,
    input.titulo_en,
    input.resumo_en,
    input.descricao_en,
    input.tipo,
    input.estado,
    JSON.stringify(input.tecnologias),
    JSON.stringify(input.links),
    now(),
    id,
  )
  return getProjectById(id)
}

export function setEstado(id, estado) {
  db.prepare('UPDATE projects SET estado = ?, atualizado_em = ? WHERE id = ?').run(estado, now(), id)
  return getProjectById(id)
}

export function setCapa(id, capa) {
  db.prepare('UPDATE projects SET capa = ?, atualizado_em = ? WHERE id = ?').run(capa, now(), id)
  return getProjectById(id)
}

export function setGaleria(id, galeria) {
  db.prepare('UPDATE projects SET galeria = ?, atualizado_em = ? WHERE id = ?').run(
    JSON.stringify(galeria),
    now(),
    id,
  )
  return getProjectById(id)
}

export function setBuild(id, buildAtual, buildAnterior) {
  db.prepare('UPDATE projects SET build_atual = ?, build_anterior = ?, atualizado_em = ? WHERE id = ?').run(
    buildAtual,
    buildAnterior,
    now(),
    id,
  )
  return getProjectById(id)
}

export function deleteProject(id) {
  db.prepare('DELETE FROM projects WHERE id = ?').run(id)
}

/** Campos que o site público pode ver de um projeto. */
export function toPublic(project, projectUrlTemplate) {
  return {
    slug: project.slug,
    titulo: project.titulo,
    resumo: project.resumo,
    descricao: project.descricao,
    titulo_en: project.titulo_en,
    resumo_en: project.resumo_en,
    descricao_en: project.descricao_en,
    tipo: project.tipo,
    estado: project.estado,
    capa: project.capa,
    galeria: project.galeria,
    tecnologias: project.tecnologias,
    links: project.tipo === 'vitrine' ? project.links : {},
    // RF-06: só projeto tipo site, ativo e com build publicado tem endereço próprio.
    url:
      project.tipo === 'site' && project.estado === 'ativo' && project.build_atual
        ? projectUrlTemplate.replace('{slug}', project.slug)
        : null,
  }
}
