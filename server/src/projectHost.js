import fs from 'node:fs'
import path from 'node:path'
import { config } from './config.js'
import { buildDir, isInside } from './files.js'
import { langFromHeader, notFoundPage, sealedPage } from './pages.js'
import { getProjectBySlug } from './projects.js'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.webmanifest': 'application/manifest+json',
}

/**
 * Devolve o subdomínio do projeto, ou null quando o pedido é para o site principal.
 * '' significa um host que é subdomínio mas não é válido (ex.: a.b.arerorero.com).
 */
export function projectSubdomain(hostHeader) {
  const host = String(hostHeader ?? '')
    .toLowerCase()
    .replace(/:\d+$/, '')
  const suffix = `.${config.baseDomain}`
  if (!host.endsWith(suffix)) return null
  const sub = host.slice(0, -suffix.length)
  if (sub === 'www') return null
  return sub.includes('.') ? '' : sub
}

function sendHtml(reply, status, html) {
  return reply.code(status).header('content-type', 'text/html; charset=utf-8').header('cache-control', 'no-store').send(html)
}

function sendFile(reply, file) {
  const type = MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream'
  reply.header('content-type', type)
  reply.header('x-content-type-options', 'nosniff')
  reply.header('cache-control', type.startsWith('text/html') ? 'no-cache' : 'public, max-age=3600')
  return reply.code(200).send(fs.createReadStream(file))
}

const isFile = (file) => {
  try {
    return fs.statSync(file).isFile()
  } catch {
    return false
  }
}

/** RF-19, RF-20, RF-08, RF-09: serve o build do projeto identificado pelo subdomínio. */
export function serveProject(sub, request, reply) {
  const mainUrl = config.mainSiteUrl
  const lang = langFromHeader(request.headers['accept-language'])
  const project = sub ? getProjectBySlug(sub) : null

  if (!project || project.tipo !== 'site') return sendHtml(reply, 404, notFoundPage(mainUrl, lang))
  if (project.estado === 'selado') return sendHtml(reply, 200, sealedPage(mainUrl, lang))

  const root = project.build_atual ? buildDir(project.build_atual) : null
  if (!root || !isFile(path.join(root, 'index.html'))) return sendHtml(reply, 404, notFoundPage(mainUrl, lang))

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return reply.code(405).header('allow', 'GET, HEAD').send()
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://x').pathname)
  } catch {
    return sendHtml(reply, 404, notFoundPage(mainUrl, lang))
  }

  const target = path.resolve(root, `.${pathname}`)
  if (target !== root && !isInside(root, target)) return sendHtml(reply, 404, notFoundPage(mainUrl, lang))

  if (isFile(target)) return sendFile(reply, target)
  const dirIndex = path.join(target, 'index.html')
  if (isFile(dirIndex)) return sendFile(reply, dirIndex)

  // Fallback de SPA: rota interna (sem extensão de arquivo) devolve o index.html do build.
  const ext = path.extname(pathname)
  if (!ext || ext === '.html') return sendFile(reply, path.join(root, 'index.html'))

  return reply.code(404).header('content-type', 'text/plain; charset=utf-8').send('Arquivo não encontrado.')
}
