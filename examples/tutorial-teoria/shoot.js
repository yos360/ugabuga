// Real captures of ugabuga.co.il/teoria (src/teoria/TeoriaPage.jsx). Seeded shuffles; answers picked from il-b.json.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
const bank = require('C:/Users/pc/Documents/ugabuga/src/teoria/data/il-b.json');
const Q = Array.isArray(bank) ? bank : bank.questions;
fs.rmSync('shots', { recursive: true, force: true }); fs.mkdirSync('shots');
const boxes = {};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2, locale: 'he-IL' });
  await c.route(/supabase\.co\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await c.addInitScript(() => { let x = 7; Math.random = () => (x = (x * 16807) % 2147483647) / 2147483647; });
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  const rect = (l) => l.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); });
  const hideFixed = () => p.evaluate(() => {
    const keep = document.querySelector('.il-theory');
    for (const e of document.querySelectorAll('body *')) { if (keep.contains(e)) continue; const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky') e.style.visibility = 'hidden'; }
  });
  // scroll so the element's top sits at y (viewport CSS px)
  const scrollTo = (sel, y = 70) => p.evaluate(([s, y]) => { const e = document.querySelector(s); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - y, behavior: 'instant' }); }, [sel, y]);
  const shot = async (k, marks = {}) => {
    await hideFixed(); await p.waitForTimeout(350); await p.screenshot({ path: `shots/${k}.png` });
    boxes[k] = {}; for (const [n, l] of Object.entries(marks)) boxes[k][n] = await rect(l).catch(() => null);
  };
  const card = () => p.locator('section.il-theory-card');
  const btn = (re, scope = p.locator('.il-theory')) => scope.getByRole('button', { name: re }).first();
  const findQ = async () => {
    const legend = (await p.locator('.il-theory-question legend').innerText()).trim();
    const opts = await p.locator('.il-theory-options label').allInnerTexts();
    const q = Q.find((x) => x.q.trim() === legend && x.options.every((o) => opts.map((s) => s.trim()).includes(o.trim())));
    if (!q) throw new Error('no question for ' + legend);
    return { q, right: p.locator('.il-theory-options label').filter({ hasText: q.options[q.answer].trim() }).first(), wrong: p.locator('.il-theory-options label').filter({ hasNotText: q.options[q.answer].trim() }).first() };
  };

  await p.goto('https://ugabuga.co.il/teoria', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, 0)); await shot('hero', { hero: p.locator('.il-theory-hero') });
  await scrollTo('nav.il-theory-card', 64);
  await shot('home', { lic: p.locator('nav.il-theory-card'), b: p.locator('nav.il-theory-card strong'), moto: btn(/אופנוע \(/), modes: p.locator('.il-theory-modes'),
    trip: btn(/מסע בכבישי/), exam: btn(/מבחן כמו אמיתי/), signs: btn(/ספרינט תמרורים/), mistakes: btn(/הטעויות שלי/), ready: btn(/מד מוכנות/) });
  console.log('lic', await p.locator('nav.il-theory-card').innerText());

  // 1. trip: stations by topic
  await btn(/מסע בכבישי/).click(); await p.waitForTimeout(400);
  await scrollTo('ol.il-theory-road', 120);
  await shot('trip', { road: p.locator('ol.il-theory-road'), st: btn(/זכות קדימה/), first: p.locator('ol.il-theory-road li').first() });
  console.log('road', (await p.locator('ol.il-theory-road').innerText()).replace(/\n/g, ' | '));
  await btn(/זכות קדימה/).click(); await p.waitForTimeout(400);
  await scrollTo('section.il-theory-card', 64);
  let f = await findQ();
  await shot('tq', { status: p.locator('.il-theory-status'), q: p.locator('.il-theory-question legend'), right: f.right, opts: p.locator('.il-theory-options') });
  console.log('tq', f.q.q, '=>', f.q.options[f.q.answer]);
  await f.right.click(); await p.waitForTimeout(400);
  await shot('ta', { right: f.right, h3: card().locator('h3'), explain: p.locator('.il-theory-explain'), next: btn(/לשאלה הבאה/) });
  console.log('ta', (await card().innerText()).replace(/\n/g, ' | '));
  await btn(/לשאלה הבאה/).click(); await p.waitForTimeout(300);
  f = await findQ(); await f.wrong.click(); await p.waitForTimeout(400);
  await scrollTo('section.il-theory-card', 64);
  await shot('tw', { right: f.right, wrong: f.wrong, h3: card().locator('h3'), explain: p.locator('.il-theory-explain') });
  console.log('tw', (await card().innerText()).replace(/\n/g, ' | '));

  // 2. exam: 30 questions, 40 minutes
  await p.goto('https://ugabuga.co.il/teoria', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000);
  await btn(/מבחן כמו אמיתי/).click(); await p.waitForTimeout(400); await scrollTo('section.il-theory-card', 64);
  await shot('e0', { start: btn(/התחלת מבחן/), card: card() });
  console.log('e0', (await card().innerText()).replace(/\n/g, ' | '));
  await btn(/התחלת מבחן/).click(); await p.waitForTimeout(1200); await scrollTo('section.il-theory-card', 64);
  f = await findQ();
  await shot('e1', { status: p.locator('.il-theory-status'), timer: p.locator('[role=timer]'), right: f.right, nums: p.locator('.il-theory-numbers'), submit: btn(/הגשת מבחן/), next: btn(/^הבאה$/), card: card() });
  console.log('e1', (await p.locator('.il-theory-status').innerText()).replace(/\n/g, ' | '));
  for (let i = 0; i < 30; i++) {
    f = await findQ(); await (i === 11 || i === 23 ? f.wrong : f.right).click(); await p.waitForTimeout(120);
    if (i === 2) { await p.waitForTimeout(1500); await scrollTo('section.il-theory-card', 64); await shot('e3', { status: p.locator('.il-theory-status'), timer: p.locator('[role=timer]'), right: f.right, nums: p.locator('.il-theory-numbers'), next: btn(/^הבאה$/) }); }
    if (i < 29) await btn(/^הבאה$/).click();
  }
  await scrollTo('.il-theory-numbers', 400);
  await shot('e30', { nums: p.locator('.il-theory-numbers'), submit: btn(/הגשת מבחן/) });
  await btn(/הגשת מבחן/).click(); await p.waitForTimeout(600); await scrollTo('section.il-theory-card', 64);
  await shot('eres', { h3: card().locator('h3').first(), score: card().locator('p').filter({ hasText: 'תוצאה' }), review: p.locator('.il-theory-review'), wrong: p.locator('.il-theory-review summary').filter({ hasText: /^שגוי/ }) });
  console.log('eres', (await card().innerText()).slice(0, 400).replace(/\n/g, ' | '));
  await p.locator('.il-theory-review summary').filter({ hasText: /^שגוי/ }).first().click(); await p.waitForTimeout(300);
  await shot('eopen', { wrong: p.locator('.il-theory-review details[open]'), explain: p.locator('.il-theory-review .il-theory-explain') });

  // 3. sign sprint
  await btn(/יציאה/).click(); await p.waitForTimeout(300);
  await btn(/ספרינט תמרורים/).click(); await p.waitForTimeout(300); await scrollTo('section.il-theory-card', 64);
  await shot('s0', { start: btn(/התחלת ספרינט/), card: card() });
  await btn(/התחלת ספרינט/).click(); await p.waitForTimeout(800); await scrollTo('section.il-theory-card', 64);
  f = await findQ();
  await shot('s1', { sign: p.locator('.il-theory-sign'), q: p.locator('.il-theory-question legend'), right: f.right, status: p.locator('.il-theory-status') });
  console.log('s1', f.q.q, '=>', f.q.options[f.q.answer]);
  await f.right.click(); await p.waitForTimeout(400);
  await shot('s2', { sign: p.locator('.il-theory-sign'), right: f.right, h3: card().locator('h3'), explain: p.locator('.il-theory-explain'), status: p.locator('.il-theory-status') });

  // 4. mistakes + readiness
  await btn(/יציאה/).click(); await p.waitForTimeout(300);
  await btn(/הטעויות שלי/).click(); await p.waitForTimeout(300); await scrollTo('section.il-theory-card', 64);
  await shot('m0', { card: card(), go: btn(/חזרה על טעויות/), p: card().locator('p').first() });
  console.log('m0', (await card().innerText()).replace(/\n/g, ' | '));
  await btn(/יציאה/).click(); await p.waitForTimeout(300);
  await btn(/מד מוכנות/).click(); await p.waitForTimeout(300); await scrollTo('section.il-theory-card', 64);
  await shot('r0', { card: card(), hist: card().locator('ol'), p1: card().locator('p').first() });
  console.log('r0', (await card().innerText()).replace(/\n/g, ' | '));

  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
