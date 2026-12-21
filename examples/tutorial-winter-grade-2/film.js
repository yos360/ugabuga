// THE FILM (16:9 tutorial) — "חוברת חורף לכיתה ב׳" (/booklets/winter-grade-2): real captures on the left,
// the left, step header + tips on the right.
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H;

  const C = { paper: '#fffefa', ink: '#14162d', muted: '#686d87', red: '#cf2f56', blue: '#226bd7', green: '#23874d', yellow: '#fff4bb', cyan: '#00bfe8', orange: '#e08a00', purple: '#8a4fd8', lilac: '#f4edff', blush: '#fff1f5', line: '#dde2ed', card: '#ffffff' };
  UI.setTheme({ accent: C.red, accent2: C.blue, ok: C.green, ink: C.ink, muted: C.muted, app: C.paper });
  const IMG = {}, PXF = []; // PXF: pixelcore reading-room loop, 480x270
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
  // one outline around an L-shaped area (points in page CSS px)
  function ringPoly(ctx, t, t0, g, pts, { color = C.red, until = 1e9 } = {}) {
    const a = UI.fadeIn(t, t0, 0.2) * (1 - UI.fadeIn(t, until, 0.15)); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = 7 + 2.5 * Math.sin((t - t0) * 7); ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach(([x, y], i) => { const p = g.map([x, y, 0, 0]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); ctx.restore();
  }
  const tapR = (ctx, t, t0, r, color = 'rgba(207,47,86,0.8)') => r && UI.tap(ctx, r[0] + r[2] / 2, r[1] + r[3] / 2, t, t0, { color, size: 100 });


  // a full A4 page (element shot, 1724×2440) as a paper card
  function page(ctx, t, t0, im, cx, cy, h, { rot = 0, seed = 500, dur = 0.4 } = {}) {
    if (!im) return;
    const p = ease.outBack(clamp((t - t0) / dur), 1.3);
    if (p <= 0) return;
    const w = im.width * h / im.height;
    ctx.save(); ctx.translate(cx, cy + (1 - p) * 700); ctx.rotate(rot); ctx.globalAlpha *= clamp(p * 2);
    card(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, { seed, r: 14, shadow: 10, lw: 4 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 8); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
    ctx.restore();
  }
  function fadeSwap(ctx, t, list, r, cx, top, k, o = {}) { return states(ctx, t, list, O, r, cx, top, k, o); }

  // viewport CSS boxes (shoot.js -> shots/boxes.json); every capture is a 1280×1100 viewport, org [0,0]
  const O = [0, 0];
  const BX = {
    marks: [640, 67, 476, 37], stories: [136, 100, 1004, 102],
    wrap: [144, 71, 992, 338], btn2: [928, 700, 208, 52],
    title: [890, 56, 190, 54], mode: [711, 204, 242, 44], range: [450, 204, 150, 45], out: [780, 259, 282, 24],
    pdf: [917, 120, 154, 47], prt: [797, 120, 110, 47], copies: [560, 62, 224, 44],
  };
  const RCT = [130, 14, 1020, 232], RPK = [134, 14, 1012, 480], RPB = [134, 330, 1012, 430], RDL = [192, 46, 896, 560];

  // the top part of an A4 page, large enough to read
  function pageTop(ctx, t, t0, im, { until = 1e9, w = 1130, seed = 520, rot = 0 } = {}) {
    if (!im) return;
    const p = ease.outCubic(clamp((t - t0) / 0.35)); if (p <= 0 || t > until + 0.4) return;
    const h = 850;
    ctx.save(); ctx.translate(LC, 540 + (1 - p) * 900); ctx.rotate(rot); ctx.globalAlpha *= clamp(p * 2);
    card(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, { seed, r: 18 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.drawImage(im, 0, 0, im.width, im.width * h / w, -w / 2, -h / 2, w, h); ctx.restore(); ctx.restore();
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const t0 = ev.q1 + 0.1;
    page(ctx, t, t0, IMG.pgMath, 280, 560, 600, { rot: -0.1, seed: 41 });
    page(ctx, t, t0 + 0.12, IMG.pgStory, 480, 540, 620, { rot: -0.03, seed: 42 });
    page(ctx, t, t0 + 0.24, IMG.pgSearch, 700, 560, 620, { rot: 0.05, seed: 43 });
    page(ctx, t, t0 + 0.36, IMG.pgCover, 500, 560 - hop(t, 6), 700, { rot: -0.015, seed: 44 });
    const X = 1440;
    he(ctx, 'יום גשום. מה עושים?', X, 230, { size: 62, w: 800, color: C.muted, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 800 });
    popAt(ctx, t, ev.q2, X, 380, (c) => he(c, 'חוברת חורף', 0, 0, { size: 140, w: 900, color: C.red, maxW: 820 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 545, (c) => pill(c, 0, 0, 'לכיתה ב׳: קריאה, שפה וחשבון', { size: 44, w: 900, bg: C.blue, fg: '#fff', padX: 30, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => {
      const t1 = T(1, 1 + i * 0.35), x = X + 270 - i * 270;
      popAt(ctx, t, t1, x, 750, (c) => {
        card(c, -122, -72, 244, 144, { fill: [C.yellow, '#ffe3ea', C.lilac][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
        he(c, e, 0, -6, { size: 56, w: 800, dir: 'ltr' });
        he(c, lbl, 0, 50, { size: 30, w: 900, maxW: 220 });
      }, { rot: [-0.04, 0.03, -0.02][i] });
    });
    const fp = clamp((t - ev.free) / 0.18);
    if (fp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(fp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(X, 940); ctx.rotate(-0.03); ctx.scale(sc, sc); ctx.globalAlpha = clamp(fp * 2);
      pill(ctx, 0, 0, 'חינם, בלי הרשמה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. CONTENTS =================
  // contents list redrawn large from the real page names (src/booklets/meta/winter-grade-2.js pages[]) so it reads on a phone
  const PAGES = ['שער: החוברת שלי', 'קוראים: הכפפה האדומה', 'קוראים: ברק ורעם', 'קוראים: הנחליאלי הלבן', 'מה הבנתי מהקטעים?', 'מילים של חורף', 'יחיד ורבים בחורף', 'הפכים', 'מה קרה בסיפור?', 'נכון או לא נכון', 'חיבור וחיסור עד 100', 'בעיות של חורף', 'תפזורת חורף', 'כותבים ומציירים יום גשום', 'דף תשובות', 'תעודת סיום'];
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const x0 = DX, top = 90, w = DW, rowH = 94, y0 = top + 188;
    card(ctx, x0, top, w, 900, { seed: 50 });
    he(ctx, 'מה יש בחוברת?', x0 + w - 60, top + 90, { size: 54, w: 900, align: 'right' });
    const colX = [x0 + w - 60, x0 + w / 2 - 30];
    PAGES.forEach((p, i) => {
      const r = i % 8, c = i < 8 ? 0 : 1;
      const on = (i >= 1 && i <= 3 && t >= ev.ringChips) || ((i === 10 || i === 11) && t >= ev.ringSix);
      he(ctx, (i + 1) + '. ' + p, colX[c], y0 + r * rowH, { size: 42, w: on ? 800 : 500, align: 'right', color: on ? C.ink : C.muted, maxW: w / 2 - 80 });
    });
    ring(ctx, t, ev.ringChips, [x0 + w / 2 + 5, y0 + rowH - 56, w / 2 - 35, 78 + rowH * 2], { color: C.red, pad: 2, until: ev.ringSix });
    ring(ctx, t, ev.ringSix, [x0 + 40, y0 + rowH * 2 - 56, w / 2 - 50, 78 + rowH], { color: C.blue, pad: 2 });
    tip(ctx, t, ev.tipSix, '📖 עמודים 2 עד 4: קריאה', 'סיפור על כפפה שאבדה,|ברק ורעם, והנחליאלי', { seed: 301, color: '#ffe3ea', y: 480 });
    tip(ctx, t, ev.tipTen, '➕ עמודים 11 ו־12: חשבון', 'חיבור וחיסור עד 100|ושש בעיות של חורף', { seed: 302, color: '#e3efff', y: 760 });
  }
  // ================= 2. PEEK =================
  function shotAnswer(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = cropAt(ctx, IMG.peek, O, RPK, LC, 250, 1.15, { seed: 60, alpha: 1 - clamp((t - ev.type1 - 0.1) / 0.2) });
    ring(ctx, t, ev.ringGrid, g.map(BX.wrap), { color: C.blue, pad: 6, until: ev.type1 });
    pageTop(ctx, t, ev.type1, IMG.pgStory, { until: ev.type2, seed: 61 });
    pageTop(ctx, t, ev.type2, IMG.pgThunder, { seed: 62 });
    tip(ctx, t, ev.tipMix, '🧤 עמוד 2: הכפפה האדומה', 'סיפור קצר, וחמש שאלות|שעונים עליהן בכתב', { seed: 303, color: C.yellow, y: 480 });
    tip(ctx, t, ev.tipPhone, '⚡ עמוד 3: ברק ורעם', 'למה רואים את הברק|לפני ששומעים את הרעם?', { seed: 304, color: '#e3efff', y: 770 });
  }
  // ================= 3. OPEN =================
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const a = clamp((t - ev.swap) / 0.25);
    const g1 = cropAt(ctx, IMG.peekBtn, O, RPB, LC, 300, 1.15, { seed: 70, alpha: 1 - a });
    const out = clamp((t - ev.tipNote + 0.3) / 0.3);
    const g2 = cropAt(ctx, IMG.dlg, O, [192, 46, 896, 760], LC, 110, 1.12, { seed: 71, alpha: a * (1 - out) });
    if (a < 1) { ring(ctx, t, ev.ringCheck, g1.map(BX.btn2), { color: C.green, pad: 6, until: ev.swap }); tapR(ctx, t, ev.tapCheck, g1.map(BX.btn2), 'rgba(35,135,77,0.85)'); }
    ring(ctx, t, ev.ringRed, g2.map(BX.title), { color: C.green, pad: 3, until: ev.ringScore });
    pageTop(ctx, t, ev.tipNote - 0.3, IMG.pgMath, { seed: 72 });
    tip(ctx, t, ev.ringCheck + 0.5, '🖨️ "לכל 16 העמודים"', 'נפתחת תצוגה של כל|החוברת לפני ההדפסה', { seed: 305, color: '#e3f6ea', y: 480 });
    tip(ctx, t, ev.tipNote, '➕ בפנים, למשל עמוד 11', '16 תרגילים עד 100,|ובחלקם חסר מספר', { seed: 306, color: C.yellow, y: 760 });
  }
  // ================= 4. WHAT TO PRINT =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const g = fadeSwap(ctx, t, [{ t: 0, k: 'dlg' }, { t: ev.swapFresh, k: 'dlgStudent' }, { t: ev.tipTeach, k: 'dlgTeacher' }], [192, 46, 896, 760], LC, 110, 1.12, { seed: 80 });
    ring(ctx, t, ev.ringFresh, g.map(BX.mode), { color: C.orange, pad: 6, until: ev.swapFresh + 0.2 });
    if (t < ev.swapFresh + 0.3) tapR(ctx, t, ev.tapFresh, g.map(BX.mode), 'rgba(224,138,0,0.85)');
    ring(ctx, t, ev.tipFresh, g.map(BX.mode), { color: C.orange, pad: 6 });
    ring(ctx, t, ev.tipFresh, g.map(BX.out), { color: C.red, pad: 6 });
    tip(ctx, t, ev.tipFresh, '🧒 לתלמיד', 'בלי דף התשובות:|15 מתוך 16 העמודים', { seed: 307, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipTeach, '👩‍🏫 למורה', 'רק דף התשובות:|עמוד אחד לבדיקה', { seed: 308, color: C.lilac, y: 760 });
  }
  // ================= 5. ONLY SOME PAGES + PDF =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const g = fadeSwap(ctx, t, [{ t: 0, k: 'dlg' }, { t: ev.swapPr, k: 'dlgRange' }], RDL, LC, 190, 1.25, { seed: 90 });
    ring(ctx, t, ev.ringPrint, g.map(BX.range), { color: C.purple, pad: 6, until: ev.swapAns });
    if (t < ev.swapPr + 0.3) tapR(ctx, t, ev.tapPrint, g.map(BX.range), 'rgba(138,79,216,0.85)');
    ring(ctx, t, ev.tipPages, g.map(BX.out), { color: C.red, pad: 6, until: ev.swapAns });
    ring(ctx, t, ev.swapAns, g.map(BX.pdf), { color: C.purple, pad: 6 });
    ring(ctx, t, ev.swapAns, g.map(BX.prt), { color: C.purple, pad: 6 });
    ring(ctx, t, ev.ringPdf, g.map(BX.copies), { color: C.red, pad: 2 });
    tip(ctx, t, ev.tipPages, '🔢 כותבים 11', 'ומדפיסים רק את דף החשבון.|מספיק עמוד או שניים ביום', { seed: 309, color: C.yellow, y: 480 });
    tip(ctx, t, ev.tipAns, '⬇️ PDF או 🖨️ הדפסה', 'ואפשר לבחור|כמה עותקים', { seed: 310, color: '#e3f6ea', y: 760 });
  }
  // ================= END =================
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
    he(ctx, 'חוברת חורף לכיתה ב׳', X, 246, { size: 104, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/booklets/winter-grade-2', { size: 44, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו ☔', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'מה עושים אצלכם ביום גשום? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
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
      for (let i = 1; i <= 120; i++) { const f = await L(`img/px/f${String(i).padStart(3, '0')}.png`); if (f) PXF.push(f); else break; }
      IMG.girl = await L('img/home-schoolgirl.png');
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['contents', 'peek', 'peekBtn', 'dlg', 'dlgStudent', 'dlgTeacher', 'dlgRange', 'pgCover', 'pgStory', 'pgThunder', 'pgSearch', 'pgMath']) IMG[k] = await L(`img/${k}.png`);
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
