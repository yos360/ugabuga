// Real captures of ugabuga.co.il/classroom/parents-meeting-kit (src/pages/classroom/ParentsMeetingKit.jsx).
// Element shots at DSF 2 -> img/<k>.png with their page CSS origin; boxes -> boxes.js.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  await c.route(/supabase\.co\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  const p = await c.newPage();
  await p.goto('https://ugabuga.co.il/classroom/parents-meeting-kit', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const hide = () => p.evaluate(() => {
    if (document.activeElement) document.activeElement.blur();
    if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.appendChild(st); }
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.closest('dialog')) e.style.visibility = 'hidden'; }
  });
  const R = (loc) => loc.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); });
  const all = async (loc) => Promise.all((await loc.all()).map(R));
  const boxes = {};
  const shot = async (k, loc, extra = {}) => { boxes[k] = { org: await R(loc), ...extra }; await loc.first().screenshot({ path: `img/${k}.png` }); console.log(k, JSON.stringify(boxes[k])); };
  await hide();

  const sl = p.locator('section[aria-labelledby="pmk-slots"]');
  const sb = async () => ({ fields: await all(sl.locator('label')), summary: await R(sl.locator('[aria-live]')), btn: await R(sl.locator('button')) });
  await shot('slots0', sl, await sb());
  console.log('slots0:', await sl.locator('[aria-live]').innerText());
  await sl.locator('select').first().selectOption('12');
  await sl.locator('select').nth(1).selectOption('3');
  await p.waitForTimeout(300); await hide();
  await shot('slots1', sl, await sb());
  console.log('slots1:', await sl.locator('[aria-live]').innerText());

  const pr = p.locator('section[aria-labelledby="pmk-print"]');
  await shot('print', pr, { btns: await all(pr.locator('button')) });
  console.log('print:', (await pr.innerText()).replace(/\n/g, ' / '));

  const vp = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); });
  const dlg = p.locator('dialog.buga-print-dialog');
  await p.setViewportSize({ width: 1280, height: 1800 }); await p.waitForTimeout(400);
  for (const [id, lbl] of [['young', 'א׳–ג׳'], ['older', 'ד׳–ו׳'], ['schedule', 'לוח פגישות למורה'], ['summary', 'סיכום פגישה'], ['notes', 'פתקי מחמאה']]) {
    await pr.locator('button', { hasText: lbl }).click(); await p.waitForTimeout(1500); await hide();
    if (id === 'schedule') await dlg.evaluate((d) => d.querySelectorAll('tbody tr td:first-child').forEach((td) => td.setAttribute('dir', 'ltr'))); // matches the site fix (time ranges read left to right)
    if (id === 'notes') {
      boxes.dialog = { toolbar: await vp(dlg.locator('.buga-print-toolbar')), pdf: await vp(dlg.locator('[data-save-pdf]')), printBtn: await vp(dlg.getByRole('button', { name: '🖨️ הדפסה' })) };
      await p.screenshot({ path: 'img/dialog.png' });
      console.log('dialog', JSON.stringify(boxes.dialog));
    }
    const pages = dlg.locator('.buga-preview-pages > *');
    console.log(id, 'pages:', await pages.count());
    await pages.first().screenshot({ path: `img/sheet-${id}.png` });
    boxes.sheet = await vp(pages.first());
    await dlg.getByRole('button', { name: /סגירת/ }).click(); await p.waitForTimeout(400);
  }
  fs.writeFileSync('boxes.js', 'globalThis.BOXES = ' + JSON.stringify(boxes) + ';\n');
  await b.close();
})();
