/* Banco de dados: Postgres em produção (DATABASE_URL); SQLite só para testes locais. */
async function open() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const url = process.env.DATABASE_URL;
    const local = /@(localhost|127\.0\.0\.1)/.test(url) || process.env.PGSSL === '0';
    const pool = new Pool({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false }, max: 5 });
    return { kind: 'pg', q: async (sql, p) => (await pool.query(sql, p || [])).rows };
  }
  if (process.env.RENDER) throw new Error('DATABASE_URL não configurada (sem banco, as contas ficam desligadas)');
  const { DatabaseSync } = require('node:sqlite');
  const d = new DatabaseSync(process.env.SQLITE_FILE || ':memory:');
  return {
    kind: 'sqlite',
    q: async (sql, p) => {
      const st = d.prepare(sql.replace(/\$(\d+)/g, '?$1'));
      if (/^\s*(select|with)/i.test(sql) || /returning/i.test(sql)) return st.all(...(p || []));
      st.run(...(p || [])); return [];
    }
  };
}
module.exports = { open };
