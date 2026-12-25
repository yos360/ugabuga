// The two print pages: tall viewport, so the dialog never scrolls and nothing covers them.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const p = await b.newPage({ viewport: { width: 1000, height: 3600 }, deviceScaleFactor: 2, locale: 'he-IL' });
  await p.goto('https://ugabuga.co.il/learn/english-grammar/worksheets?sheet=ps-easy-1', { waitUntil: 'networkidle' }).catch(() => {});
  await p.getByRole('button', { name: /הדפסה עם תשובות/ }).click(); await p.waitForTimeout(2500);
  for (let i = 0; i < 2; i++) { const a = p.locator('dialog .buga-preview-pages article').nth(i); console.log(await a.boundingBox()); await a.screenshot({ path: `img/pg${i + 1}.png` }); }
  await b.close();
})();
