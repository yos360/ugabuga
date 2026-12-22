import test from 'node:test'
import assert from 'node:assert/strict'
test('saved pages: folders', async () => {
  const m = new Map(); globalThis.localStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }
  const s = await import('../src/utils/savedPages.js')
  s.toggleSaved({ path: '/a', title: 'א' }); s.toggleSaved({ path: '/b', title: 'ב' })
  s.moveSaved('/a', '  כיתה   ג׳ '); assert.deepEqual(s.foldersOf(s.savedPages()), ['כיתה ג׳'])
  s.renameFolder('כיתה ג׳', 'פורים'); assert.equal(s.savedPages().find(x => x.path === '/a').folder, 'פורים')
  s.renameFolder('פורים', ''); assert.equal(s.savedPages().length, 2); assert.deepEqual(s.foldersOf(s.savedPages()), [])
  s.toggleSaved({ path: '/c?k=3', title: 'ג׳ — "דף"' }); const link = s.folderLink('כיתה ג׳', s.savedPages()), f = s.readFolder(link.slice(link.indexOf('#')))
  assert.equal(f.name, 'כיתה ג׳'); assert.equal(f.pages.length, 3); assert.equal(f.pages[0].title, 'ג׳ — "דף"')
  const bad = s.folderLink('x', [{ path: 'https://evil.com', title: 'a' }, { path: '//evil.com', title: 'b' }, { path: 'javascript:1', title: 'c' }]); assert.equal(s.readFolder(bad.slice(bad.indexOf('#'))), null); assert.equal(s.readFolder('#f=notjson___'), null)
  s.removeSaved('/b'); s.keepFolder(f); assert.equal(s.savedPages().length, 3); assert.equal(s.savedPages().find(x => x.path === '/b').folder, 'כיתה ג׳')
})
