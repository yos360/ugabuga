// The game around the picture of src/find/find.js. Same file on both sites; every text comes from the page (`t`).
import { scene, thingSvg, heroSvg, dayNo, W, H } from './find.js'
const KEY = 'find-hero'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private window */ } }
const today = (tz) => new Intl.DateTimeFormat('en-CA', tz ? { timeZone: tz } : {}).format(new Date())
const small = (inner, box) => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`
const icon = (k, color) => small(thingSvg(k, color), '-20 -24 40 46')
export function mount(root, { hero, t, url, tz, rtl = false, share, track = () => {} }) {
  const last = Math.max(1, dayNo(today(tz))), ask = +(new URLSearchParams(location.search).get('d') || 0)
  let day = ask >= 1 && ask <= last ? ask : last, sc, found, start = 0, timer = 0, over = false
  root.classList.add('fd'); root.dir = rtl ? 'rtl' : 'ltr'
  root.innerHTML = `<div class="fd-bar no-print"><button type="button" class="fd-b" data-a="prev"></button><b class="fd-t"></b><button type="button" class="fd-b" data-a="next"></button></div>
    <div class="fd-goal no-print"><span class="fd-who">${small(heroSvg(hero), '-42 -124 84 132')}</span><p>${t.goal}</p><span class="fd-clock" aria-hidden="true">0:00</span></div>
    <div class="fd-pic no-print" role="group" aria-label="${t.alt}"></div>
    <p class="fd-msg no-print" role="status"></p>
    <ul class="fd-list no-print" aria-label="${t.listLabel}"></ul>
    <div class="fd-acts no-print"><button type="button" class="fd-b fd-main" data-a="print">${t.print}</button><button type="button" class="fd-b" data-a="color">${t.printColor}</button><button type="button" class="fd-b" data-a="share">${t.share}</button><button type="button" class="fd-b" data-a="show">${t.show}</button>${t.printKey ? `<button type="button" class="fd-b" data-a="key">${t.printKey}</button>` : ''}</div>
    <div class="fd-sheet"></div>`
  const $ = q => root.querySelector(q), msg = s => { $('.fd-msg').textContent = s }
  const clock = () => { const s = start ? Math.floor((Date.now() - start) / 1000) : 0; $('.fd-clock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); return s }
  const ring = (p, c, extra = '') => $('.fd-pic svg').insertAdjacentHTML('beforeend', `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="none" stroke="#fff" stroke-width="11"/><circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="none" stroke="${c}" stroke-width="6" ${extra}/>`)
  const list = () => { $('.fd-list').innerHTML = sc.things.map(o => `<li class="${found.has(o.k) ? 'on' : ''}">${icon(o.k, true)}<span>${t.things[o.k]}</span></li>`).join('') }
  function open(d) {
    day = d; sc = scene(day, hero, true); found = new Set(); start = 0; over = false; clearInterval(timer); clock()
    $('.fd-t').textContent = t.day.replace('{n}', day) + ' · ' + t.places[sc.place]
    $('[data-a=prev]').textContent = t.prev; $('[data-a=next]').textContent = t.next
    $('[data-a=prev]').disabled = day <= 1; $('[data-a=next]').disabled = day >= last
    $('.fd-pic').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t.alt}">${sc.svg}</svg>`; list(); msg(t.start)
  }
  $('.fd-pic').addEventListener('click', e => {
    if (over && found.size === sc.things.length) return
    const b = $('.fd-pic svg').getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height, near = Math.max(1, 11 / (b.width / W) / 30)
    if (!start) { start = Date.now(); timer = setInterval(clock, 500); track('find-start') }
    const o = sc.things.find(q => !found.has(q.k) && Math.hypot(q.x - x, q.y - y) < q.r * near)
    if (!over && Math.hypot(sc.hero.x - x, (sc.hero.y - y) * .8) < sc.hero.r) {
      over = true; const s = Math.max(1, clock()); clearInterval(timer); ring(sc.hero, '#d9364f'); track('find-done')
      const st = load(); st[hero + day] = Math.min(s, st[hero + day] || 1e9); save(st)
      msg(t.win.replace('{s}', s) + ' ' + (found.size < 8 ? t.more : ''))
    } else if (o) { found.add(o.k); ring(o, '#11806b'); list(); msg(found.size === 8 ? t.all : t.got.replace('{x}', t.things[o.k]).replace('{n}', 8 - found.size)) }
    else msg(t.miss[Math.floor(Math.random() * t.miss.length)])
  })
  function fill(color, key) {
    const p = scene(day, hero, color), at = (o, w) => `<circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="none" stroke="#fff" stroke-width="${w + 7}"/><circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="none" stroke="#c4122f" stroke-width="${w}"/>`
    $('.fd-sheet').innerHTML = `<div class="fd-h"><span>${small(heroSvg(hero, color), '-42 -124 84 132')}</span><div><h2>${t.sheetTitle}${key ? ' · ' + t.keyTitle : ''}</h2><p>${key ? t.keySub : t.sheetSub}</p></div>${key ? '' : `<p class="fd-name">${t.name}</p>`}</div>
      <svg class="fd-big" viewBox="0 0 ${W} ${H}">${p.svg}${key ? at(p.hero, 10) + p.things.map(o => at(o, 5)).join('') : ''}</svg><ul>${p.things.map(o => `<li>${icon(o.k, color)}${t.things[o.k]}</li>`).join('')}</ul><p class="fd-foot">${t.day.replace('{n}', day)} · ${t.places[p.place]} · ${url.replace('https://', '')}</p>`
    document.documentElement.classList.add('fd-printing')
    addEventListener('afterprint', () => document.documentElement.classList.remove('fd-printing'), { once: true })
  }
  // Every way of printing this page (its own buttons, the site's print button, Ctrl+P) gives the sheet
  addEventListener('beforeprint', () => { if (root.isConnected && $('.fd-sheet') && !document.documentElement.classList.contains('fd-printing')) fill(false) })
  function print(color, key) { track(key ? 'find-print-key' : color ? 'find-print-color' : 'find-print'); fill(color, key); window.print() }
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return
    if (a === 'prev') open(day - 1); if (a === 'next') open(day + 1)
    if (a === 'print') print(false); if (a === 'color') print(true); if (a === 'key') print(false, true)
    if (a === 'show') { over = true; clearInterval(timer); ring(sc.hero, '#d9364f'); sc.things.forEach(o => { if (!found.has(o.k)) ring(o, '#11806b') }); msg(t.shown); track('find-show') }
    if (a === 'share') { track('find-share'); share(t.shareText.replace('{n}', day), `${url}?d=${day}`, e.target.closest('button')) }
  })
  open(day)
}
