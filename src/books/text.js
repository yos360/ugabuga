// The books' text. A paragraph is a string; '\n' = a new line of verse, a first line that starts with '§' = who speaks (plays),
// '## ' = a small heading inside a chapter. Used by the page, the reader's voice and the worksheets, so the pieces always match.
import { splitSentences } from '../pages/stories/storyReading.js'

export const bare = s => String(s).replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/g, '')
export const wordsIn = paras => paras.reduce((n, p) => n + p.split(/\s+/).length, 0)
export const isVerse = p => p.includes('\n')

// Long sentences are cut at a comma: some voices stop after about 15 seconds.
export function pieces(p, most = 190) {
  if (p.startsWith('## ')) return [p.slice(3)]
  if (isVerse(p)) return p.split('\n').map(l => l.replace(/^§/, '')).filter(Boolean)
  return splitSentences(p).flatMap(s => {
    if (s.length <= most) return [s]
    const out = []
    let cur = ''
    for (const w of s.split(' ')) {
      cur = cur ? `${cur} ${w}` : w
      if ((cur.length > most * 0.55 && /[,;–—:]$/.test(w)) || cur.length > most) { out.push(cur); cur = '' }
    }
    if (cur) { if (out.length && cur.length < 20) out[out.length - 1] += ` ${cur}`; else out.push(cur) }
    return out
  })
}
export const chapterName = (c, i) => `${c.part ? `${c.part} · ` : ''}${/^(?:[א-ת]{1,3}|[IVXL]+)$/.test(bare(c.title)) ? `פרק ${c.title}` : c.title || `פרק ${i + 1}`}`
