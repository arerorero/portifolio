# Portfolio Bible

Site-portfólio do Filippo · arerorero.com
Versão 0.5 · decisões fechadas em 07/12/2026 (v0.4: 04/12/2026 · v0.3: 02/12/2026 · v0.2: 27/11/2026)

> **Regra da bíblia:** tudo que está aqui foi decidido. O que ainda não foi decidido fica na seção 9 (Em aberto). Feature nova só entra no código depois de entrar aqui.

## Mudanças da v0.5

- Rolagem com encaixe na home: a página "trava" na introdução ou na aba de projetos (RF-25, seção 10.4).
- Links de contato (GitHub, LinkedIn, e-mail) na introdução e no rodapé (RF-26).
- Coluna "Status" nas tabelas de requisitos (seções 4 e 5).

## Mudanças da v0.4

- Seletor de idioma PT/EN no site público (RF-23, RF-24).
- Campos em inglês no projeto: `titulo_en`, `resumo_en`, `descricao_en` (seção 6.1).
- Identidade: o nome exibido no site é "arerorero" e a aba do navegador é "arerorero's" (seção 1.1).

## Mudanças da v0.3

- Seção 9 fechada: stack, hospedagem, layout da home e fonte do texto (ver seção 10).
- Slugs reservados ampliados (seção 2.1).
- Tamanho máximo de imagem definido: 5 MB (RF-16).
- Desenvolvimento local com subdomínios `{slug}.localhost` (seção 10.3).

## 1. Visão geral

Site-portfólio para acompanhar o currículo. Tem uma breve introdução sobre o Filippo e uma aba com vários projetos. Cada projeto tem um endereço próprio que mostra o que foi feito. Os projetos que são sites rodam de verdade, cada um no próprio subdomínio. Um painel de administração permite cadastrar e gerenciar os projetos sem mexer no código.

### 1.1 Identidade

- **Tom:** gamer/nerd na medida, com estética vampiresca.
- **Cores:** escuras, sanguíneas, com roxo e dourado (paleta "Nobreza vampira", seção 7).
- **Títulos:** tipografia gótica.
- **Nome no site:** "arerorero" ao lado do logo; a aba do navegador mostra "arerorero's".
- **Logo:** `web/src/assets/brand/` (`logo-transparent.svg` no site e na aba; `logo-round.svg` reservado).

## 2. Rotas e domínios

| Endereço | O que é |
|---|---|
| `arerorero.com` | Home: breve introdução + aba de projetos, na mesma página |
| `arerorero.com/{slug}` | Página do projeto (descrição, imagens, links). Fica na raiz, sem prefixo, porque link curto é requisito. |
| `{slug}.arerorero.com` | Projeto do tipo site rodando em tela cheia |
| `arerorero.com/pippo` | Painel de administração, com login |

### 2.1 Slugs reservados

Nenhum projeto pode usar estes slugs: `pippo`, `api`, `www`, `assets`, `uploads`, `favicon.ico`, `robots.txt`, `404`. A lista fica num único lugar no código (`server/src/slugs.js`) e o cadastro valida contra ela.

## 3. Tipos e estados de projeto

### 3.1 Tipos

| Tipo | Exemplo | Página `/{slug}` | Subdomínio |
|---|---|---|---|---|
| Site | Calculadora do Stardew Valley | Descrição, imagens e botão "Abrir projeto" | `{slug}.arerorero.com` com o build rodando |
| Vitrine | Icon theme do The Botas | Descrição, imagens e links opcionais (baixar, GitHub, loja) | Não tem |

### 3.2 Estados

Cada projeto tem um toggle com dois estados. Projeto selado não some da lista.

| Estado | Na lista | Ao abrir `/{slug}` ou o subdomínio |
|---|---|---|
| Ativo | Card normal | Abre normalmente |
| Selado | Card com visual de selado | Página "Este projeto está selado. Volte mais tarde." |

A página de selado substitui a 404 nesse caso, porque é mais clara pra quem não conhece o termo "404". Um slug que não existe continua dando 404.

## 4. Requisitos funcionais

Must = obrigatório na v1 · Should = entra logo depois · Could = se der tempo.

Status: ✅ Feito (está no código) · 🟡 Parcial · ⏳ Falta. Toda parte que entra no código atualiza o status aqui, no mesmo commit.

### Site público

| ID | Requisito | Prioridade | Critério de aceite | Status |
|---|---|---|---|---|
| RF-01 | Home com breve introdução sobre o Filippo. | Must | Visível sem rolar, em desktop e no celular. | ✅ Feito |
| RF-02 | Aba de projetos com um card por projeto (capa, título, resumo, tecnologias). | Must | Mostra os projetos ativos e os selados. | ✅ Feito |
| RF-03 | Contador de projetos estilo jogo, ex.: "5/7 desbloqueados" (ativos / total, contando os selados). | Must | Os números batem com o banco. | ✅ Feito |
| RF-04 | Card de projeto selado com visual próprio (escurecido, com selo/runa). | Must | Dá pra distinguir de um ativo sem ler o texto. | ✅ Feito |
| RF-05 | Página do projeto em `/{slug}` com estrutura fixa: título, descrição, galeria de imagens, tecnologias e links. | Must | Todos os projetos usam o mesmo layout. | ✅ Feito |
| RF-06 | Projeto tipo site: botão "Abrir projeto" leva a `{slug}.arerorero.com`. | Must | O botão só aparece em projeto tipo site e ativo. | ✅ Feito |
| RF-07 | Projeto tipo vitrine: links opcionais (baixar, GitHub, loja). | Must | Cada botão só aparece se o link estiver cadastrado. | ✅ Feito |
| RF-08 | Página de projeto selado com a mensagem "Este projeto está selado. Volte mais tarde." | Must | Aparece em `/{slug}` e no subdomínio de projeto selado. | ✅ Feito |
| RF-09 | Página 404 para slug ou subdomínio inexistente. | Must | Rota inválida mostra a 404 do site. | ✅ Feito |
| RF-10 | Easter egg: detectar o Konami code (↑↑↓↓←→←→BA). | Should | O código é detectado e chama uma função vazia. O efeito fica em aberto. | ⏳ Falta |
| RF-23 | Seletor de idioma PT/EN no cabeçalho do site público. Na primeira visita, segue o idioma do navegador (português → PT, qualquer outro → EN). A escolha manual fica salva no navegador da pessoa. | Must | Trocar o idioma troca todos os textos fixos na hora, sem recarregar. | ✅ Feito |
| RF-24 | Conteúdo dos projetos em PT e EN: título, resumo e descrição têm versão em inglês opcional. | Must | Em EN, campo em inglês vazio mostra o texto em português. | ✅ Feito |
| RF-25 | Rolagem com encaixe na home: rolar para baixo a partir da introdução para no início da aba de projetos; rolar para cima a partir do topo dos projetos volta para a introdução. | Should | A página nunca para no meio do caminho entre as duas partes. Com muitos projetos, a rolagem dentro da aba continua livre. | ✅ Feito |
| RF-26 | Links de contato: GitHub (github.com/arerorero), LinkedIn (linkedin.com/in/filippo-grassano-a904a2249) e e-mail (filippograssano@gmail.com). Na introdução, só os ícones; no rodapé, ícone e nome ("GitHub", "LinkedIn", "Mail Me"; o endereço de e-mail não aparece escrito), junto do "© ano Filippo · arerorero". | Must | Os links abrem o perfil certo e o e-mail abre o programa de e-mail. A lista fica num único lugar no código (`web/src/social.ts`). | ✅ Feito |

### Painel `/pippo`

| ID | Requisito | Prioridade | Critério de aceite | Status |
|---|---|---|---|---|
| RF-11 | Login com usuário e senha. | Must | Sem login, qualquer rota do painel redireciona pra tela de login. | ✅ Feito |
| RF-12 | Lista de projetos com toggle Ativo/Selado em cada linha. | Must | Mudar o toggle reflete no site na hora. | ✅ Feito |
| RF-13 | Criar, editar e excluir projeto. | Must | Excluir pede confirmação. | ✅ Feito |
| RF-14 | Escolher o tipo (Site ou Vitrine). O formulário se adapta ao tipo. | Must | O upload de zip só aparece para tipo Site; os links opcionais, para Vitrine. | ✅ Feito |
| RF-15 | Validar o slug: formato (minúsculas, números, hífen), único e fora da lista de reservados. | Must | Slug inválido mostra o erro e não salva. | ✅ Feito |
| RF-16 | Upload de imagens para capa e galeria. | Must | Aceita PNG, JPG e WebP, com no máximo 5 MB por imagem. | ✅ Feito |
| RF-17 | Upload do build (.zip) de projetos tipo site. | Must | Depois do upload, o subdomínio já serve a versão nova. | ✅ Feito |
| RF-18 | Guardar o build anterior e ter um botão "Voltar versão". | Could | Um clique restaura o build anterior. | 🟡 Parcial: o servidor já guarda o build anterior; falta o botão e a rota de restaurar |

### Servidor de projetos

| ID | Requisito | Prioridade | Critério de aceite | Status |
|---|---|---|---|---|
| RF-19 | Identificar o projeto pelo subdomínio (cabeçalho Host) e servir a pasta do build dele. | Must | `stardew.arerorero.com` abre o build do projeto "stardew". | ✅ Feito |
| RF-20 | Fallback de SPA: caminho que não é arquivo devolve o `index.html` do build. | Must | Dar F5 numa rota interna de um app Vue não dá 404. | ✅ Feito |
| RF-21 | Validar o zip antes de publicar. | Must | Ver as regras na seção 4.1. | ✅ Feito |
| RF-22 | Troca atômica: extrair numa pasta temporária e só depois trocar pela versão no ar. | Must | Se o upload falhar no meio, a versão antiga continua no ar. | ✅ Feito |

### 4.1 Regras de validação do zip

- Tamanho máximo: 50 MB.
- Precisa ter `index.html` na raiz do zip. Zipe o conteúdo da pasta `dist`, não a pasta.
- Proteção contra zip slip: recusar qualquer arquivo cujo caminho escape da pasta de destino (ex.: `../../servidor.js`).
- Mensagem de erro clara, ex.: "Zip inválido: index.html não encontrado na raiz."

### 4.2 Fluxo para publicar um projeto tipo site

1. Rodar `npm run build` no projeto, localmente.
2. Compactar o conteúdo da pasta `dist` num zip.
3. No `/pippo`, criar ou editar o projeto e enviar o zip.
4. O servidor valida, extrai e publica em `{slug}.arerorero.com`.

## 5. Segurança e infraestrutura

| ID | Requisito | Status |
|---|---|---|
| RNF-01 | Senha guardada só como hash (bcrypt ou argon2), nunca em texto puro. | ✅ Feito |
| RNF-02 | Limite de tentativas de login (rate limit) para barrar força bruta. | ✅ Feito |
| RNF-03 | Cookie de sessão criado sem o atributo Domain, com HttpOnly, Secure e SameSite. Assim os subdomínios dos projetos não recebem a sessão do admin. | ✅ Feito |
| RNF-04 | Projetos servidos em origem separada (subdomínio): o JavaScript de um projeto não consegue acessar o painel. | ✅ Feito |
| RNF-05 | DNS curinga `*.arerorero.com` apontando para o servidor. | ⏳ Falta: depende do domínio e da VPS |
| RNF-06 | HTTPS com certificado curinga `*.arerorero.com` (Let's Encrypt via validação DNS na Cloudflare). | ⏳ Falta: depende do domínio e da VPS |
| RNF-07 | Um build quebrado não derruba o portfólio nem os outros projetos. | ✅ Feito |
| RNF-08 | Site responsivo (celular e desktop). | ✅ Feito |

## 6. Modelo de dados

### 6.1 Projeto

| Campo | Tipo | Observação |
|---|---|---|
| id | identificador | |
| slug | texto, único | Validado contra os reservados |
| titulo | texto | |
| resumo | texto curto | Aparece no card |
| descricao | texto longo | Corpo da página do projeto |
| tipo | site \| vitrine | |
| estado | ativo \| selado | Toggle do painel |
| capa | imagem | |
| galeria | lista de imagens | |
| tecnologias | lista de textos | Ex.: Vue, Vite |
| links | objeto opcional | github, download, loja |
| build_atual | caminho | Só para tipo site |
| build_anterior | caminho | Para o "Voltar versão" (RF-18) |
| titulo_en / resumo_en / descricao_en | texto | Versão em inglês, opcional (RF-24) |
| criado_em / atualizado_em | data | |

### 6.2 Admin

Um único usuário: `usuario` e `senha_hash`.

- `npm run admin` cria ou troca o login. A senha não tem requisito mínimo (decisão do Filippo, 02/12/2026); só o usuário não pode ficar vazio.
- `npm run killadm` apaga o login e encerra todas as sessões. Os projetos não são afetados.
- Uma sessão de login dura 7 dias.

## 7. Design

### 7.1 Paleta "Nobreza vampira"

| Uso | Cor | Hex |
|---|---|---|
| Fundo da página | Preto arroxeado | `#0D0B12` |
| Superfície (cards, painéis) | Ameixa escuro | `#17121F` |
| Bordas | Roxo apagado | `#2E2338` |
| Ação principal (botões) | Vinho | `#9E1B3F` |
| Tags e destaques secundários | Roxo | `#6B3FA0` |
| Detalhes especiais (ícones, contador, selo) | Dourado | `#D4AF37` |
| Texto principal | Branco lavanda | `#EDE8F4` |
| Texto secundário | Lavanda acinzentado | `#9C92AC` |

Regra: o vinho é a cor da ação, o roxo é a cor de apoio e o dourado aparece pouco, só onde merece atenção.

### 7.2 Tipografia

- **Títulos:** Cinzel (Google Fonts).
- **Texto:** Lora (Google Fonts).

### 7.3 Detalhes gamer

- Contador "X/Y desbloqueados" na aba de projetos (RF-03).
- Projeto selado: card escurecido com selo/runa e página "Este projeto está selado. Volte mais tarde." (RF-04, RF-08).
- Konami code detectado, sem efeito por enquanto (RF-10).

## 8. Versões

| Versão | Escopo |
|---|---|
| v1 | Tudo que é Must: site público, painel `/pippo`, projetos tipo site estáticos (Vue, React, HTML) via zip, estados Ativo/Selado. Lança sem nenhum projeto cadastrado; os projetos entram pelo painel. |
| v1.x | Itens Should e Could: Konami code, "Voltar versão". |
| v2 | Projetos com backend próprio (comando de start + porta, rodando isolados em Docker). Build automático a partir de um repositório do GitHub. |

## 9. Em aberto

- O que o Konami code vai fazer.
- Registrar o domínio `arerorero.com` (o Filippo vai registrar).
- Quais projetos entram no lançamento (o Filippo cadastra pelo painel depois).

## 10. Decisões técnicas

### 10.1 Stack

| Parte | Escolha | Por quê |
|---|---|---|
| Frontend | Vue 3 + Vite + TypeScript, Vue Router | Mesma stack dos outros projetos do Filippo |
| Backend | Node próprio (Fastify) | Precisa receber zips e servir subdomínios, o que Supabase/Firebase não fazem |
| Banco | SQLite (`node:sqlite`, embutido no Node 22) | Um admin e poucos projetos; sem dependência nativa |
| Hash de senha | bcrypt (`bcryptjs`) | RNF-01 |

### 10.2 Hospedagem

VPS com Caddy (ou Nginx) na frente do Node, DNS na Cloudflare e certificado curinga `*.arerorero.com` via validação DNS. A Vercel não serve builds enviados por upload em subdomínios dinâmicos, por isso não atende RF-17/RF-19.

### 10.3 Desenvolvimento local

Os subdomínios dos projetos funcionam como `{slug}.localhost:3000`, que resolve para a própria máquina sem configurar nada.

### 10.4 Layout da home

Introdução e aba de projetos ficam na mesma página: a introdução ocupa a primeira tela e os projetos vêm logo abaixo.

As duas partes ocupam pelo menos uma tela cada e a rolagem trava no início de cada uma (RF-25), com mouse/trackpad, toque e teclado (`web/src/composables/useSectionLock.ts`). Dentro da aba de projetos a rolagem é livre; subindo, ela para no início dos projetos antes de voltar à introdução. Se a janela for baixa demais para a introdução caber, a trava desliga. O rodapé fica dentro da aba de projetos. Só vale na home; as outras páginas rolam normalmente.

### 10.5 Idiomas

- O painel `/pippo` fica só em português.
- As páginas de selado e 404 dos subdomínios seguem o idioma do navegador (cabeçalho `Accept-Language`).
- Os textos fixos ficam em `web/src/i18n.ts`, sem biblioteca externa.
