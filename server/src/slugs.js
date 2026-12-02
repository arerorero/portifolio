// Seção 2.1 da bíblia: a lista de slugs reservados mora só aqui.
// O frontend recebe a mesma lista por GET /api/meta.
export const RESERVED_SLUGS = Object.freeze([
  'pippo',
  'api',
  'www',
  'assets',
  'uploads',
  'favicon.ico',
  'robots.txt',
  '404',
])

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Devolve a mensagem de erro do slug, ou null se o formato for válido (RF-15). */
export function slugFormatError(slug) {
  if (typeof slug !== 'string' || slug.length === 0) return 'Informe o slug.'
  if (slug.length > 63) return 'O slug pode ter no máximo 63 caracteres.'
  if (!SLUG_PATTERN.test(slug)) {
    return 'O slug só aceita letras minúsculas, números e hífen (sem hífen no começo, no fim ou repetido).'
  }
  if (RESERVED_SLUGS.includes(slug)) return `O slug "${slug}" é reservado.`
  return null
}
