# portifolio

Site-portfólio do Filippo em `arerorero.com`. A especificação completa (o que foi decidido e por quê) está em [docs/BIBLE.md](docs/BIBLE.md). Feature nova só entra no código depois de entrar na bíblia.

- `web/`: site público e painel `/pippo` (Vue 3 + Vite + TypeScript)
- `server/`: API, login, uploads e o servidor que roda os projetos em `{slug}.arerorero.com` (Node + Fastify + SQLite)

## Rodar no seu PC

Precisa do Node 22.13 ou mais novo.

```powershell
npm install
npm run admin   # cria o usuário e a senha do painel (só na primeira vez)
npm run dev     # sobe o servidor (porta 3000) e o site (porta 5173)
npm run killadm # apaga o login do painel (os projetos continuam)
```

- Site: http://localhost:5173
- Painel: http://localhost:5173/pippo
- Projetos tipo site: http://{slug}.localhost:3000 (ex.: http://stardew.localhost:3000)

O banco, as imagens e os builds enviados ficam em `server/data/`, que não vai para o git.

## Publicar um projeto tipo site

1. No projeto, rode `npm run build`.
2. Zipe o **conteúdo** da pasta `dist` (o `index.html` precisa ficar na raiz do zip).
3. No `/pippo`, crie ou edite o projeto do tipo Site e envie o zip.

Se o projeto usa Vite, deixe o `base` como `/` (o padrão), porque ele roda na raiz do subdomínio.

## Produção

1. Copie `server/.env.example` para `server/.env` e troque para os valores de produção (`NODE_ENV=production`, `BASE_DOMAIN=arerorero.com`, `PROJECT_URL_TEMPLATE=https://{slug}.arerorero.com`, `MAIN_SITE_URL=https://arerorero.com/`, `HOST=127.0.0.1`).
2. `npm install`, `npm run build` e `npm run admin`.
3. `npm start` (de preferência com um gerenciador de processo, como systemd ou pm2).
4. Na Cloudflare, crie os registros DNS `arerorero.com` e `*.arerorero.com` apontando para a VPS.
5. Coloque o Caddy na frente, com certificado curinga por validação DNS. O Caddy precisa ser compilado com o módulo da Cloudflare (`xcaddy build --with github.com/caddy-dns/cloudflare`):

```caddyfile
arerorero.com, *.arerorero.com {
	tls {
		dns cloudflare {env.CLOUDFLARE_API_TOKEN}
	}
	request_body {
		max_size 60MB
	}
	reverse_proxy 127.0.0.1:3000
}

www.arerorero.com {
	redir https://arerorero.com{uri} permanent
}
```

Faça backup da pasta `server/data/`: é nela que ficam todos os projetos cadastrados.
