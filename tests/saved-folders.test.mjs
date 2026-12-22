import test from 'node:test'
import assert from 'node:assert/strict'
test('saved pages: folders', async () => {
  const m = new Map(); globalThis.localStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }
  const s = await import('../src/utils/savedPages.js')
  s.toggleSaved({ path: '/a', title: 'א' }); s.toggleSaved({ path: '/b', title: 'ב' })
  s.moveSaved('/a', '  כיתה   ג׳ '); assert.deepEqual(s.foldersOf(s.savedPages()), ['כיתה ג׳'])
  s.renameFolder('כיתה ג׳', 'פורים'); assert.equal(s.savedPages().find(x => x.path === '/a').folder, 'פורים')
  s.renameFolder('פורים', ''); assert.equal(s.savedPages().length, 2); assert.deepEqual(s.foldersOf(s.savedPages()), [])
})
