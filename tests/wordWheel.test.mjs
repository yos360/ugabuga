import test from 'node:test'
import assert from 'node:assert/strict'
import { wheels } from '../src/arcade/games/wheels.mjs'
import { classify, fold, layout, shuffle, spell } from '../src/arcade/games/wordWheelLogic.mjs'
for (const [lang, rows] of Object.entries(wheels)) {
  test('Word Wheel ' + lang + ' has 30 playable, connected crosswords', () => {
    assert.equal(new Set(rows).size, 30)
    for (const [n, row] of rows.entries()) {
      const words = row.split(' ')
      const grid = layout(row, lang === 'he')
      assert.ok(grid, row)
      assert.equal(new Set(words.map(fold)).size, words.length)
      assert.equal(grid.slots.length, words.length)
      const letters = shuffle(fold(words[0]), n)
      for (const word of words) {
        const path = spell(letters, word)
        assert.ok(path, word)
        assert.equal(new Set(path).size, word.length)
        assert.equal(path.map(i => letters[i]).join(''), fold(word))
        const cells = grid.cells.filter(c => c.words.includes(word))
        assert.equal(cells.length, word.length)
        assert.ok(cells.some(c => c.words.length === 2))
        const dx = lang === 'he' ? -1 : 1
        cells.sort((a,b) => a.y - b.y || dx * (a.x - b.x))
        assert.equal(cells.map(c => c.letter).join(''), word)
      }
    }
  })
}
test('Final forms share their base key, but a button may only be used once', () => {
  assert.equal(fold('ךםןףץ'), 'כמנפצ')
  assert.equal(spell(['A','B'], 'ABA'), null)
})

test('accept whole words while preserving ambiguous prefixes in both languages',()=>{
  const he=wheels.he[2].split(' ')
  assert.equal(classify(he,[],'א'),'partial')
  assert.equal(classify(he,[],'אב'),'ambiguous')
  assert.equal(classify(he,[],'אבנ'),'accept')
  assert.equal(classify(he,['אבן'],'אב'),'accept')
  assert.equal(classify(he,['אב'],'אב'),'partial')
  assert.equal(classify(he,['אבן'],'אבן'),'duplicate')
  assert.equal(classify(he,[],'בנא'),'invalid')
  assert.equal(classify(['FLOW','FLOWER'],[],'FLOW'),'ambiguous')
  assert.equal(classify(['FLOW','FLOWER'],[],'FLOWER'),'accept')
})
