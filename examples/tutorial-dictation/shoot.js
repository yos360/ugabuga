// Real captures of ugabuga.co.il/learn/dictation (src/learn/LearnPages.jsx Dictation + learnData.js DICTATION_G4).
// Headless Chrome has no Hebrew voice, so a he-IL voice is stubbed to enable the page's own voice mode.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
fs.rmSync('shots', { recursive: true, force: true }); fs.mkdirSync('shots');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const c = await b.newContext({ viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2, locale: 'he-IL' });
  await c.route(/supabase\.co\//, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await c.addInitScript(() => {
    let x = 7; Math.random = () => (x = (x * 16807) % 2147483647) / 2147483647; // same shuffle every run
    const v = { lang: 'he-IL', name: 'Hebrew', default: false, localService: true, voiceURI: 'he' };
    const s = { getVoices: () => [v], speak() {}, cancel() {}, resume() {}, pause() {}, addEventListener() {}, removeEventListener() {}, speaking: false, pending: false, paused: false };
    Object.defineProperty(window, 'speechSynthesis', { value: s });
  });
  const p = await c.newPage(); p.setDefaultTimeout(6000);
  const boxes = {};
  const vbox = (l) => l.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); });
  const to = async (l, o) => { await l.first().evaluate((e, o) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - o, behavior: 'instant' }), o); await p.waitForTimeout(350); };
  const shot = async (k, keep) => {
    await p.evaluate((keep) => {
      document.activeElement?.blur();
      if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}'; document.head.appendChild(st); }
      if (!keep) for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'fixed' || s.position === 'sticky') e.style.visibility = 'hidden'; }
    }, keep);
    await p.waitForTimeout(250); await p.screenshot({ path: `shots/${k}.png` });
  };
  await p.goto('https://ugabuga.co.il/learn/dictation', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const g4 = p.locator('#grade-4'), tool = p.locator('.ln-box').first();
  await shot('tmp');
  await to(g4.locator('h2'), 40);
  const card = g4.locator('.ln-box').first();
  boxes.g4 = { h2: await vbox(g4.locator('h2')), card: await vbox(card), all: await vbox(g4.locator('.ln-btn')), words: await vbox(card.locator('p').nth(0)), sent: await vbox(card.locator('p').nth(1)), tip: await vbox(card.locator('p').nth(2)), go: await vbox(card.getByRole('button', { name: /להכתבה/ })), sheet: await vbox(card.getByRole('button', { name: /דף תרגול/ })) };
  await shot('g4');
  await card.getByRole('button', { name: /להכתבה/ }).click(); await p.waitForTimeout(900);
  await to(tool, 40);
  const bt = (re) => p.getByRole('button', { name: re }).first();
  boxes.tool = { box: await vbox(tool), chip: await vbox(tool.locator('.ln-chip[aria-pressed="true"]')), parent: await vbox(bt(/הורה מקריא/)), voice: await vbox(bt(/הקראה קולית/)), mix: await vbox(bt(/סדר מעורבב/)), start: await vbox(bt(/מתחילים \(/)), print: await vbox(bt(/דף הכתבה להדפסה/)) };
  await shot('tool');
  // parent mode
  await bt(/מתחילים \(/).click(); await p.waitForTimeout(400); await to(tool, 40);
  boxes.run = { box: await vbox(tool), big: await vbox(tool.locator('.ln-big')), next: await vbox(bt(/הבאה/)) };
  await shot('run1'); await bt(/הבאה/).click(); await to(tool, 40); await shot('run2'); await bt(/הבאה/).click(); await to(tool, 40); await shot('run3');
  while (await tool.locator('.ln-big').count()) { await bt(/הבאה/).click(); await p.waitForTimeout(60); }
  await to(tool, 40); console.log('order:', (await tool.locator('ol').innerText()).replace(/\n/g, ' ')); boxes.check = { box: await vbox(tool), list: await vbox(tool.locator('ol')) }; await shot('check');
  await bt(/רשימה אחרת/).click(); await p.waitForTimeout(300);
  // voice mode: ten right, two typical mistakes
  await bt(/הקראה קולית/).click(); await to(tool, 40); boxes.v0 = { box: await vbox(tool), voice: await vbox(bt(/הקראה קולית/)), start: await vbox(bt(/מתחילים \(/)) }; await shot('voice0');
  await bt(/סדר מעורבב/).click(); // keep the list order so the two mistakes are predictable
  await bt(/מתחילים \(/).click(); await p.waitForTimeout(400);
  const W = ['תחרות', 'שטיח', 'מתנה', 'מטבע', 'החלטה', 'תקופה', 'טיול', 'כותרת', 'משפט', 'תוצאה', 'ליטוף', 'תרבות'];
  const bad = { שטיח: 'שתיח', החלטה: 'החלתה' };
  for (const [i, w] of W.entries()) {
    const inp = tool.locator('input'); await inp.fill(bad[w] || w);
    if (i === 0) { await to(tool, 40); boxes.voice = { again: await vbox(bt(/שמיעה שוב/)), inp: await vbox(inp), next: await vbox(bt(/הבאה/)), box: await vbox(tool) }; await shot('voice1'); }
    await bt(/הבאה/).click(); await p.waitForTimeout(80);
  }
  await to(tool, 40);
  const li = tool.locator('ol li');
  boxes.res = { box: await vbox(tool), h: await vbox(tool.locator('h2')), l1: await vbox(li.nth(1)), l4: await vbox(li.nth(4)) };
  console.log('result:', (await tool.innerText()).replace(/\n/g, ' | ')); await shot('res');
  // own list
  await bt(/רשימה אחרת/).click(); await p.waitForTimeout(300);
  await bt(/הורה מקריא/).click(); await bt(/סדר מעורבב/).click(); await bt(/רשימה משלי/).click(); await to(tool, 40);
  boxes.own = { box: await vbox(tool), chip: await vbox(bt(/רשימה משלי/)), ta: await vbox(tool.locator('textarea')) };
  await shot('own0');
  await tool.locator('textarea').fill('מחברת\nילקוט\nהפסקה\nחברים\nמורה'); await to(tool, 40);
  boxes.own.start = await vbox(bt(/מתחילים \(/)); boxes.own.print = await vbox(bt(/דף הכתבה להדפסה/));
  console.log('own:', await bt(/מתחילים \(/).innerText()); await shot('own1');
  // practice sheet
  await p.goto('https://ugabuga.co.il/learn/dictation', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
  await p.locator('#grade-4 .ln-box').first().getByRole('button', { name: /דף תרגול/ }).click(); await p.waitForTimeout(1500);
  await shot('sheet', true);
  boxes.sheet = { pdf: await vbox(p.getByRole('button', { name: /הורדה כ-PDF/ })), print: await vbox(p.getByRole('button', { name: /^.{0,4}הדפסה$/ })), gaps: await vbox(p.locator('.gaps')), sort: await vbox(p.locator('.sort')) };
  const art = p.locator('article.ln-print'); console.log('articles', await art.count());
  for (let i = 0; i < 2; i++) { boxes['art' + i] = await vbox(art.nth(i)); }
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes, null, 1)); console.log(JSON.stringify(boxes));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
