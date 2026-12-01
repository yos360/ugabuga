// Finds words from Jewish tradition with the same gematria as a number (/tools/gematria).
import { gematriaOf } from './calc.js'

// value → [{ text, label }], each word once (its first group wins).
export function buildGematriaIndex(groups) {
  const index = new Map(), seen = new Set()
  for (const g of groups) for (const text of g.items.split('|')) {
    const key = gematriaOf(text).letters.map(l => l[0]).join('')
    if (!key || seen.has(key)) continue
    seen.add(key)
    const value = gematriaOf(text).total
    if (!index.has(value)) index.set(value, [])
    index.get(value).push({ text, label: g.label })
  }
  return index
}

// One from each group in turn, so a long list of verses does not hide the names and the concepts.
function mixed(list) {
  const by = new Map()
  for (const m of list) { if (!by.has(m.label)) by.set(m.label, []); by.get(m.label).push(m) }
  const rows = [...by.values()], out = []
  for (let i = 0; out.length < list.length; i++) for (const r of rows) if (r[i]) out.push(r[i])
  return out
}

// Exact matches (without the typed text itself); when there are none, the nearest value below and above.
export function gematriaMatches(index, total, typed = '', limit = 14) {
  if (!total) return { exact: [], near: [] }
  const own = gematriaOf(typed).letters.map(l => l[0]).join('')
  const clean = list => (list || []).filter(m => gematriaOf(m.text).letters.map(l => l[0]).join('') !== own)
  const exact = mixed(clean(index.get(total))).slice(0, limit)
  if (exact.length) return { exact, near: [] }
  const near = []
  for (const step of [-1, 1]) for (let v = total + step; v > 0 && v < total + 400 && v > total - 400; v += step) {
    const list = clean(index.get(v))
    if (list.length) { near.push({ value: v, items: mixed(list).slice(0, 4) }); break }
  }
  return { exact, near }
}
