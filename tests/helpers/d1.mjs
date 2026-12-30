// A small D1 stand-in over node:sqlite, for tests of the Pages Functions.
import { DatabaseSync } from 'node:sqlite'
export function d1(path = ':memory:') {
  const db = new DatabaseSync(path)
  const stmt = (sql, v = []) => ({
    sql, v, bind: (...x) => stmt(sql, x),
    first: async () => db.prepare(sql).get(...v) || null,
    all: async () => ({ results: db.prepare(sql).all(...v) }),
    run: async () => { const p = db.prepare(sql); if (/\bRETURNING\b/i.test(sql)) return { results: p.all(...v), meta: {} }; return { meta: { changes: Number(p.run(...v).changes) } } },
  })
  return { prepare: s => stmt(s), batch: async l => { db.exec('BEGIN'); try { const out = []; for (const s of l) out.push(await s.run()); db.exec('COMMIT'); return out } catch (e) { db.exec('ROLLBACK'); throw e } }, raw: db }
}
