import fs from 'node:fs'
import path from 'node:path'
import cookie from '@fastify/cookie'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import fastifyStatic from '@fastify/static'
import Fastify from 'fastify'
import { hasAdmin } from './auth.js'
import { config, paths } from './config.js'
import { UploadError } from './files.js'
import { projectSubdomain, serveProject } from './projectHost.js'
import { ValidationError } from './projects.js'
import { adminRoutes, authRoutes, publicRoutes } from './routes.js'

const app = Fastify({
  logger: { level: config.isProd ? 'info' : 'warn' },
  trustProxy: config.isProd, // atrás do Caddy em produção (IP real para o rate limit)
  bodyLimit: 1024 * 1024,
})

// RF-19: pedidos para {slug}.BASE_DOMAIN nunca chegam na API nem no site principal.
app.addHook('onRequest', async (request, reply) => {
  const sub = projectSubdomain(request.headers.host)
  if (sub === null) return
  return serveProject(sub, request, reply)
})

// Os subdomínios dos projetos são "same-site" com o domínio principal, então SameSite não
// basta: qualquer pedido que altera dados precisa vir do próprio site.
app.addHook('onRequest', async (request, reply) => {
  if (request.method === 'GET' || request.method === 'HEAD' || !request.url.startsWith('/api/')) return
  const fetchSite = request.headers['sec-fetch-site']
  const origin = request.headers.origin
  if (fetchSite ? fetchSite !== 'same-origin' : origin && originHost(origin) !== request.headers.host) {
    return reply.code(403).send({ error: 'Pedido de outra origem recusado.' })
  }
})

function originHost(origin) {
  try {
    return new URL(origin).host
  } catch {
    return null
  }
}

await app.register(cookie)
await app.register(rateLimit, { global: false })
await app.register(multipart, { limits: { fileSize: config.maxZipBytes, files: 20, fields: 10 } })

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ValidationError) {
    return reply.code(400).send({ error: error.message, field: error.field })
  }
  if (error instanceof UploadError) return reply.code(400).send({ error: error.message })
  if (error.code === 'FST_REQ_FILE_TOO_LARGE') {
    return reply.code(413).send({ error: 'Arquivo grande demais. Imagens: até 5 MB. Zip: até 50 MB.' })
  }
  if (error.statusCode === 429) return reply.code(429).send({ error: 'Muitas tentativas. Espere um minuto.' })
  if (error.statusCode && error.statusCode < 500) return reply.code(error.statusCode).send({ error: error.message })
  request.log.error(error)
  return reply.code(500).send({ error: 'Erro interno no servidor.' })
})

await app.register(publicRoutes)
await app.register(authRoutes)
await app.register(adminRoutes)

await app.register(fastifyStatic, {
  root: paths.uploads,
  prefix: '/uploads/',
  decorateReply: false,
  index: false,
  maxAge: '7d',
})

// Em produção o próprio Node serve o build do frontend. Em dev quem serve é o Vite.
const webIndex = path.join(config.webDist, 'index.html')
const hasWebBuild = fs.existsSync(webIndex)
if (hasWebBuild) {
  await app.register(fastifyStatic, { root: config.webDist, wildcard: false, index: false })
}

app.setNotFoundHandler((request, reply) => {
  if (hasWebBuild && request.method === 'GET' && !request.url.startsWith('/api/')) {
    // Rotas do Vue (/, /{slug}, /pippo). O próprio app mostra a 404 para slug inexistente.
    return reply.type('text/html; charset=utf-8').header('cache-control', 'no-cache').send(fs.createReadStream(webIndex))
  }
  return reply.code(404).send({ error: 'Não encontrado.' })
})

await app.listen({ port: config.port, host: config.host })
console.log(`Portfólio no ar em http://${config.host}:${config.port}`)
console.log(`Projetos em ${config.projectUrlTemplate}`)
if (!hasAdmin()) console.log('Nenhum admin cadastrado ainda. Rode: npm run admin')
