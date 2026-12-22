// Real captures of ugabuga.co.il/learn/arabic (src/learn/subjects/SubjectPages.jsx + LessonExtras.jsx + data/arabic*.js).
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
fs.rmSync('shots', { recursive: true, force: true }); fs.mkdirSync('shots', { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  const boxes = {};
  const hide = () => p.evaluate(() => {
    if (document.activeElement) document.activeElement.blur();
    if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.appendChild(st); }
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !(e.getAttribute('aria-label') || '').includes('לפי כיתה') && !e.closest('dialog') && !e.querySelector('dialog')) e.style.visibility = 'hidden'; }
  });
  const vbox = (loc) => loc.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }, null, { timeout: 1500 }).catch(() => null);
  const scrollTo = async (loc, off) => { await loc.first().evaluate((e, o) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - o), off); await p.waitForTimeout(500); };
  const shot = async (k) => { await hide(); await p.mouse.move(2, 2); await p.waitForTimeout(250); await p.screenshot({ path: `shots/${k}.png` }); };
  const go = async (path) => { await p.goto('https://ugabuga.co.il' + path, { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1500); await hide(); };
  const h1 = () => p.locator('h1');
  // hub
  await go('/learn/arabic');
  await scrollTo(h1(), 120);
  boxes.hub = { h1: await vbox(h1()), grades: await vbox(p.locator('nav').filter({ hasText: 'בוחרים כיתה' })) };
  await shot('hub');
  const card = p.locator('.sj-card').filter({ hasText: 'ברכות ומילות נימוס' });
  await scrollTo(card, 420);
  boxes.list = { card: await vbox(card), cards: await Promise.all([...Array(15).keys()].map((i) => vbox(p.locator('.sj-card').nth(i)))) };
  await shot('list');
  // lesson
  await go('/learn/arabic/greetings-and-politeness');
  await scrollTo(h1(), 120);
  boxes.lesson = { h1: await vbox(h1()), intro: await vbox(p.locator('.sj-intro')), btn: await vbox(p.getByRole('button', { name: /התחילו שיעור אינטראקטיבי/ })), jump: await vbox(p.locator('.sj-jump')) };
  await shot('lesson');
  const sec = p.locator('.sj-article section').filter({ hasText: 'בוקר טוב וערב טוב' });
  await scrollTo(sec, 250);
  boxes.sec = { sec: await vbox(sec), ps: await vbox(sec.locator('p').first()), h2: await vbox(sec.locator('h2')), all: await Promise.all([0, 1, 2, 3].map((i) => vbox(p.locator('.sj-article section').nth(i)))) };
  await shot('sec');
  // quiz
  await scrollTo(p.locator('#quiz'), 30);
  const qs = p.locator('.ln-q');
  const opt = (q, t) => qs.nth(q).locator('button').filter({ hasText: t });
  boxes.quiz = { h2: await vbox(p.locator('#quiz')), q1: await vbox(qs.nth(0)), q2: await vbox(qs.nth(1)), right: await vbox(opt(0, 'صباح النور')), wrong: await vbox(opt(1, 'בבקשה')) };
  console.log((await qs.nth(0).innerText()), '\n', (await qs.nth(1).innerText()));
  await shot('quiz');
  await opt(0, 'صباح النور').click(); await opt(1, 'בבקשה').click(); await p.waitForTimeout(300);
  await scrollTo(p.locator('#quiz'), 30);
  boxes.quizOk = { e1: await vbox(qs.nth(0).locator('.sj-exp')), e2: await vbox(qs.nth(1).locator('.sj-exp')) };
  await shot('quizOk');
  // worksheet preview
  const ws = p.locator('.ln-box').filter({ hasText: 'דף עבודה להדפסה' }).first();
  await scrollTo(ws, 300); await ws.getByRole('button', { name: 'להדפסה' }).click(); await p.waitForTimeout(2500);
  const d = p.locator('dialog.buga-print-dialog'); await hide();
  const pg = d.locator('.buga-preview-pages article');
  boxes.ws = { bar: await vbox(d.locator('.buga-print-toolbar')), p1: await vbox(pg.nth(0)), h2: await vbox(pg.nth(0).locator('h2')), pdf: await vbox(d.locator('[data-save-pdf]')), prt: await vbox(d.getByRole('button', { name: /הדפסה/ }).last()), n: await pg.count() };
  await shot('ws');
  // letter page
  await go('/learn/arabic/concepts/letter-ba');
  await scrollTo(h1(), 120);
  console.log((await p.locator('main').innerText()).slice(0, 1800));
  boxes.letter = { h1: await vbox(h1()), ps: await Promise.all([...Array(8).keys()].map((i) => vbox(p.locator('main p').nth(i)))) };
  await shot('letter');
  await go('/learn/arabic/concepts');
  await scrollTo(h1(), 120);
  boxes.concepts = { h1: await vbox(h1()), c: await Promise.all([...Array(12).keys()].map((i) => vbox(p.locator('main a[href*="/concepts/letter"]').nth(i)))), n: await p.locator('main a[href*="/concepts/letter-"]').count() };
  await shot('concepts');
  // exam
  await go('/learn/arabic/grade-7');
  await scrollTo(h1(), 120);
  console.log((await p.locator('.tile-grid').first().innerText()));
  await shot('grade');
  await go('/learn/arabic/grade-7/exam');
  await scrollTo(h1(), 120);
  boxes.exam = { h1: await vbox(h1()) };
  console.log((await p.locator('main').innerText()).slice(0, 900));
  await shot('exam');
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes));
  console.log(JSON.stringify(boxes));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
