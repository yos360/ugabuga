// The print sheets of /printables/tanakh-projects/noah-ark, three versions at the same time: c = ready + colour, b = ready + b/w, f = the child writes.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const run = async (tag, press) => {
    const p = await b.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
    p.setDefaultTimeout(8000);
    await p.goto('https://ugabuga.co.il/printables/tanakh-projects/noah-ark', { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(2000);
    await p.getByLabel(/שם הילד/).fill('נועה'); await p.getByLabel(/^כיתה/).fill('ג׳2');
    if (press) await p.getByRole('button', { name: press }).first().click();
    await p.locator('[data-print-main]:visible').first().click(); await p.waitForTimeout(2000);
    if (tag === 'c') { await p.screenshot({ path: 'img/dlg.png' }); console.log('dlg', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('dialog button')].map((e) => { const q = e.getBoundingClientRect(); return [e.innerText.slice(0, 20), q.x | 0, q.y | 0, q.width | 0, q.height | 0] })))); }
    await p.setViewportSize({ width: 1000, height: 6000 }); await p.waitForTimeout(800);
    const A = p.locator('dialog .buga-preview-pages article'), n = await A.count();
    for (let k = 0; k < n; k++) { const q = await A.nth(k).boundingBox(); console.log(tag, k, Math.round(q.width), Math.round(q.height)); await A.nth(k).screenshot({ path: `img/${tag}${k}.png` }); }
  };
  const r = await Promise.allSettled([run('c'), run('b', 'שחור־לבן'), run('f', 'הילד כותב לבד')]);
  for (const x of r) if (x.status === 'rejected') { console.error(String(x.reason).slice(0, 400)); process.exitCode = 1; }
  await b.close();
})();
