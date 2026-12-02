// Apaga o usuário e a senha do painel /pippo e derruba todas as sessões abertas.
// Os projetos cadastrados não são tocados. Para criar um login novo: npm run admin
// Uso: npm run killadm
import { removeAdmin } from '../src/auth.js'

if (removeAdmin()) {
  console.log('Login do painel apagado. Sessões abertas foram encerradas.')
  console.log('Para criar um novo: npm run admin')
} else {
  console.log('Não havia login cadastrado. Para criar um: npm run admin')
}
