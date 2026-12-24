const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME_PATH }); const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto('https://ugabuga.co.il/tools/hasaot', { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForSelector('.cp-hero');
  await p.evaluate(() => { const s = document.querySelector('.cp-hero').cloneNode(true); s.removeAttribute('class'); s.style.cssText = 'width:760px;height:270px;display:block'; document.body.innerHTML = ''; const st = document.createElement('style'); st.textContent = '*{animation:none!important}'; document.head.append(st); document.body.append(s); });
  await p.locator('svg').screenshot({ path: 'img/hero.png' }); await b.close(); })();
