// THE FILM (16:9 tutorial) — ערכה לאסיפת הורים (/classroom/parents-meeting-kit): real captures of the live page on
// the left, step header + tips on the right.
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;

  const C = { paper: '#fffefa', ink: '#14162d', muted: '#686d87', red: '#cf2f56', blue: '#226bd7', green: '#23874d', yellow: '#fff4bb', cyan: '#00bfe8', orange: '#e08a00', purple: '#8a4fd8', lilac: '#f4edff', blush: '#fff1f5', line: '#dde2ed', card: '#ffffff' };
  UI.setTheme({ accent: C.red, accent2: C.blue, ok: C.green, ink: C.ink, muted: C.muted, app: C.paper });
  const IMG = {};
  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));

  const DX = 70, DW = 1190;
  const PX0 = 1320, PX1 = 1862, PW = PX1 - PX0, PC = (PX0 + PX1) / 2;
  const LC = DX + DW / 2;

  // ---------- text ----------
  const fontOf = (size, w, fam = 'Heebo') => `${w} ${size}px "${fam}", "Noto Color Emoji", "Segoe UI Emoji", sans-serif`;
  function measure(ctx, s, size, w = 800, fam) { ctx.save(); ctx.font = fontOf(size, w, fam); ctx.direction = 'rtl'; const m = ctx.measureText(s).width; ctx.restore(); return m; }
  function he(ctx, s, x, y, { size = 60, w = 800, color = C.ink, align = 'center', alpha = 1, maxW, dir = 'rtl', fam } = {}) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    let sz = size;
    if (maxW) { const mw = measure(ctx, s, sz, w, fam); if (mw > maxW) sz *= maxW / mw; }
    ctx.font = fontOf(sz, w, fam); ctx.direction = dir; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color; ctx.fillText(s, x, y);
    ctx.restore();
  }
  function wrap(ctx, str, size, w, weight = 500, max = 3) {
    if (str.includes('|')) return str.split('|').flatMap((p) => wrap(ctx, p, size, w, weight, max)).slice(0, max);
    const words = str.split(' '), lines = []; let cur = '';
    for (const wd of words) { const tryS = cur ? cur + ' ' + wd : wd; if (measure(ctx, tryS, size, weight) > w && cur) { lines.push(cur); cur = wd; } else cur = tryS; }
    if (cur) lines.push(cur); return lines.slice(0, max);
  }
  function card(ctx, x, y, w, h, { fill = C.card, r = 30, seed = 1, shadow = 12, lw = 4.5, stroke = C.ink, shadowColor = C.ink } = {}) {
    if (shadow) { ctx.fillStyle = shadowColor; ctx.beginPath(); ctx.roundRect(x + shadow * 0.8, y + shadow, w, h, r); ctx.fill(); }
    G.rrect(ctx, x, y, w, h, r, { fill, lw, seed, stroke, amp: 1 });
  }
  function pill(ctx, cx, cy, s, { size = 44, w = 800, bg = C.yellow, fg = C.ink, padX = 34, h, seed = 3, shadow = 7, dir = 'rtl', fam } = {}) {
    const ww = measure(ctx, s, size, w, fam) + padX * 2, hh = h || size * 1.75;
    card(ctx, cx - ww / 2, cy - hh / 2, ww, hh, { fill: bg, r: hh / 2, seed, shadow, lw: 4 });
    he(ctx, s, cx, cy + size * 0.36, { size, w, color: fg, dir, fam });
    return ww;
  }
  function popAt(ctx, t, t0, cx, cy, fn, { dur = 0.3, over = 2.2, rot = 0 } = {}) {
    const p = UI.pop(t, t0, dur, over);
    if (p <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(p, p); fn(ctx); ctx.restore();
  }
  function img(ctx, im, cx, bottom, h, { flip = false, rot = 0, alpha = 1 } = {}) {
    if (!im) return;
    const w = im.width * h / im.height;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, bottom); ctx.rotate(rot); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
  }
  function confetti(ctx, t, t0, cx, cy, { n = 60, spread = 900, seed = 1 } = {}) {
    const a = t - t0;
    if (a < 0 || a > 2.2) return;
    const cols = [C.red, C.blue, C.green, '#f2b705', C.purple, C.cyan, C.orange];
    for (let i = 0; i < n; i++) {
      const r = (k) => U.hash(seed * 1000 + i * 7 + k);
      const ang = -Math.PI / 2 + (r(1) - 0.5) * 2.6, sp = spread * (0.45 + r(2) * 0.6);
      const x = cx + Math.cos(ang) * sp * a, y = cy + Math.sin(ang) * sp * a + 900 * a * a;
      ctx.save(); ctx.globalAlpha = clamp(1.6 - a); ctx.translate(x, y); ctx.rotate(a * (4 + r(3) * 8)); ctx.scale(1, Math.abs(Math.cos(a * 7 + i)));
      ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-11, -6, 22, 12); ctx.restore();
    }
  }

  // ---------- backgrounds ----------
  function bg(ctx) {
    ctx.drawImage(Studio.cache('bg', (x) => {
      x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(20,22,45,0.09)';
      for (let yy = 30; yy < H; yy += 44) for (let xx = 30; xx < W; xx += 44) { x.beginPath(); x.arc(xx, yy, 2.6, 0, Math.PI * 2); x.fill(); }
    }, { variants: 1 }), 0, 0, W, H);
  }
  function heroBg(ctx) {
    ctx.drawImage(Studio.cache('hero', (x) => {
      const g = x.createLinearGradient(W, 0, 0, H);
      g.addColorStop(0, '#ffe3ea'); g.addColorStop(0.55, '#e3efff'); g.addColorStop(1, C.yellow);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(20,22,45,0.06)';
      for (let yy = 30; yy < H; yy += 44) for (let xx = 30; xx < W; xx += 44) { x.beginPath(); x.arc(xx, yy, 2.6, 0, Math.PI * 2); x.fill(); }
    }, { variants: 1 }), 0, 0, W, H);
  }

  // ---------- the step panel (right) ----------
  function header(ctx, t, f) {
    popAt(ctx, t, f.t, PX1 - 54, 150, (c) => {
      c.fillStyle = C.ink; c.beginPath(); c.arc(5, 7, 54, 0, Math.PI * 2); c.fill();
      c.fillStyle = f.color; c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.fill();
      c.strokeStyle = C.ink; c.lineWidth = 4.5; c.stroke();
      he(c, String(f.n), 0, 23, { size: 66, w: 900, color: '#fff', dir: 'ltr' });
    });
    const a = UI.fadeIn(t, f.t + 0.06, 0.2), dx = (1 - ease.outCubic(UI.fadeIn(t, f.t + 0.06, 0.35))) * -40;
    he(ctx, f.title, PX1 - 130 + dx, 176, { size: 60, w: 900, align: 'right', alpha: a, maxW: PW - 130 });
    const u = ease.outCubic(UI.fadeIn(t, f.t + 0.15, 0.4));
    if (u > 0) {
      const x1 = PX1 - 130, len = Math.min(measure(ctx, f.title, 60, 900), PW - 130) * u;
      G.line(ctx, [[x1, 200], [x1 - len, 204]], { color: f.color, lw: 9, seed: f.n * 3, amp: 1.2 });
    }
    const sa = UI.fadeIn(t, f.t + 0.2, 0.25);
    wrap(ctx, f.sub, 40, PW, 500).forEach((ln, k) => he(ctx, ln, PX1, 290 + k * 54, { size: 40, w: 500, color: '#43485f', align: 'right', alpha: sa }));
  }
  function tip(ctx, t, t0, title, note, { y = 600, color = C.yellow, seed = 300 } = {}) {
    popAt(ctx, t, t0, PC, y, (c) => {
      const lines = note ? wrap(c, note, 32, PW - 70, 500, 3) : [];
      const h = 96 + lines.length * 42;
      card(c, -PW / 2, -48, PW, h, { fill: color, r: 26, seed, shadow: 8, lw: 3.5 });
      he(c, title, PW / 2 - 34, 14, { size: 40, w: 900, align: 'right', maxW: PW - 68 });
      lines.forEach((ln, k) => he(c, ln, PW / 2 - 34, 64 + k * 42, { size: 32, w: 500, color: C.ink, align: 'right' }));
    }, { rot: -0.015 });
  }
  function character(ctx, t, t0, im, { h = 230, rot = 0.03, flip = false } = {}) {
    const p = ease.outBack(clamp((t - t0) / 0.45), 1.5);
    if (p > 0) img(ctx, im, PC + 60, 1060 + (1 - p) * 400 - hop(t, 10), h, { rot, flip });
  }

  // ---------- real captures (DSF 2: 2 image px per CSS px) ----------
  // draw the page CSS rect r of a capture whose top-left is org (page CSS), at scale k; returns a page->screen map
  function cropAt(ctx, im, org, r, cx, top, k, o = {}) {
    const { rot = 0, seed = 400, alpha = 1, frame = true } = o;
    const w = r[2] * k, h = r[3] * k, x = cx - w / 2;
    const g = { x, y: top, w, h, k, map: (b) => b && [x + (b[0] - r[0]) * k, top + (b[1] - r[1]) * k, b[2] * k, b[3] * k] };
    if (!im || alpha <= 0) return g;
    const sx = (r[0] - org[0]) * 2, sy = (r[1] - org[1]) * 2, sw = r[2] * 2, sh = r[3] * 2;
    ctx.save(); ctx.globalAlpha *= alpha;
    if (rot) { ctx.translate(cx, top + h / 2); ctx.rotate(rot); ctx.translate(-cx, -top - h / 2); }
    if (frame) card(ctx, x - 12, top - 12, w + 24, h + 24, { seed, r: 26 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, top, w, h, 16); ctx.clip(); ctx.fillStyle = o.fill || '#fff'; ctx.fillRect(x, top, w, h); ctx.drawImage(im, sx, sy, sw, sh, x, top, w, h); ctx.restore();
    ctx.restore();
    return g;
  }
  const pick = (t, list) => { let i = 0; for (let k = 0; k < list.length; k++) if (t >= list[k].t) i = k; return i; };
  function states(ctx, t, list, org, r, cx, top, k, o = {}) {
    const i = pick(t, list), a = i ? clamp((t - list[i].t) / (o.fade || 0.25)) : 1;
    const base = i && a < 1 ? i - 1 : i;
    let g = cropAt(ctx, IMG[list[base].k], org, r, cx, top, k, o);
    if (i && a < 1) g = cropAt(ctx, IMG[list[i].k], org, r, cx, top, k, { ...o, alpha: a, frame: false });
    return g;
  }
  function ring(ctx, t, t0, r, { color = C.red, pad = 8, until = 1e9, rad = 18 } = {}) {
    const a = UI.fadeIn(t, t0, 0.2) * (1 - UI.fadeIn(t, until, 0.15)); if (a <= 0 || !r) return;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 7 + 2.5 * Math.sin((t - t0) * 7);
    ctx.beginPath(); ctx.roundRect(r[0] - pad, r[1] - pad, r[2] + pad * 2, r[3] + pad * 2, Math.min(rad, r[3] / 2 + pad)); ctx.stroke(); ctx.restore();
  }
  const tapR = (ctx, t, t0, r, color = 'rgba(207,47,86,0.8)') => r && UI.tap(ctx, r[0] + r[2] / 2, r[1] + r[3] / 2, t, t0, { color, size: 100 });

  // page CSS boxes (shoot.js -> boxes.js). Element captures carry their page origin in BX[k].org.
  // Printed sheets (img/sheet-*.png) are element shots of the print preview pages, 862x1220 CSS at DSF 2 (origin 0,0).
  const BX = globalThis.BOXES, org = (k) => BX[k].org.slice(0, 2), O = [0, 0];
  const D = BX.dialog, PAGE = '#fffefa', SHEET = [0, 0, 862, 1220];
  const union = (bs) => { const x0 = Math.min(...bs.map((b) => b[0])), y0 = Math.min(...bs.map((b) => b[1])), x1 = Math.max(...bs.map((b) => b[0] + b[2])), y1 = Math.max(...bs.map((b) => b[1] + b[3])); return [x0, y0, x1 - x0, y1 - y0]; };
  const slideIn = (t, t0) => ease.outCubic(clamp((t - t0) / 0.3));

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx);
    const sp = ease.outBack(clamp((t - ev.q1 - 0.15) / 0.55), 1.4);
    if (sp > 0) cropAt(ctx, IMG.young, O, [0, 0, 862, 1000], 400, 110 + (1 - sp) * 900 - hop(t, 6), 0.84, { rot: -0.03, seed: 40 });
    const X = 1340;
    he(ctx, 'אסיפת הורים בקרוב?', X, 250, { size: 58, w: 800, color: '#474c66', alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 960 });
    popAt(ctx, t, ev.q2, X, 400, (c) => he(c, 'ערכה לאסיפת הורים', 0, 0, { size: 120, w: 900, color: C.red, maxW: 1000 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 560, (c) => pill(c, 0, 0, 'למורות ולמורים, א׳–ו׳', { size: 40, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => {
      const t0 = T(1, 1 + i * 0.35), x = X + 290 - i * 290;
      popAt(ctx, t, t0, x, 770, (c) => {
        card(c, -135, -78, 270, 156, { fill: ['#dcfce7', C.yellow, '#e3efff'][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
        he(c, e, 0, -6, { size: 60, w: 800, dir: 'ltr' });
        he(c, lbl, 0, 54, { size: 34, w: 900, maxW: 240 });
      }, { rot: [-0.04, 0.03, -0.02][i] });
    });
    const fp = clamp((t - ev.free) / 0.18);
    if (fp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(fp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(X, 960); ctx.rotate(-0.03); ctx.scale(sc, sc); ctx.globalAlpha = clamp(fp * 2);
      pill(ctx, 0, 0, 'חינם, בלי הרשמה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. SELF-ASSESSMENT 1–3 =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const R = [0, 30, 862, 910], K = 1.1, p = slideIn(t, S.steps[0].t + 0.2);
    const g = cropAt(ctx, IMG.young, O, R, LC, (H - R[3] * K) / 2 + (1 - p) * 120, K, { seed: 50, alpha: p });
    ring(ctx, t, ev.ringChips, g.map([43, 195, 170, 296]), { color: C.red, pad: 6, until: ev.tipTen - 0.1, rad: 14 });
    ring(ctx, t, ev.tipTen, g.map([43, 495, 776, 300]), { color: C.blue, pad: 6, rad: 18 });
    tip(ctx, t, ev.tipSix, '😊 😐 🙁 שלושה פרצופים', 'כמעט תמיד, לפעמים|או עדיין לא', { seed: 301, color: '#ffe3ea', y: 560 });
    tip(ctx, t, ev.tipTen + 0.3, '✏️ שאלות וציור', 'מה אני יודע/ת לעשות טוב,|ומקום לציור: אני בכיתה', { seed: 302, color: '#e3efff', y: 840 });
  }
  // ================= 2. SELF-ASSESSMENT 4–6 =================
  function shotAnswer(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const R = [0, 30, 862, 1075], K = 0.95, p = slideIn(t, S.steps[1].t + 0.2);
    const g = cropAt(ctx, IMG.older, O, R, LC, (H - R[3] * K) / 2 + (1 - p) * 120, K, { seed: 60, alpha: p });
    ring(ctx, t, ev.ringGrid, g.map([43, 222, 166, 372]), { color: C.blue, pad: 5, until: ev.tipPhone - 0.1, rad: 12 });
    ring(ctx, t, ev.tipPhone, g.map([43, 996, 774, 107]), { color: C.red, pad: 6, rad: 18 });
    tip(ctx, t, ev.tipMix, '🔢 מסמנים מספר בכל שורה', '1 — עדיין לא|4 — כמעט תמיד', { seed: 303, color: '#e3efff', y: 560 });
    tip(ctx, t, ev.tipPhone + 0.3, '🎯 המטרה שלי', 'עד סוף השנה,|ואיך אדע שהצלחתי', { seed: 304, color: C.yellow, y: 840 });
  }
  const tapS = (ctx, t, t0, r, color = 'rgba(207,47,86,0.8)') => r && UI.tap(ctx, r[0] + r[2] / 2, r[1] + r[3] / 2, t, t0, { color, size: 80 });
  // ================= 3. SLOT TABLE =================
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const SL = BX.slots0, g = states(ctx, t, [{ t: 0, k: 'slots0' }, { t: ev.swap, k: 'slots1' }], org('slots0'), SL.org, LC, 110, 1.3, { seed: 70 });
    ring(ctx, t, ev.ringCheck, g.map(union(SL.fields)), { color: C.green, pad: 6, until: ev.tapCheck, rad: 18 });
    tapS(ctx, t, ev.tapCheck, g.map(SL.fields[1]), 'rgba(35,135,77,0.8)');
    ring(ctx, t, ev.ringRed, g.map([SL.summary[0] + 440, SL.summary[1] - 4, 380, SL.summary[3] + 8]), { color: C.red, pad: 6, until: ev.tipNote - 0.1, rad: 16 });
    ring(ctx, t, ev.tipNote, g.map(SL.btn), { color: C.orange, pad: 6, rad: 24 });
    const q = slideIn(t, ev.ringRed + 0.2);
    cropAt(ctx, IMG.schedule, O, [0, 20, 862, 400], LC, 530 + (1 - q) * 120, 1.05, { seed: 71, alpha: q, rot: -0.01 });
    tip(ctx, t, ev.ringRed, '🕒 הלוח נבנה לבד', '16 פגישות:|מ־⁦16:00⁩ עד ⁦19:57⁩', { seed: 305, color: '#e3f6ea', y: 560 });
    tip(ctx, t, ev.tipNote, '🖨️ הדפסת לוח הפגישות', 'שעה, שם התלמיד/ה,|הגיעו והערות', { seed: 306, color: C.yellow, y: 840 });
  }
  // ================= 4. MEETING SUMMARY =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const P = BX.print, a = 1 - UI.fadeIn(t, ev.swapFresh, 0.2);
    const gp = cropAt(ctx, IMG.print, org('print'), P.org, LC, 420, 1.3, { seed: 80, alpha: a });
    if (a > 0) { ring(ctx, t, ev.ringFresh, gp.map(P.btns[3]), { color: C.orange, pad: 5, rad: 24 }); tapS(ctx, t, ev.tapFresh, gp.map(P.btns[3]), 'rgba(224,138,0,0.8)'); }
    const q = slideIn(t, ev.swapFresh);
    const g = cropAt(ctx, IMG.summary, O, [0, 30, 862, 712], LC, 120 + (1 - q) * 120, 1.15, { seed: 81, alpha: q });
    if (q >= 1) { ring(ctx, t, ev.tipFresh, g.map([43, 480, 776, 222]), { color: C.orange, pad: 6, until: ev.tipTeach - 0.1, rad: 14 }); ring(ctx, t, ev.tipTeach, g.map([290, 708, 530, 30]), { color: C.red, pad: 6, rad: 14 }); }
    tip(ctx, t, ev.tipFresh, '🎯 יעדים שסיכמנו יחד', 'מה עושה התלמיד/ה, מה עושים|בבית ומה עושה המורה', { seed: 307, color: '#fff1dc', y: 560 });
    tip(ctx, t, ev.tipTeach, '📅 נבדוק שוב בתאריך', 'בשיחת טלפון, בפגישה|או בהודעה', { seed: 308, color: C.lilac, y: 840 });
  }
  // ================= 5. COMPLIMENT NOTES + PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const P = BX.print, a = 1 - UI.fadeIn(t, ev.swapPr, 0.2);
    const gp = cropAt(ctx, IMG.print, org('print'), P.org, LC, 420, 1.3, { seed: 87, alpha: a });
    if (a > 0) { ring(ctx, t, ev.ringPrint, gp.map(P.btns[4]), { color: C.purple, pad: 5, rad: 24 }); tapS(ctx, t, ev.tapPrint, gp.map(P.btns[4]), 'rgba(138,79,216,0.8)'); }
    const q = slideIn(t, ev.swapPr);
    cropAt(ctx, IMG.notes, O, [0, 40, 862, 452], LC, 80 + (1 - q) * 120, 1.3, { seed: 88, alpha: q });
    const d = slideIn(t, ev.ringPdf - 0.3), RB = [785, 346, 300, 58];
    const gd = cropAt(ctx, IMG.dialog, O, RB, LC, 870 + (1 - d) * 80, 1.4, { seed: 95, alpha: d });
    if (d >= 1) { ring(ctx, t, ev.ringPdf, gd.map(D.pdf), { color: C.red, pad: 3 }); ring(ctx, t, ev.ringPdf + 0.15, gd.map(D.printBtn), { color: C.red, pad: 3 }); }
    tip(ctx, t, ev.tipPages, '⭐ 8 פתקי מחמאה', 'למשל: שמתי לב שעזרת|לחבר כש…', { seed: 309, color: C.yellow, y: 560 });
    tip(ctx, t, ev.swapAns, '🖨️ הדפסה או PDF', 'כל דף בערכה מודפס,|או מורד כ־PDF', { seed: 310, color: '#e3f6ea', y: 840 });
  }
  // ================= END =================
  function shotEnd(ctx, t) {
    heroBg(ctx);
    const LX = 1460;
    ctx.save(); ctx.translate(LX, 360); ctx.rotate((t - ev.logo) * 0.3); ctx.globalAlpha = 0.16 * UI.fadeIn(t, ev.logo, 0.3);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ffbf3f' : '#7cc3ff'; const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1100, Math.sin(a0) * 1100); ctx.lineTo(Math.cos(a1) * 1100, Math.sin(a1) * 1100); ctx.fill(); }
    ctx.restore();
    popAt(ctx, t, ev.logo, LX, 360, (c) => {
      const s = 300;
      c.rotate(Math.sin((t - ev.logo) * 3) * 0.03);
      c.fillStyle = C.ink; c.beginPath(); c.roundRect(-s / 2 + 12, -s / 2 + 14, s, s, 76); c.fill();
      c.save(); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 76); c.clip(); if (IMG.logo) c.drawImage(IMG.logo, -s / 2, -s / 2, s, s); c.restore();
      c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 76); c.stroke();
    }, { dur: 0.45, over: 1.8 });
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    he(ctx, 'עוגה בוגה', LX, 660 + (1 - wp) * 24, { size: 130, w: 900, alpha: wp });
    const L = S.endLines, X = 640;
    he(ctx, 'ערכה לאסיפת הורים', X, 230, { size: 92, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/classroom/parents-meeting-kit', { size: 36, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו ✏️', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'איך אתם מתכוננים לאסיפת הורים?', X, 815, { size: 60, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 900, { size: 50, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1055 + (1 - mp) * 400 - hop(t, 10), 300, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotAnswer }, { t0: T(8), fn: shotCheck },
    { t0: T(11), fn: shotFresh }, { t0: T(14), fn: shotPrint }, { t0: T(17), fn: shotEnd },
  ];
  const SLIDE = 0.24;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['slots0', 'slots1', 'print', 'dialog']) IMG[k] = await L(`img/${k}.png`);
      for (const k of ['young', 'older', 'schedule', 'summary', 'notes']) IMG[k] = await L('img/sheet-' + k + '.png');
    },
    draw(ctx, t) {
      let i = 0;
      for (let k = 0; k < SECTIONS.length; k++) if (t >= SECTIONS[k].t0) i = k;
      const sec = SECTIONS[i], u = i > 0 ? clamp((t - sec.t0) / SLIDE) : 1;
      if (u < 1) {
        const e = 1 - Math.pow(1 - u, 4);
        ctx.save(); ctx.translate(e * W, 0); SECTIONS[i - 1].fn(ctx, sec.t0 - 0.001); ctx.restore();
        ctx.save(); ctx.translate((e - 1) * W, 0); sec.fn(ctx, t); ctx.restore();
        const f = S.steps[i - 1] || { color: C.blue };
        ctx.fillStyle = f.color; ctx.fillRect(e * W - 18, 0, 36, H);
        const fl = 0.55 * (1 - clamp((t - sec.t0) / 0.1)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
      } else sec.fn(ctx, t);
    },
    post: { paper: 0.2, vignette: 0.08, grain: 0.02 },
    fadeOut: 0.9,
  });
})();
