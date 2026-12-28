// The page with its own print button showing.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const p = await b.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' }); p.setDefaultTimeout(8000);
  await p.goto('https://ugabuga.co.il/printables/tanakh-projects/noah-ark', { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(2000);
  await p.getByLabel(/שם הילד/).fill('נועה'); await p.getByLabel(/^כיתה/).fill('ג׳2');
  await p.evaluate(() => { document.activeElement.blur(); scrollBy({ top: document.querySelector('h1').getBoundingClientRect().top - 30, behavior: 'instant' }) }); await p.waitForTimeout(400);
  await p.screenshot({ path: 'img/side.png' }); console.log(JSON.stringify(await p.locator('[data-print-main]:visible').first().boundingBox()));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1) });
