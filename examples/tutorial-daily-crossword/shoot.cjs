// Real captures of ugabuga.co.il/daily-crossword (src/dailycw). Date pinned to puzzle no. 1 (26.12.2026), so no live puzzle is given away.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const p = await b.newPage({ viewport: { width: 1100, height: 1200 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  p.setDefaultTimeout(5000);
  await p.clock.setFixedTime(new Date('2026-12-26T09:00:00+02:00'));
  // After the opening shot only the reading time before the filming is seeded; the board itself is played for real.
  const boxes = {};
  await p.goto('https://ugabuga.co.il/daily-crossword', { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForSelector('.dcw-grid'); await p.waitForTimeout(1200);
  const shot = async (k) => {
    await p.evaluate(() => { document.activeElement?.blur(); if (!document.getElementById('nt')) { const s = document.createElement('style'); s.id = 'nt'; s.textContent = '*{transition:none!important;animation:none!important}'; document.head.append(s) }
      for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.querySelector('.dcw')) e.style.visibility = 'hidden' } });
    await p.mouse.move(2, 2); await p.waitForTimeout(80);
    await p.locator('.dcw').screenshot({ path: `img/${k}.png` });
    boxes[k] = await p.evaluate(() => { const S = document.querySelector('.dcw'), o = S.getBoundingClientRect(), r = (e) => { const q = e.getBoundingClientRect(); return [q.x - o.x, q.y - o.y, q.width, q.height].map(Math.round) };
      return { size: r(S), els: [...S.querySelectorAll('.dcw-tabs button,.dcw-board,.dcw-top,.dcw-time,.dcw-grid,.dcw-clue,.dcw-keys,.dcw-note,.dcw-row>*,.dcw-lists,.dcw-lists li button,.dcw-win,.dcw-pick,.dcw-chips button,.dcw-go,.dcw-mine')].map((e) => [e.className + '|' + (e.innerText || '').slice(0, 26).replace(/\n/g, ' '), ...r(e)]) } });
  };
  const li = (s) => p.locator('.dcw-lists button', { hasText: s });
  const cell = (r, c) => p.locator(`.dcw-grid button[aria-label^="שורה ${r + 1}, משבצת ${c + 1}"]`);
  const key = (ch) => p.locator('.dcw-keys button', { hasText: ch }).click(); // the page's own keyboard
  const word = async (clue, w) => { await li(clue).click(); for (const ch of w) await key(ch) };
  await p.evaluate(() => { localStorage.setItem('x', '1') });
  await li('ארץ טביליסי').click(); await shot('a0'); // empty board, 0:00
  await p.evaluate(() => { document.documentElement.innerHTML = ''; localStorage.setItem('dcw:p:1:all', JSON.stringify({ v: {}, s: 214, h: 0, d: false })) });
  await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForSelector('.dcw-grid'); await p.waitForTimeout(800);
  await li('רוח חמה').click(); await shot('b0');
  let i = 0; for (const ch of 'חמסינ') { await key(ch); await shot('b' + ++i) }
  await word('חג האסיף', 'סוכות');
  await li('מקפיצים').click(); for (const ch of 'דריבר') await key(ch); // the mistake
  await shot('c0');
  await p.getByRole('button', { name: /בדיקה/ }).click(); await shot('c1');
  console.log('clue', await p.locator('.dcw-clue').innerText()); // the cursor is still on the red letter
  await p.getByRole('button', { name: /גלו אות/ }).click(); await shot('c3');
  // the rest of the board
  const fill = async (clue, w) => { await li(clue).click(); const { r, c, d } = POS[clue]; for (let k = 0; k < w.length; k++) { const y = r + (d ? k : 0), x = c + (d ? 0 : k); if ((await cell(y, x).getAttribute('aria-label')).includes(':')) continue; await cell(y, x).click(); await key(w[k]) } };
  const POS = { 'דג ורדרד': { r: 2, c: 4, d: 1 }, 'מוכרים בה ציורים': { r: 0, c: 2, d: 1 }, 'ארץ טביליסי': { r: 0, c: 2 }, 'אח של אמא': { r: 1, c: 0, d: 1 }, 'כיסא מרופד': { r: 2, c: 6, d: 1 }, 'אתם מסתכלים': { r: 6, c: 1, d: 1 }, 'השמש העולה': { r: 6, c: 3, d: 1 } };
  await fill('דג ורדרד', 'סלמונ'); await fill('מוכרים בה ציורים', 'גלריה'); await fill('ארץ טביליסי', 'גאורגיה'); await fill('אח של אמא', 'דוד'); await fill('כיסא מרופד', 'כורסה'); await fill('השמש העולה', 'יפנ'); await fill('אתם מסתכלים', 'מס');
  await cell(8, 1).click(); await shot('d0'); await key('כ'); await p.waitForTimeout(500); await shot('d1');
  console.log((await p.locator('.dcw-win').innerText()).replace(/\n/g, ' | '));
  // printed pages, exactly what printPuzzle sends to the printer
  await p.evaluate(() => { const A = Element.prototype.append; Element.prototype.append = function (...n) { for (const e of n) if (e.tagName === 'IFRAME' && e.srcdoc) { window.__doc = e.srcdoc; return } return A.apply(this, n) } });
  await p.getByRole('button', { name: /הדפסה/ }).last().click(); fs.writeFileSync('shots/print.html', await p.evaluate(() => window.__doc));
  // my topics
  await p.getByRole('button', { name: 'הנושאים שלי' }).click(); await shot('e0');
  i = 0; for (const n of ['אוכל', 'חיות', 'ארץ ועולם']) { await p.locator('.dcw-chips button', { hasText: n }).click(); await shot('e' + ++i) }
  await p.locator('.dcw-pick .dcw-go').click(); await p.waitForTimeout(300); await shot('e4');
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); for (const k of ['a0', 'd1', 'e3', 'e4']) console.log(k, JSON.stringify(boxes[k]));
  const q = await b.newPage({ viewport: { width: 688, height: 1016 }, deviceScaleFactor: 2 }); await q.goto('file:///' + __dirname.replace(/\\/g, '/') + '/shots/print.html');
  await q.addStyleTag({ content: 'section{width:688px;min-height:1016px;background:#fff}' });
  for (let k = 0; k < 2; k++) { await q.locator('section').nth(k).screenshot({ path: `img/pr${k}.png` }); console.log('pr', JSON.stringify(await q.locator('section').nth(k).boundingBox())) }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1) });
