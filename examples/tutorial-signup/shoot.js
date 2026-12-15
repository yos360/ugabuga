// Real captures of ugabuga.co.il/tools/sign-up (src/pages/tools/SignupSheet.jsx + utils/signupSheet.js).
// The page UI is the live site's own; every Supabase call is answered here (route.fulfill), so nothing is written.
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
fs.rmSync('shots', { recursive: true, force: true }); fs.mkdirSync('shots', { recursive: true });
const VW = 1280, VH = 1100;
const BASE = process.env.BASE || 'https://ugabuga.co.il';
const CODE = 'k7m2qa', TOKEN = 'owner-token-12345678';
let row = null; // the one mocked list
const rpc = (fn, a) => {
  if (fn === 'create_party_list3') { row = { share_code: CODE, title: a.p_title, items: a.p_items, details: a.p_details }; return row; }
  if (fn === 'get_party_list3') return row;
  if (fn === 'update_party_list4' || fn === 'update_party_list3') { row = { ...row, title: a.p_title, items: a.p_items, details: a.p_details || row.details }; return row; }
  if (fn === 'claim_party_item2') { row = { ...row, items: row.items.map((it) => it.id === a.p_item_id ? { ...it, takenBy: a.p_name } : it) }; return { share_code: CODE, title: row.title, items: row.items }; }
  return null;
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const boxes = {};
  const mk = async (init) => {
    const c = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
    await c.route(/supabase\.co\//, async (route) => {
      const m = /rpc\/(\w+)/.exec(route.request().url());
      if (!m) return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      let a = {}; try { a = JSON.parse(route.request().postData() || '{}'); } catch { /* */ }
      const out = rpc(m[1], a);
      console.log('rpc', m[1], JSON.stringify(a).slice(0, 120));
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
    });
    if (init) await c.addInitScript(init);
    const p = await c.newPage();
    p.setDefaultTimeout(5000);
    return { c, p };
  };
  const helpers = (p) => {
    const hide = () => p.evaluate(() => {
      if (document.activeElement) document.activeElement.blur();
      if (!document.getElementById('nt')) { const st = document.createElement('style'); st.id = 'nt'; st.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.appendChild(st); }
      for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && e.getAttribute('role') !== 'status') e.style.visibility = 'hidden'; }
      for (const ta of document.querySelectorAll('textarea')) { ta.style.height = (ta.scrollHeight + 4) + 'px'; }
    });
    const vbox = async (loc) => { if (!(await loc.count())) return null; return loc.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }); };
    const scrollTo = async (loc, off) => { await loc.first().evaluate((e, o) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - o), off); await p.waitForTimeout(400); };
    const shot = async (k) => { await hide(); await p.mouse.move(2, 2); await p.waitForTimeout(250); return p.screenshot({ path: `shots/${k}.png` }); };
    return { hide, vbox, scrollTo, shot };
  };

  // ---------- 1. organizer: template + name ----------
  {
    const { c, p } = await mk(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); });
    const { vbox, scrollTo, shot, hide } = helpers(p);
    await p.goto(BASE + '/tools/sign-up?t=parents', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); await hide();
    await scrollTo(p.locator('h1'), 40);
    const sec = p.locator('section').filter({ hasText: 'מה מארגנים?' }).first();
    const chips = sec.locator('a[href^="/tools/sign-up?t="]');
    boxes.tpl = { h1: await vbox(p.locator('h1')), chips: await vbox(chips.first().locator('..')), parents: await vbox(chips.filter({ hasText: 'שיחות הורים' })), title: await vbox(sec.locator('input').first()) };
    console.log('chips:', (await chips.allInnerTexts()).join(' | '));
    await shot('tpl');
    const title = sec.locator('input').first();
    await title.click(); await p.keyboard.type('ג׳2'); await p.waitForTimeout(200);
    console.log('title:', await title.inputValue());
    await shot('tplName');
    // automatic times
    const mk2 = sec.locator('div.bg-sky-50');
    await scrollTo(p.locator('h1'), 40);
    boxes.maker = { box: await vbox(mk2), add: await vbox(mk2.getByRole('button')), title: await vbox(title), hideBox: await vbox(sec.locator('label').filter({ hasText: 'להסתיר' })) };
    console.log('maker:', (await mk2.innerText()).replace(/\n/g, ' | '));
    await shot('maker0');
    await mk2.locator('input[type=date]').fill('2026-12-22');
    await shot('maker1');
    await mk2.getByRole('button').click(); await p.waitForTimeout(400);
    await scrollTo(p.locator('h1'), 40);
    const rows = sec.locator('div.grid.rounded-2xl');
    boxes.made = { box: await vbox(mk2), rows: await Promise.all([0, 1, 2, 3, 4].map((i) => vbox(rows.nth(i)))) };
    console.log('slots:', await rows.count(), (await rows.nth(0).locator('input').evaluateAll((es) => es.map((e) => e.value))).join(' / '));
    await shot('made');
    // share
    const aside = p.locator('aside').filter({ hasText: 'איך זה עובד?' }).first();
    await scrollTo(p.locator('h1'), 40);
    boxes.aside = { aside: await vbox(aside), wa: await vbox(aside.getByRole('button', { name: /וואטסאפ/ })), copy: await vbox(aside.getByRole('button', { name: /העתקת קישור/ })), steps: await vbox(aside.locator('ol')) };
    console.log('aside:', (await aside.innerText()).replace(/\n/g, ' | '));
    await shot('share0');
    await aside.getByRole('button', { name: /העתקת קישור/ }).click(); await p.waitForTimeout(1200);
    await scrollTo(p.locator('h1'), 40);
    const link = aside.locator('bdi');
    boxes.shared = { link: await vbox(link.locator('..')), wa: await vbox(aside.getByRole('button', { name: /וואטסאפ/ })), list: await vbox(p.locator('section ul').first()), count: await vbox(p.locator('section span.rounded-full').filter({ hasText: 'נרשמו' })) };
    console.log('url:', p.url(), 'link:', await link.innerText().catch(() => '-'));
    await shot('shared');
    await c.close();
  }

  // ---------- 2. a parent signs up ----------
  // two parents already booked
  row.items = row.items.map((it, i) => i === 0 ? { ...it, takenBy: 'דנה כהן · הורה של יואב' } : i === 2 ? { ...it, takenBy: 'רון לוי · הורה של מאיה' } : it);
  {
    const { c, p } = await mk();
    const { vbox, scrollTo, shot, hide } = helpers(p);
    await p.goto(BASE + '/hr/' + CODE, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); await hide();
    await scrollTo(p.locator('h1'), 40);
    const sec = p.locator('section').first();
    const slot = sec.locator('ul').first().locator(':scope > li').nth(1);
    boxes.guest = { head: await vbox(sec.locator('h2')), list: await vbox(sec.locator('ul').first()), taken: await vbox(sec.locator('ul').first().locator(':scope > li').first()), slot: await vbox(slot), btn: await vbox(slot.getByRole('button')) };
    console.log('guest:', (await sec.innerText()).replace(/\n/g, ' | ').slice(0, 500));
    await shot('guest');
    await slot.getByRole('button').click(); await p.waitForTimeout(300);
    await slot.locator('input').nth(0).fill('נועה אברהם');
    await slot.locator('input').nth(1).fill('הורה של אורי');
    boxes.form = { slot: await vbox(slot), name: await vbox(slot.locator('input').nth(0)), ok: await vbox(slot.getByRole('button', { name: /אישור/ })) };
    await shot('form');
    await slot.getByRole('button', { name: /אישור/ }).click(); await p.waitForTimeout(1200);
    await scrollTo(p.locator('h1'), 40);
    boxes.done = { slot: await vbox(sec.locator('ul').first().locator(':scope > li').nth(1)), taken: await vbox(sec.locator('ul').first().locator(':scope > li').first()), toast: await vbox(p.locator('[role=status]').filter({ hasText: 'נרשם' })) };
    console.log('done:', (await sec.locator('ul').first().locator(':scope > li').nth(1).innerText()).replace(/\n/g, ' | '), '|| toast:', await p.locator('[role=status]').filter({ hasText: 'נרשם' }).innerText().catch(() => '-'));
    await shot('done');
    await c.close();
  }

  // ---------- 3. the organizer sees everyone ----------
  {
    const { c, p } = await mk();
    const { vbox, scrollTo, shot, hide } = helpers(p);
    await p.goto(BASE + '/hr/' + CODE + '#k=' + TOKEN, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); await hide();
    await scrollTo(p.locator('h1'), 40);
    const sec = p.locator('section').first();
    const aside = p.locator('aside').filter({ hasText: 'איך זה עובד?' }).first();
    boxes.owner = { count: await vbox(sec.locator('span.rounded-full').filter({ hasText: 'נרשמו' })), list: await vbox(sec.locator('ul').first()), r: await Promise.all([0, 1, 2].map((i) => vbox(sec.locator('ul').first().locator(':scope > li').nth(i)))), print: await vbox(aside.getByRole('button', { name: /הדפסה/ })), edit: await vbox(sec.getByRole('button', { name: /עריכת/ })) };
    console.log('owner:', (await sec.innerText()).replace(/\n/g, ' | ').slice(0, 400));
    await shot('owner');
    await c.close();
  }
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
