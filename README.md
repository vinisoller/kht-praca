# KHT Farm — Praça

Servidor de tempo real da Praça do KHT Farm (WebSocket). Repassa posição, visual, emote e mensagem curta entre os jogadores que estão na mesma praça.

- `server.js` — servidor (Node + `ws`). Limites: 40 jogadores por praça, mensagens de até 4 KB, ~40 mensagens/s por jogador, filtro básico de palavrões.
- `site/index.html` — o jogo, já apontando para o servidor.
- `GET /health` — mostra quantos jogadores estão online.

## Contas e save na nuvem

O login e o save ficam no Supabase (projeto `kht-farm`): o jogo fala direto com ele. A tabela `saves` tem proteção por linha (cada jogador só lê e grava o próprio save). Este servidor cuida só da praça.
