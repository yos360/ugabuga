// THE FILM (16:9 tutorial) — money worksheets (/printables/money-worksheets): real captures on the left, step header + tips on the right.
// The hook's question (24 shekels, paid 50) is row 4 of the real change sheet and is solved in step 3. Hook and end card stand in a pixel-art reading room
// rendered with the pixelcore skill (px/, owner 13.12.2026), drawn nearest-neighbour at 4x.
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
  function character(ctx, t, t0, im, { h = 230, rot = 0.03, flip = false } = {}) {
    const p = ease.outBack(clamp((t - t0) / 0.45), 1.5);
    if (p > 0) img(ctx, im, PC + 60, 1060 + (1 - p) * 400 - hop(t, 10), h, { rot, flip });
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


  // page captures: 1280x1100 viewport CSS boxes (shoot.js -> shots/boxes.json); sheets: 5 CSS px per sheet unit, 1000x1350
  const O = [0, 0];
  const PAGE = [250, 20, 780, 640];
  const BX = { grades: [372, 90, 537, 47], g1: [761, 90, 148, 47], g3: [372, 90, 218, 47], fresh: [548, 261, 184, 47], kit: [400, 198, 191, 47], print: [256, 334, 220, 52] };
  const shelf = (i) => [830 - (i % 4) * 220 - 80, 213 + Math.floor(i / 4) * 235, 160, 206];
  const num = (ctx, t, t0, x, y, s, fill, { r = 74, size = 72 } = {}) => popAt(ctx, t, t0, x, y, (c) => {
    c.fillStyle = C.ink; c.beginPath(); c.arc(6, 8, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = fill; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4.5; c.stroke();
    he(c, s, 0, size * 0.36, { size, w: 900, dir: 'ltr' });
  });
  function hopArrow(ctx, t, t0, x0, x1, y, s, color) {
    const u = ease.outCubic(clamp((t - t0) / 0.4)); if (u <= 0) return;
    const cx = (x0 + x1) / 2, R = (x1 - x0) / 2, pts = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 - (i / 24) * u); pts.push([cx + Math.cos(a) * R, y - Math.sin(a) * 62]); }
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke();
    if (u > 0.95) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x1 + 4, y + 12); ctx.lineTo(x1 - 24, y - 16); ctx.lineTo(x1 + 18, y - 24); ctx.fill(); }
    ctx.restore();
    he(ctx, s, cx, y - 2, { size: 50, w: 900, color, dir: 'ltr', alpha: UI.fadeIn(t, t0 + 0.2, 0.2) });
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    popAt(ctx, t, ev.q1 + 0.05, 330, 330 + b, (c) => cropAt(c, IMG.lists, O, [510, 440, 200, 215], 0, -205, 1.9, { seed: 41 }), { rot: -0.04 });
    popAt(ctx, t, ev.q2, 610, 740 + b, (c) => cropAt(c, IMG.notes, O, [515, 860, 410, 220], 0, -138, 1.25, { seed: 42 }), { rot: 0.03 });
    popAt(ctx, t, ev.title, 740, 330 + b, (c) => { card(c, -120, -140, 240, 280, { fill: C.yellow, seed: 43, r: 34, shadow: 9, lw: 4 }); he(c, '?', 0, 78, { size: 220, w: 900, color: C.red, dir: 'ltr' }); }, { rot: 0.05 });
    const X = 1440;
    he(ctx, 'הקלמר עולה 24 ₪ ושילמנו 50 ₪.', X, 220, { size: 52, w: 800, color: C.ink, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'כמה עודף נקבל?', X, 296, { size: 60, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 450, (c) => he(c, 'חשבון בכסף', 0, 0, { size: 132, w: 900, color: C.red, maxW: 810 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 590, (c) => pill(c, 0, 0, 'דפי עבודה לכיתות א׳ עד ג׳', { size: 46, w: 900, bg: C.blue, fg: '#fff', padX: 34, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => {
      const t0 = T(1, 0.5 + i * 0.35), x = X + 270 - i * 270;
      popAt(ctx, t, t0, x, 770, (c) => {
        card(c, -122, -72, 244, 144, { fill: [C.yellow, '#ffe3ea', C.lilac][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
        he(c, e, 0, -6, { size: 56, w: 800, dir: 'ltr' });
        he(c, lbl, 0, 50, { size: 34, w: 900, maxW: 220 });
      }, { rot: [-0.04, 0.03, -0.02][i] });
    });
    const fp = clamp((t - ev.free) / 0.18);
    if (fp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(fp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(X, 950); ctx.rotate(-0.03); ctx.scale(sc, sc); ctx.globalAlpha = clamp(fp * 2);
      pill(ctx, 0, 0, 'חינם, בלי הרשמה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. GRADE =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'top' }, { t: ev.ringSix + 0.45, k: 'g1' }, { t: ev.swapG3 + 0.45, k: 'g3' }], O, PAGE, LC, 90, 1.4, { seed: 50 });
    ring(ctx, t, ev.ringChips, g.map(BX.grades), { color: C.orange, pad: 6, until: ev.ringSix - 0.15 });
    ring(ctx, t, ev.ringSix, g.map(BX.g1), { color: C.red, pad: 4, until: ev.swapG3 - 0.15 });
    tapR(ctx, t, ev.ringSix + 0.35, g.map(BX.g1));
    ring(ctx, t, ev.swapG3, g.map(BX.g3), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.swapG3 + 0.35, g.map(BX.g3));
    tip(ctx, t, ev.tipSix, '🍋 כיתה א׳', 'קונים פירות וירקות|עד 20 ₪', { seed: 301, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipTen, '🧮 כיתה ג׳', 'קונים כמה יחידות,|אז צריך גם כפל', { seed: 302, color: '#e3efff', y: 760 });
  }
  // ================= 2. SHOPPING LIST =================
  function shotAnswer(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = cropAt(ctx, IMG.lists, O, [45, 206, 910, 470], LC, 60, 1.2, { seed: 60 });
    const l = cropAt(ctx, IMG.lists, O, [508, 693, 438, 304], LC + 290, 690, 1.15, { seed: 61, rot: 0.01 });
    ring(ctx, t, ev.ringGrid, l.map([518, 750, 424, 132]), { color: C.blue, pad: 0, until: ev.type1 - 0.1 });
    [[6, ev.type1], [3, ev.item2], [1, ev.item3]].forEach(([i, t0]) => ring(ctx, t, t0, g.map(shelf(i)), { color: C.red, pad: 0 }));
    popAt(ctx, t, ev.type1, LC - 290, 866, (c) => {
      card(c, -260, -165, 520, 330, { fill: C.yellow, seed: 62, r: 34, shadow: 9, lw: 4 });
      const w = [-138, 25, 163], ts = [ev.type1, ev.item2, ev.item3];
      ['33', '9', '5'].forEach((s, i) => { he(c, s, w[i], -40, { size: 84, w: 900, dir: 'ltr', alpha: UI.fadeIn(t, ts[i], 0.15) }); if (i) he(c, '+', w[i] - 69, -44, { size: 64, w: 900, color: C.muted, dir: 'ltr', alpha: UI.fadeIn(t, ts[i], 0.15) }); });
      he(c, 'סך הכול: 47 ₪', 0, 92, { size: 68, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.type2, 0.2) });
    });
    tip(ctx, t, ev.tipMix, '🛒 רשימה 1', 'כדור, מחברת ומחק:|מחפשים כל אחד על המדף', { seed: 303, color: '#e3efff', y: 480 });
    tip(ctx, t, ev.tipPhone, '✏️ כותבים תרגיל', 'ומחשבים כמה עולה|כל הרשימה', { seed: 304, color: C.lilac, y: 760 });
  }
  // ================= 3. CHANGE =================
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = cropAt(ctx, IMG.change, O, [30, 384, 940, 532], LC, 60, 1.16, { seed: 70 });
    ring(ctx, t, ev.ringCheck, g.map([48, 748, 904, 162]), { color: C.purple, pad: 0 });
    popAt(ctx, t, ev.tapCheck - 0.2, LC, 885, (c) => card(c, -558, -150, 1116, 300, { seed: 71, r: 34, shadow: 9, lw: 4 }));
    const y = 940;
    hopArrow(ctx, t, ev.swap, 235, 490, y - 86, '+6', C.green);
    hopArrow(ctx, t, ev.ringRed, 490, 745, y - 86, '+20', C.red);
    num(ctx, t, ev.tapCheck, 235, y, '24', C.yellow); num(ctx, t, ev.swap + 0.3, 490, y, '30', '#e3f6ea'); num(ctx, t, ev.ringRed + 0.3, 745, y, '50', '#ffe3ea');
    popAt(ctx, t, ev.ringScore, 1030, 885, (c) => { he(c, 'העודף:', 0, -34, { size: 54, w: 800 }); he(c, '26 ₪', 0, 74, { size: 104, w: 900, color: C.purple }); });
    tip(ctx, t, ev.ringCheck + 0.4, '✏️ קלמר ב־24 ₪', 'שילמנו בשטר של 50 ₪.|כמה עודף נקבל?', { seed: 305, color: C.lilac, y: 480 });
    tip(ctx, t, ev.tipNote, '🔢 משלימים לעשרת', '24 ועוד 6 הם 30,|ועוד 20 הם 50', { seed: 306, color: C.yellow, y: 760 });
  }
  // ================= 4. NEW EXERCISES + ANSWERS =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const a = clamp((t - ev.tipTeach) / 0.25);
    if (a < 1) {
      const g = states(ctx, t, [{ t: 0, k: 'top' }, { t: ev.swapFresh, k: 'fresh' }], O, PAGE, LC, 90, 1.4, { seed: 80, alpha: 1 - a, fade: 0.2 });
      ring(ctx, t, ev.ringFresh, g.map(BX.fresh), { color: C.green, pad: 5, until: ev.tipTeach - 0.2 });
      tapR(ctx, t, ev.tapFresh, g.map(BX.fresh), 'rgba(35,135,77,0.85)');
    }
    if (a > 0) cropAt(ctx, IMG.answers2, O, [45, 55, 910, 1130], LC, 70, 0.83, { seed: 81, alpha: a });
    tip(ctx, t, ev.tipFresh, '🎲 תרגילים חדשים', 'המחירים, הרשימות|והארנקים מתחלפים', { seed: 307, color: '#e3f6ea', y: 480 });
    tip(ctx, t, ev.tipTeach, '✅ ויש דף תשובות', 'גם התשובות|מתעדכנות לבד', { seed: 308, color: C.yellow, y: 760 });
  }
  // ================= 5. SHOP KIT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const back = clamp((t - ev.swapAns) / 0.25), out = clamp((t - ev.swapPr) / 0.25);
    const pageA = Math.max(1 - out, back);
    if (pageA > 0) {
      const g = states(ctx, t, [{ t: 0, k: 'top' }, { t: ev.tapPrint + 0.1, k: 'kit' }], O, PAGE, LC, 90, 1.4, { seed: 90, alpha: pageA, fade: 0.1 });
      ring(ctx, t, ev.ringPrint, g.map(BX.kit), { color: C.red, pad: 5, until: ev.swapPr - 0.1 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.kit));
      ring(ctx, t, ev.ringPdf, g.map(BX.print), { color: C.blue, pad: 6 });
      tapR(ctx, t, ev.ringPdf + 0.5, g.map(BX.print), 'rgba(34,107,215,0.8)');
    }
    if (out > 0 && back < 1) {
      ctx.save(); ctx.globalAlpha = 1 - back;
      [['coins', 1, 0, 30], ['notes', 0, 0, 612], ['tags', 1, 1, 140], ['papers', 0, 1, 40]].forEach(([k, col, row, y0], i) => {
        popAt(ctx, t, ev.swapPr + i * 0.2, LC + (col ? 298 : -298), 320 + row * 410, (c) => cropAt(c, IMG[k], O, [25, y0, 950, k === 'notes' ? 478 : 588], 0, k === 'notes' ? -138 : -170, 0.578, { seed: 91 + i }));
      });
      ctx.restore();
    }
    tip(ctx, t, ev.tipPages, '✂️ מה יש בערכה?', 'מטבעות, שטרות, תגי מחיר,|רשימות קניות וקבלות', { seed: 309, color: C.yellow, y: 480 });
    tip(ctx, t, ev.tipAns, '🖨️ הדפסה או PDF', 'מדפיסים עכשיו|או שומרים כקובץ', { seed: 310, color: '#ffe3ea', y: 760 });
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
    he(ctx, 'חשבון בכסף', X, 230, { size: 100, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/printables/money-worksheets', { size: 36, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'מה הייתם מוכרים בחנות שלכם? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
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
      IMG.girl = await L('img/home-schoolgirl.png');
      for (let i = 1; i <= 120; i++) { const f = await L(`img/px/f${String(i).padStart(3, '0')}.png`); if (f) PXF.push(f); else break; }
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['top', 'g1', 'g3', 'fresh', 'kit', 'lists', 'change', 'answers2', 'coins', 'notes', 'tags', 'papers']) IMG[k] = await L(`img/${k}.png`);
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
