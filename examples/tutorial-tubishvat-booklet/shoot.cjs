// Real captures of ugabuga.co.il/holidays/tu-bishvat (src/components/tubishvat/TuBishvatPack.jsx + TuBishvatSong.jsx).
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 1100 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  p.setDefaultTimeout(10000);
  const boxes = {};
  await p.goto('https://ugabuga.co.il/holidays/tu-bishvat', { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForSelector('#pack'); await p.waitForTimeout(1500);
  const shot = async (sel, k) => {
    await p.evaluate(() => { document.activeElement?.blur(); if (!document.getElementById('nt')) { const s = document.createElement('style'); s.id = 'nt'; s.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.append(s) }
      for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.closest('dialog') && !e.querySelector('dialog,#pack')) e.style.visibility = 'hidden' } });
    await p.mouse.move(2, 2); await p.waitForTimeout(100);
    await p.locator(sel).screenshot({ path: `img/${k}.png` });
    boxes[k] = await p.evaluate((sel) => { const S = document.querySelector(sel), o = S.getBoundingClientRect(), r = (e) => { const q = e.getBoundingClientRect(); return [q.x - o.x, q.y - o.y, q.width, q.height].map(Math.round) };
      return { size: r(S), els: [...S.querySelectorAll('button,label,input:not([type=checkbox]),h2,.grid>div')].map((e) => [(e.innerText || e.placeholder || '').slice(0, 30), ...r(e)]) } }, sel);
  };
  await shot('#pack', 'p0');
  const g = (n) => p.locator('#pack [role=group] button').nth(n);
  await g(0).click(); await shot('#pack', 'pgan');
  await g(1).click(); await shot('#pack', 'pg1st');
  const cb = p.locator('#pack input[type=checkbox]');
  await cb.nth(3).uncheck(); await shot('#pack', 'puncheck'); await cb.nth(3).check();
  const name = p.locator('#tb-pack-name'); let i = 0;
  for (const s of ['נ', 'נו', 'נוע', 'נועה']) { await name.fill(s); await shot('#pack', `n${++i}`); }
  // song: the lines light up
  await p.getByRole('button', { name: /לנגן ולשיר/ }).click();
  for (let k = 0; k < 5; k++) { const line = p.locator('#song p.bg-yellow-200'); const txt = await line.innerText(); await p.locator('#song').screenshot({ path: `img/s${k}.png` }); console.log(k, txt); await p.waitForFunction((x) => { const e = document.querySelector('#song p.bg-yellow-200'); return e && e.innerText !== x }, txt, { timeout: 8000 }); }
  await p.getByRole('button', { name: /עצירה/ }).click(); await shot('#song', 'song');
  await p.locator('#pack [data-print-main]').click(); await p.waitForTimeout(2500);
  await p.screenshot({ path: 'img/dlg.png' });
  await p.setViewportSize({ width: 1000, height: 13000 }); await p.waitForTimeout(1200);
  const A = p.locator('dialog .buga-preview-pages article'); const n = await A.count(); console.log('pages', n);
  for (let k = 0; k < n; k++) { console.log(k, JSON.stringify(await A.nth(k).boundingBox()), (await A.nth(k).innerText()).slice(0, 60).replace(/\n/g, ' ')); await A.nth(k).screenshot({ path: `img/pg${k}.png` }); }
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); for (const k of ['p0', 'pgan', 'n4', 'song']) console.log(k, JSON.stringify(boxes[k]));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1) });
