import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { config } from './config.js'
import { db } from './db.js'

export const SESSION_COOKIE = 'sid'
const BCRYPT_ROUNDS = 12
// Hash de comparação para quando o usuário não existe, para o tempo de resposta não revelar isso.
const DUMMY_HASH = bcrypt.hashSync('nao-e-uma-senha-de-verdade', BCRYPT_ROUNDS)

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex')

export function setAdmin(usuario, senha) {
  const senhaHash = bcrypt.hashSync(senha, BCRYPT_ROUNDS) // RNF-01
  db.prepare(
    `INSERT INTO admin (id, usuario, senha_hash) VALUES (1, ?, ?)
     ON CONFLICT (id) DO UPDATE SET usuario = excluded.usuario, senha_hash = excluded.senha_hash`,
  ).run(usuario, senhaHash)
  // Trocar a senha derruba todas as sessões abertas.
  db.prepare('DELETE FROM sessions').run()
}

/** Apaga o admin e encerra todas as sessões. O painel fica sem acesso até rodar `npm run admin`. */
export function removeAdmin() {
  const removed = db.prepare('DELETE FROM admin WHERE id = 1').run().changes > 0
  db.prepare('DELETE FROM sessions').run()
  return removed
}

export function hasAdmin() {
  return Boolean(db.prepare('SELECT 1 FROM admin WHERE id = 1').get())
}

export async function checkCredentials(usuario, senha) {
  const admin = db.prepare('SELECT usuario, senha_hash FROM admin WHERE id = 1').get()
  const ok = await bcrypt.compare(String(senha ?? ''), admin?.senha_hash ?? DUMMY_HASH)
  return Boolean(admin) && ok && admin.usuario === usuario
}

export function createSession() {
  const token = crypto.randomBytes(32).toString('base64url')
  const expira = new Date(Date.now() + config.sessionDays * 24 * 60 * 60 * 1000)
  db.prepare('DELETE FROM sessions WHERE expira_em < ?').run(new Date().toISOString())
  db.prepare('INSERT INTO sessions (token_hash, expira_em) VALUES (?, ?)').run(sha256(token), expira.toISOString())
  return { token, expira }
}

export function isValidSession(token) {
  if (!token) return false
  const row = db.prepare('SELECT expira_em FROM sessions WHERE token_hash = ?').get(sha256(token))
  return Boolean(row) && row.expira_em > new Date().toISOString()
}

export function destroySession(token) {
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token))
}

/** RNF-03: sem `domain`, então o cookie fica só em arerorero.com e não vai para os subdomínios. */
export function sessionCookieOptions(expira) {
  return {
    path: '/',
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'strict',
    ...(expira ? { expires: expira } : {}),
  }
}

export async function requireAdmin(request, reply) {
  if (!isValidSession(request.cookies[SESSION_COOKIE])) {
    return reply.code(401).send({ error: 'Faça login para continuar.' })
  }
}
