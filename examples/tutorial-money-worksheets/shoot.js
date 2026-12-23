// Real captures of ugabuga.co.il/printables/money-worksheets (src/pages/printables/ShoppingMath.jsx + data/shoppingMath.js).
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  const boxes = {};
  const hide = () => p.evaluate(() => {
    if (document.activeElement) document.activeElement.blur();
    if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.appendChild(st); }
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || (s.position === 'sticky' && !e.querySelector('[data-print-main]'))) && !e.closest('dialog') && !e.querySelector('dialog')) e.style.visibility = 'hidden'; }
  });
  const vbox = (loc) => loc.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }, null, { timeout: 1500 }).catch(() => null);
  const scrollTo = async (loc, off) => { await loc.first().evaluate((e, o) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - o), off); await p.waitForTimeout(400); };
  const shot = async (k) => { await hide(); await p.mouse.move(2, 2); await p.waitForTimeout(250); await p.screenshot({ path: `img/${k}.png` }); };
  // one worksheet, 1000 CSS px wide (5 px per sheet unit, 10 image px)
  const sheet = async (k, label) => {
    await p.evaluate((l) => {
      const s = [...document.querySelectorAll('main svg[role=img]')].find((e) => e.getAttribute('aria-label') === l);
      if (!s) throw new Error('no sheet ' + l);
      const d = document.createElement('div'); d.id = 'big'; d.style.cssText = 'position:absolute;left:0;top:0;width:1000px;height:1350px;background:#fff;z-index:99999';
      const n = s.cloneNode(true); n.setAttribute('width', 1000); n.setAttribute('height', 1350); n.style.cssText = 'width:1000px;height:1350px;max-width:none'; d.appendChild(n); document.body.appendChild(d); window.scrollTo(0, 0);
    }, label);
    await p.locator('#big').screenshot({ path: `img/${k}.png` });
    await p.evaluate(() => document.getElementById('big').remove());
  };
  await p.goto('https://ugabuga.co.il/printables/money-worksheets', { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForTimeout(1500); await hide();
  const h1 = p.locator('h1'), btn = (n) => p.getByRole('button', { name: n });
  const measure = async () => ({ h1: await vbox(h1), g1: await vbox(btn(/כיתה א׳/)), g2: await vbox(btn(/כיתה ב׳/)), g3: await vbox(btn(/כיתה ג׳/)), all: await vbox(btn('הכול')), work: await vbox(btn(/דפי עבודה ותשובות/)), kit: await vbox(btn(/ערכת חנות/)), fresh: await vbox(btn(/תרגילים חדשים/)), print: await vbox(p.locator('[data-print-main]')) });
  const grades = p.getByRole('group', { name: 'כיתה', exact: true });
  await scrollTo(grades, 90); boxes.top = await measure(); await shot('top');
  await sheet('lists', 'דף עבודה: רשימות קניות ותגי מחיר');
  await sheet('wallet', 'דף עבודה: כמה כסף יש בארנק');
  await sheet('change', 'דף עבודה: כמה עודף מקבלים');
  await sheet('enough', 'דף עבודה: האם הכסף מספיק');
  await sheet('answers', 'דף תשובות');
  await sheet('coins', 'מטבעות משחק לגזירה');
  await sheet('notes', 'שטרות משחק של 20 ו־50 שקלים');
  await sheet('tags', 'תגי מחיר לגזירה');
  await sheet('papers', 'רשימת קניות וקבלה לגזירה');
  // new exercises (random seed pinned)
  await p.evaluate(() => { Math.random = () => 0.31; });
  await btn(/תרגילים חדשים/).click(); await p.waitForTimeout(400);
  await scrollTo(grades, 90); await shot('fresh');
  await sheet('change2', 'דף עבודה: כמה עודף מקבלים'); await sheet('answers2', 'דף תשובות');
  await btn(/כיתה א׳/).click(); await p.waitForTimeout(300); await scrollTo(grades, 90); await shot('g1');
  await btn(/כיתה ג׳/).click(); await p.waitForTimeout(300); await scrollTo(grades, 90); await shot('g3');
  await btn(/כיתה ב׳/).click(); await btn(/ערכת חנות/).click(); await p.waitForTimeout(300); await scrollTo(grades, 90); boxes.kit = await measure(); await shot('kit');
  await p.locator('[data-print-main]').click(); await p.waitForTimeout(2500); await hide();
  const d = p.locator('dialog.buga-print-dialog');
  boxes.dlg = { bar: await vbox(d.locator('.buga-print-toolbar')), pdf: await vbox(d.locator('[data-save-pdf]')), n: await d.locator('.buga-preview-pages article').count() };
  console.log((await d.innerText()).slice(0, 500));
  await shot('dlg');
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes));
  console.log(JSON.stringify(boxes));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
