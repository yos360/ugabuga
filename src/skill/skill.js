// Memory test, reaction time test and click speed test (owner, 24.12.2026). The same file runs on thinkabara.com and ugabuga.co.il;
// keep the two copies equal. Plain browser code, no framework. English is the key of every text; `setDict` gives a page its language.
// Everything stays in this browser: the best result, one result a day and the streak. A game, never a medical test.
let DICT = {}
export const setDict = d => { DICT = d || {} }
export const t = (s, v) => String(DICT[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => (v && k in v ? v[k] : m))
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }
const button = (label, fn, cls = 'sk-btn') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b }
const wait = ms => new Promise(r => setTimeout(r, ms))
const get = (k, d) => { try { return JSON.parse(localStorage.getItem('sk-' + k)) ?? d } catch { return d } }
const put = (k, v) => { try { localStorage.setItem('sk-' + k, JSON.stringify(v)) } catch { /* private mode */ } }

// ---------- days, streak, the same puzzle for everyone on one day ----------
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const shift = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
export const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - Date.UTC(2026, 11, 23)) / 864e5) // 24.12.2026 is no. 1
export function seeded(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = (h + 0x6D2B79F5) | 0; let x = Math.imul(h ^ (h >>> 15), h | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
}
/** Days in a row up to today (or up to yesterday, when today was not played yet). */
export function streak(days, today = dayKey()) { let d = days[today] != null ? today : shift(today, -1), n = 0; while (days[d] != null) { n++; d = shift(d, -1) } return n }
/** Keeps the best result ever and the best result of each of the last 40 days. `low`: a smaller number is better. */
export function record(rec, value, low, today = dayKey()) {
  const better = (a, b) => b == null || (low ? a < b : a > b), days = { ...(rec?.days || {}) }, isBest = better(value, rec?.best)
  if (better(value, days[today])) days[today] = value
  for (const k of Object.keys(days).sort().slice(0, -40)) delete days[k]
  return { rec: { best: isBest ? value : rec.best, days }, isBest: isBest && rec?.best != null, first: rec?.best == null }
}

// ---------- the result: number, record, week, share ----------
const beatParam = () => { const n = Number(new URLSearchParams(location.search).get('beat')); return n > 0 && n < 1e5 ? n : null }
export function beatBanner(low, unit) {
  const b = beatParam(); if (!b) return null
  const p = el('p', 'sk-beat', t(low ? '🎯 A friend got {n} {unit}. Can you be faster?' : '🎯 A friend got {n} {unit}. Can you beat it?', { n: b, unit })); return p
}
function week(days, low) {
  const today = dayKey(), list = Array.from({ length: 7 }, (_, i) => shift(today, i - 6)), v = list.map(d => days[d]), have = v.filter(x => x != null)
  if (have.length < 2) return null
  const max = Math.max(...have), min = Math.min(...have), box = el('div', 'sk-week')
  box.setAttribute('role', 'img'); box.setAttribute('aria-label', t('Your last 7 days') + ': ' + list.map((d, i) => (v[i] == null ? '' : v[i])).filter(Boolean).join(', '))
  list.forEach((d, i) => { const c = el('span'), bar = el('i'); if (v[i] != null) { const k = max === min ? 1 : low ? (max - v[i]) / (max - min) : (v[i] - min) / (max - min); bar.style.height = 14 + k * 42 + 'px'; c.append(el('b', '', String(v[i]))) } else bar.className = 'no'; c.append(bar, el('small', '', new Date(d + 'T12:00:00').toLocaleDateString(document.documentElement.lang || 'en', { weekday: 'short' }))); box.append(c) })
  return box
}
export async function share(text, url, b) {
  const full = `${text}\n${url}`
  try { if (/thinkabara/.test(location.hostname)) navigator.sendBeacon('/api/track', JSON.stringify({ e: 'skill-share', p: location.pathname })); else window.gtag?.('event', 'skill_share', { page: location.pathname }) } catch { /* no statistics */ }
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: full }); return } catch (e) { if (e?.name === 'AbortError') return } }
  try { await navigator.clipboard.writeText(full); const old = b.textContent; b.textContent = t('Copied ✓'); setTimeout(() => { b.textContent = old }, 1800) } catch { window.prompt(t('Copy your result'), full) }
}
/** One card for every test. o: { key, value, unit, low, label, lines[], text, again, extra } */
export function result(o) {
  const { rec, isBest, first } = record(get(o.key, null), o.value, o.low); put(o.key, rec)
  const box = el('div', 'sk-result'), days = streak(rec.days), row = el('div', 'sk-row'), beat = beatParam()
  box.setAttribute('role', 'status')
  if (isBest) box.append(el('p', 'sk-new', t('🏆 New personal best!')))
  const big = el('p', 'sk-big', o.big || String(o.value)); if (!o.big) big.append(el('small', '', ' ' + o.unit)); box.append(big)
  if (o.label) box.append(el('p', 'sk-label', o.label))
  for (const l of o.lines || []) box.append(el('p', '', l))
  if (beat) box.append(el('p', 'sk-label', (o.low ? o.value < beat : o.value > beat) ? t('🎉 You beat your friend!') : t('Your friend is still ahead. One more try?')))
  if (!first) box.append(el('p', '', t('Your best: {n} {unit}', { n: rec.best, unit: o.unit })))
  box.append(el('p', '', days > 1 ? t('🔥 {n} days in a row. Come back tomorrow to keep it.', { n: days }) : t('Come back tomorrow and start a streak.')))
  const w = week(rec.days, o.low); if (w) box.append(w)
  const url = location.origin + location.pathname + (o.mode ? `?mode=${o.mode}&beat=${o.value}` : `?beat=${o.value}`)
  const s = button(t('📣 Challenge a friend'), () => share(o.text, url, s), 'sk-btn'), wa = el('a', 'sk-btn sk-wa', 'WhatsApp')
  wa.href = 'https://wa.me/?text=' + encodeURIComponent(`${o.text}\n${url}`); wa.target = '_blank'; wa.rel = 'noopener'
  row.append(button(t('🔁 Again'), o.again, 'sk-btn sk-main'), s, wa); box.append(row)
  if (o.extra) box.append(o.extra)
  return box
}
/** A best result kept by an older version of a page moves in here once. */
export const seedBest = (key, value, days = {}) => { if (value > 0 && !get(key, null)) put(key, { best: value, days }) }
export function tabs(list, now, pick) {
  const box = el('div', 'sk-tabs'); box.setAttribute('role', 'group')
  const paint = v => { for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.v === v)) }
  for (const [v, label] of list) { const b = button(label, () => { paint(v); pick(v) }, 'sk-tab'); b.dataset.v = v; box.append(b) }
  paint(now); return box
}
const modeFrom = (list, d) => { const m = new URLSearchParams(location.search).get('mode'); return list.includes(m) ? m : d }

// ---------- memory: today's grid, squares, order, numbers ----------
/** Level n of the squares game: how big the board is and how many squares light up. */
export const squaresLevel = n => { const cells = n + 2; const side = Math.min(7, cells <= 3 ? 3 : cells <= 6 ? 4 : cells <= 10 ? 5 : cells <= 16 ? 6 : 7); return { side, cells: Math.min(cells, 24) } }
export const pickCells = (side, cells, rnd) => { const all = Array.from({ length: side * side }, (_, i) => i), out = []; while (out.length < cells) out.push(all.splice(Math.floor(rnd() * all.length), 1)[0]); return out }
export function memoryTest(root) {
  const MODES = ['daily', 'squares', 'order', 'numbers']; let mode = modeFrom(MODES, 'daily'), run = 0
  const stage = el('div', 'sk-stage'), info = el('p', 'sk-info'); info.setAttribute('aria-live', 'polite')
  const NAME = { daily: t('📅 Today’s challenge'), squares: t('🟦 Squares'), order: t('🔀 Order'), numbers: t('🔢 Numbers') }
  const HOW = {
    daily: t('The same boards for everyone today. Remember which squares light up, then tap them. Three mistakes end the game.'),
    squares: t('Some squares light up for a moment. Tap them from memory. Every level adds one more. Three mistakes end the game.'),
    order: t('Squares light up one after another. Tap them in the same order. Every round adds one.'),
    numbers: t('A number shows for a moment. Type it from memory. Every round adds a digit.'),
  }
  const banner = beatBanner(false, t('levels')); if (banner) root.append(banner)
  root.append(tabs(MODES.map(m => [m, NAME[m]]), mode, m => { mode = m; intro() }), info, stage)
  function intro() {
    run++; stage.replaceChildren(); info.textContent = HOW[mode]
    const rec = get('mem-' + mode, null), today = rec?.days?.[dayKey()]
    if (mode === 'daily' && today != null) stage.append(el('p', 'sk-label', t('You already played today: level {n}. You can practice in Squares, and a new challenge comes tomorrow.', { n: today })), button(t('Practice in Squares'), () => { mode = 'squares'; for (const b of root.querySelectorAll('.sk-tab')) b.setAttribute('aria-pressed', String(b.dataset.v === mode)); intro() }))
    else stage.append(button(t('Start'), () => ({ daily: () => squares(true), squares: () => squares(false), order, numbers })[mode](), 'sk-btn sk-main sk-go'))
    if (rec?.best != null) stage.append(el('p', '', t('Your best: {n} {unit}', { n: rec.best, unit: t('levels') })))
  }
  const board = (side, onTap) => { const g = el('div', 'sk-grid'); g.style.setProperty('--n', side); const c = Array.from({ length: side * side }, (_, i) => { const b = el('button', 'sk-cell'); b.type = 'button'; b.setAttribute('aria-label', t('Square {n}', { n: i + 1 })); b.addEventListener('pointerdown', e => { e.preventDefault(); onTap(i, b) }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(i, b) } }); return b }); g.append(...c); return [g, c] }
  const label = n => (n >= 12 ? t('Amazing memory') : n >= 9 ? t('Excellent') : n >= 6 ? t('Very good') : n >= 4 ? t('Good start') : t('Warm up and try again'))
  function finish(level, lines = []) {
    const n = Math.max(0, level), m = mode
    if (!n) { info.textContent = t('That was quick. Try again.'); stage.replaceChildren(...lines.map(l => el('p', '', l)), button(t('🔁 Again'), intro, 'sk-btn sk-main')); if (m !== 'daily') return }
    const text = m === 'daily' ? t('🧠 Memory challenge no. {d}: I reached level {n}. How far can you get?', { d: dayNumber(dayKey()), n }) : t('🧠 I reached level {n} in a memory test. How far can you get?', { n })
    info.textContent = NAME[m]; stage.replaceChildren(result({ key: 'mem-' + m, value: n, big: t('Level {n}', { n }), unit: t('levels'), label: label(n), lines, text, mode: m, again: intro }))
  }
  async function squares(daily) {
    const me = ++run; let level = 1, lives = 3
    while (lives > 0 && me === run) {
      const { side, cells } = squaresLevel(level), want = new Set(pickCells(side, cells, daily ? seeded(`mem|${dayKey()}|${level}|${lives}`) : Math.random)), got = new Set(), bad = new Set(); let on = false, done
      const over = new Promise(r => { done = r })
      const [g, c] = board(side, (i, b) => { if (!on || got.has(i) || bad.has(i)) return; if (want.has(i)) { got.add(i); b.classList.add('ok'); if (got.size === want.size) done(true) } else { bad.add(i); b.classList.add('no'); if (bad.size >= 3) done(false) } })
      stage.replaceChildren(g); info.textContent = t('Level {n}', { n: level }) + ' · ' + '❤️'.repeat(lives) + ' · ' + t('Look…')
      await wait(700); if (me !== run) return; want.forEach(i => c[i].classList.add('lit')); await wait(900 + cells * 90); if (me !== run) return
      want.forEach(i => c[i].classList.remove('lit')); on = true; info.textContent = t('Level {n}', { n: level }) + ' · ' + '❤️'.repeat(lives) + ' · ' + t('Your turn: tap {n} squares', { n: cells })
      const ok = await over; if (me !== run) return; on = false
      if (ok) level++; else { lives--; want.forEach(i => { if (!got.has(i)) c[i].classList.add('lit') }); info.textContent = t('Here they were.') }
      await wait(ok ? 550 : 1500)
    }
    if (me === run) finish(level - 1)
  }
  async function order() {
    const me = ++run, seq = []; let pos = 0, on = false, done
    const [g, c] = board(3, (i, b) => { if (!on) return; b.classList.add(i === seq[pos] ? 'ok' : 'no'); setTimeout(() => b.classList.remove('ok'), 180); if (i !== seq[pos]) return done(false); if (++pos === seq.length) done(true) })
    stage.replaceChildren(g)
    for (;;) {
      let n; do n = Math.floor(Math.random() * 9); while (n === seq.at(-1)); seq.push(n); info.textContent = t('Level {n}', { n: seq.length }) + ' · ' + t('Look…')
      await wait(650); for (const i of seq) { if (me !== run) return; c[i].classList.add('lit'); await wait(Math.max(240, 430 - seq.length * 10)); c[i].classList.remove('lit'); await wait(130) }
      if (me !== run) return; pos = 0; on = true; info.textContent = t('Level {n}', { n: seq.length }) + ' · ' + t('Your turn: same order')
      const ok = await new Promise(r => { done = r }); on = false; if (me !== run) return
      if (!ok) { c[seq[pos]].classList.add('lit'); await wait(1100); if (me === run) finish(seq.length - 1); return }
      await wait(350)
    }
  }
  async function numbers() {
    const me = ++run
    for (let n = 1; ; n++) {
      const num = String(1 + Math.floor(Math.random() * 9)) + Array.from({ length: n - 1 }, () => Math.floor(Math.random() * 10)).join('')
      const big = el('p', 'sk-num', num); big.dir = 'ltr'; stage.replaceChildren(big); info.textContent = t('Level {n}', { n }) + ' · ' + t('Remember this number')
      await wait(1000 + n * 650); if (me !== run) return
      const f = el('form', 'sk-row'), i = el('input', 'sk-in'); i.inputMode = 'numeric'; i.autocomplete = 'off'; i.dir = 'ltr'; i.setAttribute('aria-label', t('What was the number?')); const b = el('button', 'sk-btn sk-main', t('Check')); f.append(i, b); stage.replaceChildren(f); info.textContent = t('What was the number?'); i.focus()
      const a = await new Promise(r => f.addEventListener('submit', e => { e.preventDefault(); const v = i.value.replace(/\D/g, ''); if (v) r(v) })); if (me !== run) return
      if (a !== num) return finish(n - 1, [t('The number was {n}', { n: num }), t('You typed {n}', { n: a })])
    }
  }
  intro()
}

// ---------- reaction time: colour, sound, do not touch red ----------
export const reactionLabel = ms => (ms < 180 ? t('Exceptional') : ms < 220 ? t('Very fast') : ms < 270 ? t('Average') : ms < 350 ? t('A bit slow') : t('Slow'))
export const mean = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length)
export function reactionTest(root) {
  const MODES = ['color', 'sound', 'red']; let mode = modeFrom(MODES, 'color'), state = 'idle', times = [], timer = 0, t0 = 0, left = 0, slips = 0, ctx = null
  const banner = beatBanner(true, t('ms')), pad = el('button', 'sk-pad'), chips = el('p', 'sk-chips'), after = el('div'); pad.type = 'button'; pad.setAttribute('aria-live', 'polite')
  const HOW = { color: t('When the box turns green, press as fast as you can. Five tries.'), sound: t('Close your eyes if you like. When you hear the beep, press. Five tries.'), red: t('Press only on green. On red, keep still. Twelve signals.') }
  if (banner) root.append(banner)
  root.append(tabs([['color', t('🟢 Color')], ['sound', t('🔔 Sound')], ['red', t('🔴 Don’t touch red')]], mode, m => { mode = m; reset() }), pad, chips, after)
  const show = (s, big, small) => { state = s; pad.dataset.s = s; pad.replaceChildren(el('b', '', big), el('span', '', small || '')) }
  const paint = () => { chips.textContent = times.map(x => x + ' ' + t('ms')).join(' · ') }
  function reset() { clearTimeout(timer); times = []; slips = 0; left = 12; after.replaceChildren(); paint(); show('idle', t('Press to start'), HOW[mode]) }
  function beep() { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .18) }
  function arm() {
    show('wait', mode === 'sound' ? t('Listen…') : t('Wait for green…'), mode === 'red' ? t('{n} signals left', { n: left }) : t('Try {a} of {b}', { a: times.length + 1, b: 5 }))
    const red = mode === 'red' && Math.random() < .35 && left > 1
    timer = setTimeout(() => {
      left--
      if (red) { show('red', t('Red! Don’t press'), ''); timer = setTimeout(next, 1100); return }
      if (mode === 'sound') { state = 'go'; beep(); t0 = performance.now(); return }
      show('go', t('NOW!'), ''); requestAnimationFrame(() => { t0 = performance.now() }); t0 = performance.now()
    }, mode === 'red' ? 800 + Math.random() * 1900 : 1500 + Math.random() * 3300)
  }
  const next = () => ((mode === 'red' ? left <= 0 : times.length >= 5) ? end() : arm())
  function end() {
    if (!times.length) return reset()
    const v = mean(times); show('done', `${v} ${t('ms')}`, t('Your average'))
    after.replaceChildren(result({ key: 'rt-' + mode, value: v, unit: t('ms'), low: true, label: mode === 'color' ? reactionLabel(v) : '', lines: [t('Fastest try: {n} ms', { n: Math.min(...times) }), ...(mode === 'red' ? [slips ? t('Pressed on red: {n}', { n: slips }) : t('You never pressed on red. Well done!')] : [])], text: t('⚡ My reaction time is {n} ms. Are you faster?', { n: v }), mode, again: () => { reset(); press() } }))
  }
  function press() {
    if (state === 'idle') { if (mode === 'sound') { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume() } return arm() }
    if (state === 'wait') { clearTimeout(timer); show('early', t('Too soon!'), t('Press to try this one again.')); return }
    if (state === 'red') { slips++; clearTimeout(timer); show('early', t('That was red'), t('Press to go on.')); return }
    if (state === 'early' || state === 'shown') return next()
    if (state !== 'go') return
    const ms = Math.round(performance.now() - t0); times.push(ms); paint()
    if (mode === 'red') { show('shown', ms + ' ' + t('ms'), ''); state = 'busy'; timer = setTimeout(next, 500); return }
    if (times.length < 5) show('shown', ms + ' ' + t('ms'), t('Press for the next try.')); else end()
  }
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.focus({ preventScroll: true }); press() })
  pad.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press() } })
  reset()
}

// ---------- clicks per second: mouse or finger, and the space bar ----------
export const cpsLabel = c => (c >= 12 ? t('Lightning') : c >= 9 ? t('Very fast') : c >= 6 ? t('Fast') : c >= 4 ? t('Average') : t('Relaxed'))
export function clickTest(root) {
  const MODES = ['click', 'space']; let mode = modeFrom(MODES, 'click'), secs = 5, n = 0, t0 = 0, state = 'idle', tick = 0
  const banner = beatBanner(false, 'CPS'), pad = el('button', 'sk-pad sk-click'), after = el('div'); pad.type = 'button'; if (banner) root.append(banner)
  root.append(tabs([['click', t('🖱️ Clicks')], ['space', t('⌨️ Space bar')]], mode, m => { mode = m; reset() }), tabs([['5', t('{n} seconds', { n: 5 })], ['10', t('{n} seconds', { n: 10 })], ['30', t('{n} seconds', { n: 30 })]], '5', v => { secs = +v; reset() }), pad, after)
  const show = (big, small) => pad.replaceChildren(el('b', '', big), el('span', '', small))
  function reset() { clearInterval(tick); state = 'idle'; n = 0; pad.dataset.s = 'idle'; after.replaceChildren(); show(mode === 'space' ? t('Press the space bar to start') : t('Click here to start'), t('The clock starts with your first press.')) }
  function end() {
    clearInterval(tick); state = 'rest'; pad.dataset.s = 'done'; const v = Math.round(n / secs * 10) / 10; show(`${v} CPS`, t('{n} presses in {s} seconds', { n, s: secs }))
    after.replaceChildren(result({ key: `cps-${mode}-${secs}`, value: v, unit: 'CPS', label: cpsLabel(v), lines: [t('{n} presses in {s} seconds', { n, s: secs })], text: mode === 'space' ? t('⌨️ I hit the space bar {n} times a second. Can you beat me?', { n: v }) : t('🖱️ I click {n} times a second. Can you beat me?', { n: v }), mode, again: reset }))
    setTimeout(() => { if (state === 'rest') state = 'done' }, 900) // presses that come a moment late must not start a new round
  }
  function hit() {
    if (state === 'rest') return; if (state === 'done') return reset()
    if (state === 'idle') { state = 'on'; pad.dataset.s = 'go'; t0 = performance.now(); tick = setInterval(() => { const left = secs - (performance.now() - t0) / 1000; if (left <= 0) end(); else show(String(n), t('{n} seconds left', { n: left.toFixed(1) })) }, 50) }
    if (performance.now() - t0 < secs * 1000) { n++; pad.classList.toggle('sk-hit') }
  }
  pad.addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'click') hit() })
  addEventListener('keydown', e => { if (mode !== 'space' || e.code !== 'Space' || !root.isConnected || e.target.closest?.('input,textarea,select,.sk-tab,.sk-result')) return; e.preventDefault(); if (!e.repeat) hit() })
  addEventListener('keyup', e => { if (mode === 'space' && e.code === 'Space' && root.contains(e.target)) e.preventDefault() })
  reset()
}
export const TESTS = { memory: memoryTest, reaction: reactionTest, cps: clickTest }
