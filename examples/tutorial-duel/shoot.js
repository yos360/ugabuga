// Real captures of ugabuga.co.il/duel (src/pages/games/BugaDuel.jsx, src/utils/duelLogic.js).
// Shots at DSF 2 -> img/<k>.png; boxes (CSS px, relative to each shot's origin) -> boxes.js.
// The rival is the computer. Math.random is pinned (window.__rv) so the bot answers at a known moment,
// the clock is Playwright's, and the right answer is read from the component state (React fiber).
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1280, height: 1500 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  await c.route(/supabase\.co\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await c.addInitScript(() => { const o = Math.random; window.__rv = null; Math.random = () => (window.__rv === null ? o() : window.__rv); });
  const p = await c.newPage();
  await p.clock.install({ time: new Date('2026-12-01T16:00:00+02:00') });
  const open = async () => { await p.goto('https://ugabuga.co.il/duel', { waitUntil: 'networkidle' }); await p.clock.runFor(1500); await p.waitForSelector('h1'); };
  const hide = () => p.evaluate(() => {
    if (document.activeElement) document.activeElement.blur();
    if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}[role=alert]{display:none!important}'; document.head.appendChild(st); }
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky') e.style.visibility = 'hidden'; }
  });
  const abs = (loc) => loc.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height]; });
  const B = {};
  const root = p.locator('div.max-w-3xl').first();
  // shoot from the top of `fromLoc` to the bottom of `toLoc`, full container width; record named boxes
  const shot = async (k, fromLoc, toLoc, named = {}) => {
    await hide();
    const r = await abs(root), a = await abs(fromLoc), z = await abs(toLoc);
    const x0 = r[0] + 4, y0 = a[1] - 12, w = r[2] - 8, h = z[1] + z[3] + 12 - y0;
    await p.screenshot({ path: `img/${k}.png`, clip: { x: x0, y: y0, width: w, height: h }, fullPage: true });
    const o = { size: [Math.round(w), Math.round(h)] };
    for (const [n, loc] of Object.entries(named)) {
      const all = await loc.all(); const rs = [];
      for (const e of all) { const q = await abs(e); rs.push([q[0] - x0, q[1] - y0, q[2], q[3]].map(Math.round)); }
      o[n] = rs.length === 1 ? rs[0] : rs;
    }
    B[k] = o; console.log(k, JSON.stringify(o.size));
  };
  const state = () => p.evaluate(() => {
    const el = document.querySelector('h1'); const key = Object.keys(el).find((x) => x.startsWith('__reactFiber')); let f = el[key];
    // the fiber reached from the DOM can be the stale alternate, so only the question list is taken from it;
    // everything that changes is read from the DOM
    let qs = null;
    while (f && !qs) { for (const g of [f, f.alternate]) { let h = g && g.memoizedState; while (h && typeof h === 'object' && 'memoizedState' in h) { const v = h.memoizedState; if (v && Array.isArray(v.qs) && v.qs.length && 'phase' in v) qs = v.qs; h = h.next; } } f = f.return; }
    const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
    const phase = $('p.text-4xl') ? 'end' : $('div.bg-slate-50[role=status]') ? 'reveal' : $('[role=timer]') ? 'question' : $('p.bg-amber-100') ? 'count' : 'other';
    const qt = $('p.border-slate-800') && $('p.border-slate-800').textContent;
    const i = qs && qt ? qs.findIndex((x) => x.q === qt) : -1;
    const info = $('div.justify-between') ? $('div.justify-between').textContent : '';
    const nums = (info.split('⭐')[1] || '').match(/\d+/g) || [];
    const bar = $$('div.bg-slate-900 div.text-3xl.font-black').map((e) => +e.textContent);
    const hidden = $$('div.grid.gap-2 > button.min-h-16').map((e, k) => (e.className.includes('opacity-30') ? k : -1)).filter((k) => k >= 0);
    return { phase, i, n: qs ? qs.length : 0, correct: i >= 0 ? qs[i].correct : null, q: qt, opts: i >= 0 ? qs[i].options : null, score: bar, stars: +nums[0], bank: +nums[1], hidden };
  });
  const txt = async (loc) => (await loc.innerText()).replace(/\n/g, ' / ');

  // ---------- 1. home: who are you, topic, level ----------
  await open();
  console.log('H1:', await p.locator('h1').innerText());
  const intro = root.locator('p').first();
  const players = root.locator('div.grid-cols-4 button');
  const chipRows = root.locator('div.flex.flex-wrap.gap-2');
  const topics = chipRows.nth(0).locator('button'), diffs = chipRows.nth(1).locator('button');
  const invite = root.getByRole('button', { name: /להזמין חבר/ }), bot = root.getByRole('button', { name: /לשחק מול בוגה/ });
  const homeBoxes = { intro, players, topics, diffs, invite, bot };
  console.log('intro:', await intro.innerText());
  console.log('players:', await players.allInnerTexts());
  console.log('topics:', await topics.allInnerTexts());
  console.log('diffs:', await diffs.allInnerTexts());
  console.log('buttons:', await invite.innerText(), '|', await bot.innerText());
  console.log('how:', await txt(root.locator('ul').first()));
  await shot('home0', intro, bot, homeBoxes);
  const pickAll = async () => { await players.nth(2).click(); await topics.filter({ hasText: 'חיות וטבע' }).click(); await diffs.filter({ hasText: 'קל' }).click(); };
  await pickAll();
  await shot('home1', intro, bot, homeBoxes);
  await shot('how', root.locator('h2', { hasText: 'איך משחקים' }), root.locator('ul').first(), { li: root.locator('ul').first().locator('li') });

  // ---------- 2. invite a friend ----------
  await invite.click(); await p.clock.runFor(300);
  const wait = root.locator('div.bg-violet-50').first();
  console.log('wait:', await txt(wait));
  await shot('wait', wait, wait, { link: wait.locator('p[dir=ltr]'), wa: wait.locator('a'), copy: wait.locator('button'), status: wait.locator('[role=status]') });

  // ---------- 3-5. a full game against the computer ----------
  await open(); await pickAll();
  await p.evaluate(() => { window.__rv = 0.5; });   // bot: answers after 6.75 s, correctly (0.5 < 0.7)
  await bot.click(); await p.clock.runFor(200);
  const bar = root.locator('div.bg-slate-900').first();
  console.log('count:', await txt(root.locator('p.bg-amber-100')));
  await shot('count', bar, root.locator('p.bg-amber-100'), {});
  await p.clock.runFor(3000);
  const opts = root.locator('div.grid.gap-2 > button.min-h-16');
  const life = root.locator('div.grid-cols-3 button');
  const info = root.locator('div.justify-between').first();
  const qBox = root.locator('p.border-slate-800').first();
  const timer = root.locator('[role=timer]');
  const statusQ = root.locator('p[role=status]').last();
  const reveal = root.locator('div.bg-slate-50[role=status]');
  const qBoxes = () => ({ bar, info, timer, q: qBox, opts, life, status: statusQ });
  const log = [];
  // plan per question: when I answer (ms), right or wrong, lifelines, and the bot (rv)
  const PLAN = [
    { at: 3000, ok: true, rv: 0.5, shots: true },
    { at: 2600, ok: true, rv: 0.5 },
    { at: 4000, ok: true, rv: 0.5, half: true, extra: true },
    { at: 3200, ok: true, rv: 0.9 },
    { at: 8200, ok: false, rv: 0.5 },
    { at: 3600, ok: true, rv: 0.5 },
    { at: 9000, ok: true, rv: 0.5 },
    { at: 3400, ok: true, rv: 0.5, gold: true },
  ];
  for (let i = 0; i < PLAN.length; i++) {
    const P = PLAN[i];
    let s = await state();
    if (s.phase !== 'question' || s.i !== i) throw new Error('unexpected state ' + JSON.stringify(s));
    const k = 'q' + (i + 1);
    console.log(k, '|', await info.innerText(), '|', s.q, '|', JSON.stringify(s.opts), 'correct', s.correct, 'stars', s.stars, 'bank', s.bank);
    let spent = 0;
    const run = async (ms) => { await p.clock.runFor(ms); spent += ms; };
    if (P.shots || P.gold) { await run(1400); await shot(k + 'a', bar, statusQ, qBoxes()); }
    if (P.half) {
      await run(1400); await shot(k + 'a', bar, statusQ, qBoxes());
      await life.nth(0).click(); await run(400); s = await state(); console.log('  after 50:50 hidden', s.hidden, 'stars', s.stars);
      await shot(k + 'b', bar, statusQ, qBoxes());
      if (P.extra) { await life.nth(2).click(); await run(400); s = await state(); console.log('  after +5: bank', s.bank, await timer.getAttribute('aria-label')); await shot(k + 'c', bar, statusQ, qBoxes()); }
    }
    await p.evaluate((v) => { window.__rv = v; }, P.rv);
    if (P.at > spent) await run(P.at - spent);
    const wrong = [0, 1, 2, 3].filter((x) => x !== s.correct && !(s.hidden || []).includes(x) && x < s.opts.length)[0];
    await opts.nth(P.ok ? s.correct : wrong).click(); await p.clock.runFor(100);
    let s2 = await state();
    if (s2.phase === 'question' && (P.shots || P.gold)) { console.log('  waiting:', await statusQ.innerText()); await shot(k + 'w', bar, statusQ, qBoxes()); }
    for (let n = 0; n < 60 && s2.phase === 'question'; n++) { await p.clock.runFor(250); s2 = await state(); }
    console.log('  reveal:', await txt(reveal), '| score', s2.score, 'stars', s2.stars, 'bank', s2.bank);
    log.push({ i: i + 1, q: s.q, score: s2.score, stars: s2.stars, bank: s2.bank, reveal: await txt(reveal) });
    await shot(k + 'r', bar, reveal, { bar, info, q: qBox, opts, reveal });
    // next question must take the bot's plan for THAT question: set rv before the reveal ends
    if (PLAN[i + 1]) await p.evaluate((v) => { window.__rv = v; }, PLAN[i + 1].rv);
    await p.clock.runFor(4300);
  }
  const s = await state(); console.log('end state', JSON.stringify({ phase: s.phase, score: s.score }));
  const endBox = root.locator('div.text-center').filter({ has: p.locator('p.text-4xl') }).first();
  console.log('end:', await txt(endBox));
  await shot('end', bar, endBox, { bar, verdict: endBox.locator('p.text-4xl'), btns: endBox.locator('div.flex.flex-wrap > *') });
  B.log = log;
  fs.writeFileSync('boxes.js', 'globalThis.BOXES = ' + JSON.stringify(B) + ';\n');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
