// THE FILM (16:9 tutorial): Bible story projects to print (/printables/tanakh-projects). Real captures on the left, step header + tips on the right.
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


  // captures: the page at 1000 CSS px, DSF 2 (shoot.cjs, shoot3.cjs); print pages 862x1219 (shoot2.cjs)
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219];
  const HUB = [60, 20, 880, 562], TITLE = [160, 20, 680, 100], MODE = [330, 155, 340, 64], FIELDS = [116, 218, 768, 230];
  const BX = { noah: [68, 147, 207, 135], ready: [511, 164, 127, 47], fill: [362, 164, 140, 47], bw: [409, 227, 102, 47], name: [506, 386, 361, 47], grade: [133, 386, 361, 47], print: [116, 522, 220, 52] };
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });
  // the six cut-out figures of the print page, up to the fold line: [x, y]
  const FIG = { noah: [554, 138], wife: [318, 138], dove: [82, 138], elephant: [554, 592], giraffe: [318, 592], rainbow: [82, 592] };
  function standing(ctx, t, t0, k, cx, bottom, h, { rot = 0, seed = 1 } = {}) {
    const p = ease.outBack(clamp((t - t0) / 0.35), 1.6); if (p <= 0) return;
    const s = h / 360, w = 218 * s;
    ctx.save(); ctx.translate(cx, bottom); ctx.rotate(rot); ctx.scale(1, p);
    ctx.fillStyle = 'rgba(20,22,45,0.22)'; ctx.beginPath(); ctx.ellipse(8, 4, w * 0.6, 14, 0, 0, Math.PI * 2); ctx.fill();
    cropAt(ctx, IMG.c3, O, [FIG[k][0] + 4, FIG[k][1] + 4, 218, 360], 0, -h, s, { seed: 500 + seed });
    ctx.restore();
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['c1', 250, 330, -0.09, 0.02], ['c2', 760, 330, 0.08, 0.25], ['c0', 300, 690, 0.05, 0.5], ['c3', 690, 640, -0.03, 0.75]].forEach(([k, x, y, r, d], i) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (i % 2 ? 1 : -1), (c) => page(c, k, 0, -300, 420, 41 + i), { rot: r }));
    const X = 1440;
    he(ctx, 'קיבלתם עבודה בתנ״ך?', X, 232, { size: 66, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'לא יודעים איך להתחיל?', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'עבודות בתנ״ך', 0, 0, { size: 132, w: 900, color: C.purple, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'בוחרים סיפור ומדפיסים', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. STORY =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = cropAt(ctx, IMG.hub, O, HUB, LC, 70, 1.3, { seed: 50 });
    ring(ctx, t, ev.ringNoah, g.map(BX.noah), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapNoah, g.map(BX.noah));
    popAt(ctx, t, ev.opened, LC, 930, (c) => cropAt(c, IMG.p0, O, TITLE, 0, -65, 1.32, { seed: 51 }), { rot: -0.01 });
    tip(ctx, t, ev.tipStories, '📜 12 סיפורים', 'מבריאת העולם|עד יונה והדג הגדול', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipGrades, '🎒 לאיזו כיתה?', 'מתאים בעיקר|לכיתות ב׳ עד ה׳', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. READY OR WRITE =================
  function shotMode(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapFill + 0.1, k: 'pfill' }], O, MODE, LC, 75, 2.5, { seed: 60, fade: 0.1 });
    ring(ctx, t, ev.ringReady, g.map(BX.ready), { color: C.blue, pad: 5, until: ev.tapFill - 0.1 });
    ring(ctx, t, ev.tapFill + 0.1, g.map(BX.fill), { color: C.red, pad: 5 });
    tapR(ctx, t, ev.tapFill, g.map(BX.fill));
    [['c0', 'עבודה מוכנה', C.yellow, ev.sheetReady], ['f0', 'הילד כותב לבד', '#ffe3ea', ev.sheetFill]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -298 : 298), 650, (c) => {
      cropAt(c, IMG[k], O, [50, 50, 762, 820], 0, -345, 0.72, { seed: 62 + i });
      pill(c, 0, 315, lbl, { size: 42, w: 900, bg: col, seed: 66 + i });
    }, { rot: [0.012, -0.012][i] }));
    tip(ctx, t, ev.tipReady, '📖 עבודה מוכנה', 'הסיפור, פסוק|ומה למדתי', { seed: 303, color: C.yellow, y: 520 });
    tip(ctx, t, ev.tipFill, '✏️ הילד כותב לבד', 'הכותרות נשארות,|ובמקום הטקסט יש שורות', { seed: 304, color: '#ffe3ea', y: 790 });
  }
  // ================= 3. NAME + COLOUR =================
  function shotName(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, ...[1, 2, 3, 4].map((n) => ({ t: ev.type1 + (n - 1) * 0.13, k: 'n' + n })), { t: ev.grade, k: 'n5' }, { t: ev.tapBw + 0.1, k: 'nbw' }], O, FIELDS, LC, 70, 1.48, { seed: 70, fade: 0.05 });
    ring(ctx, t, ev.ringName, g.map(BX.name), { color: C.purple, pad: 4, until: ev.grade - 0.1 });
    ring(ctx, t, ev.grade, g.map(BX.grade), { color: C.purple, pad: 4, until: ev.cover + 0.4 });
    ring(ctx, t, ev.tapBw - 0.4, g.map(BX.bw), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapBw, g.map(BX.bw));
    popAt(ctx, t, ev.cover, LC, 585, (c) => { const s = cropAt(c, IMG[t >= ev.tapBw + 0.1 ? "b0" : "c0"], O, [70, 62, 722, 186], 0, -122, 1.3, { seed: 72 }); ring(c, t, ev.cover + 0.4, s.map([192, 208, 596, 38]), { color: C.purple, pad: 2 }); });
    [['c3', 'בצבע', C.yellow, ev.colA], ['b3', 'שחור־לבן', '#eceef4', ev.colB]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -290 : 290), 878, (c) => {
      cropAt(c, IMG[k], O, [76, 134, 710, 374], 0, -140, 0.64, { seed: 74 + i });
      pill(c, 0, 142, lbl, { size: 34, w: 900, bg: col, seed: 76 + i });
    }));
    tip(ctx, t, ev.cover + 0.3, '👧 שם וכיתה', 'לא חובה. אפשר גם|להשאיר קו ולכתוב ביד', { seed: 305, color: C.lilac, y: 520 });
    tip(ctx, t, ev.colB, '🖍️ שחור־לבן', 'הילדים צובעים בעצמם|את השלטים והדמויות', { seed: 306, color: C.yellow, y: 790 });
  }
  // ================= 4. MODEL: the cut-outs stand on a tray, as in the page's building steps =================
  function ark(ctx, t) {
    // rainbow on card, behind the ark (step 4 of the page)
    const rp = ease.outCubic(clamp((t - ev.rainbow) / 0.5));
    if (rp > 0) ['#e5484d', '#f59a3c', '#f6d743', '#5bb667', '#4b8fe2', '#8a63d2'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 27; ctx.beginPath(); ctx.arc(LC, 640, 480 - i * 26, Math.PI, Math.PI + Math.PI * rp); ctx.stroke(); });
    // the blue tray (step 1)
    popAt(ctx, t, ev.model, LC, 860, (c) => {
      card(c, -575, -230, 1150, 400, { fill: '#9fd4f5', r: 60, seed: 90, shadow: 14, lw: 5 });
      c.save(); c.beginPath(); c.roundRect(-570, -225, 1140, 390, 56); c.clip();
      for (let r = 0; r < 6; r++) { c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 6; c.beginPath(); for (let x = -580; x <= 580; x += 10) c.lineTo(x, -190 + r * 66 + 8 * Math.sin(x / 34 + r * 2 + t * 2)); c.stroke(); }
      c.restore();
    }, { over: 1.4 });
    // the shoe box with brown strips and a roof (steps 2 and 3)
    popAt(ctx, t, ev.box, LC, 660, (c) => {
      card(c, -300, -120, 600, 240, { fill: '#c98f55', r: 14, seed: 91, shadow: 10, lw: 5 });
      for (let i = 1; i < 5; i++) G.line(c, [[-296, -120 + i * 48], [296, -120 + i * 48]], { color: '#8a5a2b', lw: 5, seed: 92 + i, amp: 1.5 });
      c.beginPath(); c.moveTo(-340, -116); c.lineTo(-210, -240); c.lineTo(210, -240); c.lineTo(340, -116); c.closePath(); c.fillStyle = '#a4672f'; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
      card(c, -62, 0, 124, 118, { fill: '#5b3a1c', r: 10, seed: 97, shadow: 0, lw: 5 });
      pill(c, 0, -62, 'תיבת נח', { size: 50, w: 900, bg: '#fff1cc', padX: 34, seed: 98, shadow: 5 });
    }, { over: 1.5 });
    standing(ctx, t, ev.figs, 'noah', LC + 238, 960, 300, { seed: 1, rot: 0.01 });
    standing(ctx, t, ev.figs + 0.25, 'wife', LC + 462, 985, 300, { seed: 2, rot: -0.015 });
    standing(ctx, t, ev.figs + 0.5, 'elephant', LC - 235, 960, 270, { seed: 3, rot: -0.01 });
    standing(ctx, t, ev.figs + 0.75, 'giraffe', LC - 450, 985, 290, { seed: 4, rot: 0.015 });
    standing(ctx, t, ev.figs + 1.0, 'dove', LC + 5, 1000, 210, { seed: 5 });
  }
  function shotModel(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const out = clamp((t - ev.model + 0.1) / 0.25);
    if (out < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - out; ctx.translate(0, out * 200);
      [['c2', 'שלטים לדגם', C.yellow, ev.labels], ['c3', 'דמויות עומדות', '#e3f6ea', ev.sheetFig]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -298 : 298), 500, (c) => {
        cropAt(c, IMG[k], O, [56, 50, 750, 990], 0, -420, 0.72, { seed: 82 + i });
        pill(c, 0, 385, lbl, { size: 46, w: 900, bg: col, seed: 86 + i });
      }, { rot: [0.012, -0.012][i] }));
      ctx.restore();
    }
    if (t >= ev.model) ark(ctx, t);
    tip(ctx, t, ev.tipCut, '✂️ גוזרים ומקפלים', 'מדביקים את הרגלית,|והדמות עומדת', { seed: 307, color: '#e3f6ea', y: 520 });
    tip(ctx, t, ev.box, '🛠️ איך בונים דגם?', 'הוראות קצרות|מחכות בדף הסיפור', { seed: 308, color: '#ffedd5', y: 790 });
  }
  // ================= 5. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const out = clamp((t - ev.swapPr) / 0.2);
    if (out < 1) {
      const g = cropAt(ctx, IMG.side, O, [100, 460, 780, 640], LC, 110, 1.42, { seed: 80, alpha: 1 - out });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5, until: ev.swapPr - 0.05 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.print));
    }
    for (let i = 0; i < 4; i++) popAt(ctx, t, ev.swapPr + 0.1 + i * 0.2, LC + (1.5 - i) * 296, 400, (c) => { page(c, 'c' + i, 0, -240, 240, 81 + i); pill(c, 0, 168, ['עבודה', 'עבודה', 'שלטים', 'דמויות'][i], { size: 36, w: 900, bg: [C.yellow, C.yellow, '#ffe3ea', '#e3f6ea'][i], seed: 86 + i }); }, { rot: (i % 2 ? 1 : -1) * 0.015 });
    popAt(ctx, t, ev.dialog, LC, 830, (c) => { const g = cropAt(c, IMG.dlg, O, [644, 125, 298, 58], 0, -80, 2.8, { seed: 97 }); ring(c, t, ev.ringPdf, g.map([777, 131, 153, 46]), { color: C.red, pad: 5 }); });
    tip(ctx, t, ev.tipPages, '📄 ארבעה דפים', 'שני דפי עבודה,|שלטים ודמויות', { seed: 309, color: C.yellow, y: 520 });
    tip(ctx, t, ev.ringPdf, '🖨️ הדפסה או PDF', 'מדפיסים עכשיו|או שומרים כקובץ', { seed: 310, color: '#ffe3ea', y: 790 });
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
    he(ctx, 'עבודות בתנ״ך להדפסה', X, 230, { size: 100, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/printables/tanakh-projects', { size: 44, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'איזה סיפור תבחרו? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotMode }, { t0: T(8), fn: shotName },
    { t0: T(11), fn: shotModel }, { t0: T(14), fn: shotPrint }, { t0: T(17), fn: shotEnd },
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
      for (const k of ['hub', 'p0', 'pfill', 'n1', 'n2', 'n3', 'n4', 'n5', 'nbw', 'side', 'dlg', 'c0', 'c1', 'c2', 'c3', 'b0', 'b3', 'f0']) IMG[k] = await L(`img/${k}.png`);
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
