// THE FILM (16:9 tutorial) — Hebrew dictation for grade 4 (/learn/dictation): real captures of the live page on the left,
// step header + tips on the right. Hook and end card stand in the pixel-art reading room rendered with the pixelcore skill
// (owner 13.12.2026), drawn nearest-neighbour at 4x.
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


  // viewport CSS boxes (shoot.js -> shots/boxes.json); every capture is a 1280×1100 viewport, org [0,0]
  const O = [0, 0], K = 1.28;
  const BX = {
    card: [648, 204, 424, 319], go: [933, 453, 119, 49], chip: [690, 174, 103, 49], start: [647, 449, 229, 55],
    big: [228, 164, 824, 101], next: [507, 275, 113, 55], list: [585, 112, 110, 468],
    voice: [531, 384, 219, 49], vStart: [647, 485, 229, 55], again: [554, 125, 172, 55], inp: [430, 195, 420, 72],
    score: [530, 58, 220, 40], l1: [520, 138, 230, 30], l4: [520, 222, 230, 30],
    gaps: [252, 464, 776, 160], sort: [252, 662, 776, 195], pdf: [917, 120, 154, 47], print: [797, 120, 110, 47],
    own: [478, 231, 155, 49], ta: [228, 296, 824, 140], oStart: [652, 526, 219, 55], oPrint: [409, 526, 231, 55],
  };
  const R = (h) => [190, 22, 900, h];
  const mid = (h) => (H - h * K) / 2;
  const view = (ctx, k, h, o) => cropAt(ctx, IMG[k], O, R(h), LC, mid(h), K, o);

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 150, 900, 900, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const sp = ease.outBack(clamp((t - ev.q1 - 0.15) / 0.55), 1.4);
    if (sp > 0) cropAt(ctx, IMG.res, O, [470, 50, 330, 314], 500, 255 + (1 - sp) * 900 - hop(t, 6), 2, { rot: -0.035, seed: 40 });
    const X = 1450;
    he(ctx, 'אותה טעות חוזרת בהכתבות?', X, 250, { size: 54, w: 800, color: C.muted, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 840 });
    popAt(ctx, t, ev.q2, X, 400, (c) => he(c, 'הכתבה לכיתה ד׳', 0, 0, { size: 120, w: 900, color: C.red, maxW: 840 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 570, (c) => pill(c, 0, 0, 'מתרגלים לפי סוג הטעות', { size: 42, w: 900, bg: C.blue, fg: '#fff', padX: 36, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => {
      const t0 = T(1, 1 + i * 0.35), x = X + 270 - i * 270;
      popAt(ctx, t, t0, x, 770, (c) => {
        card(c, -122, -72, 244, 144, { fill: [C.yellow, '#ffe3ea', C.lilac][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
        he(c, e, 0, -6, { size: 56, w: 800 });
        he(c, lbl, 0, 50, { size: 32, w: 900, maxW: 220 });
      }, { rot: [-0.04, 0.03, -0.02][i] });
    });
    const fp = clamp((t - ev.free) / 0.18);
    if (fp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(fp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(X, 950); ctx.rotate(-0.03); ctx.scale(sc, sc); ctx.globalAlpha = clamp(fp * 2);
      pill(ctx, 0, 0, 'חינם באתר עוגה בוגה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. PICK THE MISTAKE =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'g4' }, { t: ev.swap1, k: 'tool' }], O, R(516), LC, mid(516), K, { seed: 50 });
    if (t < ev.swap1) {
      ring(ctx, t, ev.ringChips, g.map(BX.card), { color: C.orange, pad: 6, until: ev.ringSix - 0.2 });
      ring(ctx, t, ev.ringSix - 0.2, g.map(BX.go), { color: C.green, pad: 5 });
      tapR(ctx, t, ev.ringSix + 0.2, g.map(BX.go), 'rgba(35,135,77,0.85)');
    } else ring(ctx, t, ev.swap1 + 0.3, g.map(BX.chip), { color: C.blue, pad: 5 });
    tip(ctx, t, ev.tipSix, '🔎 למשל: ט או ת', '12 מילים, משפט הכתבה|וכלל קצר שכדאי לזכור', { seed: 301, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipTen, '📚 יש 6 סוגי טעויות', 'ועוד: ח או כ, א או ע', { seed: 302, color: '#e3efff', y: 760 });
  }
  // ================= 2. A PARENT READS =================
  const WR = ['תוצאה', 'מתנה', 'שטיח']; // the order shown in run1..run3
  function notebook(ctx, t) {
    const x = DX + 180, y = 620, w = DW - 360, h = 380;
    card(ctx, x, y, w, h, { seed: 66, r: 22 });
    ctx.strokeStyle = '#b9cdee'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 40, y + 120 + i * 105); ctx.lineTo(x + w - 40, y + 120 + i * 105); ctx.stroke(); }
    ctx.strokeStyle = '#ef9bb0'; ctx.beginPath(); ctx.moveTo(x + w - 130, y + 14); ctx.lineTo(x + w - 130, y + h - 14); ctx.stroke();
    WR.forEach((wd, i) => {
      const yy = y + 106 + i * 105;
      he(ctx, String(i + 1), x + w - 85, yy, { size: 46, w: 700, color: C.muted, dir: 'ltr' });
      const p = clamp((t - ev.write[i]) / 0.45), ww = measure(ctx, wd, 66, 500) + 20;
      if (p <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(x + w - 150 - ww * p, yy - 80, ww * p + 5, 110); ctx.clip(); // written right to left
      he(ctx, wd, x + w - 155, yy, { size: 66, w: 500, color: '#1f4fa3', align: 'right' }); ctx.restore();
      if (p < 1) he(ctx, '✏️', x + w - 150 - ww * p, yy + 6, { size: 56, w: 700, dir: 'ltr' });
    });
  }
  function shotAnswer(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    if (t < ev.checkT) {
      const g = states(ctx, t, [{ t: 0, k: 'run1' }, { t: ev.n2, k: 'run2' }, { t: ev.n3, k: 'run3' }], O, R(388), LC, 66, K, { seed: 60, fade: 0.15 });
      ring(ctx, t, ev.ringGrid, g.map([500, 168, 280, 96]), { color: C.blue, pad: 2, until: ev.n2 - 0.4 });
      ring(ctx, t, ev.n2 - 0.4, g.map(BX.next), { color: C.green, pad: 5 });
      for (const n of [ev.n2, ev.n3]) if (t > n - 0.3 && t < n + 0.3) tapR(ctx, t, n - 0.1, g.map(BX.next), 'rgba(35,135,77,0.85)');
      notebook(ctx, t);
    } else {
      const g = view(ctx, 'check', 662, { seed: 61 });
      ring(ctx, t, ev.checkT + 0.3, g.map(BX.list), { color: C.green, pad: 6 });
    }
    tip(ctx, t, ev.tipMix, '👩 קוראים פעמיים', 'המילה מופיעה בגדול,|ואתם מקריאים בקצב רגוע', { seed: 303, color: C.yellow, y: 480 });
    tip(ctx, t, ev.tipPhone, '✅ בסוף בודקים יחד', 'כל המילים לפי הסדר', { seed: 304, color: '#e3f6ea', y: 760 });
  }
  // ================= 3. THE DEVICE READS AND CHECKS =================
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    if (t < ev.swap) {
      const g = view(ctx, 'voice0', 552, { seed: 70 });
      ring(ctx, t, ev.ringCheck, g.map(BX.voice), { color: C.purple, pad: 5, until: ev.tapCheck - 0.3 });
      ring(ctx, t, ev.tapCheck - 0.3, g.map(BX.vStart), { color: C.green, pad: 5 });
      tapR(ctx, t, ev.tapCheck, g.map(BX.vStart), 'rgba(35,135,77,0.85)');
    } else if (t < ev.resT) {
      const g = view(ctx, 'voice1', 396, { seed: 71 });
      ring(ctx, t, ev.swap + 0.15, g.map(BX.again), { color: C.purple, pad: 5, until: ev.ringRed });
      ring(ctx, t, ev.ringRed, g.map(BX.inp), { color: C.blue, pad: 5 });
    } else {
      const g = cropAt(ctx, IMG.res, O, [360, 46, 540, 498], LC, 105, 1.75, { seed: 72 });
      ring(ctx, t, ev.resT + 0.3, g.map(BX.score), { color: C.green, pad: 5, until: ev.ringScore });
      ring(ctx, t, ev.ringScore, g.map(BX.l1), { color: C.red, pad: 4 });
      ring(ctx, t, ev.ringScore + 0.3, g.map(BX.l4), { color: C.red, pad: 4 });
    }
    tip(ctx, t, ev.ringCheck + 0.5, '🔊 הקראה קולית', 'שומעים מילה ומקלידים.|אפשר לשמוע שוב', { seed: 305, color: C.lilac, y: 480 });
    tip(ctx, t, ev.tipNote, '❌ רואים מה לתקן', 'וגם מה הילד הקליד', { seed: 306, color: '#ffe3ea', y: 760 });
  }
  // ================= 4. PRACTICE SHEET =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const io = (x) => x * x * (3 - 2 * x);
    const y = 56 + 370 * (io(clamp((t - ev.scrollDn) / 0.7)) - io(clamp((t - ev.scrollUp) / 0.6)));
    const g = cropAt(ctx, IMG.sheet, O, [190, y, 900, 626], LC, mid(626), K, { seed: 80 });
    ring(ctx, t, ev.ringFresh, g.map(BX.gaps), { color: C.blue, pad: 4, until: ev.scrollDn });
    ring(ctx, t, ev.scrollDn + 0.75, g.map(BX.sort), { color: C.orange, pad: 4, until: ev.scrollUp });
    ring(ctx, t, ev.scrollUp + 0.65, g.map([797, 120, 274, 47]), { color: C.red, pad: 6 });
    tip(ctx, t, ev.tipFresh, '✏️ ארבע משימות בדף', 'משלימים אות, ממיינים,|וכותבים משפטים', { seed: 307, color: '#e3efff', y: 480 });
    tip(ctx, t, ev.tipTeach, '🔑 עם דף תשובות', 'למבוגר שבודק', { seed: 308, color: C.yellow, y: 760 });
  }
  // ================= 5. OWN LIST =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const g = states(ctx, t, [{ t: 0, k: 'own0' }, { t: ev.swapPr, k: 'own1' }], O, R(592), LC, mid(592), K, { seed: 90, fade: 0.3 });
    ring(ctx, t, ev.ringPrint, g.map(BX.own), { color: C.orange, pad: 5, until: ev.swapPr });
    ring(ctx, t, ev.swapPr, g.map(BX.ta), { color: C.blue, pad: 5, until: ev.swapAns });
    ring(ctx, t, ev.swapAns, g.map(BX.oStart), { color: C.green, pad: 5, until: ev.ringPdf });
    ring(ctx, t, ev.ringPdf, g.map(BX.oPrint), { color: C.purple, pad: 5 });
    tip(ctx, t, ev.tipPages, '📝 עד 30 מילים', 'כל מילה בשורה,|או עם פסיק ביניהן', { seed: 309, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipAns, '🖨️ וגם דף להדפסה', 'ודף נפרד למי שמקריא', { seed: 310, color: C.lilac, y: 760 });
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
    he(ctx, 'הכתבה לכיתה ד׳', X, 230, { size: 110, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/learn/dictation', { size: 44, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'איזו טעות חוזרת אצלכם? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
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
      for (const k of ['g4', 'tool', 'run1', 'run2', 'run3', 'check', 'voice0', 'voice1', 'res', 'sheet', 'own0', 'own1']) IMG[k] = await L(`img/${k}.png`);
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
