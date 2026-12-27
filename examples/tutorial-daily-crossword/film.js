// THE FILM (16:9 tutorial): the daily crossword (/daily-crossword). Real captures on the left, step header + tips on the right.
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


  // captures: .dcw (1000 CSS px wide), DSF 2 (shoot.cjs); print pages 688x1016 CSS px (A4 without its 14 mm margins)
  const O = [0, 0];
  const WIDE = [0, 0, 1000, 648], PLAY = [440, 118, 546, 690], FULL = [440, 118, 546, 784], LIST = [14, 122, 414, 465], WORD5 = [683, 275, 251, 50], WON = [0, 63, 1000, 748], TOPICS = [0, 0, 1000, 377];
  const BX = { today: [494, 0, 162, 51], mine: [344, 0, 142, 51], clue6: [22, 268, 398, 39], row6: [683, 425, 250, 50], n: [683, 425, 50, 50], check: [784, 838, 100, 51], hint: [657, 838, 119, 51], print: [532, 838, 117, 51], note: [598, 807, 220, 26], res: [365, 187, 270, 30], wa: [432, 226, 228, 53], t1: [724, 171, 99, 53], t2: [833, 171, 96, 53], t3: [471, 171, 139, 53], go: [400, 302, 199, 53], mineLine: [335, 66, 335, 40] };
  const KEYS = [[846, 726], [749, 777], [541, 777], [782, 726], [697, 777]].map(([x, y]) => [x - 24, y - 23, 48, 46]); // ח מ ס י נ
  function sheet(ctx, k, cx, top, w, seed) { // A4 page with its margin around the capture
    const h = w * 297 / 210, pad = w * 14 / 210, im = IMG[k], iw = w - pad * 2;
    card(ctx, cx - w / 2, top, w, h, { r: 14, seed, shadow: 9, lw: 4 });
    if (im) ctx.drawImage(im, cx - iw / 2, top + pad, iw, iw * im.height / im.width);
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    popAt(ctx, t, ev.q1 + 0.02, 300, 420 + b, (c) => sheet(c, 'pr0', 0, -330, 470, 41), { rot: -0.07 });
    popAt(ctx, t, ev.q1 + 0.3, 640, 690 - b, (c) => cropAt(c, IMG.c3, O, [472, 118, 472, 464], 0, -265, 1.14, { seed: 42 }), { rot: 0.045 });
    const X = 1440;
    he(ctx, 'קפה ביד, חמש דקות שקט.', X, 232, { size: 62, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'בא לכם לפתור משהו?', X, 318, { size: 62, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 475, (c) => he(c, 'התשבץ היומי', 0, 0, { size: 142, w: 900, color: C.green, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 605, (c) => pill(c, 0, 0, 'תשבץ חדש בכל יום', { size: 56, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. OPEN =================
  function shotOpen(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = cropAt(ctx, IMG.a0, O, WIDE, LC, 130, 1.16, { seed: 50 });
    ring(ctx, t, ev.ringToday, g.map(BX.today), { color: C.orange, pad: 6, rad: 40 });
    tip(ctx, t, ev.tipNew, '🌙 מתחלף בחצות', 'בכל יום מחכה לכם|תשבץ אחר', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipSame, '👪 אותו תשבץ לכולם', 'אפשר להשוות זמנים|עם המשפחה', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. WRITE =================
  function shotWrite(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const list = [{ t: 0, k: 'a0' }, { t: ev.tapClue + 0.1, k: 'b0' }, ...S.typing.map((x, i) => ({ t: x + 0.06, k: 'b' + (i + 1) }))];
    const l = states(ctx, t, list, O, LIST, DX + 200, 85, 0.95, { seed: 60, fade: 0.05 });
    const g = states(ctx, t, list, O, PLAY, 893, 85, 1.33, { seed: 61, fade: 0.05 });
    ring(ctx, t, ev.ringClue, l.map(BX.clue6), { color: C.blue, pad: 2, until: ev.tapClue + 0.3 });
    tapR(ctx, t, ev.tapClue, l.map(BX.clue6));
    S.typing.forEach((x, i) => tapR(ctx, t, x, g.map(KEYS[i])));
    ring(ctx, t, ev.ringFinal, g.map(BX.n), { color: C.red, pad: 5, rad: 10 });
    const mp = ease.outBack(clamp((t - S.steps[1].t - 0.3) / 0.45), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, DX + 200, 1005 + (1 - mp) * 500 - hop(t, 12), 350, { rot: 0.03 });
    tip(ctx, t, ev.tipKeys, '⌨️ מקלדת על המסך', 'במחשב אפשר גם|במקלדת הרגילה', { seed: 303, color: '#e3efff', y: 520 });
    tip(ctx, t, ev.ringFinal, '✨ אותיות סופיות', 'כותבים נ, ובסוף המילה|היא הופכת לבד ל־ן', { seed: 304, color: C.lilac, y: 790 });
  }
  // ================= 3. STUCK =================
  function shotStuck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const list = [{ t: 0, k: 'c0' }, { t: ev.tapCheck + 0.1, k: 'c1' }, { t: ev.tapHint + 0.1, k: 'c3' }];
    const g = states(ctx, t, list, O, FULL, 925, 85, 1.18, { seed: 70, fade: 0.08 });
    ring(ctx, t, ev.ringCheck, g.map(BX.check), { color: C.purple, pad: 4, rad: 40, until: ev.tapCheck + 0.2 });
    tapR(ctx, t, ev.tapCheck, g.map(BX.check));
    ring(ctx, t, ev.ringNote, g.map(BX.note), { color: C.red, pad: 6, until: ev.ringHint });
    ring(ctx, t, ev.ringHint, g.map(BX.hint), { color: C.purple, pad: 4, rad: 40, until: ev.tapHint + 0.2 });
    tapR(ctx, t, ev.tapHint, g.map(BX.hint));
    he(ctx, 'מקפיצים את הכדור ורצים', DX + 230, 215, { size: 40, w: 800, maxW: 450, alpha: UI.fadeIn(t, S.steps[2].t + 0.3, 0.2) });
    states(ctx, t, list, O, WORD5, DX + 230, 255, 1.66, { seed: 71, fade: 0.08 });
    popAt(ctx, t, ev.tapHint + 0.25, DX + 230, 450, (c) => pill(c, 0, 0, 'דריבל!', { size: 60, w: 900, bg: '#e3f6ea', seed: 73 }), { rot: -0.03 });
    const mp = ease.outBack(clamp((t - S.steps[2].t - 0.3) / 0.45), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, DX + 230, 1005 + (1 - mp) * 500 - hop(t, 12), 440, { rot: 0.03 });
    tip(ctx, t, ev.tapCheck + 0.3, '✓ בדיקה', 'אות לא נכונה|נצבעת באדום', { seed: 305, color: '#ffe3ea', y: 520 });
    tip(ctx, t, ev.tapHint + 0.3, '💡 גלו אות', 'האות הנכונה נכנסת|למשבצת שעומדים עליה', { seed: 306, color: C.yellow, y: 790 });
  }
  // ================= 4. SOLVED =================
  function shotWon(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const g = states(ctx, t, [{ t: 0, k: 'd0' }, { t: ev.won, k: 'd1' }], O, WON, LC, 95, 1.16, { seed: 80, fade: 0.12 });
    ring(ctx, t, ev.ringTime, g.map(BX.res), { color: C.red, pad: 6, until: ev.ringWa - 0.1 });
    ring(ctx, t, ev.ringWa, g.map(BX.wa), { color: C.red, pad: 6, rad: 44 });
    tip(ctx, t, ev.ringTime, '⏱️ רואים את הזמן', 'וכמה אותיות|גיליתם בדרך', { seed: 307, color: C.yellow, y: 520 });
    tip(ctx, t, ev.ringWa, '💬 מאתגרים חברים', 'שולחים בוואטסאפ,|בלי הפתרון', { seed: 308, color: '#e3f6ea', y: 790 });
    confetti(ctx, t, ev.won + 0.1, LC, 330, { n: 70, seed: 4 });
  }
  // ================= 5. TOPICS =================
  function shotTopics(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const out = clamp((t - ev.swap) / 0.2);
    if (out < 1) {
      const list = [{ t: 0, k: 'e0' }, { t: ev.pick1 + 0.08, k: 'e1' }, { t: ev.pick2 + 0.08, k: 'e2' }, { t: ev.pick3 + 0.08, k: 'e3' }];
      ctx.save(); ctx.globalAlpha *= 1 - out;
      const g = states(ctx, t, list, O, TOPICS, LC, 290, 1.16, { seed: 90, fade: 0.05 });
      ring(ctx, t, ev.ringMine, g.map(BX.mine), { color: C.green, pad: 6, rad: 40, until: ev.pick1 - 0.05 });
      [[ev.pick1, 't1'], [ev.pick2, 't2'], [ev.pick3, 't3'], [ev.tapGo, 'go']].forEach(([x, k]) => tapR(ctx, t, x, g.map(BX[k])));
      ctx.restore();
    }
    if (t >= ev.swap) {
      const g = cropAt(ctx, IMG.e4, O, [0, 0, 1000, 753], LC, 95, 1.16, { seed: 91, alpha: out });
      ring(ctx, t, ev.ringLine, g.map(BX.mineLine), { color: C.green, pad: 4 });
    }
    tip(ctx, t, ev.pick1, '🎯 לפחות שלושה', 'מתוך עשרה נושאים', { seed: 309, color: '#e3f6ea', y: 520 });
    tip(ctx, t, ev.ringLine, '📌 הבחירה נשמרת', 'וגם מחר יחכה לכם|תשבץ מהנושאים שלכם', { seed: 310, color: C.yellow, y: 790 });
  }
  // ================= 6. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[5]);
    const g = cropAt(ctx, IMG.a0, O, [520, 830, 376, 66], LC, 85, 1.75, { seed: 95 });
    ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5, rad: 50 });
    tapR(ctx, t, ev.tapPrint, g.map(BX.print));
    [['pr0', 'התשבץ', C.yellow, ev.page1, 300], ['pr1', 'הפתרון', '#e3f6ea', ev.page2, -300]].forEach(([k, lbl, col, t0, dx], i) => popAt(ctx, t, t0, LC + dx, 620, (c) => {
      sheet(c, k, 0, -360, 500, 96 + i);
      pill(c, 0, 370, lbl, { size: 44, w: 900, bg: col, seed: 98 + i });
    }, { rot: [0.012, -0.015][i] }));
    tip(ctx, t, ev.page1 + 0.2, '👓 אותיות גדולות', 'נוח לפתור גם על נייר', { seed: 311, color: '#e3efff', y: 520 });
    tip(ctx, t, ev.page2 + 0.3, '✅ פתרון בנפרד', 'בדף השני, כדי|לא להציץ בטעות', { seed: 312, color: '#ffe3ea', y: 790 });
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
    he(ctx, 'התשבץ היומי', X, 230, { size: 100, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/daily-crossword', { size: 56, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'אילו נושאים תבחרו? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotOpen }, { t0: T(4), fn: shotWrite }, { t0: T(7), fn: shotStuck },
    { t0: T(10), fn: shotWon }, { t0: T(12), fn: shotTopics }, { t0: T(15), fn: shotPrint }, { t0: T(17), fn: shotEnd },
  ];
  const SLIDE = 0.24;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      for (let i = 1; i <= 120; i++) { const f = await L(`img/px/f${String(i).padStart(3, '0')}.png`); if (f) PXF.push(f); else break; }
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['a0', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'c0', 'c1', 'c3', 'd0', 'd1', 'e0', 'e1', 'e2', 'e3', 'e4', 'pr0', 'pr1']) IMG[k] = await L(`img/${k}.png`);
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
