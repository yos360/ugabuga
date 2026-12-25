// Real captures of ugabuga.co.il/learn/english-grammar/worksheets (src/learn/englishGrammar/TenseSheets.jsx).
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1000, height: 1100 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  const U = 'https://ugabuga.co.il/learn/english-grammar/worksheets?sheet=', boxes = {};
  // every shot: the whole .ts section; boxes are relative to it, CSS px
  const shot = async (k) => {
    await p.evaluate(() => { document.activeElement?.blur(); if (!document.getElementById('nt')) { const s = document.createElement('style'); s.id = 'nt'; s.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.append(s) }
      for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.closest('dialog') && !e.querySelector('dialog')) e.style.visibility = 'hidden' } });
    await p.mouse.move(2, 2); await p.waitForTimeout(250); await p.locator('section.ts').screenshot({ path: `img/${k}.png` });
    boxes[k] = await p.evaluate(() => { const S = document.querySelector('section.ts'), o = S.getBoundingClientRect(); const r = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return [q.x - o.x, q.y - o.y, q.width, q.height].map(Math.round) };
      return { size: [o.width, o.height].map(Math.round), select: r(S.querySelector('select')), levels: [...S.querySelectorAll('.ts-lv')].map(r), fresh: r(S.querySelectorAll('.ts-go button')[0]), print: r(S.querySelectorAll('.ts-go button')[1]), title: r(S.querySelector('.ts-title')), titleText: S.querySelector('.ts-title').innerText, h3: [...S.querySelectorAll('h3')].map((e) => [e.innerText, r(e)]), li: [...S.querySelectorAll('.ts-sheet li')].map(r), check: r(S.querySelector('.ts-go .go')), status: r(S.querySelector('[role=status]')), statusText: S.querySelector('[role=status]')?.innerText } });
  };
  const open = async (s) => { await p.goto(U + s, { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForSelector('section.ts'); await p.waitForTimeout(900) };
  const { makeSheet } = await import('file:///C:/Users/pc/Documents/ugabuga/src/learn/englishGrammar/tenses.js');
  const sh = makeSheet('ps', 'easy', 1);
  await open('ps-easy-1'); await shot('top');
  const inp = (i) => p.locator('section.ts ol').nth(0).locator('input').nth(i);
  const WRONG = +(process.env.WRONG || 3);
  for (let i = 0; i < 8; i++) { await inp(i).fill(i === WRONG ? (sh[0].items[i].a[0].endsWith('s') ? sh[0].items[i].hint : sh[0].items[i].a[0] + 's') : sh[0].items[i].a[0]); await shot(`f${i + 1}`) }
  for (let i = 0; i < 8; i++) await p.locator('section.ts ol').nth(1).locator('li').nth(i).getByRole('button', { name: sh[1].items[i].a[0], exact: true }).click();
  await shot('full'); await p.locator('.ts-go .go').click(); await shot('checked');
  await p.evaluate(() => { Math.random = () => 0.31 }); await p.getByRole('button', { name: 'דף חדש' }).click(); await shot('fresh');
  await p.getByRole('button', { name: 'קשה', exact: true }).click(); await shot('hard');
  await open('ps-easy-1'); await p.getByRole('button', { name: /הדפסה עם תשובות/ }).click(); await p.waitForTimeout(2500);
  const d = p.locator('dialog.buga-print-dialog'); console.log((await d.innerText()).slice(0, 400));
  await p.screenshot({ path: 'img/dlg.png' });
  boxes.dlgPages = await d.locator('.buga-preview-pages article').evaluateAll((a) => a.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }));
  for (let i = 0; i < 2; i++) await d.locator('.buga-preview-pages article').nth(i).screenshot({ path: `img/pg${i + 1}.png` }).catch((e) => console.log(String(e).slice(0, 200)));
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); console.log(JSON.stringify(boxes.top), JSON.stringify(boxes.checked.statusText), JSON.stringify(boxes.checked.status), JSON.stringify(boxes.hard), JSON.stringify(boxes.dlgPages), boxes.fresh.titleText);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1) });
