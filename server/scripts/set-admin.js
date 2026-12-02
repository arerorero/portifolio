// Cria ou troca o usuário e a senha do painel /pippo (seção 6.2: um único admin).
// Uso: npm run admin  (pergunta usuário e senha no terminal)
import { stdin as input, stdout as output } from 'node:process'
import readline from 'node:readline'
import { setAdmin } from '../src/auth.js'

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input, output, terminal: true })
    if (hidden) {
      rl._writeToOutput = (text) => {
        if (text.includes(question)) output.write(text)
      }
    }
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) output.write('\n')
      resolve(answer)
    })
  })
}

// ADMIN_USUARIO / ADMIN_SENHA permitem rodar sem interação (ex.: testes locais).
const usuario = (process.env.ADMIN_USUARIO ?? (await ask('Usuário: '))).trim()
const senha = process.env.ADMIN_SENHA ?? (await ask('Senha: ', { hidden: true }))

if (!usuario) {
  console.error('O usuário não pode ficar vazio.')
  process.exit(1)
}
if (!process.env.ADMIN_SENHA) {
  const confirmacao = await ask('Repita a senha: ', { hidden: true })
  if (confirmacao !== senha) {
    console.error('As senhas não batem.')
    process.exit(1)
  }
}

setAdmin(usuario, senha)
console.log(`Admin "${usuario}" salvo. Sessões antigas foram encerradas.`)
