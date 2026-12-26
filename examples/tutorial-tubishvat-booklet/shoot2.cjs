// node shoot2.cjs song | gan | g56 : the song while it plays (no pop-up over it), and the first worksheet page of two more classes.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
(async () => {
  const what = process.argv[2], b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1000, height: what === 'song' ? 1100 : 5000 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  p.setDefaultTimeout(10000);
  await p.goto('https://ugabuga.co.il/holidays/tu-bishvat', { waitUntil: 'load' }); await p.waitForSelector('#pack'); await p.waitForTimeout(1200);
  if (what === 'song') {
    // only fixed/sticky things that do not hold the page itself
    await p.evaluate(() => { const hide = () => { for (const e of document.querySelectorAll('body *')) if (['fixed', 'sticky'].includes(getComputedStyle(e).position) && !e.querySelector('#song')) e.style.visibility = 'hidden' }; hide(); setInterval(hide, 60) });
    await p.locator('#song').scrollIntoViewIfNeeded(); await p.getByRole('button', { name: /לנגן ולשיר/ }).click();
    for (let k = 0; k < 4; k++) { const txt = await p.locator('#song p.bg-yellow-200').innerText(); await p.waitForTimeout(120); await p.locator('#song').screenshot({ path: `img/s${k}.png` }); console.log(k, txt); await p.waitForFunction((x) => { const e = document.querySelector('#song p.bg-yellow-200'); return e && e.innerText !== x }, txt); }
  } else {
    await p.locator('#pack [role=group] button').nth(what === 'gan' ? 0 : 5).click(); await p.locator('#pack [data-print-main]').click(); await p.waitForTimeout(2000);
    const a = p.locator('dialog .buga-preview-pages article').nth(1); console.log(what, await p.locator('dialog .buga-preview-pages article').count(), (await a.innerText()).slice(0, 80).replace(/\n/g, ' ')); await a.screenshot({ path: `img/w-${what}.png` });
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1) });
