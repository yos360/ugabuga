// THE FILM (16:9 tutorial): reading cards by vowel (/printables/vowel-reading-cards). Real captures on the left, step header + tips on the right.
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


  // captures: the page at 1000 CSS px and the print pages 862x1219, DSF 2 (shoot.cjs)
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219];
  const PANEL = [116, 147, 768, 198], COLORS = [316, 270, 368, 72], PREVIEW = [100, 365, 784, 320];
  const BX = { a: [695, 164, 109, 47], i: [532, 164, 76, 47], color: [470, 282, 198, 47], bw: [332, 282, 129, 47], print: [116, 418, 220, 52] };
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });
  // one reading card of a print page (k = page, i = 0..7 in reading order), centred on 0,0 and w px wide
  const CARDBOX = (i) => [(i % 2 ? 62 : 441) + 9, 121 + Math.floor(i / 2) * 240.6 + 9, 340, 208];
  function word(c, k, i, w, seed = 1) { const s = w / 340; return cropAt(c, IMG[k], O, CARDBOX(i), 0, -104 * s, s, { seed: 500 + seed }); }
  const at = (ctx, x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(ctx); ctx.restore(); };
  const go = (t, t0, d = 0.35) => ease.inOutCubic ? ease.inOutCubic(clamp((t - t0) / d)) : ease.outCubic(clamp((t - t0) / d));

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['i0', 2, 270, 220, -0.08, 0.02], ['a0', 0, 730, 330, 0.06, 0.25], ['s0', 2, 260, 570, 0.05, 0.5], ['i1', 5, 720, 700, -0.05, 0.75], ['a1', 0, 290, 900, -0.03, 1]].forEach(([k, i, x, y, r, d], n) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (n % 2 ? 1 : -1), (c) => word(c, k, i, 400, n), { rot: r }));
    const X = 1440;
    he(ctx, 'הילד מנחש לפי הציור', X, 232, { size: 66, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'במקום לקרוא את המילה?', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'כרטיסיות קריאה', 0, 0, { size: 132, w: 900, color: C.purple, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'עם ניקוד, לפי תנועות', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. VOWEL =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapI + 0.1, k: 'pi' }], O, PANEL, LC, 70, 1.48, { seed: 50, fade: 0.1 });
    ring(ctx, t, ev.ringI, g.map(BX.i), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapI, g.map(BX.i));
    const old = 1 - clamp((t - ev.tapI - 0.1) / 0.15);
    [0, 1].forEach((n) => {
      const x = LC + (n ? -260 : 260);
      if (old > 0) { ctx.save(); ctx.globalAlpha *= old; popAt(ctx, t, ev.sheetsA + n * 0.15, x, 740, (c) => page(c, 'a' + n, 0, -297, 420, 51 + n)); ctx.restore(); }
      popAt(ctx, t, ev.opened + n * 0.15, x, 740, (c) => page(c, 'i' + n, 0, -297, 420, 53 + n), { rot: n ? -0.01 : 0.01 });
    });
    tip(ctx, t, ev.tipDecks, '🃏 שש חפיסות', 'בכל חפיסה 16 מילים,|בשני דפים', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipMarks, '🪜 צעד אחר צעד', 'בחפיסת החיריק יש גם|קמץ, פתח ושווא', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. COLOUR =================
  function shotColor(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = states(ctx, t, [{ t: 0, k: 'pi' }, { t: ev.tapBw + 0.1, k: 'pbw' }], O, COLORS, LC, 75, 2.6, { seed: 60, fade: 0.1 });
    ring(ctx, t, ev.ringColor, g.map(BX.color), { color: C.blue, pad: 5, until: ev.tapBw - 0.1 });
    ring(ctx, t, ev.tapBw + 0.1, g.map(BX.bw), { color: C.red, pad: 5 });
    tapR(ctx, t, ev.tapBw, g.map(BX.bw));
    [['i0', 'פס צבע', '#bfdbfe', ev.sheetC], ['b0', 'שחור־לבן', '#eceef4', ev.sheetB]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -298 : 298), 660, (c) => {
      cropAt(c, IMG[k], O, [50, 50, 762, 786], 0, -325, 0.72, { seed: 62 + i });
      pill(c, 0, 315, lbl, { size: 42, w: 900, bg: col, seed: 66 + i });
    }, { rot: [0.012, -0.012][i] }));
    tip(ctx, t, ev.sheetC + 0.15, '🎨 פס צבע', 'לכל חפיסה צבע משלה,|וקל למיין', { seed: 303, color: '#e3efff', y: 520 });
    tip(ctx, t, ev.sheetB + 0.15, '⚫ שחור־לבן', 'שם התנועה|נשאר כתוב למטה', { seed: 304, color: '#eceef4', y: 790 });
  }
  // ================= 3. PRINT + CUT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const out = clamp((t - ev.swapPr) / 0.2);
    if (out < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - out;
      const g = cropAt(ctx, IMG.pi, O, PREVIEW, LC, 110, 1.45, { seed: 80 });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.print));
      popAt(ctx, t, ev.dialog, LC, 800, (c) => { const d = cropAt(c, IMG.dlg, O, [644, 122, 298, 62], 0, -80, 2.8, { seed: 97 }); ring(c, t, ev.dialog + 0.35, d.map([656, 131, 110, 46]), { color: C.red, pad: 5 }); });
      ctx.restore();
    }
    if (t >= ev.swapPr) {
      const k = go(t, ev.cut + 0.55, 0.6), s0 = 0.8, top = 45;
      const sheet = 1 - clamp((t - ev.cut - 0.55) / 0.15);
      if (sheet > 0) { ctx.save(); ctx.globalAlpha *= sheet; popAt(ctx, t, ev.swapPr + 0.05, LC, 540, (c) => cropAt(c, IMG.i0, O, [20, 40, 822, 1050], 0, top - 500, 0.9, { seed: 81 })); ctx.restore(); }
      // the scissors run down the middle line, then the eight cards part
      const u = clamp((t - ev.cut) / 0.55);
      if (u > 0 && u < 1) at(ctx, LC, 130 + u * 860, Math.PI / 2 + Math.sin(t * 30) * 0.12, 1, (c) => he(c, '✂️', 0, 30, { size: 100, dir: 'ltr' }));
      if (sheet < 1) for (let i = 0; i < 8; i++) {
        const b = CARDBOX(i), x0 = LC + (b[0] + 170 - 431) * 0.9, y0 = 540 + top - 500 + (b[1] + 104 - 40) * 0.9;
        const x1 = LC + (i % 2 ? -295 : 295), y1 = 150 + Math.floor(i / 2) * 256;
        at(ctx, lerp(x0, x1, k), lerp(y0, y1, k), k * [0.03, -0.025, -0.02, 0.03, 0.025, -0.03, -0.015, 0.02][i], 1, (c) => word(c, 'i0', i, lerp(340 * 0.9, 330, k), i));
      }
    }
    tip(ctx, t, ev.dialog + 0.15, '🖨️ שני דפים', 'שמונה כרטיסיות|בכל דף A4', { seed: 305, color: C.yellow, y: 520 });
    tip(ctx, t, ev.cut + 0.3, '📄 כדאי על נייר עבה', 'כדי שלא יראו את המילה|מהצד השני', { seed: 306, color: '#e3f6ea', y: 790 });
  }
  // ================= 4. PRACTICE =================
  const NEW5 = [['i0', 4], ['i1', 4], ['i0', 2], ['i0', 3], ['i1', 3]], OLD3 = [['a0', 2], ['a1', 0], ['a0', 7]];
  function shotRead(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const row = [...NEW5, ...OLD3], RX = (n) => LC + 518 - n * 148, RY = 190;
    popAt(ctx, t, ev.five, LC + 222, 62, (c) => pill(c, 0, 0, 'חמש מהתנועה החדשה', { size: 36, w: 900, bg: '#bfdbfe', seed: 101, shadow: 5 }));
    popAt(ctx, t, ev.three, LC - 370, 62, (c) => pill(c, 0, 0, 'שלוש מוכרות', { size: 36, w: 900, bg: '#fecaca', seed: 102, shadow: 5 }));
    row.forEach(([k, i], n) => {
      if ((n === 0 && t >= ev.card1) || (n === 1 && t >= ev.card2)) return;
      popAt(ctx, t, n < 5 ? ev.five + 0.1 + n * 0.09 : ev.three + 0.1 + (n - 5) * 0.09, RX(n), RY, (c) => word(c, k, i, 118, n));
    });
    // where the read cards go
    popAt(ctx, t, ev.card1, LC - 420, 640, (c) => { c.save(); c.setLineDash([18, 14]); c.strokeStyle = C.green; c.lineWidth = 6; c.beginPath(); c.roundRect(-150, -110, 300, 220, 26); c.stroke(); c.restore(); pill(c, 0, 175, 'נקראו נכון', { size: 38, w: 900, bg: '#e3f6ea', seed: 103, shadow: 5 }); });
    const fly = (k, i, from, t0, t1, to, extra) => {
      if (t < t0) return;
      const a = go(t, t0), b = go(t, t1);
      const x = lerp(lerp(from, LC + 170, a), to[0], b), y = lerp(lerp(RY, 620, a), to[1], b), w = lerp(lerp(118, 640, a), to[2], b);
      at(ctx, x, y, 0, 1, (c) => { word(c, k, i, w, 9); if (extra) extra(c, w); });
    };
    fly('i0', 4, RX(0), ev.card1, ev.done1, [LC - 420, 640, 240]);
    popAt(ctx, t, ev.ok1, LC - 420 + 105, 540, (c) => pill(c, 0, 0, '✓', { size: 50, w: 900, bg: C.green, fg: '#fff', padX: 26, seed: 104, shadow: 5, dir: 'ltr' }));
    fly('i1', 4, RX(1), ev.card2, ev.done2, [RX(7) - 2, 335, 118], (c, w) => {
      // the end of the word is covered; the first syllable is the letter pe with its kamatz
      const on = go(t, ev.cover, 0.25), off = go(t, ev.reveal, 0.4); if (on <= 0 || off >= 1) return;
      const W1 = w * 0.60 * on * (1 - off), h = w * 0.62, x0 = -w * 0.44;
      c.save(); c.fillStyle = C.orange; c.strokeStyle = C.ink; c.lineWidth = 5; c.beginPath(); c.roundRect(x0, -h * 0.34, W1, h * 0.68, 20); c.fill(); c.stroke(); c.restore();
    });
    if (t < ev.done2) popAt(ctx, t, ev.cover + 0.1, LC + 170, 940, (c) => pill(c, 0, 0, t < ev.reveal ? 'קוראים את ההברה הראשונה' : 'מגלים עוד הברה', { size: 48, w: 900, bg: t < ev.reveal ? '#ffedd5' : '#e3f6ea', seed: 105 }));
    popAt(ctx, t, ev.done2 + 0.35, RX(5) - 60, 335, (c) => pill(c, 40, 0, 'לסוף התור', { size: 34, w: 900, bg: '#ffedd5', seed: 106, shadow: 5 }));
    tip(ctx, t, ev.three + 0.2, '⏱️ כמה זמן?', 'שלוש עד חמש דקות|זה מספיק', { seed: 307, color: C.yellow, y: 520 });
    tip(ctx, t, ev.cover, '✋ נתקעו במילה?', 'מכסים את סוף המילה|ומגלים לאט', { seed: 308, color: '#ffedd5', y: 790 });
  }
  // ================= 5. GAMES =================
  function shotGames(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const PXS = [LC + 400, LC, LC - 400], PWD = 372;
    const panel = (i, t0, lbl, col, fn) => popAt(ctx, t, t0, PXS[i], 540, (c) => {
      card(c, -PWD / 2, -460, PWD, 930, { fill: col, r: 34, seed: 110 + i, shadow: 11 });
      pill(c, 0, -390, lbl, { size: 50, w: 900, bg: '#fff', seed: 114 + i, shadow: 5 }); fn(c);
    }, { over: 1.3 });
    // memory: two copies of the deck, a pair is found
    panel(0, ev.g1, 'זיכרון', '#e3efff', (c) => {
      const sp = [[0, -235], [0, -40], [0, 155], [0, 350]], face = { 1: ['i0', 2], 3: ['i0', 2] };
      sp.forEach(([x, y], n) => {
        const f = face[n], u = f ? clamp((t - ev.flip - (n === 3 ? 0.35 : 0)) / 0.3) : 0, sx = f ? Math.abs(Math.cos(Math.PI * u)) : 1;
        c.save(); c.translate(x, y); c.scale(Math.max(sx, 0.02), 1);
        if (u > 0.5) word(c, f[0], f[1], 230, n); else { card(c, -127, -82, 254, 164, { fill: C.purple, r: 26, seed: 120 + n, shadow: 9 }); he(c, '?', 0, 34, { size: 100, w: 900, color: '#fff', dir: 'ltr' }); }
        c.restore();
      });
    });
    // sorting: two decks, two columns
    panel(1, ev.g2, 'מיון', C.yellow, (c) => {
      pill(c, 90, -290, 'חיריק', { size: 32, w: 900, bg: '#bfdbfe', padX: 22, seed: 121, shadow: 4 }); pill(c, -90, -290, 'קמץ ופתח', { size: 28, w: 900, bg: '#fecaca', padX: 14, seed: 122, shadow: 4 });
      [['i0', 6, 1], ['a0', 3, 0], ['a1', 6, 0], ['i0', 1, 1], ['i0', 4, 1], ['a0', 0, 0]].forEach(([k, i, right], n) => {
        const a = go(t, ev.sort + n * 0.16, 0.3), slot = [0, 0, 1, 1, 2, 2][n];
        at(c, lerp(0, right ? 88 : -88, a), lerp(370 - n * 5, -165 + slot * 200, a), lerp((n % 2 ? 1 : -1) * 0.08, 0, a), 1, (q) => word(q, k, i, lerp(190, 136, a), 130 + n));
      });
    });
    // jumping: cards on the floor
    panel(2, ev.g3, 'קופצים', '#e3f6ea', (c) => {
      const fl = [['i0', 5, 55, -50, 0.05], ['i1', 7, -55, 130, -0.05], ['i1', 3, 62, 345, 0.03]];
      fl.forEach(([k, i, x, y, r], n) => at(c, x, y, r, 1, (q) => word(q, k, i, 190, 140 + n)));
      const j = clamp((t - ev.jump) / 0.5), x = lerp(-95, -92, j), y = lerp(60, 425, j) - Math.sin(Math.PI * j) * 150;
      img(c, IMG.mascot, x, y, 170);
      popAt(c, t, ev.say, 0, -250, (q) => pill(q, 0, 0, '„מִיץ!”', { size: 58, w: 800, bg: '#fff', seed: 145, shadow: 6 }), { rot: -0.04 });
    });
    tip(ctx, t, ev.g1 + 0.2, '🧠 זיכרון', 'מדפיסים חפיסה פעמיים|וקוראים כל זוג בקול', { seed: 309, color: '#e3efff', y: 465 });
    tip(ctx, t, ev.g2 + 0.2, '🗂️ מיון', 'מערבבים שתי חפיסות|וממיינים לפי התנועה', { seed: 310, color: C.yellow, y: 675 });
    tip(ctx, t, ev.g3 + 0.2, '🦘 קופצים', 'אומרים מילה,|והילד קופץ אליה', { seed: 311, color: '#e3f6ea', y: 885 });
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
    he(ctx, 'כרטיסיות קריאה עם ניקוד', X, 230, { size: 100, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1040 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/printables/vowel-reading-cards', { size: 41, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'איזו תנועה תדפיסו קודם? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotColor }, { t0: T(7), fn: shotPrint },
    { t0: T(10), fn: shotRead }, { t0: T(14), fn: shotGames }, { t0: T(17), fn: shotEnd },
  ];
  const SLIDE = 0.24;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      for (let i = 1; i <= 120; i++) { const f = await L(`img/px/f${String(i).padStart(3, '0')}.png`); if (f) PXF.push(f); else break; }
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['p0', 'pi', 'pbw', 'dlg', 'a0', 'a1', 'i0', 'i1', 's0', 'b0']) IMG[k] = await L(`img/${k}.png`);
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
