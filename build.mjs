// Monta o jogo em um arquivo só (site/index.html) a partir de src/ e assets/.
// Uso: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const R = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const MIME = { webp: 'image/webp', png: 'image/png', gif: 'image/gif', svg: 'image/svg+xml', jpg: 'image/jpeg' };
let html = R('./src/index.html');
html = html.replace(/<!--@inc:([^>]+?)-->/g, (_, p) => R('./src/' + p));
const ordem = JSON.parse(R('./src/game/ordem.json'));
html = html.replace('<!--@game-->', () => ordem.map((f) => R('./src/game/' + f)).join('\n'));
html = html.replace(/@@IMG:([^@]+)@@/g, (_, f) => {
  const ext = f.split('.').pop();
  const b64 = readFileSync(new URL('./assets/img/' + f, import.meta.url)).toString('base64');
  return 'data:' + MIME[ext] + ';base64,' + b64;
});
writeFileSync(new URL('./site/index.html', import.meta.url), html);
console.log('site/index.html pronto:', (html.length / 1048576).toFixed(2), 'MB');
