# KHT Farm — Praça

Servidor de tempo real da Praça do KHT Farm (WebSocket). Repassa posição, visual, emote e mensagem curta entre os jogadores que estão na mesma praça.

- `server.js` — servidor (Node + `ws`). Limites: 40 jogadores por praça, mensagens de até 4 KB, ~40 mensagens/s por jogador, filtro básico de palavrões.
- `site/index.html` — o jogo, já apontando para o servidor.
- `GET /health` — mostra quantos jogadores estão online.

## Contas e save na nuvem

- `auth.js` — cadastro com código por e-mail (Brevo), login, recuperar senha e save na nuvem (com controle de revisão).
- `db.js` — Postgres via `DATABASE_URL` (produção). Localmente cai para SQLite em memória, só para testes.
- Variáveis de ambiente: `DATABASE_URL`, `BREVO_API_KEY`, `MAIL_FROM` (e-mail remetente verificado no Brevo).
