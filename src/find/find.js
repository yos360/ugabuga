// Find the Capybara / find Buga (owner, 25.12.2026): a new crowded picture every day, drawn by code, to play on the screen or print.
// This file is the same on Thinkabara and on UGABUGA (tests compare a fingerprint). Names and texts live in each site's own page.
// All drawings are ours. Same day, same hero = the same picture for everybody. Day 1 is 26.12.2026.
export const W = 900, H = 1040, FIRST = '2026-12-26'
export const dayNo = iso => Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(FIRST + 'T00:00:00Z')) / 864e5) + 1
export const PLACES = ['snow', 'park', 'beach', 'camp', 'farm', 'market']
export const THINGS = ['pencil', 'key', 'star', 'spoon', 'book', 'mug', 'sock', 'heart', 'candle', 'ring', 'fish', 'bulb', 'button', 'scissors', 'brush', 'moon']
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const INK = '#2b2118'
let col = true
const f = c => (col || c === '#fff' || c === 'none' ? c : c === INK ? INK : '#fff')
const n = v => Math.round(v * 10) / 10
const path = (d, c = 'none', w = 2) => `<path d="${d}" fill="${f(c)}" stroke="${INK}" stroke-width="${w}"/>`
const oval = (x, y, a, b, c, w = 2) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f(c)}" stroke="${INK}" stroke-width="${w}"/>`
const box = (x, y, w, h, c, r = 3, s = 2) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f(c)}" stroke="${INK}" stroke-width="${s}"/>`
const dot = (x, y, r = 2.4) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${INK}"/>`
const put = (x, y, s, body, flip) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(flip ? -s * 100 : s * 100) / 100} ${n(s * 100) / 100})">${body}</g>`

// ---- animals: feet at 0,0, about 60 wide and 100 tall
const FUR = { bear: '#b98352', bunny: '#e8dccb', cat: '#e9a95b', dog: '#d9b48a', mouse: '#b7b5bd', fox: '#e2793b', pig: '#f2b1b5', frog: '#8fbf63', penguin: '#566279', koala: '#a9adb8', panda: '#fff', beaver: '#94633f', lion: '#eebb6c' }
const KINDS = Object.keys(FUR)
const CLOTH = ['#e05a4f', '#3f86c6', '#4aa56b', '#f0b93a', '#8a63b5', '#e88ab0', '#36a5a5', '#ef8a3c', '#6d7f94']
const HATS = ['none', 'none', 'cap', 'beanie', 'cone', 'straw', 'bow', 'apple', 'ball', 'bird', 'orange']
const orange = (x, y, r = 9) => oval(x, y, r, r * .92, '#f59a23') + path(`M${x} ${y - r}q2 -7 10 -6q-2 7 -10 6z`, '#4f9e4a', 1.6)
function hat(k, c, R) {
  if (k === 'cap') return path('M-19 -91q0 -17 19 -17t19 17z', c) + path('M12 -92q16 -3 21 5q-12 1 -21 -1z', c)
  if (k === 'beanie') return path('M-19 -89q-1 -21 19 -21t19 21z', c) + box(-21, -93, 42, 8, '#fff', 4) + oval(0, -112, 5, 5, '#fff')
  if (k === 'cone') return path('M-12 -92L1 -126L13 -92z', c) + path('M-8 -103l15 -5M-4 -114l9 -3', 'none', 1.6) + oval(1, -127, 4, 4, '#fff')
  if (k === 'straw') return oval(0, -92, 31, 6, '#f1d98c') + path('M-16 -93q0 -17 16 -17t16 17z', '#f1d98c') + path('M-16 -96h32', 'none', 3)
  if (k === 'bow') return path('M0 -100l-13 -8v15zM0 -100l13 -8v15z', c) + oval(0, -100, 3.5, 3.5, c)
  if (k === 'apple') return oval(0, -102, 9, 9, '#d8433f') + path('M0 -110q1 -7 6 -8', 'none', 2)
  if (k === 'ball') return oval(0, -104, 11, 11, '#fff') + path('M-11 -104q11 -9 22 0M0 -115q-7 11 0 22', 'none', 1.8)
  if (k === 'bird') return oval(0, -99, 10, 7, '#6fb3d9') + oval(8, -106, 5.5, 5.5, '#6fb3d9') + dot(10, -107, 1.4) + path('M13 -106l6 1l-6 3z', '#f0b93a', 1.4)
  if (k === 'orange') return orange(0, -101)
  return ''
}
function animal(R) {
  const k = R.pick(KINDS), c = FUR[k], s = R.pick(CLOTH), pants = R.pick(CLOTH), pose = R.int(4), h = R.pick(HATS)
  let o = ''
  // legs and arms
  o += path(`M-11 -26V-3h-7q0 -5 7 -5M11 -26V-3h7q0 -5 -7 -5`, 'none', 0) + box(-15, -28, 12, 25, pants) + box(3, -28, 12, 25, pants) + oval(-10, -2, 9, 4.5, c) + oval(10, -2, 9, 4.5, c)
  const arm = (x, up) => path(up ? `M${x * 15} -50q${x * 15} -4 ${x * 19} -24q${x * 7} -2 ${x * 8} 5q${x * -3} 26 ${x * -25} 32z` : `M${x * 14} -52q${x * 14} 5 ${x * 15} 22q${x * -3} 6 ${x * -9} 2q0 -9 ${x * -8} -13z`, s)
  o += arm(-1, pose & 1) + arm(1, pose & 2)
  o += path('M-17 -26q-3 -31 17 -31t17 31z', s)
  const deco = R.int(4)
  if (deco === 1) o += path('M-16 -36h32M-15 -45h30', 'none', 2.4); if (deco === 2) o += dot(0, -46) + dot(0, -37); if (deco === 3) o += oval(0, -40, 6, 6, '#fff', 1.6)
  // ears behind the head
  const ear = (x, y, a, b, r = 0) => `<g transform="rotate(${r} ${x} ${y})">${oval(x, y, a, b, c)}</g>`
  if (k === 'bunny') o += ear(-9, -104, 5.5, 17, -8) + ear(9, -104, 5.5, 17, 10)
  else if (k === 'cat' || k === 'fox') o += path('M-19 -82L-17 -106L-3 -94zM19 -82L17 -106L3 -94z', c)
  else if (k === 'mouse' || k === 'koala') o += ear(-18, -91, 11, 11) + ear(18, -91, 11, 11)
  else if (k === 'pig') o += path('M-18 -86L-17 -102L-5 -94zM18 -86L17 -102L5 -94z', c)
  else if (k === 'frog') o += ear(-10, -94, 8, 8) + ear(10, -94, 8, 8) + dot(-10, -95) + dot(10, -95)
  else if (k === 'panda') o += oval(-15, -93, 7, 7, '#4a4440') + oval(15, -93, 7, 7, '#4a4440')
  else if (k !== 'penguin' && k !== 'dog') o += ear(-14, -93, 7, 7) + ear(14, -93, 7, 7)
  if (k === 'lion') o += path(Array.from({ length: 26 }, (_, i) => { const a = i * Math.PI / 13, q = i % 2 ? 27 : 34; return `${i ? 'L' : 'M'}${n(q * Math.sin(a))} ${n(-75 - q * Math.cos(a))}` }).join('') + 'z', '#8a5530')
  o += oval(0, -75, 23, 21, c)
  if (k === 'dog') o += path('M-20 -87q-13 3 -9 24q8 2 11 -12zM20 -87q13 3 9 24q-8 2 -11 -12z', '#9c6b43')
  if (k === 'penguin') o += path('M0 -84q-17 -8 -16 12q3 14 16 14t16 -14q1 -20 -16 -12z', '#fff', 1.4)
  if (k === 'panda') o += oval(-8, -78, 5.5, 6.5, '#4a4440', 1.4) + oval(8, -78, 5.5, 6.5, '#4a4440', 1.4) + (col ? `<circle cx="-8" cy="-78" r="2" fill="#fff"/><circle cx="8" cy="-78" r="2" fill="#fff"/>` : dot(-8, -78) + dot(8, -78))
  else if (k !== 'frog') o += dot(-8, -78) + dot(8, -78)
  if (k === 'pig') o += oval(0, -69, 8, 6, '#ec9aa0') + dot(-3, -69, 1.4) + dot(3, -69, 1.4)
  else if (k === 'penguin') o += path('M-5 -73h10l-5 8z', '#f0a53a', 1.6)
  else if (k === 'koala') o += oval(0, -72, 5, 8, '#4b4a50')
  else if (k === 'frog') o += path('M-12 -72q12 11 24 0', 'none', 2)
  else o += oval(0, -69, 10, 7.5, k === 'panda' ? '#fff' : '#fff5e6', 1.5) + oval(0, -73, 3.6, 2.6, INK, 1) + path('M0 -70q-4 6 -7 1M0 -70q4 6 7 1', 'none', 1.5)
  if (k === 'beaver') o += box(-3, -63, 6, 6, '#fff', 1, 1.3)
  if (k === 'mouse' || k === 'cat') o += path('M-13 -70l-11 -2M-13 -67l-11 3M13 -70l11 -2M13 -67l11 3', 'none', 1.2)
  if (R() < .16) o += path('M-14 -78a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M2 -78a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M-2 -78h4', 'none', 1.8)
  if (k !== 'bunny' || h === 'none') o += hat(k === 'bunny' ? 'none' : h, R.pick(CLOTH))
  return o
}
// ---- the two heroes: about 70 wide, 100 tall
const HERO = {
  capy: () => {
    const c = '#c88849', d = '#a96d35'
    return oval(-13, -3, 11, 5.5, d) + oval(13, -3, 11, 5.5, d) + path('M-26 -8q-6 -47 26 -47t26 47q-26 9 -52 0z', c) + path('M-25 -38q-6 13 2 22M25 -38q6 13 -2 22', 'none', 2)
      + oval(-20, -88, 6, 6.5, d) + oval(20, -88, 6, 6.5, d)
      + path('M-26 -70q-1 -23 26 -23t26 23q3 24 -10 27q-16 4 -32 0q-13 -3 -10 -27z', c) + path('M-19 -62q19 -9 38 0q5 17 -5 19q-14 4 -28 0q-10 -2 -5 -19z', '#dca566', 1.8)
      + oval(-6, -58, 2.6, 2, INK, 1) + oval(6, -58, 2.6, 2, INK, 1) + path('M0 -56v6M-9 -49q9 6 18 0', 'none', 1.8)
      + path('M-20 -73a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M4 -73a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M-4 -73h8', 'none', 2.2) + path('M-16 -73q4 -4 8 0M8 -73q4 -4 8 0', 'none', 2.4) + orange(0, -101, 11)
  },
  buga: () => { // the site's own mascot: yellow fur, wild colored hair, white shirt, blue backpack and the little blue bird
    const c = '#f9bd2b', R = '#f0604a', B = '#2ba3dc', O = '#f59a23'
    // soft curls that bend over at the tip, so it reads as messy hair
    const tuft = (a, L, k, m = 1) => `<g transform="translate(0 -74) rotate(${a}) scale(${m} 1)">${path(`M-7 -12C-14 ${n(-L * .6)} -10 ${-L} 5 ${-L}C17 ${-L} 20 ${n(-L * .78)} 13 ${n(-L * .68)}C10 ${n(-L * .8)} 5 ${n(-L * .6)} 9 -12z`, k, 1.8)}</g>`
    return box(-25, -47, 50, 30, '#2f62b5', 9) + oval(-12, -3, 12, 5.5, c) + oval(12, -3, 12, 5.5, c) + box(-19, -19, 14, 15, c) + box(5, -19, 14, 15, c)
      + path('M-19 -47q-16 7 -13 27q5 6 11 1q0 -8 7 -12z', c) + path('M-31 -30l10 2M-31 -24l10 1', 'none', 2.6) + path('M19 -47q16 7 13 27q-5 6 -11 1q0 -8 -7 -12z', c) + path('M31 -30l-10 2M31 -24l-10 1', 'none', 2.6)
      + path('M-20 -14q-3 -36 20 -36t20 36q-20 6 -40 0z', '#fff') + path('M-14 -46q-3 12 -2 28M14 -46q3 12 2 28', 'none', 3.4) + path('M-7 -34q3 -5 7 0t7 0M-6 -26q3 -4 6 0t6 0', 'none', 2.2)
      + tuft(-112, 34, O, -1) + tuft(112, 34, B) + tuft(-88, 38, B, -1) + tuft(88, 38, R) + tuft(-64, 41, R, -1) + tuft(64, 41, O) + tuft(-42, 43, O, -1) + tuft(42, 43, B) + tuft(-6, 46, B) + tuft(20, 45, O) + tuft(-20, 48, R, -1)
      + path('M-26 -72q0 -21 26 -21t26 21q3 27 -26 27t-26 -27z', c) + path('M-13 -91q-1 -12 9 -14q-1 6 4 9q3 -8 12 -7q-3 5 1 12q-13 -5 -26 0z', B, 1.8)
      + oval(-8, -80, 7.4, 8.4, '#fff', 1.8) + oval(8, -80, 7.4, 8.4, '#fff', 1.8) + dot(-6.5, -79, 3) + dot(6.5, -79, 3) + path('M-17 -91q7 -5 12 -1M17 -91q-7 -5 -12 -1', 'none', 3) + oval(0, -72, 4, 3, O, 1.5)
      + path('M-17 -67q17 7 34 0q0 18 -17 18t-17 -18z', '#8f2b2b', 1.8) + path('M-13 -65q13 5 26 0l-1 4q-12 4 -24 0z', '#fff', 1.2) + path('M-8 -52q8 -9 16 0q-8 4 -16 0z', '#ef8791', 1.4)
      + oval(29, -50, 7, 9, '#2f7fe0', 1.8) + oval(30, -62, 6.5, 6.5, '#2f7fe0', 1.8) + dot(28, -63, 1.5) + dot(33, -63, 1.5) + path('M28 -60h6l-3 5z', '#f6cf45', 1.4) + path('M28 -68l1 -5l3 3l3 -3v5', '#8a5530', 1.5)
  },
}
// ---- things to look for: centre at 0,0, about 34 wide
const THING = {
  pencil: () => path('M-16 5L8 -9l5 8L-11 13l-7 1z', '#f2c23c') + path('M8 -9l5 -3q4 2 5 8l-5 3z', '#e88ab0') + path('M-16 5l5 8', 'none', 1.6),
  key: () => path('M-16 0a8 8 0 1 1 15 -3h16v7h-4v5h-5v-5h-7a8 8 0 0 1 -15 -4z', '#e5b93c') + oval(-9, 0, 2.6, 2.6, '#fff', 1.8),
  star: () => path('M0 -16l5 10l11 1l-8 8l2 11l-10 -5l-10 5l2 -11l-8 -8l11 -1z', '#f6cf45'),
  spoon: () => path('M2 3L14 15q4 0 3 -4L6 -1z', '#c9d2da') + oval(-5, -7, 10, 7.5, '#c9d2da'),
  book: () => path('M-17 -9q9 -5 17 0q8 -5 17 0v19q-9 -5 -17 0q-8 -5 -17 0z', '#fff') + path('M0 -9v19M-13 -4q5 -2 9 0M4 -4q5 -2 9 0M-13 1q5 -2 9 0M4 1q5 -2 9 0', 'none', 1.5),
  mug: () => path('M8 -7q10 -1 9 7t-10 6', 'none', 3) + path('M-12 -11h21v20q0 4 -4 4h-13q-4 0 -4 -4z', '#6fb3d9') + path('M-12 -5h21', 'none', 1.8),
  sock: () => path('M-6 -16h13v15q9 4 9 11q0 5 -6 5h-15q-3 0 -2 -8z', '#e05a4f') + path('M-6 -10h13', 'none', 1.8),
  heart: () => path('M0 14q-17 -11 -16 -20q2 -9 10 -8q5 1 6 6q1 -5 6 -6q8 -1 10 8q1 9 -16 20z', '#e2546a'),
  candle: () => box(-6, -6, 12, 21, '#f3e3f7', 2) + path('M0 -7v-3', 'none', 2) + path('M0 -21q7 8 0 12q-7 -4 0 -12z', '#f6a93a', 1.8),
  ring: () => path('M-11 5a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M-7 5a7 7 0 1 1 14 0a7 7 0 1 1 -14 0', '#f0c541') + path('M-6 -8l2 -7h8l2 7l-6 5z', '#8fd4ea'),
  fish: () => path('M-15 0q12 -13 24 -1l8 -7v16l-8 -7q-12 12 -24 -1z', '#ef8a3c') + dot(-8, -2, 1.8) + path('M-2 -6q4 6 0 12', 'none', 1.5),
  bulb: () => path('M-5 7q0 -4 -4 -8q-4 -14 9 -15q13 1 9 15q-4 4 -4 8z', '#fbe58a') + box(-5, 7, 10, 8, '#c9d2da', 2) + path('M-5 11h10', 'none', 1.5),
  button: () => oval(0, 0, 14, 14, '#36a5a5') + oval(0, 0, 9.5, 9.5, '#36a5a5', 1.4) + dot(-3, -3, 1.8) + dot(3, -3, 1.8) + dot(-3, 3, 1.8) + dot(3, 3, 1.8),
  scissors: () => path('M-14 -15L6 6M12 -15L-7 6', 'none', 4) + oval(-9, 10, 5.5, 5.5, '#e05a4f') + oval(8, 10, 5.5, 5.5, '#e05a4f'),
  brush: () => path('M-16 10L4 -8l5 5L-12 15q-5 0 -4 -5z', '#b98352') + path('M4 -8q3 -8 13 -9q0 10 -8 14z', '#3f86c6'),
  moon: () => path('M5 -15a15 15 0 1 0 9 22a13 13 0 0 1 -9 -22z', '#f6e08a'),
}
export const thingSvg = (k, color = true) => { col = color; return THING[k]() }
export const heroSvg = (k, color = true) => { col = color; return HERO[k]() }

// ---- what stands in each place. [drawing, how often]; feet at 0,0
const tree = (c = '#6fae5c') => box(-7, -40, 14, 40, '#a4713f') + path('M-34 -48q-12 -22 8 -33q2 -26 27 -24q27 -4 29 23q18 10 7 32q-15 16 -35 9q-22 8 -36 -7z', c) + path('M-14 -72q6 -7 12 0M6 -58q6 -7 12 0M8 -88q5 -6 10 0', 'none', 1.8)
const pine = snow => box(-5, -14, 10, 14, '#a4713f') + path('M-31 -14L0 -52L31 -14z', '#4f8f63') + path('M-25 -38L0 -74L25 -38z', '#4f8f63') + path('M-18 -62L0 -100L18 -62z', '#4f8f63') + (snow ? path('M-10 -79L0 -100L10 -79q-5 6 -10 0q-5 6 -10 0z', '#fff', 1.6) : '')
const bush = c => path('M-32 0q-10 -22 8 -26q6 -18 24 -14q20 -5 25 14q17 4 8 26z', c || '#7fbb62') + path('M-14 -18q5 -6 10 0M8 -24q5 -6 10 0', 'none', 1.6)
const flowers = c => path('M-10 0q-2 -10 -5 -16M4 0q0 -12 3 -22M-18 -2q5 -6 12 0', 'none', 2) + oval(-15, -19, 6, 6, c, 1.6) + oval(7, -26, 7, 7, c, 1.6) + dot(-15, -19, 1.8) + dot(7, -26, 2)
const crate = (c, r) => box(-24, -26, 48, 26, '#d7a567') + path('M-24 -13h48', 'none', 1.8) + [-16, -5, 6, 17].map(x => oval(x, -30, 6.5, 6.5, c, 1.7)).join('') + (r || '')
const umbrella = (a, b) => path('M0 0V-96', 'none', 4) + path('M-46 -72q4 -38 46 -42q42 4 46 42q-11 -8 -23 0q-11 -8 -23 0q-12 -8 -23 0q-12 -8 -23 0z', a) + path('M-23 -72q2 -30 23 -42q21 12 23 42q-11 -8 -23 0q-12 -8 -23 0z', b)
const SCENE = {
  snow: { sky: '#dcecf7', ground: '#f4f9fd', big: [() => pine(1), () => oval(0, -20, 26, 22, '#fff') + oval(0, -52, 18, 16, '#fff') + oval(0, -78, 13, 12, '#fff') + dot(-4, -80) + dot(4, -80) + path('M0 -76l13 3l-13 2z', '#f08b34', 1.6) + path('M-17 -54l-18 -11M17 -54l18 -9', 'none', 2.6) + path('M-14 -88h28M-9 -88v-16h18v16', '#4b4a50', 2.4) + dot(0, -55) + dot(0, -46),
    () => path('M-40 0q-2 -58 40 -58t40 58z', '#fff') + path('M-14 0q0 -25 14 -25t14 25z', '#9fc4de') + path('M-38 -18h22M16 -18h22M-31 -36h62M-20 -50h40M-10 -58v8M10 -58v8M-24 -36v-13M0 -50v14M22 -36v-13M-32 -18v-17M30 -18v-17', 'none', 1.6)],
    small: [() => path('M-28 -6h50q9 -1 7 -10M-22 -6v-9M14 -6v-9', 'none', 3) + box(-28, -20, 46, 6, '#d9544d'), () => [-11, 0, 11].map(x => oval(x, -8, 8, 8, '#fff')).join('') + oval(-5, -21, 8, 8, '#fff') + oval(6, -21, 8, 8, '#fff'), () => bush('#e9f2f8')] },
  park: { sky: '#d9eefb', ground: '#d5ebba', big: [() => tree(), () => tree('#94bf4f'), () => path('M-38 0V-34M38 0V-34M-38 -46V-56M38 -46V-56', 'none', 4) + box(-44, -34, 88, 9, '#b98352') + box(-44, -58, 88, 10, '#b98352') + box(-44, -46, 88, 9, '#b98352'), () => path('M-24 0L-8 -92M24 0L8 -92M-8 -92h16', 'none', 4) + path('M-20 0q-4 -20 -34 -20', 'none', 0) + path('M8 -84Q18 -30 52 -10v9Q8 -8 -4 -80z', '#e05a4f') + path('M-19 -24h38M-16 -44h32M-12 -64h24', 'none', 3)],
    small: [() => bush(), () => flowers('#e88ab0'), () => flowers('#f6cf45'), () => oval(0, -12, 12, 12, '#fff') + path('M-12 -12q12 -10 24 0M0 -24q-8 12 0 24', 'none', 1.8), () => box(-24, -26, 48, 20, '#f2e2c4') + path('M-24 -16h48M-8 -26v20M8 -26v20', 'none', 1.6)] },
  beach: { sky: '#bfe6f4', ground: '#f6e3b4', big: [() => umbrella('#e05a4f', '#fff'), () => umbrella('#3f86c6', '#f6cf45'), () => path('M-4 0q-6 -52 6 -84q6 2 8 0q-8 34 0 84z', '#b98352') + path('M6 -84q-32 -16 -42 8q18 -8 40 -3q-24 4 -26 24q14 -16 30 -22q2 20 16 26q0 -18 -12 -28q18 2 26 18q2 -26 -32 -23z', '#5fa85a'), () => path('M-38 0V-34h9v8h9v-8h9v8h7v-26h8v7h8v-7h8v26h7v-8h9v8h9v-8h-7v34z', '#eccb82') + path('M-8 0q0 -17 8 -17t8 17z', '#a87f3d') + path('M0 -52v-18l15 6l-15 6', '#e05a4f')],
    small: [() => path('M-14 -20h28l-4 20h-20z', '#e05a4f') + path('M-14 -20q14 -20 28 0', 'none', 2.4), () => box(-34, -9, 68, 11, '#8fd0c2', 4) + path('M-20 -9v11M-8 -9v11M8 -9v11M20 -9v11', 'none', 2), () => path('M0 -24l6 8l10 1l-6 8l2 9l-12 -3l-12 3l2 -9l-6 -8l10 -1z', '#f0a53a'), () => oval(0, -11, 15, 10, '#e2604a') + path('M-14 -14q-12 -4 -10 -13M14 -14q12 -4 10 -13M-10 -3l-7 6M10 -3l7 6', 'none', 2.6) + dot(-4, -19) + dot(4, -19), () => path('M-17 -2q0 -20 17 -22q17 2 17 22zM0 -24v22M-9 -20q2 10 2 18M9 -20q-2 10 -2 18', '#f7c9b4')] },
  camp: { sky: '#cfe3f2', ground: '#cfe0ad', big: [() => pine(0), () => path('M-48 0L0 -68L48 0z', '#ef8a3c') + path('M-14 0L0 -46L14 0z', '#7b4a25') + path('M0 -68V-46', 'none', 2), () => path('M-46 0L-4 -60L46 0z', '#4aa56b') + path('M-14 0L-4 -40L12 0z', '#275c3b'), () => tree('#7aa84f')],
    small: [() => path('M-22 -3l40 -9M22 -3l-40 -9', 'none', 7) + path('M0 -48q20 20 11 34q-11 9 -22 0q-9 -12 2 -18q1 6 5 5q-3 -11 4 -21z', '#f59a23') + path('M0 -28q8 8 3 15q-4 3 -8 -1q-2 -6 5 -14z', '#fbe58a', 1.6), () => path('M-22 0v-8q0 -9 22 -9t22 9v8z', '#a4713f') + oval(0, -14, 21, 7, '#e2bd8b') + oval(0, -14, 11, 3.5, 'none', 1.5), () => box(-15, -34, 30, 34, '#3f86c6', 8) + box(-11, -19, 22, 15, '#7fb2df', 4) + path('M-7 -34q7 -11 14 0', 'none', 2.6), () => bush('#7fae5b'), () => path('M-7 0v-9h14v9zM-12 -9q0 -15 12 -15t12 15z', '#e05a4f') + oval(-5, -15, 2.5, 2.5, '#fff', 1.2) + oval(4, -18, 2.5, 2.5, '#fff', 1.2)] },
  farm: { sky: '#d6ecf9', ground: '#dfe6a6', big: [() => box(-42, -52, 84, 52, '#cf5145', 0) + path('M-48 -50L-30 -84L0 -100L30 -84L48 -50z', '#cf5145') + box(-15, -34, 30, 34, '#fff', 0) + path('M-15 -34l30 34M15 -34l-30 34', 'none', 2) + box(-9, -78, 18, 15, '#fff', 0), () => tree('#7fb356'), () => path('M0 0V-88M-32 -62H32', 'none', 5) + path('M-24 -64h48l-4 34h-40z', '#6d7f94') + oval(0, -80, 13, 12, '#f1d98c') + oval(0, -90, 23, 5, '#d9a94c') + path('M-11 -91q0 -14 11 -14t11 14z', '#d9a94c') + dot(-4, -81) + dot(4, -81) + path('M-5 -75q5 4 10 0', 'none', 1.6), () => path('M-34 0V-24a22 22 0 0 1 44 0V0z', '#ecc75c') + path('M-22 -8a11 11 0 1 1 22 -12M-34 -12h44', 'none', 1.6) + path('M14 0v-18h30v18z', '#ecc75c')],
    small: [() => path('M-34 0V-28M-12 0V-28M12 0V-28M34 0V-28M-38 -20h76M-38 -10h76', 'none', 3.4), () => [-20, 0, 20].map(x => oval(x, -12, 10, 10, '#ef8a24')).join('') + path('M-20 -22v-5M0 -22v-5M20 -22v-5', 'none', 3), () => oval(0, -13, 15, 11, '#fff') + oval(13, -26, 7, 7, '#fff') + path('M19 -27l8 2l-8 3z', '#f0a53a', 1.5) + dot(15, -28, 1.5) + path('M9 -33q2 -6 5 -1q3 -4 5 1', '#e05a4f', 1.5) + path('M-3 -2v3M4 -2v3', 'none', 2), () => flowers('#f6cf45'), () => crate('#d8433f')] },
  market: { sky: '#f8e8d5', ground: '#efd9bd', big: [() => box(-44, -34, 88, 34, '#d7a567') + path('M-40 -34V-84M40 -34V-84', 'none', 4) + path('M-48 -76l6 -22h84l6 22z', '#e05a4f') + path('M-29 -76l3 -22M-10 -76l1 -22M10 -76l-1 -22M29 -76l-3 -22', 'none', 2) + [-30, -10, 10, 30].map(x => oval(x, -40, 8, 8, '#f0b93a', 1.7)).join(''), () => box(-44, -34, 88, 34, '#d7a567') + path('M-40 -34V-84M40 -34V-84', 'none', 4) + path('M-48 -76l6 -22h84l6 22z', '#4aa56b') + path('M-29 -76l3 -22M-10 -76l1 -22M10 -76l-1 -22M29 -76l-3 -22', 'none', 2) + [-30, -10, 10, 30].map(x => path(`M${x - 8} -34q0 -14 8 -14t8 14z`, '#e88ab0', 1.7)).join(''), () => path('M0 0V-88', 'none', 5) + oval(0, -92, 11, 13, '#fbe58a') + box(-12, -6, 24, 6, '#6d7f94')],
    small: [() => crate('#d8433f'), () => crate('#7fbb62'), () => crate('#ef8a24'), () => path('M-20 -20h40l-6 20h-28z', '#e2bd8b') + path('M-20 -20q20 -24 40 0', 'none', 2.6) + path('M-14 -12h28', 'none', 1.6), () => flowers('#e05a4f'), () => path('M-24 -24h42l-6 16h-30zM18 -24l9 -8', '#c9d2da') + oval(-14, -3, 4.5, 4.5, '#4b4a50') + oval(8, -3, 4.5, 4.5, '#4b4a50')] },
}
export const placeOf = day => PLACES[(day - 1) % PLACES.length]
/** The picture of one day: { svg, hero:{x,y,r}, things:[{k,x,y,r}], place }. svg is the inside of an <svg viewBox="0 0 W H">. */
export function scene(day, hero = 'capy', color = true) {
  col = color
  const R0 = rng((hero === 'capy' ? 7919 : 104729) * (day + 11)), R = () => R0()
  R.int = m => Math.floor(R0() * m); R.pick = a => a[R.int(a.length)]
  const place = placeOf(hero === 'capy' ? day : day + 2), S = SCENE[place]
  const cols = 10, rows = 12, top = 140, dx = W / cols, dy = (H - top - 12) / (rows - .65), spots = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) spots.push({ r, c, x: (c + .5 + (r % 2 ? .22 : -.22)) * dx + (R() - .5) * 20, y: top + r * dy + (R() - .5) * 16 })
  // the hero: never at the edge, never in the first two rows
  const ok = spots.filter(p => p.r > 2 && p.r < rows - 1 && p.c > 0 && p.c < cols - 1), at = R.pick(ok)
  const things = THINGS.filter(k => place !== 'beach' || k !== 'star'); for (let i = things.length - 1; i > 0; i--) { const j = R.int(i + 1);[things[i], things[j]] = [things[j], things[i]] }
  const items = [], over = []
  for (const p of spots) {
    if (p === at) { items.push({ y: p.y, s: put(p.x, p.y, .84, HERO[hero](), R() < .5) }); continue }
    const near = Math.abs(p.r - at.r) <= 1 && Math.abs(p.c - at.c) <= 1, t = R()
    if (t < .17 && !(near && p.r > at.r)) { items.push({ y: p.y, s: put(p.x, p.y, .84 + R() * .12, R.pick(S.big)(), R() < .5) }) }
    else if (t < .3) items.push({ y: p.y, s: put(p.x, p.y, .86, R.pick(S.small)(), R() < .5) })
    else items.push({ y: p.y, s: put(p.x, p.y, .76 + R() * .1, animal(R), R() < .5) })
  }
  // eight little things, between the rows, each in another part of the picture
  const found = [], slots = []
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols - 1; c++) slots.push({ r, c })
  for (const k of things.slice(0, 8)) {
    let best = null
    for (let i = 0; i < 40; i++) {
      const q = R.pick(slots), a = spots[q.r * cols + q.c], b = spots[q.r * cols + q.c + 1], x = (a.x + b.x) / 2, y = Math.max(a.y, b.y) - 8
      const far = Math.min(...found.map(o => Math.hypot(o.x - x, o.y - y)), Math.hypot(at.x - x, at.y - 40 - y) * 1.6, 999)
      if (y < H - 24 && (!best || far > best.far)) best = { x, y, far }
    }
    found.push({ k, x: n(best.x), y: n(best.y), r: 30 })
    over.push({ s: put(best.x, best.y, .78, `<g transform="rotate(${R.int(50) - 25})">${THING[k]()}</g>`) })
  }
  items.sort((a, b) => a.y - b.y)
  const sky = box(0, 0, W, H, S.ground, 0, 0) + path(`M0 0H${W}V96Q${W * .75} 62 ${W * .5} 92T0 84z`, S.sky, 2)
    + [140, 460, 760].map((x, i) => put(x + R.int(60), 44 + i * 6, .9, path('M-34 8q-14 -2 -9 -13q5 -8 14 -5q5 -15 21 -11q12 -8 21 5q15 -2 15 11q1 12 -12 13z', '#fff', 1.8))).join('')
  const back = Array.from({ length: 9 }, (_, i) => put(50 + i * 100 + R.int(30), 112 + R.int(16), .8, R.pick(S.big)(), R() < .5)).join('')
  return { svg: `<g stroke-linejoin="round" stroke-linecap="round">${sky}${back}${[...items, ...over].map(i => i.s).join('')}</g>`, hero: { x: n(at.x), y: n(at.y - 46), r: 48 }, things: found, place }
}
