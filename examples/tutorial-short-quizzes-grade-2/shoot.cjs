// Real captures of ugabuga.co.il/math/tests/grade-2/short-quizzes (src/math/ShortQuizzes.jsx): the controls and the print sheets.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const boxes = {};
  const open = async () => {
    const p = await b.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
    p.setDefaultTimeout(6000);
    await p.goto('https://ugabuga.co.il/math/tests/grade-2/short-quizzes', { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(2500);
    await p.evaluate(() => { const s = document.createElement('style'); s.textContent = '*{transition:none!important;animation:none!important}'; document.head.append(s);
      scrollBy({ top: document.querySelector('h1').getBoundingClientRect().top - 30, behavior: 'instant' });
      for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e); if ((c.position === 'fixed' || c.position === 'sticky') && !e.closest('dialog') && !e.querySelector('dialog,h1,[data-print-main]')) e.style.visibility = 'hidden' } });
    return p;
  };
  const btn = (p, s) => p.getByRole('button', { name: s, exact: true }).first();
  const shot = async (p, k) => { await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(2, 2); await p.waitForTimeout(150); await p.screenshot({ path: `img/${k}.png` });
    boxes[k] = await p.evaluate(() => [...document.querySelectorAll('button,h1')].map((e) => { const q = e.getBoundingClientRect(); return [e.innerText.slice(0, 34).replace(/\n/g, ' '), ...[q.x, q.y, q.width, q.height].map(Math.round)] }).filter((r) => r[3] > 0 && r[2] > -10 && r[2] < 1400)); };
  const run = async (tag, topic, fresh) => {
    const p = await open();
    if (tag === 'all') await shot(p, 'p0');
    if (topic) await btn(p, topic).click();
    if (tag === 'add') await shot(p, 'padd');
    if (fresh) { await p.evaluate(() => { Math.random = () => 0.4321; }); await p.locator('button:visible', { hasText: 'מספרים חדשים' }).first().click(); await shot(p, 'pnew'); }
    await p.locator('[data-print-main]:visible').first().click(); await p.waitForTimeout(2000);
    if (tag === 'add') { await p.screenshot({ path: 'img/dlg.png' }); boxes.dlg = await p.evaluate(() => [...document.querySelectorAll('dialog button')].map((e) => { const q = e.getBoundingClientRect(); return [e.innerText.slice(0, 20), q.x | 0, q.y | 0, q.width | 0, q.height | 0] })); }
    await p.setViewportSize({ width: 1000, height: 4000 }); await p.waitForTimeout(700);
    let A = p.locator('dialog .buga-preview-pages article'); if (!await A.count()) A = p.locator('dialog .buga-preview-pages svg');
    for (let k = 0; k < await A.count(); k++) { const q = await A.nth(k).boundingBox(); console.log(tag, k, JSON.stringify(q)); await A.nth(k).screenshot({ path: `img/${tag}${k}.png` }); }
  };
  const r = await Promise.allSettled([run('all'), run('add', '➕ חיבור וחיסור עד 100'), run('new', '➕ חיבור וחיסור עד 100', true)]);
  for (const x of r) if (x.status === 'rejected') { console.error(String(x.reason).slice(0, 500)); process.exitCode = 1; }
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); for (const k in boxes) console.log(k, JSON.stringify(boxes[k]));
  await b.close();
})();
