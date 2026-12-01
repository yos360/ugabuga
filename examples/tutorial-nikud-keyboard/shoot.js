// Real captures of ugabuga.co.il/tools/nikud-keyboard (src/pages/tools/NikudKeyboard.jsx).
// Shots at DSF 2 -> img/<k>.png; boxes (CSS px, relative to each shot's origin) -> boxes.js.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1280, height: 1500 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  await c.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'https://ugabuga.co.il' });
  const p = await c.newPage();
  await p.goto('https://ugabuga.co.il/tools/nikud-keyboard', { waitUntil: 'networkidle' });
  await p.waitForSelector('#nikud-text');
  await p.waitForTimeout(1200);
  const hide = async () => { await p.mouse.move(2, 2); await p.evaluate(() => {
    if (document.activeElement) document.activeElement.blur();
    if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.appendChild(st); }
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky') e.style.visibility = 'hidden'; }
  }); }; }; }; }; }; };
  const abs = (loc) => loc.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height]; });
  const B = {};
  const root = p.locator('div.max-w-4xl').first();
  const label = root.locator('label[for=nikud-text]'), ta = root.locator('#nikud-text');
  const details = root.locator('details').first(), summary = details.locator('summary');
  const h2a = root.locator('h2', { hasText: '2. לוחצים' }), zone = h2a.locator('xpath=following-sibling::*[1]');
  const letters = zone.locator('button');
  const h2b = root.locator('h2', { hasText: '3. בוחרים' }), note = h2b.locator('xpath=following-sibling::p[1]');
  const grid = root.locator('div.grid.grid-cols-3').first(), marks = grid.locator('button');
  const row = grid.locator('xpath=following-sibling::div[1]'), btns = row.locator('button');
  const h2t = root.locator('h2', { hasText: 'טבלת סימני הניקוד' }), table = root.locator('table').first();
  const shot = async (k, fromLoc, toLoc, named = {}) => {
    await hide();
    const r = await abs(root), a = await abs(fromLoc), z = await abs(toLoc);
    const x0 = r[0] + 6, y0 = a[1] - 12, w = r[2] - 12, h = z[1] + z[3] + 12 - y0;
    await p.screenshot({ path: `img/${k}.png`, clip: { x: x0, y: y0, width: w, height: h }, fullPage: true });
    const o = { size: [Math.round(w), Math.round(h)] };
    for (const [n, loc] of Object.entries(named)) {
      const all = await loc.all(); const rs = [];
      for (const e of all) { const q = await abs(e); rs.push([q[0] - x0, q[1] - y0, q[2], q[3]].map(Math.round)); }
      o[n] = rs.length === 1 && n !== 'letters' ? rs[0] : rs;
    }
    B[k] = o; console.log(k, JSON.stringify(o.size));
  };
  const named = { label, ta, summary, h2a, zone, letters, h2b, note, grid, marks, row, btns };
  const full = (k) => shot(k, label, row, named);
  const say = async () => console.log('  text:', JSON.stringify(await ta.inputValue()), '| letters:', await letters.allInnerTexts(), '| pressed:', await letters.evaluateAll((es) => es.findIndex((e) => e.getAttribute('aria-pressed') === 'true')), '| h2b:', await h2b.innerText());

  console.log('H1:', await p.locator('h1').innerText());
  console.log('steps:', await root.locator('ol li').allInnerTexts());
  console.log('label:', await label.innerText(), '| placeholder:', await ta.getAttribute('placeholder'), '| summary:', await summary.innerText());
  console.log('h2a:', await h2a.innerText(), '| zone:', await zone.innerText());
  console.log('note:', await note.innerText());
  console.log('marks:', await marks.allInnerTexts());
  console.log('btns:', await btns.allInnerTexts());
  console.log('after:', await row.locator('xpath=following-sibling::p[1]').innerText());
  await full('s0');
  // the on-screen letters
  await summary.click(); await p.waitForTimeout(200);
  console.log('kb:', await details.locator('button').allInnerTexts());
  await shot('kb', summary, details, { summary, keys: details.locator('button') });
  await summary.click(); await p.waitForTimeout(200);
  // typing שלום
  const WORD = 'שלום';
  for (let i = 1; i <= WORD.length; i++) { await ta.fill(WORD.slice(0, i)); await full('s' + i); }
  await say();
  await letters.nth(0).click(); await full('s5'); await say();
  console.log('  marks now:', await marks.allInnerTexts());
  await marks.nth(12).click(); await full('s6'); await say();
  await marks.nth(0).click(); await full('s7'); await say();
  await letters.nth(2).click(); await full('s8'); await say();
  await marks.nth(5).click(); await full('s9'); await say();
  await btns.nth(0).click(); await p.waitForTimeout(300);
  console.log('copy btn:', await btns.nth(0).innerText(), '| clipboard:', JSON.stringify(await p.evaluate(() => navigator.clipboard.readText())));
  await full('s10');
  console.log('table head:', await table.locator('thead').innerText());
  console.log('table rows:', await table.locator('tbody tr').allInnerTexts());
  await shot('table', h2t, table, { h2t, rows: table.locator('tr') });
  fs.writeFileSync('boxes.js', 'globalThis.BOXES = ' + JSON.stringify(B) + ';\n');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
