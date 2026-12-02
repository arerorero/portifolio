// Páginas HTML simples que o servidor de projetos devolve sozinho (subdomínios).
// Usam a paleta "Nobreza vampira" (seção 7.1) e as mesmas fontes do site.

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function page({ title, heading, message, mainUrl, rune }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Lora:wght@400;600&display=swap" rel="stylesheet">
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px;
    background: radial-gradient(ellipse at top, #1d1428 0%, #0D0B12 60%); color: #EDE8F4;
    font-family: Lora, Georgia, serif; text-align: center;
  }
  main { max-width: 460px; padding: 40px 28px; background: #17121F; border: 1px solid #2E2338; border-radius: 12px; }
  .rune { font-size: 56px; line-height: 1; color: #D4AF37; margin-bottom: 16px; }
  h1 { font-family: Cinzel, serif; font-size: 28px; margin: 0 0 12px; letter-spacing: .04em; }
  p { color: #9C92AC; margin: 0 0 28px; line-height: 1.6; }
  a { display: inline-block; padding: 10px 20px; border-radius: 8px; background: #9E1B3F; color: #EDE8F4; text-decoration: none; font-weight: 600; }
  a:hover { background: #b8234b; }
</style>
</head>
<body>
<main>
  <div class="rune" aria-hidden="true">${rune}</div>
  <h1>${escapeHtml(heading)}</h1>
  <p>${escapeHtml(message)}</p>
  <a href="${escapeHtml(mainUrl)}">Voltar ao portfólio</a>
</main>
</body>
</html>`
}

export const sealedPage = (mainUrl) =>
  page({
    title: 'Projeto selado',
    heading: 'Projeto selado',
    message: 'Este projeto está selado. Volte mais tarde.',
    mainUrl,
    rune: '&#x16DF;',
  })

export const notFoundPage = (mainUrl) =>
  page({
    title: 'Página não encontrada',
    heading: '404',
    message: 'Nada vive neste endereço. Talvez nunca tenha vivido.',
    mainUrl,
    rune: '&#x2620;',
  })
