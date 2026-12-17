// Real captures of ugabuga.co.il/classroom/board (src/classroom/board/*). Supabase stubbed; fake microphone from Chrome.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
fs.rmSync('shots', { recursive: true, force: true }); fs.mkdirSync('shots');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const c = await b.newContext({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2, locale: 'he-IL', permissions: ['microphone'] });
  await c.route(/supabase\.co\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await c.addInitScript(() => { // seeded draws, same result every run
    let x = 11; const r = () => (x = (x * 16807) % 2147483647) / 2147483647; Math.random = r;
    const o = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (a) => { if (a instanceof Uint32Array && a.length === 1) { a[0] = Math.floor(r() * 4294967295); return a; } return o(a); };
  });
  const p = await c.newPage(); p.setDefaultTimeout(6000);
  const boxes = {}, vbox = (l) => l.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); });
  const go = async (q = '') => {
    await p.goto('https://ugabuga.co.il/classroom/board' + q, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    await p.evaluate(() => {
      const keep = document.querySelector('.cc-shell');
      for (const e of document.querySelectorAll('body *')) { if (keep.contains(e)) continue; const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky') e.style.visibility = 'hidden'; }
      window.scrollTo({ top: keep.getBoundingClientRect().top + scrollY - 10, behavior: 'instant' });
    }); await p.waitForTimeout(300);
  };
  const shot = async (k, wait = 300) => { await p.waitForTimeout(wait); await p.screenshot({ path: `shots/${k}.png` }); };
  const quiet = () => p.waitForTimeout(4200); // let Buga's bubble go
  const bt = (re) => p.locator('.cc-shell').getByRole('button', { name: re }).first();
  const wid = (n) => p.locator('.cc-w').filter({ has: p.locator('header', { hasText: n }) }).first();
  const bb = async (k, l) => { boxes[k] = await vbox(l); };

  await go();
  await bb('shell', p.locator('.cc-shell')); await bb('stage', p.locator('.cc-stage')); await bb('add', bt(/הוספה/)); await bb('tpl', bt(/תבניות/)); await bb('games', bt(/משחקי כיתה/)); await bb('arr', bt(/סידור/)); await bb('full', p.locator('.cc-t.go')); await bb('share', p.locator('.cc-t[title="שיתוף"]'));
  for (const n of ['טיימר', 'טקסט', 'בוחר שמות', 'רמזור', 'מצב עבודה']) await bb('w_' + n, wid(n));
  await shot('start');
  await bt(/הוספה/).click(); await shot('menu'); await bb('menu', p.locator('.cc-menu')); await bb('m_voice', p.locator('.cc-menu button', { hasText: 'עוצמת קול' }));
  await p.locator('.cc-menu button', { hasText: 'עוצמת קול' }).click(); await shot('added', 700); await bb('voice1', wid('עוצמת קול'));
  await quiet(); await shot('added2');
  // drag the voice widget by its header, over the text widget: the others make room
  const h = await vbox(wid('עוצמת קול').locator('header'));
  const st = boxes.stage, from = [h[0] + h[2] / 2, h[1] + h[3] / 2];
  await p.mouse.move(...from); await p.mouse.down(); const to = [st[0] + st[2] * 0.2, st[1] + 40];
  for (let i = 1; i <= 16; i++) { const e = i / 16, u = e * e * (3 - 2 * e); await p.mouse.move(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u); await shot('d' + i, 60); await bb('d' + i, wid('עוצמת קול')); } await p.mouse.up(); await shot('dropped', 800); await bb('voice2', wid('עוצמת קול'));
  await bt(/סידור/).click(); await shot('tidy', 800);
  for (const n of ['טיימר', 'טקסט', 'בוחר שמות', 'רמזור', 'מצב עבודה', 'עוצמת קול']) await bb('t_' + n, wid(n));
  await quiet(); await shot('tidy2');
  // names
  const nm = wid('בוחר שמות'); await bb('pick', nm.getByRole('button', { name: /בחירה/ })); await bb('cls', nm.getByRole('button', { name: /הכיתה/ }));
  await nm.getByRole('button', { name: /בחירה/ }).click(); for (let i = 0; i < 4; i++) await shot('spin' + i, 60); await shot('picked', 1300); await bb('nameBig', nm.locator('.cc-big')); await bb('nameSmall', nm.locator('.cc-small'));
  console.log('name', await nm.innerText());
  await nm.getByRole('button', { name: /בחירה/ }).click(); await shot('picked2', 1800); console.log('name2', await nm.innerText());
  // the same names widget big, and the class-list editor
  await nm.getByRole('button', { name: /הכיתה/ }).click(); await shot('edit'); console.log('edit', await nm.innerText());
  // voice level listening
  await go('?x=1'); const v = wid('עוצמת קול'); await quiet();
  await v.locator('header').dblclick(); await shot('v0', 600); for (let i = 0; i < 5; i++) await bb('vb' + i, v.locator('.cc-voice > button').nth(i)).catch(() => {});
  console.log('voice', (await v.innerText()).replace(/\n/g, ' | ')); await bb('listen', v.getByRole('button', { name: /להקשיב/ }));
  await v.getByRole('button', { name: /להקשיב/ }).click();
  for (let i = 0; i < 10; i++) { await p.waitForTimeout(230); const cl = await v.locator('.cc-voice').getAttribute('class'), lv = await v.locator('.cc-voice button.live span').innerText().catch(() => ''); await p.screenshot({ path: `shots/l${i}.png` }); console.log(i, cl, lv); }
  // templates
  await p.evaluate(() => localStorage.clear()); await go('?x=2'); await bt(/תבניות/).click(); await shot('tplmenu'); await bb('tplmenu', p.locator('.cc-menu')); await bb('tplgame', p.locator('.cc-menu button', { hasText: 'שעשועון' })); console.log('tpl', (await p.locator('.cc-menu').innerText()).replace(/\n/g, ' | '));
  await p.locator('.cc-menu button', { hasText: 'שעשועון' }).click(); await shot('game0', 900); await quiet(); await shot('game');
  const q = wid('לוח חידון'); await bb('quiz', q); console.log('quiz', (await q.innerText()).replace(/\n/g, ' | '));
  await bb("cell0", q.locator("button").filter({ hasText: /^\d00$/ }).nth(0)); await q.locator("button").filter({ hasText: /^\d00$/ }).nth(0).click().catch((e) => console.log('noq', e.message)); await shot('gameQ', 900); console.log('q', (await q.innerText()).replace(/\n/g, ' | '));
  await bb('reveal', q.getByRole('button', { name: /חשיפה/ })); await q.getByRole('button', { name: /חשיפה/ }).click(); await shot('gameA', 500); console.log('a', (await q.innerText()).replace(/\n/g, ' | ')); await bb('win', q.getByRole('button', { name: /קבוצה 1/ })); await q.getByRole('button', { name: /קבוצה 1/ }).click(); await quiet(); await shot('gameS'); console.log('s', (await q.innerText()).replace(/\n/g, ' | ')); await bb('scoreP', q.getByText(/קבוצה 1:/)); await bb('cell', q.locator('button').filter({ hasText: /^\d00$/ }).nth(0));
  await go('?template=morning'); await quiet(); await shot('morning');
  await go('?x=3'); await bt(/משחקי כיתה/).click(); await shot('gamesmenu');
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); console.log(JSON.stringify(boxes));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
