import path from 'node:path'
import { fileURLToPath } from 'node:url'

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const isProd = process.env.NODE_ENV === 'production'

export const config = {
  isProd,
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? 'localhost',
  baseDomain: (process.env.BASE_DOMAIN ?? 'localhost').toLowerCase(),
  projectUrlTemplate: process.env.PROJECT_URL_TEMPLATE ?? 'http://{slug}.localhost:3000',
  // Para onde o "Voltar ao portfólio" das páginas de projeto selado/404 aponta.
  mainSiteUrl: process.env.MAIN_SITE_URL ?? 'http://localhost:5173/',
  dataDir: path.resolve(serverRoot, process.env.DATA_DIR ?? 'data'),
  webDist: path.resolve(serverRoot, process.env.WEB_DIST ?? '../web/dist'),
  // RNF-03: Secure em produção. Em dev (http://localhost) o cookie precisa funcionar sem HTTPS.
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd,
  sessionDays: 7,
  maxImageBytes: 5 * 1024 * 1024, // RF-16
  maxZipBytes: 50 * 1024 * 1024, // seção 4.1
}

export const paths = {
  db: path.join(config.dataDir, 'portifolio.db'),
  uploads: path.join(config.dataDir, 'uploads'),
  builds: path.join(config.dataDir, 'builds'),
  tmp: path.join(config.dataDir, 'tmp'),
}
