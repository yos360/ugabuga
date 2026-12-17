// Build a connected crossword. Hebrew final forms share a wheel button,
// while crossings require identical printed letters in both directions.
export const fold = word => word.toUpperCase().replace(/[ךםןףץ]/g, c => 'כמנפצ'['ךםןףץ'.indexOf(c)])
const key = (x, y) => x + ',' + y
const advance = (slot, n) => [slot.x + slot.dx * n, slot.y + slot.dy * n]
export function layout(row, rtl) {
  const words = row.split(' ')
  const horizontal = rtl ? -1 : 1
  function build(cells, slots, remaining) {
    if (!remaining.length) {
      const all = [...cells.values()]
      const minX = Math.min(...all.map(c => c.x)), minY = Math.min(...all.map(c => c.y))
      const width = 1 + Math.max(...all.map(c => c.x)) - minX
      const height = 1 + Math.max(...all.map(c => c.y)) - minY
      if (width > 8 || height > 8) return null
      return { width, height, slots, cells: all.map(c => ({ ...c, x:c.x-minX, y:c.y-minY })) }
    }
    for (const word of remaining) {
      for (const cross of cells.values()) {
        if (cross.words.length > 1) continue
        const dx = cross.dx ? 0 : horizontal, dy = dx ? 0 : 1
        for (let j=0; j<word.length; j++) {
          if (word[j] !== cross.letter) continue
          const slot = { word, x: cross.x - dx*j, y: cross.y - dy*j, dx, dy }
          if ([-1,word.length].some(i => cells.has(key(...advance(slot,i))))) continue
          const next = new Map(cells)
          let ok = true
          for (let i=0; i<word.length; i++) {
            const [x,y] = advance(slot,i)
            const prev = cells.get(key(x,y))
            if (prev ? prev.letter !== word[i] || prev.dx === dx || prev.words.length > 1 :
              cells.has(key(x+dy,y+dx)) || cells.has(key(x-dy,y-dx))) { ok = false; break }
            next.set(key(x,y), { x,y,dx,letter:word[i],words:[...(prev?.words || []),word] })
          }
          if (ok) {
            const result = build(next,[...slots,slot],remaining.filter(w => w !== word))
            if (result) return result
          }
        }
      }
    }
    return null
  }
  const base = words[0], cells = new Map()
  ;[...base].forEach((letter,i) => cells.set(key(i*horizontal,0), {
    x:i*horizontal,y:0,dx:horizontal,letter,words:[base],
  }))
  return build(cells,[{word:base,x:0,y:0,dx:horizontal,dy:0}],words.slice(1))
}

export function spell(letters, word) {
  const used=[]
  for (const letter of fold(word)) {
    const i = letters.findIndex((c,j) => c === letter && !used.includes(j))
    if (i < 0) return null
    used.push(i)
  }
  return used
}

export function shuffle(letters, step) {
  const out = [...letters]
  for (let i = out.length - 1; i > 0; i--) {
    const j = (step * 7 + i * 11 + 3) % i
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function classify(words, found, value) {
  const input = fold(value)
  if (!input.length) return 'partial'
  const exact = words.find(w => fold(w) === input)
  const longer = words.some(w => !found.includes(w) && w.length > input.length && fold(w).startsWith(input))
  if (exact && !found.includes(exact)) return longer ? 'ambiguous' : 'accept'
  if (longer) return 'partial'
  return exact ? 'duplicate' : 'invalid'
}
