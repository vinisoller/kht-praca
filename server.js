/* Servidor da Praça do KHT Farm.
   Repassa a "presença" (posição, visual, emote, mensagem) entre quem está na mesma praça.
   Não guarda nada em disco e não conhece contas: só valida, limita e repassa. */
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8787;
const MAX_ROOM = +process.env.MAX_ROOM || 40;     // jogadores por praça ou lagoa
const MAX_FARM = +process.env.MAX_FARM || 8;      // jogadores numa fazenda (dono + visitas)
const MAX_MSG = 4096;                               // bytes por mensagem
const TICK_MS = 100;                                // envio agrupado (10x por segundo)
const EMOTES = ['👋', '😀', '❤️', '👍', '😂', '🎉', '😮', '🌻'];
/* filtro básico de palavrões (pode ser ampliado sem mexer no jogo) */
const BAD = (process.env.BAD_WORDS || 'porra,caralho,puta,merda,fdp,viado,buceta,cu,foda,pqp').split(',').filter(Boolean);
const BAD_RE = new RegExp('(?<![\\p{L}])(' + BAD.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}])', 'giu');

const rooms = new Map(); // nome -> { clients:Set, dirty:Map }
let nextId = 1;

const server = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    let n = 0; rooms.forEach(r => n += r.clients.size);
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    res.end(JSON.stringify({ ok: true, jogadores: n, salas: rooms.size }));
    return;
  }
  res.writeHead(404); res.end();
});
const wss = new WebSocketServer({ server, maxPayload: MAX_MSG });

const BADCH = new RegExp('[' + [[0, 31], [127, 159], [8203, 8207], [8232, 8238], [8288, 8303], [65279, 65279]]
  .map(r => String.fromCharCode(r[0]) + '-' + String.fromCharCode(r[1])).join('') + ']', 'g');
const clean = (t, n) => Array.from(String(t == null ? '' : t).replace(BADCH, '').replace(/\s+/g, ' ').trim()).slice(0, n).join('');
const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null; };
const small = (o, max) => { try { return o && typeof o === 'object' && !Array.isArray(o) && JSON.stringify(o).length <= max ? o : null; } catch (e) { return null; } };

/* aceita só os campos conhecidos, com tipo e tamanho válidos */
function sanitize(p) {
  const o = {};
  if (!p || typeof p !== 'object') return o;
  if ('pz' in p) o.pz = p.pz === 1 ? 1 : 0;
  if ('fm' in p) o.fm = p.fm === 1 ? 1 : 0;   /* presença dentro de uma fazenda (dono ou visita) */
  if ('ow' in p) o.ow = p.ow === 1 ? 1 : 0;   /* é o dono da fazenda */
  if ('v' in p) o.v = 1;
  if ('ar' in p) o.ar = p.ar === 'lagoa' ? 'lagoa' : 'praca';   /* em que área o jogador está */
  if (p.fs && typeof p.fs === 'object') {   /* linha de pesca: onde está a boia (s: 0 nada, 1 esperando, 2 fisgado) */
    const fx = num(p.fs.x, 0, 100), fy = num(p.fs.y, 0, 100), fsv = num(p.fs.s, 0, 3);
    if (fx !== null && fy !== null && fsv !== null) {
      o.fs = { x: Math.round(fx * 10) / 10, y: Math.round(fy * 10) / 10, s: Math.round(fsv) };
      if (['bambu', 'fibra', 'carbono', 'mestre'].includes(p.fs.r)) o.fs.r = p.fs.r;     /* skin da vara */
      if (typeof p.fs.f === 'string' && /^[a-z]{2,12}$/.test(p.fs.f)) o.fs.f = p.fs.f;  /* peixe que acabou de pescar */
    }
  }
  if ('n' in p) o.n = clean(p.n, 14).replace(BAD_RE, '***') || 'Visitante';
  if ('g' in p) o.g = p.g === 'm' ? 'm' : 'f';
  if ('rv' in p) { const r = num(p.rv, 0, 2000000000); if (r !== null) o.rv = Math.round(r); }   /* contador de "o dono salvou a fazenda" */
  if ('lv' in p) { const l = num(p.lv, 1, 9999); if (l !== null) o.lv = Math.round(l); }
  if ('x' in p) { const x = num(p.x, 0, 100); if (x !== null) o.x = x; }
  if ('y' in p) { const y = num(p.y, 0, 100); if (y !== null) o.y = y; }
  if ('s' in p) { const s = num(p.s, -1, 63); if (s !== null) o.s = Math.round(s); }
  if ('fr' in p) { const f = String(p.fr == null ? '' : p.fr); if (/^KHT-[A-Z2-9]{5}$/.test(f)) o.fr = f; }
  if ('hr' in p) { const h = small(p.hr, 700); if (h) o.hr = h; }
  if ('eq' in p) { const e = small(p.eq, 900); if (e) o.eq = e; }
  if (p.em && typeof p.em === 'object' && EMOTES.includes(p.em.e)) o.em = { e: p.em.e, k: num(p.em.k, 0, 9e15) };
  if (p.sy && typeof p.sy === 'object') {
    const t = clean(p.sy.t, 100).replace(BAD_RE, m => '*'.repeat(m.length));
    if (t) o.sy = { t, k: num(p.sy.k, 0, 9e15) };
  }
  return o;
}

/* login: o jogo manda o token do Supabase no "hello"; nome, nível, código e dono vêm do servidor */
const SB_URL = process.env.SB_URL || 'https://bikdtxerqtgvsebrlgri.supabase.co';
const SB_KEY = process.env.SB_KEY || 'sb_publishable_qmN0pNPW9OjZVNYLAk1c4Q_zteiMPSo';
async function whoAmI(tk, roomName) {
  if (typeof tk !== 'string' || tk.length < 20 || tk.length > 4000) return null;
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(SB_URL + '/rest/v1/rpc/kht_praca_me', {
      method: 'POST', signal: ctl.signal,
      headers: { apikey: SB_KEY, authorization: 'Bearer ' + tk, 'content-type': 'application/json' },
      body: JSON.stringify({ p_room: roomName })
    });
    clearTimeout(tm);
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.ok ? j : null;
  } catch (e) { return null; }
}
function trust(ws, o) {
  const me = ws.me;
  if (me) {
    if ('n' in o || !ws.named) { o.n = clean(me.name, 14).replace(BAD_RE, '***') || 'Fazendeiro'; ws.named = true; }
    if ('lv' in o) o.lv = Math.max(1, Math.min(99999, Math.round(+me.lvl || 1)));
    if ('fr' in o) { if (me.code) o.fr = me.code; else delete o.fr; }
    if ('ow' in o) o.ow = me.own ? 1 : 0;
  } else {
    if ('n' in o || !ws.named) { o.n = 'Visitante'; ws.named = true; }
    delete o.fr;
    if ('ow' in o) o.ow = 0;
    if ('lv' in o) o.lv = 1;
  }
  return o;
}

function room(name) {
  let r = rooms.get(name);
  if (!r) { r = { clients: new Set(), dirty: new Map(), host: null, npc: {}, ndirty: {} }; rooms.set(name, r); }
  return r;
}
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };

const perIp = new Map();
const MAX_IP = +process.env.MAX_IP || 8;     /* conexões simultâneas por endereço */
wss.on('connection', (ws, req) => {
  const ip = String((req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?');
  const nIp = (perIp.get(ip) || 0) + 1;
  if (nIp > MAX_IP) { ws.close(1013, 'conexoes demais'); return; }
  perIp.set(ip, nIp);
  ws.on('close', () => { const k = (perIp.get(ip) || 1) - 1; if (k > 0) perIp.set(ip, k); else perIp.delete(ip); });
  ws.id = 'p' + (nextId++).toString(36);
  ws.alive = true; ws.room = null; ws.joining = false; ws.me = null; ws.named = false; ws.pres = {}; ws.tokens = 40; ws.lastSay = 0;
  ws.on('pong', () => { ws.alive = true; });

  ws.on('message', (raw, isBinary) => {
    if (isBinary) return;
    /* limite: ~40 mensagens por segundo */
    ws.tokens -= 1; if (ws.tokens < 0) { ws.close(1008, 'rapido demais'); return; }
    let m; try { m = JSON.parse(raw.toString()); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hello' && !ws.room && !ws.joining) {
      /* 'praca', 'lagoa' ou 'f-<id do dono>' (fazenda de um jogador) */
      const name = /^(praca|lagoa|f-[0-9a-f-]{36})$/.test(m.room) ? m.room : 'praca';
      ws.joining = true;
      whoAmI(m.tk, name).then(me => {
        if (ws.readyState !== 1) return;
        /* fazenda de jogador: só o dono e os amigos dele, com login válido */
        if (name.startsWith('f-') && !(me && me.allowed)) { send(ws, { t: 'denied' }); ws.close(4003, 'sem permissao'); return; }
        const r = room(name);
        if (r.clients.size >= (name === 'praca' || name === 'lagoa' ? MAX_ROOM : MAX_FARM)) { send(ws, { t: 'full' }); ws.close(1013, 'praca cheia'); return; }
        ws.me = me; ws.room = name; r.clients.add(ws); if (!r.host) r.host = ws;
        Object.assign(ws.pres, trust(ws, sanitize(m.p)));
        const snap = {};
        r.clients.forEach(c => { if (c !== ws) snap[c.id] = c.pres; });
        send(ws, { t: 's', id: ws.id, peers: snap, mx: name === 'praca' || name === 'lagoa' ? MAX_ROOM : MAX_FARM, h: r.host === ws ? 1 : 0, npc: r.npc });
        r.dirty.set(ws.id, Object.assign({}, ws.pres));
      });
      return;
    }
    if (m.t === 'p' && ws.room) {
      const patch = trust(ws, sanitize(m.p));
      if (patch.sy) { const now = Date.now(); if (now - ws.lastSay < 700) delete patch.sy; else ws.lastSay = now; }
      for (const k in patch) ws.pres[k] = patch[k];
      const r = rooms.get(ws.room), d = r.dirty.get(ws.id) || {};
      Object.assign(d, patch); r.dirty.set(ws.id, d);
    }
    /* NPCs da sala: só o "anfitrião" (primeiro jogador da sala) move os NPCs; o servidor guarda e repassa para todos */
    if (m.t === 'n' && ws.room) {
      const r = rooms.get(ws.room);
      if (!r || r.host !== ws || !m.n || typeof m.n !== 'object') return;
      let k = 0;
      for (const id in m.n) {
        if (++k > 24) break;
        const v = m.n[id];
        if (!/^[a-z0-9_]{1,16}$/.test(id) || !Array.isArray(v)) continue;
        const x = num(v[0], 0, 100), y = num(v[1], 0, 100), st = num(v[2], -1, 199);
        if (x === null || y === null || st === null) continue;
        if (!(id in r.npc) && Object.keys(r.npc).length >= 24) continue;
        r.npc[id] = r.ndirty[id] = [Math.round(x * 100) / 100, Math.round(y * 100) / 100, Math.round(st)];
      }
    }
  });

  ws.on('close', () => {
    if (!ws.room) return;
    const r = rooms.get(ws.room); if (!r) return;
    r.clients.delete(ws); r.dirty.delete(ws.id);
    r.clients.forEach(c => send(c, { t: 'l', id: ws.id }));
    /* o anfitrião saiu: o próximo da sala passa a mover os NPCs de onde eles estão */
    if (r.host === ws) { r.host = r.clients.values().next().value || null; if (r.host) send(r.host, { t: 'h' }); }
    if (!r.clients.size) rooms.delete(ws.room);
  });
  ws.on('error', () => {});
});

/* envio agrupado: cada jogador recebe só o que mudou nos outros */
setInterval(() => {
  rooms.forEach(r => {
    const nk = Object.keys(r.ndirty);
    if (nk.length) { const n = r.ndirty; r.ndirty = {}; r.clients.forEach(c => { if (c !== r.host) send(c, { t: 'n', n }); }); }
    if (!r.dirty.size) return;
    const batch = {}; r.dirty.forEach((p, id) => { batch[id] = p; });
    r.dirty.clear();
    r.clients.forEach(c => {
      const mine = {}; let n = 0;
      for (const id in batch) if (id !== c.id) { mine[id] = batch[id]; n++; }
      if (n) send(c, { t: 'u', u: mine });
    });
  });
}, TICK_MS);
setInterval(() => wss.clients.forEach(c => { c.tokens = 40; }), 1000);
/* derruba conexões mortas */
setInterval(() => wss.clients.forEach(c => { if (!c.alive) return c.terminate(); c.alive = false; c.ping(); }), 30000);

server.listen(PORT, () => console.log('Praça no ar na porta ' + PORT));
