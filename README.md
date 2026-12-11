# KHT Farm

Servidor de tempo real da Praça do KHT Farm (WebSocket). Repassa posição, visual, emote e mensagem curta entre os jogadores que estão na mesma praça.

- `server.js` — servidor (Node + `ws`). Limites: 40 jogadores por praça, mensagens de até 4 KB, ~40 mensagens/s por jogador, filtro básico de palavrões.
- `site/index.html` — o jogo, já apontando para o servidor.
- `GET /health` — mostra quantos jogadores estão online.

## Contas e save na nuvem

O login e o save ficam no Supabase (projeto `kht-farm`): o jogo fala direto com ele. A tabela `saves` tem proteção por linha (cada jogador só lê e grava o próprio save). Este servidor cuida só da praça.

## Instalador para computador (Windows)

A pasta `desktop/` tem o programa (Electron) que abre o KHT Farm numa janela própria, com ícone e atalho.
O instalador é gerado pelo GitHub sempre que a pasta `desktop/` muda (ou em **Actions → Instalador para computador (Windows) → Run workflow**).
O `.exe` fica na aba **Releases** (versão `desktop-latest`).

## Organização do projeto

O jogo é editado em partes e montado num arquivo só para publicar.

```
src/index.html     esqueleto da página (marca onde entra cada parte)
src/styles/        visual (CSS)
src/js/            conta/login/save, ícones voxel e imagens compartilhadas
src/game/          o jogo, dividido por assunto (ordem em src/game/ordem.json)
                   arquivos "dados-*.js" são tabelas grandes (plantas, voxels, cores)
assets/img/        todas as imagens do jogo (WebP/PNG), uma por arquivo
build.mjs          junta tudo em site/index.html
site/index.html    jogo pronto (é o que o Render publica) — NÃO editar direto
server.js          servidor da Praça (Render)
desktop/           app para computador (Electron)
```

**Para mudar o jogo:** edite os arquivos em `src/` ou troque imagens em `assets/img/`, depois rode `node build.mjs` e publique o `site/index.html`.
Para trocar um ícone, basta substituir o arquivo em `assets/img/` mantendo o mesmo nome.
