# Rayssa dos Santos Nail Designer – site para Netlify

## Estrutura
- `public/index.html` – site público (WhatsApp, serviços, galeria, depoimentos, Instagram)
- `public/admin/` – painel administrativo (acesse `seusite.netlify.app/admin/`)
- `public/img/` – fotos iniciais · `public/defaults.json` – conteúdo inicial
- `netlify/functions/api.mjs` – API: login, salvar conteúdo, enviar fotos (banco = Netlify Blobs)

## Publicar (Git recomendado)
1. Crie um repositório no GitHub e envie estes arquivos.
2. No Netlify: Add new site > Import from Git. Não precisa de build command; publish = `public` (já está no netlify.toml).
3. Login do painel (botão "Painel" no menu): usuário `admin`, senha `Valspe00`.
   Para trocar sem mexer no código, crie em Site configuration > Environment variables:
   `ADMIN_USER`, `ADMIN_PASSWORD` e `AUTH_SECRET` (texto aleatório longo).
4. Faça um novo deploy (Deploys > Trigger deploy). Acesse `/admin/`, entre e edite.

Pelo terminal: `npm i -g netlify-cli && npm i && netlify deploy --prod`
(arrastar a pasta no site do Netlify NÃO publica as funções, então o painel não funcionaria).

## Para trocar o WhatsApp
Painel > Informações > WhatsApp. Todos os links são gerados desse único campo.
