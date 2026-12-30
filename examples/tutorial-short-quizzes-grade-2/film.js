// THE FILM (16:9 tutorial): short maths quizzes for grade 2 (/math/tests/grade-2/short-quizzes). Real captures on the left, step header + tips on the right.
// Hook and end card: the pixelcore reading room (px/), nearest-neighbour at 4x.
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;

  const C = { paper: '#fffefa', ink: '#14162d', muted: '#686d87', red: '#cf2f56', blue: '#226bd7', green: '#23874d', yellow: '#fff4bb', cyan: '#00bfe8', orange: '#e08a00', purple: '#8a4fd8', lilac: '#f4edff', blush: '#fff1f5', line: '#dde2ed', card: '#ffffff' };
  UI.setTheme({ accent: C.red, accent2: C.blue, ok: C.green, ink: C.ink, muted: C.muted, app: C.paper });
  const IMG = {}; const PXF = [];
  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));

  const DX = 70, DW = 1190;
  const PX0 = 1320, PX1 = 1862, PW = PX1 - PX0, PC = (PX0 + PX1) / 2;
  const LC = DX + DW / 2;

  // ---------- text ----------
  const fontOf = (size, w, fam = 'Heebo') => `${w} ${size}px "${fam}", "Noto Color Emoji", "Segoe UI Emoji", "Segoe UI", sans-serif`;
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
  function heroBg(ctx, t = 0) {
    if (PXF.length) {
      const f = PXF[Math.floor(t * 30) % PXF.length];
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(f, 0, 0, W, H); ctx.restore();
      return;
    }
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
      he(c, f.icon || String(f.n), 0, 20, { size: 54, w: 900, color: '#fff', dir: 'ltr' });
    });
    const a = UI.fadeIn(t, f.t + 0.06, 0.2), dx = (1 - ease.outCubic(UI.fadeIn(t, f.t + 0.06, 0.35))) * -40;
    he(ctx, f.title, PX1 - 130 + dx, 176, { size: 60, w: 900, align: 'right', alpha: a, maxW: PW - 130 });
    const u = ease.outCubic(UI.fadeIn(t, f.t + 0.15, 0.4));
    if (u > 0) {
      const x1 = PX1 - 130, len = Math.min(measure(ctx, f.title, 60, 900), PW - 130) * u;
      G.line(ctx, [[x1, 200], [x1 - len, 204]], { color: f.color, lw: 9, seed: f.n * 3, amp: 1.2 });
    }
    const sa = UI.fadeIn(t, f.t + 0.2, 0.25);
    wrap(ctx, f.sub, 40, PW, 500).forEach((ln, k) => he(ctx, ln, PX1, 290 + k * 54, { size: 40, w: 500, color: C.muted, align: 'right', alpha: sa }));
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
  function character(ctx, t, t0, im, { h = 230, rot = 0.03, flip = false, x = PC + 60 } = {}) {
    const p = ease.outBack(clamp((t - t0) / 0.45), 1.5);
    if (p > 0) img(ctx, im, x, 1060 + (1 - p) * 400 - hop(t, 10), h, { rot, flip });
  }

  // ---------- real captures (DSF 2: 2 image px per CSS px) ----------
  // draw the page CSS rect r of a capture whose top-left is org (page CSS), at scale k; returns a page->screen map
  function cropAt(ctx, im, org, r, cx, top, k, { rot = 0, seed = 400, alpha = 1, frame = true } = {}) {
    const w = r[2] * k, h = r[3] * k, x = cx - w / 2;
    const g = { x, y: top, w, h, k, map: (b) => b && [x + (b[0] - r[0]) * k, top + (b[1] - r[1]) * k, b[2] * k, b[3] * k] };
    if (!im || alpha <= 0) return g;
    const sx = (r[0] - org[0]) * 2, sy = (r[1] - org[1]) * 2, sw = r[2] * 2, sh = r[3] * 2;
    ctx.save(); ctx.globalAlpha *= alpha;
    if (rot) { ctx.translate(cx, top + h / 2); ctx.rotate(rot); ctx.translate(-cx, -top - h / 2); }
    if (frame) card(ctx, x - 12, top - 12, w + 24, h + 24, { seed, r: 26 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, top, w, h, 16); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(x, top, w, h); ctx.drawImage(im, sx, sy, sw, sh, x, top, w, h); ctx.restore();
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


  // captures: the page at 1000 CSS px and the print pages 862x1219, DSF 2 (shoot.cjs)
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219], QUIZ = [70, 60, 722, 820], ANS = [452, 167, 327, 134];
  const TOPICS = [116, 582, 768, 172], VERS = [116, 752, 768, 100], NEWB = [300, 852, 400, 80], PREVIEW = [100, 960, 784, 312];
  const BX = { add: [498, 637, 210, 47], both: [530, 800, 135, 47], a: [432, 800, 91, 47], b: [335, 800, 89, 47], fresh: [408, 862, 184, 61], print: [116, 1013, 220, 52] };
  const CELL = (i) => [i % 2 ? 89 : 446, 224 + Math.floor(i / 2) * 167, 326, 148];
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });
  const crop = (c, k, r, w, seed) => cropAt(c, IMG[k], O, r, 0, -r[3] * w / r[2] / 2, w / r[2], { seed });
  const at = (ctx, x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(ctx); ctx.restore(); };
  const fade = (ctx, a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; fn(); ctx.restore(); };
  const FIVE = [['all0', 'חיבור וחיסור'], ['all2', 'בעיות מילוליות'], ['all4', 'קריאת שעון'], ['all6', 'חשבון בכסף'], ['all8', 'כפל ראשון']];

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['all4', 250, 300, -0.09, 0.02], ['all6', 740, 290, 0.08, 0.25], ['all8', 240, 790, 0.06, 0.5], ['all2', 750, 780, -0.06, 0.75], ['all0', 495, 545, 0.02, 1]].forEach(([k, x, y, r, d], n) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (n % 2 ? 1 : -1), (c) => page(c, k, 0, -270, 380, 500 + n), { rot: r }));
    const X = 1440;
    he(ctx, 'סיימתם נושא בחשבון?', X, 232, { size: 60, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'בודקים מה הילדים כבר יודעים', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'מבדקים בחשבון', 0, 0, { size: 132, w: 900, color: C.purple, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'לכיתה ב׳, מוכנים להדפסה', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => popAt(ctx, t, T(1, 0.5 + i * 0.35), X + 270 - i * 270, 775, (c) => {
      card(c, -122, -72, 244, 144, { fill: [C.yellow, '#ffe3ea', '#e3f6ea'][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
      he(c, e, 0, -6, { size: 56, w: 800, dir: 'ltr' });
      he(c, lbl, 0, 50, { size: 34, w: 900, maxW: 220 });
    }, { rot: [-0.04, 0.03, -0.02][i] }));
    const fp = clamp((t - ev.free) / 0.18);
    if (fp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(fp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(X, 950); ctx.rotate(-0.03); ctx.scale(sc, sc); ctx.globalAlpha = clamp(fp * 2);
      pill(ctx, 0, 0, 'חינם, בלי הרשמה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. TOPIC =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapAdd + 0.1, k: 'padd' }], O, TOPICS, LC, 70, 1.48, { seed: 50, fade: 0.1 });
    ring(ctx, t, ev.ringAdd, g.map(BX.add), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapAdd, g.map(BX.add));
    fade(ctx, 1 - 0.82 * clamp((t - ev.tapAdd - 0.1) / 0.2), () => FIVE.forEach(([k, lbl], n) => popAt(ctx, t, ev.sheets + n * 0.16, LC + 478 - n * 239, 690, (c) => {
      page(c, k, 0, -230, 206, 51 + n); pill(c, 0, 112, lbl, { size: 29, w: 900, bg: ['#ffedd5', '#e3efff', '#e3f6ea', C.yellow, '#ffe3ea'][n], padX: 14, seed: 60 + n, shadow: 4 });
    }, { rot: (n % 2 ? 1 : -1) * 0.012 })));
    popAt(ctx, t, ev.opened, LC, 710, (c) => crop(c, 'add0', [70, 60, 722, 660], 680, 57), { over: 1.4 });
    tip(ctx, t, ev.tipFive, '📝 חמישה נושאים', 'בוחרים רק את|מה שכבר נלמד', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tip100, '💯 ציון עד 100', 'למעלה כתוב כמה נקודות|שווה כל שאלה', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. VERSION =================
  function shotVersion(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = cropAt(ctx, IMG.padd, O, VERS, LC, 60, 1.48, { seed: 60 });
    ring(ctx, t, ev.ringBoth, g.map(BX.both), { color: C.blue, pad: 5 });
    [['add0', 'גרסה א׳', '#ffedd5', ev.verA], ['add1', 'גרסה ב׳', '#e3efff', ev.verB]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -300 : 300), 620, (c) => {
      const m = crop(c, k, QUIZ, 545, 62 + i);
      ring(c, t, ev.same, m.map(CELL(3)), { color: C.red, pad: 2, until: ev.same2 - 0.05 }); ring(c, t, ev.same2, m.map(CELL(6)), { color: C.red, pad: 2 });
      pill(c, 0, 370, lbl, { size: 42, w: 900, bg: col, seed: 66 + i });
    }, { rot: [0.01, -0.01][i] }));
    tip(ctx, t, ev.same, '👥 יושבים זה ליד זה?', 'כל אחד מקבל גרסה אחרת,|באותה רמה', { seed: 303, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.same2 + 0.3, '🔢 מה ההבדל?', 'אותם סוגי שאלות,|מספרים אחרים', { seed: 304, color: '#e3efff', y: 790 });
  }
  // ================= 3. NEW NUMBERS =================
  function shotNew(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = cropAt(ctx, IMG.padd, O, NEWB, LC, 60, 2.1, { seed: 70 });
    ring(ctx, t, ev.ringNew, g.map(BX.fresh), { color: C.red, pad: 5 }); tapR(ctx, t, ev.tapNew, g.map(BX.fresh));
    // both sheets turn over and come back with other numbers
    const turn = (x, y, w, r, a, b, t0, seed) => popAt(ctx, t, seed === 71 ? ev.newA : ev.newB, x, y, (c) => {
      const u = clamp((t - t0) / 0.45); c.scale(Math.max(0.03, Math.abs(Math.cos(Math.PI * u))), 1); crop(c, u > 0.5 ? b : a, r, w, seed);
    });
    turn(LC + 305, 660, 540, QUIZ, 'add0', 'new0', ev.tapNew + 0.15, 71);
    turn(LC - 300, 470, 500, ANS, 'add2', 'new2', ev.tapNew + 0.4, 72);
    popAt(ctx, t, ev.newB, LC - 300, 655, (c) => pill(c, 0, 0, 'התשובות לגרסה א׳', { size: 42, w: 900, bg: '#e3f6ea', seed: 73 }));
    character(ctx, t, ev.tapNew + 0.5, IMG.mascot, { h: 230, x: LC - 300 });
    tip(ctx, t, ev.tapNew + 0.4, '🎲 בכל לחיצה', 'מבדק חדש|באותו נושא', { seed: 305, color: C.yellow, y: 520 });
    tip(ctx, t, ev.tapNew + 0.8, '✅ גם התשובות', 'דף התשובות מתחלף|יחד עם המבדק', { seed: 306, color: '#e3f6ea', y: 790 });
  }
  // ================= 4. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    fade(ctx, 1 - clamp((t - ev.swapPr) / 0.2), () => {
      const g = cropAt(ctx, IMG.pnew, O, PREVIEW, LC, 110, 1.45, { seed: 80 });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5 }); tapR(ctx, t, ev.tapPrint, g.map(BX.print));
      popAt(ctx, t, ev.dialog + 0.15, LC - 300, 800, (c) => cropAt(c, IMG.dlg, O, [59, 63, 169, 66], 0, -90, 2.8, { seed: 98 }));
      popAt(ctx, t, ev.dialog, LC + 290, 800, (c) => { const d = cropAt(c, IMG.dlg, O, [802, 121, 146, 66], 0, -90, 2.8, { seed: 97 }); ring(c, t, ev.dialog + 0.35, d.map([820, 131, 110, 46]), { color: C.red, pad: 5 }); });
    });
    [['new0', 'גרסה א׳', '#ffedd5'], ['new1', 'גרסה ב׳', '#e3efff'], ['new2', 'תשובות', '#e3f6ea']].forEach(([k, lbl, col], i) => popAt(ctx, t, ev.swapPr + 0.1 + i * 0.22, LC + 400 - i * 400, 520, (c) => {
      page(c, k, 0, -270, 355, 82 + i); pill(c, 0, 320, lbl, { size: 46, w: 900, bg: col, seed: 86 + i });
    }, { rot: [0.012, -0.01, 0.012][i] }));
    tip(ctx, t, ev.dialog + 0.15, '🖨️ שלושה דפים', 'שתי הגרסאות|ודף התשובות', { seed: 307, color: C.yellow, y: 520 });
    tip(ctx, t, ev.swapPr + 0.6, '📄 אפשר גם PDF', 'מורידים קובץ|ומדפיסים כשנוח', { seed: 308, color: '#e3efff', y: 790 });
  }
  // ================= 5. CHECK =================
  const WROTE = ['88', '63', '11', '82', '90', '38', '59', '41', '37', '19'], WRONG = 7;
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, ev.sheetC, LC + 262, 540, (c) => {
      const g = crop(c, 'add0', [70, 62, 722, 990], 650, 90), k = g.k;
      WROTE.forEach((s, i) => {
        const a = UI.fadeIn(t, ev.write + i * 0.1, 0.12), y = 270 + Math.floor(i / 2) * 167;
        const x = i === 8 ? 593 : i === 9 ? 237 : i % 2 ? 310 : 667;
        const q = g.map([x, y, 0, 0]); he(c, s, q[0], q[1], { size: 36 * k, w: 600, color: C.blue, alpha: a, dir: 'ltr', fam: 'Fredoka' });
        const cell = g.map(CELL(i)), bad = i === WRONG;
        popAt(c, t, ev.marks + i * 0.2, cell[0] + cell[2] / 2, cell[1] + cell[3] * 0.72, (d) => he(d, bad ? '✗' : '✓', 0, 20, { size: 66, w: 900, color: bad ? C.red : C.green, dir: 'ltr' }));
        if (bad) ring(c, t, ev.marks + i * 0.2, cell, { color: C.red, pad: 0 });
      });
      const s = g.map([165, 87, 0, 0]); popAt(c, t, ev.score, s[0], s[1], (d) => he(d, '90', 0, 0, { size: 27, w: 700, color: C.red, dir: 'ltr', fam: 'Fredoka' }));
    }, { over: 1.3 });
    const L = LC - 365;
    popAt(ctx, t, ev.key, L, 190, (c) => {
      const g = crop(c, 'add2', ANS, 430, 91);
      ring(c, t, ev.marks + WRONG * 0.2, g.map([548, 220, 58, 24]), { color: C.red, pad: 5, rad: 10 });
      pill(c, 0, 145, 'התשובות לגרסה א׳', { size: 36, w: 900, bg: '#e3f6ea', seed: 92, shadow: 5 });
    });
    fade(ctx, 1 - clamp((t - ev.again + 0.1) / 0.15), () => popAt(ctx, t, ev.score, L, 700, (c) => { pill(c, 0, 0, 'ציון: 90', { size: 84, w: 900, bg: C.yellow, padX: 44, seed: 93 }); }, { rot: -0.04 }));
    popAt(ctx, t, ev.again, L, 735, (c) => { crop(c, 'add1', [70, 60, 722, 660], 420, 94); pill(c, 0, -235, 'אחרי כמה ימים', { size: 38, w: 900, bg: '#ffedd5', seed: 95, shadow: 5 }); pill(c, 0, 225, 'גרסה ב׳', { size: 44, w: 900, bg: '#e3efff', seed: 96, shadow: 5 }); }, { rot: -0.015 });
    tip(ctx, t, ev.tipWords, '📖 ובבעיות מילוליות?', '20 נקודות לשאלה:|10 לתרגיל ו־10 לתשובה', { seed: 309, color: C.yellow, y: 520 });
    tip(ctx, t, ev.again + 0.2, '🎯 איפה טעו?', 'מתרגלים את החלק הזה|ובודקים שוב', { seed: 310, color: '#ffe3ea', y: 790 });
  }

  function shotEnd(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 70, 120, 1140, 830, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 6, shadow: 10, lw: 4 });
    const LX = 1460;
    if (!PXF.length) { ctx.save(); ctx.translate(LX, 360); ctx.rotate((t - ev.logo) * 0.3); ctx.globalAlpha = 0.16 * UI.fadeIn(t, ev.logo, 0.3);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ffbf3f' : '#7cc3ff'; const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 1100, Math.sin(a0) * 1100); ctx.lineTo(Math.cos(a1) * 1100, Math.sin(a1) * 1100); ctx.fill(); }
    ctx.restore(); }
    popAt(ctx, t, ev.logo, LX, 360, (c) => {
      const s = 300;
      c.rotate(Math.sin((t - ev.logo) * 3) * 0.03);
      c.fillStyle = C.ink; c.beginPath(); c.roundRect(-s / 2 + 12, -s / 2 + 14, s, s, 76); c.fill();
      c.save(); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 76); c.clip(); if (IMG.logo) c.drawImage(IMG.logo, -s / 2, -s / 2, s, s); c.restore();
      c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 76); c.stroke();
    }, { dur: 0.45, over: 1.8 });
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    if (wp > 0) { ctx.save(); ctx.globalAlpha = wp; pill(ctx, LX, 640 + (1 - wp) * 24, 'עוגה בוגה', { size: 84, w: 900, bg: '#fffefa', padX: 46, seed: 189 }); ctx.restore(); }
    const L = S.endLines, X = 640;
    he(ctx, 'מבדקים בחשבון לכיתה ב׳', X, 230, { size: 100, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1040 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/math/tests/grade-2/short-quizzes', { size: 40, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'איזה נושא תבדקו קודם? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotVersion }, { t0: T(8), fn: shotNew },
    { t0: T(10), fn: shotPrint }, { t0: T(12, 2), fn: shotCheck }, { t0: T(17), fn: shotEnd },
  ];
  const SLIDE = 0.24;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      for (let i = 1; i <= 120; i++) { const f = await L(`img/px/f${String(i).padStart(3, '0')}.png`); if (f) PXF.push(f); else break; }
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['p0', 'padd', 'pnew', 'dlg', 'all0', 'all2', 'all4', 'all6', 'all8', 'add0', 'add1', 'add2', 'new0', 'new1', 'new2']) IMG[k] = await L(`img/${k}.png`);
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
