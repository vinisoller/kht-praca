/* Contas e saves na nuvem do KHT Farm.
   E-mail + senha com código de confirmação por e-mail (Brevo). Sessão por token (Bearer). Save com controle de revisão. */
const crypto = require('crypto');
const dbm = require('./db');

const MAX_SAVE = 1200000;           // bytes
const CODE_TTL = 15 * 60 * 1000;    // 15 min
const SESSION_TTL = 120 * 24 * 3600 * 1000;
const RESEND_WAIT = 45 * 1000;
const DEV_CODE = process.env.DEV_RETURN_CODE === '1';   // só em testes locais: devolve o código na resposta

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const b64 = n => crypto.randomBytes(n).toString('base64url');
const num = v => Number(v);
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function hashPw(pw, salt) {
  return new Promise((ok, no) => crypto.scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k.toString('hex'))));
}
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/* limite de tentativas em memória: chave -> {n, t} */
const hits = new Map();
function limited(key, max, win) {
  const now = Date.now(), h = hits.get(key);
  if (!h || now - h.t > win) { hits.set(key, { n: 1, t: now }); return false; }
  h.n++; return h.n > max;
}
setInterval(() => { const now = Date.now(); hits.forEach((h, k) => { if (now - h.t > 3600000) hits.delete(k); }); }, 600000).unref();

async function sendMail(to, subject, html) {
  const key = process.env.BREVO_API_KEY, from = process.env.MAIL_FROM;
  if (!key || !from) { if (DEV_CODE) return true; const e = new Error('mail_unavailable'); e.status = 503; throw e; }
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { name: 'KHT Farm', email: from }, to: [{ email: to }], subject, htmlContent: html })
  });
  if (!r.ok) { console.error('brevo', r.status, (await r.text()).slice(0, 200)); const e = new Error('mail_failed'); e.status = 502; throw e; }
  return true;
}
const mailHtml = (titulo, code) => `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:20px;border:3px solid #d9c79a;border-radius:14px;background:#fff8e6;color:#3b2a14">
<h2 style="margin:0 0 8px">🌱 KHT Farm</h2><p>${titulo}</p>
<p style="font-size:34px;font-weight:800;letter-spacing:6px;margin:14px 0">${code}</p>
<p style="font-size:13px;opacity:.8">O código vale por 15 minutos. Se não foi você, ignore este e-mail.</p></div>`;

async function init() {
  const db = await dbm.open();
  const BIG = db.kind === 'pg' ? 'BIGINT' : 'INTEGER';
  await db.q(`CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt TEXT, hash TEXT, verified INTEGER NOT NULL DEFAULT 0, name TEXT, created ${BIG} NOT NULL)`);
  await db.q(`CREATE TABLE IF NOT EXISTS codes(email TEXT NOT NULL, kind TEXT NOT NULL, code TEXT NOT NULL, exp ${BIG} NOT NULL, tries INTEGER NOT NULL DEFAULT 0, sent ${BIG} NOT NULL, PRIMARY KEY(email,kind))`);
  await db.q(`CREATE TABLE IF NOT EXISTS sessions(th TEXT PRIMARY KEY, uid TEXT NOT NULL, exp ${BIG} NOT NULL)`);
  await db.q(`CREATE TABLE IF NOT EXISTS saves(uid TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, updated ${BIG} NOT NULL)`);
  setInterval(() => { db.q('DELETE FROM sessions WHERE exp < $1', [Date.now()]).catch(() => {}); db.q('DELETE FROM codes WHERE exp < $1', [Date.now() - 3600000]).catch(() => {}); }, 3600000).unref();

  const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const ip = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

  function body(req, max) {
    return new Promise((ok, no) => {
      let n = 0; const ch = [];
      let over = false;
      req.on('data', c => { if (over) return; n += c.length; if (n > max) { over = true; ch.length = 0; no(Object.assign(new Error('too_big'), { status: 413 })); return; } ch.push(c); });
      req.on('end', () => { try { ok(ch.length ? JSON.parse(Buffer.concat(ch).toString()) : {}); } catch (e) { no(Object.assign(new Error('bad_json'), { status: 400 })); } });
      req.on('error', no);
    });
  }
  const normEmail = e => String(e || '').trim().toLowerCase();
  const okEmail = e => e.length <= 254 && EMAIL_RE.test(e);
  const okPw = p => typeof p === 'string' && p.length >= 8 && p.length <= 72;

  async function newCode(email, kind) {
    const rows = await db.q('SELECT sent FROM codes WHERE email=$1 AND kind=$2', [email, kind]);
    if (rows.length && Date.now() - num(rows[0].sent) < RESEND_WAIT) { const e = new Error('wait'); e.status = 429; e.wait = Math.ceil((RESEND_WAIT - (Date.now() - num(rows[0].sent))) / 1000); throw e; }
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0'), now = Date.now();
    await db.q('INSERT INTO codes(email,kind,code,exp,tries,sent) VALUES($1,$2,$3,$4,0,$5) ON CONFLICT(email,kind) DO UPDATE SET code=excluded.code, exp=excluded.exp, tries=0, sent=excluded.sent', [email, kind, sha(code + email), now + CODE_TTL, now]);
    await sendMail(email, kind === 'verify' ? 'Seu código do KHT Farm' : 'Redefinir senha do KHT Farm', mailHtml(kind === 'verify' ? 'Use este código para confirmar seu e-mail:' : 'Use este código para criar uma nova senha:', code));
    return DEV_CODE ? code : undefined;
  }
  async function checkCode(email, kind, code) {
    const rows = await db.q('SELECT code, exp, tries FROM codes WHERE email=$1 AND kind=$2', [email, kind]);
    if (!rows.length) return false;
    const r = rows[0];
    if (num(r.exp) < Date.now() || num(r.tries) >= 5) return false;
    if (!safeEq(r.code, sha(String(code || '').trim() + email))) { await db.q('UPDATE codes SET tries=tries+1 WHERE email=$1 AND kind=$2', [email, kind]); return false; }
    await db.q('DELETE FROM codes WHERE email=$1 AND kind=$2', [email, kind]);
    return true;
  }
  async function newSession(uid) {
    const t = b64(32);
    await db.q('INSERT INTO sessions(th,uid,exp) VALUES($1,$2,$3)', [sha(t), uid, Date.now() + SESSION_TTL]);
    return t;
  }
  async function authed(req) {
    const m = /^Bearer ([A-Za-z0-9_-]{20,80})$/.exec(req.headers.authorization || '');
    if (!m) return null;
    const rows = await db.q('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id=s.uid WHERE s.th=$1 AND s.exp>$2', [sha(m[1]), Date.now()]);
    return rows[0] || null;
  }
  const pub = u => ({ id: u.id, email: u.email, name: u.name || u.email.split('@')[0] });

  const routes = {
    'POST /auth/register': async (req, res) => {
      const b = await body(req, 4096), email = normEmail(b.email);
      if (!okEmail(email)) return json(res, 400, { error: 'bad_email' });
      if (!okPw(b.password)) return json(res, 400, { error: 'bad_password' });
      const ex = await db.q('SELECT id, verified FROM users WHERE email=$1', [email]);
      if (ex.length && num(ex[0].verified)) return json(res, 409, { error: 'email_in_use' });
      const salt = b64(16), hash = await hashPw(b.password, salt), name = String(b.name || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 20);
      if (ex.length) await db.q('UPDATE users SET salt=$1, hash=$2, name=$3 WHERE id=$4', [salt, hash, name || null, ex[0].id]);
      else await db.q('INSERT INTO users(id,email,salt,hash,verified,name,created) VALUES($1,$2,$3,$4,0,$5,$6)', [b64(12), email, salt, hash, name || null, Date.now()]);
      const dev = await newCode(email, 'verify');
      json(res, 200, { ok: true, needVerify: true, devCode: dev });
    },
    'POST /auth/resend': async (req, res) => {
      const b = await body(req, 2048), email = normEmail(b.email), kind = b.kind === 'reset' ? 'reset' : 'verify';
      const u = await db.q('SELECT verified FROM users WHERE email=$1', [email]);
      if (!u.length || (kind === 'verify' && num(u[0].verified)) || (kind === 'reset' && !num(u[0].verified))) return json(res, 200, { ok: true });
      const dev = await newCode(email, kind);
      json(res, 200, { ok: true, devCode: dev });
    },
    'POST /auth/verify': async (req, res) => {
      const b = await body(req, 2048), email = normEmail(b.email);
      if (!(await checkCode(email, 'verify', b.code))) return json(res, 400, { error: 'bad_code' });
      await db.q('UPDATE users SET verified=1 WHERE email=$1', [email]);
      const u = (await db.q('SELECT id, email, name FROM users WHERE email=$1', [email]))[0];
      if (!u) return json(res, 400, { error: 'bad_code' });
      json(res, 200, { token: await newSession(u.id), user: pub(u) });
    },
    'POST /auth/login': async (req, res) => {
      const b = await body(req, 2048), email = normEmail(b.email);
      if (limited('l:' + email, 8, 10 * 60 * 1000)) return json(res, 429, { error: 'too_many' });
      const rows = await db.q('SELECT id, email, name, salt, hash, verified FROM users WHERE email=$1', [email]);
      const u = rows[0], h = await hashPw(String(b.password || '').slice(0, 72), u ? u.salt : 'x'.repeat(22));
      if (!u || !u.hash || !safeEq(h, u.hash)) return json(res, 401, { error: 'bad_credentials' });
      if (!num(u.verified)) { let dev; try { dev = await newCode(email, 'verify'); } catch (e) { if (e.status !== 429) throw e; } return json(res, 403, { error: 'not_verified', devCode: dev }); }
      json(res, 200, { token: await newSession(u.id), user: pub(u) });
    },
    'POST /auth/forgot': async (req, res) => {
      const b = await body(req, 2048), email = normEmail(b.email);
      let dev;
      const u = okEmail(email) ? await db.q('SELECT verified FROM users WHERE email=$1', [email]) : [];
      if (u.length && num(u[0].verified)) { try { dev = await newCode(email, 'reset'); } catch (e) { if (e.status !== 429) throw e; } }
      json(res, 200, { ok: true, devCode: dev });
    },
    'POST /auth/reset': async (req, res) => {
      const b = await body(req, 4096), email = normEmail(b.email);
      if (!okPw(b.password)) return json(res, 400, { error: 'bad_password' });
      if (!(await checkCode(email, 'reset', b.code))) return json(res, 400, { error: 'bad_code' });
      const salt = b64(16), hash = await hashPw(b.password, salt);
      await db.q('UPDATE users SET salt=$1, hash=$2 WHERE email=$3', [salt, hash, email]);
      const u = (await db.q('SELECT id, email, name FROM users WHERE email=$1', [email]))[0];
      await db.q('DELETE FROM sessions WHERE uid=$1', [u.id]);
      json(res, 200, { token: await newSession(u.id), user: pub(u) });
    },
    'POST /auth/logout': async (req, res) => {
      const m = /^Bearer ([A-Za-z0-9_-]{20,80})$/.exec(req.headers.authorization || '');
      if (m) await db.q('DELETE FROM sessions WHERE th=$1', [sha(m[1])]);
      json(res, 200, { ok: true });
    },
    'GET /me': async (req, res) => {
      const u = await authed(req); if (!u) return json(res, 401, { error: 'auth' });
      const s = await db.q('SELECT rev, updated FROM saves WHERE uid=$1', [u.id]);
      json(res, 200, { user: pub(u), rev: s.length ? num(s[0].rev) : 0, updated: s.length ? num(s[0].updated) : 0 });
    },
    'GET /save': async (req, res) => {
      const u = await authed(req); if (!u) return json(res, 401, { error: 'auth' });
      const s = await db.q('SELECT rev, data, updated FROM saves WHERE uid=$1', [u.id]);
      if (!s.length) return json(res, 200, { rev: 0, save: null });
      json(res, 200, { rev: num(s[0].rev), updated: num(s[0].updated), save: s[0].data });
    },
    'PUT /save': async (req, res) => {
      const u = await authed(req); if (!u) return json(res, 401, { error: 'auth' });
      if (limited('s:' + u.id, 120, 60 * 1000)) return json(res, 429, { error: 'too_many' });
      const b = await body(req, MAX_SAVE + 2000);
      if (typeof b.save !== 'string' || b.save.length > MAX_SAVE || b.save.charAt(0) !== '{') return json(res, 400, { error: 'bad_save' });
      const base = Math.max(0, Math.floor(num(b.rev) || 0)), now = Date.now();
      const cur = await db.q('SELECT rev FROM saves WHERE uid=$1', [u.id]);
      if (!cur.length) {
        if (base !== 0) return json(res, 409, { error: 'conflict', rev: 0, save: null });
        await db.q('INSERT INTO saves(uid,rev,data,updated) VALUES($1,1,$2,$3) ON CONFLICT(uid) DO NOTHING', [u.id, b.save, now]);
        const chk = await db.q('SELECT rev, data FROM saves WHERE uid=$1', [u.id]);
        if (chk[0].data !== b.save) return json(res, 409, { error: 'conflict', rev: num(chk[0].rev) });
        return json(res, 200, { rev: 1, updated: now });
      }
      const r = await db.q('UPDATE saves SET rev=rev+1, data=$1, updated=$2 WHERE uid=$3 AND rev=$4 RETURNING rev', [b.save, now, u.id, base]);
      if (!r.length) { const c = await db.q('SELECT rev, data, updated FROM saves WHERE uid=$1', [u.id]); return json(res, 409, { error: 'conflict', rev: num(c[0].rev), updated: num(c[0].updated), save: c[0].data }); }
      json(res, 200, { rev: num(r[0].rev), updated: now });
    }
  };

  return {
    kind: db.kind,
    match(req) { const p = req.url.split('?')[0]; return req.method === 'OPTIONS' || !!routes[req.method + ' ' + p]; },
    async handle(req, res) {
      if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS', 'access-control-max-age': '86400' }); res.end(); return; }
      const p = req.url.split('?')[0], path = p;
      try {
        if (path.startsWith('/auth/') && limited('i:' + ip(req), 40, 60 * 1000)) return json(res, 429, { error: 'too_many' });
        await routes[req.method + ' ' + path](req, res);
      } catch (e) {
        if (e.status) { if (e.status === 413) res.on('finish', () => req.destroy()); return json(res, e.status, { error: e.message, wait: e.wait }); }
        console.error('erro', path, e && e.message); json(res, 500, { error: 'server' });
      }
    }
  };
}
module.exports = { init };
