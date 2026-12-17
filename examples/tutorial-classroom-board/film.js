// THE FILM (16:9 tutorial) — the classroom projector board (/classroom/board): real captures of the live page on the left,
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


  // viewport CSS boxes (shoot.js -> shots/boxes.json); every capture is a 1100×760 viewport, org [0,0]
  const O = [0, 0], OUT = 1180;
  const BX = {
    add: [691, 10, 102, 47], mVoice: [451, 191, 198, 39], voice1: [31, 424, 335, 286], arr: [992, 62, 96, 47], tpl: [316, 10, 107, 47],
    pick: [572, 573, 92, 40], cls: [475, 573, 93, 40], count: [488, 620, 124, 22],
    allow: [12, 441, 1076, 92], listen: [788, 634, 283, 72], pair: [20, 345, 1060, 92], quiet: [12, 535, 1076, 92],
    tplGame: [261, 131, 116, 47], cell: [532, 262, 155, 83], reveal: [303, 425, 130, 74], win: [453, 510, 179, 74], score: [474, 638, 116, 34],
  };
  const FULL = [4, 4, 1092, 722];
  const io = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  // camera: a page rect [x, y, w, h] fills the demo card; mix(a, b, u) glides between two rects
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], io(u)));
  const cam = (ctx, k, r, o = {}) => { const s = Math.min(OUT / r[2], 940 / r[3]); return cropAt(ctx, IMG[k], O, r, LC, (H - r[3] * s) / 2, s, o); };
  // cross-fade into capture b at t0
  const swap = (ctx, t, a, b, t0, r, o = {}) => { const u = clamp((t - t0) / (o.fade || 0.2)); const g = cam(ctx, u < 1 ? a : b, r, o); if (u > 0 && u < 1) cam(ctx, b, r, { ...o, alpha: u, frame: false }); return g; };

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 150, 900, 900, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const sp = ease.outBack(clamp((t - ev.q1 - 0.15) / 0.55), 1.4);
    if (sp > 0) cropAt(ctx, IMG.picked, O, [8, 112, 1084, 612], 515, 290 + (1 - sp) * 900 - hop(t, 6), 0.83, { rot: -0.03, seed: 40 });
    const X = 1450;
    he(ctx, 'טיימר, הגרלת שמות ושקט בכיתה?', X, 250, { size: 54, w: 800, color: C.muted, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 840 });
    popAt(ctx, t, ev.q2, X, 400, (c) => he(c, 'לוח כיתה למקרן', 0, 0, { size: 120, w: 900, color: C.red, maxW: 840 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 570, (c) => pill(c, 0, 0, 'כל הכלים במסך אחד', { size: 42, w: 900, bg: C.blue, fg: '#fff', padX: 36, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. ADD A TOOL =================
  function shotAdd(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    let g;
    if (t < ev.added) {
      const Z = [300, 118, 620, 428]; // the "class" column of the menu
      g = swap(ctx, t, 'start', 'menu', ev.menu, mix(FULL, Z, (t - ev.menu - 0.35) / 0.6), { seed: 50 });
      ring(ctx, t, S.S.add[0] + 0.5, g.map(BX.add), { color: C.orange, pad: 5, until: ev.menu });
      tapR(ctx, t, ev.addTap, g.map(BX.add));
      ring(ctx, t, ev.menu + 1, g.map(BX.mVoice), { color: C.green, pad: 4 });
      tapR(ctx, t, ev.voiceTap, g.map(BX.mVoice), 'rgba(35,135,77,0.85)');
    } else {
      g = cam(ctx, 'added', FULL, { seed: 50 });
      ring(ctx, t, ev.added + 0.2, g.map(BX.voice1), { color: C.green, pad: 4 });
    }
    tip(ctx, t, ev.tipA1, '🧰 42 כלים בתפריט', 'רמזור, קובייה,|גלגל מזל ועוד', { seed: 301, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipA2, '📍 נכנס לבד למקום', 'והלוח נשאר מסודר', { seed: 302, color: '#e3efff', y: 760 });
  }
  // ================= 2. DRAG AND TIDY =================
  function shotDrag(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    let g;
    if (t < ev.drop) {
      const i = Math.min(16, Math.floor(io((t - ev.dragT) / (ev.drop - ev.dragT - 0.25)) * 16.99));
      g = cam(ctx, i ? 'd' + i : 'added2', FULL, { seed: 60 });
      const b = DRAG[i], hb = g.map([b[0], b[1], b[2], 18]);
      ring(ctx, t, S.S.drag[0] + 0.35, hb, { color: C.blue, pad: 4 });
      he(ctx, '✋', hb[0] + hb[2] / 2, hb[1] + 44, { size: 74, w: 700, dir: 'ltr', alpha: UI.fadeIn(t, S.S.drag[0] + 0.35, 0.2) });
    } else {
      g = t < ev.tidy ? swap(ctx, t, 'd16', 'dropped', ev.drop, FULL, { seed: 60 }) : swap(ctx, t, 'dropped', 'tidy', ev.tidy, FULL, { seed: 60 });
      ring(ctx, t, ev.tidyTap - 0.5, g.map(BX.arr), { color: C.orange, pad: 5 });
      tapR(ctx, t, ev.tidyTap, g.map(BX.arr));
    }
    tip(ctx, t, ev.tipB1, '↔️ האחרים זזים', 'ומפנים מקום|לכלי שגררתם', { seed: 303, color: C.yellow, y: 480 });
    tip(ctx, t, ev.tipB2, '🧩 כפתור „סידור”', 'מסדר הכול בלחיצה', { seed: 304, color: '#e3f6ea', y: 760 });
  }
  const DRAG = [[31, 424, 335], [36, 420, 335], [36, 408, 335], [36, 396, 335], [36, 384, 335], [36, 360, 335], [36, 336, 335], [36, 312, 335], [36, 288, 335], [58, 264, 335], [58, 240, 335], [58, 216, 335], [58, 192, 335], [58, 168, 335], [58, 156, 335], [58, 156, 335], [58, 144, 335]];
  // ================= 3. DRAW A NAME =================
  function shotName(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const r = mix(FULL, [372, 418, 355, 298], (t - S.S.name[0] - 0.35) / 0.6);
    const k = t < ev.pickTap + 0.1 ? 'tidy2' : t < ev.picked ? 'spin' + (Math.floor(t / 0.08) % 4) : 'picked';
    const g = cam(ctx, k, r, { seed: 70 });
    ring(ctx, t, ev.pickTap - 0.35, g.map(BX.pick), { color: C.red, pad: 10, until: ev.picked, rad: 60 });
    tapR(ctx, t, ev.pickTap, g.map(BX.pick));
    ring(ctx, t, ev.count, g.map(BX.count), { color: C.green, pad: 8, until: ev.cls });
    ring(ctx, t, ev.cls, g.map(BX.cls), { color: C.blue, pad: 10, rad: 60 });
    confetti(ctx, t, ev.picked, LC, 420, { n: 50, seed: 4, spread: 700 });
    tip(ctx, t, ev.tipC1, '🔁 בלי חזרות', 'עד שכל הכיתה|נבחרה פעם אחת', { seed: 305, color: '#ffe3ea', y: 480 });
    tip(ctx, t, ev.tipC2, '✏️ הכיתה שלכם', 'לוחצים על „הכיתה”|וכותבים את השמות', { seed: 306, color: '#e3efff', y: 760 });
  }
  // ================= 4. THE BOARD LISTENS =================
  function shotVoice(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const r = [4, 112, 1092, 618];
    const k = t < ev.on ? 'v0' : t < ev.loud ? 'l0' : t < ev.calm ? 'l3' : 'l5';
    const shake = t > ev.loud && t < ev.loud + 0.5 ? Math.sin(t * 60) * 0.006 : 0;
    const g = cam(ctx, k, r, { seed: 80, rot: shake });
    ring(ctx, t, ev.allow, g.map(BX.allow), { color: C.green, pad: 2, until: ev.listen - 0.35 });
    ring(ctx, t, ev.listen - 0.35, g.map(BX.listen), { color: C.orange, pad: 4, until: ev.on });
    tapR(ctx, t, ev.listen, g.map(BX.listen));
    ring(ctx, t, ev.loud + 0.15, g.map(BX.pair), { color: C.red, pad: 2, until: ev.calm });
    ring(ctx, t, ev.calm + 0.1, g.map(BX.quiet), { color: C.green, pad: 2 });
    tip(ctx, t, ev.tipD1, '🤫 רועש מדי?', 'הלוח משמיע צליל|ומבקש לחישה', { seed: 307, color: '#ffe3ea', y: 480 });
    tip(ctx, t, ev.tipD2, '🔒 לא מקליטים', 'הדפדפן רק יבקש|גישה למיקרופון', { seed: 308, color: '#e3f6ea', y: 760 });
  }
  // ================= 5. READY BOARDS AND GAMES =================
  function shotPlay(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    let g; const Q = [24, 124, 690, 592];
    if (t < ev.game) {
      g = cam(ctx, 'tplmenu', FULL, { seed: 90 });
      ring(ctx, t, S.S.play[0] + 0.3, g.map(BX.tpl), { color: C.purple, pad: 5, until: ev.tplTap - 0.35 });
      ring(ctx, t, ev.tplTap - 0.35, g.map(BX.tplGame), { color: C.green, pad: 5 });
      tapR(ctx, t, ev.tplTap, g.map(BX.tplGame), 'rgba(35,135,77,0.85)');
    } else {
      g = t < ev.answer ? swap(ctx, t, 'game', 'gameQ', ev.quest, Q, { seed: 91 }) : t < ev.score ? swap(ctx, t, 'gameQ', 'gameA', ev.answer + 0.1, Q, { seed: 91 }) : swap(ctx, t, 'gameA', 'gameS', ev.score, Q, { seed: 91 });
      ring(ctx, t, ev.cell - 0.4, g.map(BX.cell), { color: C.red, pad: 2, until: ev.quest });
      tapR(ctx, t, ev.cell, g.map(BX.cell));
      ring(ctx, t, ev.answer - 0.4, g.map(BX.reveal), { color: C.blue, pad: 4, until: ev.answer + 0.1, rad: 60 });
      tapR(ctx, t, ev.answer, g.map(BX.reveal));
      ring(ctx, t, ev.win - 0.35, g.map(BX.win), { color: C.green, pad: 4, until: ev.score, rad: 60 });
      tapR(ctx, t, ev.win, g.map(BX.win), 'rgba(35,135,77,0.85)');
      ring(ctx, t, ev.score + 0.2, g.map(BX.score), { color: C.green, pad: 5, rad: 60 });
    }
    tip(ctx, t, ev.tipE1, '✨ 10 תבניות', 'מפגש בוקר, יום מבחן,|שעשועון ועוד', { seed: 309, color: C.lilac, y: 480 });
    tip(ctx, t, ev.tipE2, '🎮 וגם 10 משחקים', 'לכל הכיתה ביחד', { seed: 310, color: C.yellow, y: 760 });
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
    he(ctx, 'לוח כיתה למקרן', X, 246, { size: 110, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/classroom/board', { size: 44, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'איזה כלי הכי יעזור לכם בכיתה? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: S.S.add[0], fn: shotAdd }, { t0: S.S.drag[0], fn: shotDrag }, { t0: S.S.name[0], fn: shotName },
    { t0: S.S.voice[0], fn: shotVoice }, { t0: S.S.play[0], fn: shotPlay }, { t0: S.S.end[0], fn: shotEnd },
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
      for (const k of ['start', 'menu', 'added', 'added2', ...Array.from({ length: 16 }, (_, i) => 'd' + (i + 1)), 'dropped', 'tidy', 'tidy2', 'spin0', 'spin1', 'spin2', 'spin3', 'picked', 'v0', 'l0', 'l3', 'l5', 'tplmenu', 'game', 'gameQ', 'gameA', 'gameS']) IMG[k] = await L(`img/${k}.png`);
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
