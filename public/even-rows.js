// Card grids always end in a full row (owner, 29.12.2026: "four on top, four below"). Same file on Thinkabara and UGABUGA;
// a change on one side is copied to the other. For a grid of cards that ends with a hole we first look for a column count that
// divides the cards evenly; when there is none (7, 11, 13 cards) the last row's cards grow and fill it. Skip one: data-uneven.
(function () {
  if (window.evenRows || window.__PRERENDER__) return
  var CARD = /card|tile|item|box|link|btn|chip/i, NO = '[data-uneven],[role=grid],[role=table],table,.board,.pad,canvas,svg,.no-even,[contenteditable]'
  function gcd(a, b) { return b ? gcd(b, a % b) : a }
  function shown(e) { return e.nodeType === 1 && getComputedStyle(e).display !== 'none' && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName) && getComputedStyle(e).position !== 'absolute' }
  function clear(g) { if (g._even) { g.style.removeProperty('grid-template-columns'); g._even.forEach(function (k) { k.style.removeProperty('grid-column') }); g._even = null } }
  function fix(g) {
    clear(g)
    var cs = getComputedStyle(g); if (cs.display !== 'grid' || cs.gridAutoFlow.indexOf('column') >= 0) return
    var tr = cs.gridTemplateColumns.split(' '), c = tr.length, w = parseFloat(tr[0]); if (c < 2 || c > 10 || w < 96) return
    for (var i = 1; i < c; i++) if (Math.abs(parseFloat(tr[i]) - w) > 2) return
    var k = [].filter.call(g.children, shown), n = k.length; if (n < 3 || n % c === 0 || n < c) return
    var links = 0; for (i = 0; i < n; i++) { if (getComputedStyle(k[i]).gridColumnStart !== 'auto' || getComputedStyle(k[i]).gridColumnEnd !== 'auto') return; if (k[i].tagName === 'A' || k[i].tagName === 'BUTTON' || CARD.test(k[i].className) || k[i].querySelector('a[href]')) links++ }
    if (links < n * .8) return
    var lo = Math.max(2, Math.ceil(c * .6)), best = 0
    for (var d = c; d >= lo; d--) if (n % d === 0) { best = d; break }
    if (best) { g.style.gridTemplateColumns = 'repeat(' + best + ',minmax(0,1fr))'; g._even = []; return }
    // no even split: the column count whose last row is the fullest, and that row fills the width
    var top = -1; for (d = c; d >= lo; d--) { var s = n % d / d; if (s > top + .01) { top = s; best = d } }
    var r = n % best, L = best * r / gcd(best, r); g.style.gridTemplateColumns = 'repeat(' + L + ',minmax(0,1fr))'; g._even = k
    k.forEach(function (e, j) { e.style.gridColumn = 'span ' + (j < n - r ? L / best : L / r) })
  }
  var busy = 0
  function run() { busy = 0; var a = document.querySelectorAll('main ul,main ol,main div,main section,main nav'), l = []; for (var i = 0; i < a.length; i++) if (a[i].childElementCount > 2 && a[i].childElementCount < 200 && !a[i].closest(NO) && getComputedStyle(a[i]).display === 'grid') l.push(a[i]); mo && mo.disconnect(); l.forEach(fix); watch() }
  function soon(t) { if (!busy) busy = setTimeout(run, t === +t ? t : 250) }
  var mo = window.MutationObserver && new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].target.closest && !m[i].target.closest('.game,[class*=board],[class*=game-]')) return soon(400) })
  function watch() { if (mo && document.body) mo.observe(document.querySelector('main') || document.body, { childList: true, subtree: true }) }
  window.evenRows = run; addEventListener('resize', soon); addEventListener('load', run)
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run()
})()
