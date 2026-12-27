// Memory Movie (owner, 25.12.2026): when every slide is on screen. Pure math, so the preview and the finished file are the same movie.
import { snap } from './beats.js'
// slide = { id, kind: 'photo'|'text', pid, text, font, color, size, pos, layout: 'auto'|LAYOUTS|'full', fit: 'whole'|'fill', focus, hold, bg }
// Living Photos (live.js) is finished but put aside by the owner, 26.12.2026. true brings it back everywhere in the maker.
export const LIVE = false
const shown = a => LIVE ? a : a.filter(x => x !== 'live')
export const LAYOUTS = [['rope', 'Garden rope'], ['carousel', 'Carousel'], ['table', 'Table'], ['wall', 'Gallery wall'], ['film', 'Film strip'], ['hall', 'Golden hall'], ...(LIVE ? [['live', 'Living photo']] : []), ['full', 'Full screen']]
export const DESIGNS = [
  { id: 'gala', name: 'The Big Movie', desc: 'Six different worlds in one movie', layouts: shown(['live', 'rope', 'hall', 'table', 'live', 'carousel', 'wall', 'film']), opening: 'stardust', ending: 'heart', font: 'KtavYad', song: 'love', pace: 'normal' },
  ...(LIVE ? [{ id: 'live', name: 'Living Photos', desc: 'People step out of the picture, like in a film', layouts: ['live'], opening: 'stardust', ending: 'heart', font: 'Frank Ruhl Libre', song: 'love', pace: 'normal' }] : []),
  { id: 'hall', name: 'Golden Hall', desc: 'A walk through a hall of golden frames', layouts: ['hall'], opening: 'planet', ending: 'heart', font: 'Frank Ruhl Libre', song: 'stars', pace: 'normal' },
  { id: 'garden', name: 'Garden Lights', desc: 'Sunset, light bulbs and falling petals', layouts: ['rope'], opening: 'stardust', ending: 'heart', font: 'KtavYad', song: 'memory', pace: 'normal' },
  { id: 'carousel', name: 'Neon Carousel', desc: 'Neon frames that turn over a mirror floor', layouts: ['carousel'], opening: 'tunnel', ending: 'heart', font: 'Karantina', song: 'neon', pace: 'quick' },
  { id: 'table', name: 'Memory Book', desc: 'An old book opens, prints fall on the table', layouts: ['table'], opening: 'book', ending: 'heart', font: 'KtavYad', song: 'sunny', pace: 'normal' },
  { id: 'wall', name: 'Family Gallery', desc: 'Framed photos in warm evening light', layouts: ['wall'], opening: 'curtain', ending: 'fly', font: 'Frank Ruhl Libre', song: 'stars', pace: 'normal' },
  { id: 'film', name: 'Old Cinema', desc: 'A film strip in the light of the projector', layouts: ['film'], opening: 'projector', ending: 'fly', font: 'Secular One', song: 'vintage', pace: 'normal' },
  { id: 'memory', name: 'In Loving Memory', desc: 'Candlelight, soft light, slow and quiet', layouts: ['rope', 'wall'], opening: 'candle', ending: 'candle', font: 'Bellefair', song: 'stars', pace: 'slow', quiet: true },
  { id: 'white', name: 'Classic White', desc: 'Clean and bright, like a printed album', layouts: ['white'], opening: 'simple', ending: 'simple', font: 'Frank Ruhl Libre', song: 'memory', pace: 'normal' },
  { id: 'black', name: 'Black & Gold', desc: 'A thin gold frame on black', layouts: ['black'], opening: 'simple', ending: 'simple', font: 'Frank Ruhl Libre', song: 'stars', pace: 'normal' },
  { id: 'cinema', name: 'Classic Cinema', desc: 'Big photos, a slow camera, soft fades', layouts: ['cinema'], opening: 'simple', ending: 'simple', font: 'Bellefair', song: 'love', pace: 'slow' },
  { id: 'chalk', name: 'Classroom', desc: 'A chalkboard with drawings, for the end of the school year', layouts: ['chalk'], opening: 'simple', ending: 'heart', font: 'Amatic SC', song: 'sunny', pace: 'normal' },
  { id: 'crayon', name: 'Preschool', desc: 'Crayon drawings and colored tape', layouts: ['crayon'], opening: 'simple', ending: 'heart', font: 'Fredoka Variable', song: 'sunny', pace: 'normal' },
]
// Classic pages: one photo on the whole screen, each with its own paper, frame and letters.
export const PAGES = ['white', 'black', 'cinema', 'chalk', 'crayon']
// "Surprise me": worlds, letters, songs and speeds that look good together. Every press makes another movie.
const MOODS = [
  { mix: shown(['live', 'rope', 'table', 'wall', 'hall']), opening: ['stardust', 'memories', 'book', 'curtain'], ending: ['heart', 'fly'], font: ['KtavYad', 'KtavYad', 'Frank Ruhl Libre'], song: ['love', 'memory', 'sunny'], pace: ['normal'] },
  { mix: shown(['carousel', 'live', 'hall', 'rope']), opening: ['tunnel', 'planet', 'stardust', 'name'], ending: ['heart'], font: ['Karantina', 'Suez One', 'Suez One'], song: ['neon', 'love'], pace: ['quick', 'normal'] },
  { mix: ['film', 'table', 'wall', 'black'], opening: ['projector', 'film', 'memories', 'curtain'], ending: ['fly', 'heart'], font: ['Secular One', 'Frank Ruhl Libre', 'Suez One'], song: ['vintage', 'memory'], pace: ['normal'] },
  { mix: shown(['live', 'hall', 'black', 'wall']), opening: ['simple', 'stardust', 'planet'], ending: ['simple', 'heart'], font: ['Frank Ruhl Libre', 'Bellefair'], song: ['stars', 'love'], pace: ['normal', 'slow'] },
  { mix: ['white', 'table', 'rope'], opening: ['simple', 'book', 'fly'], ending: ['heart', 'simple'], font: ['KtavYad', 'KtavYad', 'Frank Ruhl Libre'], song: ['sunny', 'memory'], pace: ['normal'] },
]
const CALM = { mix: shown(['live', 'rope', 'wall', 'black']), opening: ['candle', 'simple'], ending: ['candle', 'simple'], font: ['Bellefair', 'Frank Ruhl Libre'], song: ['stars', 'memory'], pace: ['slow'] }
export function surprise({ quiet = false, last = '', rnd = Math.random } = {}) {
  const one = a => a[Math.floor(rnd() * a.length)], some = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b.slice(0, Math.min(b.length, 2 + Math.floor(rnd() * (a.length - 1)))) }
  for (let i = 0; ; i++) { const m = quiet ? CALM : one(MOODS), r = { mix: some(m.mix), opening: one(m.opening), ending: one(m.ending), font: one(m.font), song: one(m.song), pace: one(m.pace) }; if (i > 8 || `${r.mix[0]}${r.opening}` !== last) return r }
}
export const OPENINGS = [['projector', 'מקרן בעליית הגג', 9.5], ['memories', 'קופסת זיכרונות', 9], ['sand', 'כתוב בחול', 8.4], ['stardust', 'אבק זהב', 7.5], ['book', 'ספר זיכרונות', 9], ['tunnel', 'מנהרת הזמן', 7.5], ['planet', 'כוכב של תמונות', 8], ['fly', 'תמונות עפות', 5.5], ['name', 'שם מתמונות', 7], ['curtain', 'מסך אדום', 6], ['film', 'ספירה לאחור', 6.5], ['candle', 'נר', 7], ['simple', 'כותרת קלאסית', 5.5], ['none', 'בלי פתיח', 0]]
export const ENDINGS = [['heart', 'לב של תמונות', 8.5], ['fly', 'תמונות עפות', 6.5], ['candle', 'נר', 8], ['simple', 'כותרת קלאסית', 6], ['none', 'בלי סיום', 0]]
export const PACES = { slow: ['Slow', 4.9], normal: ['Normal', 3.8], quick: ['Quick', 2.8] }
export const FORMATS = { wide: ['טלוויזיה ומחשב', 16, 9], tall: ['טלפון', 9, 16], square: ['ריבוע', 1, 1] }
export const MAX_SLIDES = 200, FPS = 30, MOVE = 1.25, CROSS = 0.7
export const designById = id => DESIGNS.find(s => s.id === id) || DESIGNS[0]

// bpm = 0 when the song is the visitor's own file: then `beats` (beats.js) says when the photos may change.
export function buildTimeline({ slides, design = 'gala', pace = 'normal', bpm = 0, opening = 'fly', ending = 'heart', title = 'x', mix = null, beats = null }) {
  const beat = bpm ? 60 / bpm : 0, want = (PACES[pace] || PACES.normal)[1], bar = beat * 4
  const secs = h => beat ? Math.max(2, Math.round(want * h / beat)) * beat : want * h, len = s => s && beat ? Math.max(1, Math.round(s / bar)) * bar : s
  const short = { film: 2.55, curtain: 2.6, candle: 3.4, simple: 2.4 }[opening], start = !title && short ? short : len(OPENINGS.find(o => o[0] === opening)?.[2] || 0), look = mix?.length ? mix : designById(design).layouts, page = look.find(x => PAGES.includes(x)) || '', max = look.length > 1 ? 7 : 12
  // 1. what every slide sits in: a run of "auto" photos is cut into scenes of a comfortable size
  const kinds = slides.map(s => s.kind === 'text' ? 'full' : s.layout && s.layout !== 'auto' ? s.layout : 'auto'), runs = []; let a = 0
  for (let i = 0; i < kinds.length;) {
    let j = i + 1; if (kinds[i] !== 'full') while (j < kinds.length && kinds[j] === kinds[i]) j++
    for (let at = i; at < j;) { // a classic page holds one photo; between other worlds there are two of them in a row
      const auto = kinds[i] === 'auto', L = auto ? look[a++ % look.length] : kinds[i], rest = j - at
      if (L === 'live') { for (let k = 0; k < (auto && look.length > 1 ? 2 : rest) && at < j; k++) runs.push(['live', at++, 1, '']); continue }
      if (PAGES.includes(L)) { for (let k = 0; k < (look.length > 1 ? 2 : rest) && at < j; k++) runs.push(['full', at++, 1, L]); continue }
      const size = L === 'full' ? 1 : Math.ceil(rest / Math.ceil(rest / max)); runs.push([L, at, size, slides[i].kind === 'text' ? page : '']); at += size
    }
    i = j
  }
  // 2. times
  const on = x => beats?.length ? snap(beats, x) : x; let t = start && on(start); const first = t, times = [], scenes = runs.map(([layout, from, size, style], q) => {
    const sc = { layout, from, size, t0: t, seed: q + 1, style }
    for (let i = from; i < from + size; i++) { times.push(t); const { len: L, voice } = slides[i], a = t; t = L && !beat ? t + L : on(t + (L ? Math.max(1, Math.round(L / beat)) * beat : secs(slides[i].hold || 1))); while (voice && t - a < voice.dur + 0.9) t = beat ? t + beat : on(a + voice.dur + 1.5) }
    sc.t1 = t; return sc
  })
  times.push(t)
  return { start: first, body: t, end: t + len(ENDINGS.find(o => o[0] === ending)?.[2] || 0), scenes, times, count: slides.length, opening, ending, beat, page: page || 'cinema', quiet: Boolean(designById(design).quiet) }
}
export function at(tl, t) {
  if (t < tl.start || !tl.count) return { part: 'intro', t }
  if (t >= tl.body && tl.end > tl.body) return { part: 'outro', t: t - tl.body }
  let lo = 0, hi = tl.count - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (tl.times[m] <= t + 1e-6) lo = m; else hi = m - 1 }
  const q = tl.scenes.findIndex(s => lo >= s.from && lo < s.from + s.size), scene = tl.scenes[q]
  return { part: 'scene', q, scene, i: lo, k: lo - scene.from, t: t - scene.t0 }
}
