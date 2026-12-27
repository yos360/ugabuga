// When every word of the song is sung. Pure functions, so they can be tested alone.
import { snap } from './beats.js'
// Ready-made templates. Each one only fills in the fields that the visitor can then change one by one.
export const TEMPLATES = [
  { id: 'ball', name: 'Bouncing ball', move: 'ball', font: 'Fredoka Variable', color: '#fffaf0', hi: '#ffd274', size: 1, back: 'mirror' },
  { id: 'gold', name: 'Gold karaoke', move: 'glow', font: 'Frank Ruhl Libre', color: '#e9e0d0', hi: '#ffcf6b', size: 1, back: 'mirror' },
  { id: 'jump', name: 'Party', move: 'pop', font: 'Fredoka Variable', color: '#fffaf0', hi: 'party', size: 1.1, back: 'mirror' },
  { id: 'neon', name: 'Neon', move: 'glow', font: 'Karantina', color: '#8a7bb8', hi: '#ff7ad9', size: 1, back: 'dark', halo: true },
  { id: 'hand', name: 'Handwritten', move: 'rise', font: 'KtavYad', color: '#fffaf0', hi: '#ffe3a3', size: 1.15, back: 'mirror' },
  { id: 'chalk', name: 'Chalk', move: 'ball', font: 'Amatic SC', color: '#ffffff', hi: '#ffe066', size: 1.15, back: 'board' },
  { id: 'letter', name: 'Old letter', move: 'rise', font: 'Secular One', color: '#4a3a2a', hi: '#9c3b1f', size: 0.9, back: 'paper' },
  { id: 'calm', name: 'Quiet', move: 'glow', font: 'Bellefair', color: '#cfc6b8', hi: '#fff3dc', size: 1, back: 'mirror' },
]
export const MOVES = [['ball', 'Ball'], ['glow', 'Fill'], ['pop', 'Jump'], ['rise', 'Rise']]
export const BACKS = [['mirror', 'Mirror'], ['dark', 'Dark'], ['board', 'Board'], ['paper', 'Paper']]
export const template = id => TEMPLATES.find(x => x.id === id) || TEMPLATES[0]
// Pasted words: section names like [Chorus] are left out; "[01:12.5] words" (an LRC file) brings its own times.
export function readLines(text) {
  const lines = [], times = []; for (const raw of String(text || '').split(/\r?\n/)) {
    const m = raw.match(/^\s*\[(\d+):(\d+(?:[.:]\d+)?)\]\s*(.*)$/), s = (m ? m[3] : raw).replace(/<\d+:\d+(\.\d+)?>/g, '').trim(); if (!s || /^[[(].*[\])]$/.test(s)) continue
    lines.push(s.slice(0, 120)); times.push(m ? +m[1] * 60 + +m[2].replace(':', '.') : null)
  }
  return { lines: lines.slice(0, 200), times: times.length && times.every(x => x != null) ? times.slice(0, 200) : null }
}
// About how long a word takes to sing: its vowels, and a little for long words.
export const weight = w => { const v = (w.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[aeiouyœæ]+|[^\x00-\u024f\s]{1,2}/g) || []).length - (/[^aeiou]e$/i.test(w) && w.length > 3 ? 1 : 0); return Math.max(1, v) + (w.length > 7 ? 0.4 : 0) }
const load = s => s.split(/\s+/).reduce((a, w) => a + weight(w), 0)
// A first guess, before the visitor taps along: the lines fill the song evenly, on its beats.
export function guess(lines, dur, beats) {
  const from = Math.min(12, dur * 0.08), room = dur * 0.93 - from, all = lines.reduce((a, l) => a + load(l) + 2, 0) || 1; let at = from
  return lines.map(l => { const t = beats?.length ? snap(beats, at, 0.4) : at; at += room * (load(l) + 2) / all; return Math.round(t * 100) / 100 })
}
export function plan(lines, times, dur, shift = 0) {
  const T = lines.map((l, i) => Math.max(0, (times?.[i] ?? dur * i / lines.length) + shift))
  return lines.map((text, i) => {
    const t0 = T[i], next = i + 1 < T.length ? T[i + 1] : dur, ws = text.split(/\s+/), sum = load(text), t1 = Math.max(t0 + 0.3, Math.min(next - 0.08, t0 + Math.max(1.3, sum * 0.38 + 0.5))); let a = t0
    return { i, text, t0, t1, words: ws.map(w => { const b = a + (t1 - t0) * weight(w) / sum, o = { w, a, b }; a = b; return o }) }
  })
}
// From when to when a line is on the screen: a little before it is sung, so it can be read.
export function windowOf(p, i) { const x = p[i], back = p[i - 1], next = p[i + 1], a = Math.max(back ? back.t1 : 0, x.t0 - 1.3); return [a, next ? Math.min(x.t1 + 1, Math.max(x.t1, next.t0 - 1.3)) : x.t1 + 1] }
