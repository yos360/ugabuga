// THE FILM (16:9 tutorial) — driving-theory practice (/teoria): real captures of the live page on the left,
// step header + tips on the right. Hook and end card stand in the pixelcore reading room (reused), drawn nearest-neighbour.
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


  // viewport CSS boxes from shoot.js (shots/boxes.json); every capture is a 1100×760 viewport, org [0,0]
  const O = [0, 0], OUT = 1180;
  const BX = {"hero":{"hero":[32,315,1036,325]},"home":{"lic":[32,64,1036,171],"b":[936,112,95,25],"moto":[723,101,201,48],"modes":[32,251,1036,372],"trip":[819,251,249,180],"exam":[556,251,249,180],"signs":[294,251,249,180],"mistakes":[32,251,249,180],"ready":[819,443,249,180]},"trip":{"road":[69,120,962,482],"st":[555,131,227,71],"first":[793,131,227,100]},"tq":{"status":[69,155,962,48],"q":[69,219,962,90],"right":[69,384,962,52],"opts":[69,323,962,237]},"ta":{"right":[69,384,962,52],"h3":[69,589,962,23],"explain":[69,625,962,129],"next":[899,767,132,48]},"tw":{"right":[69,384,962,52],"wrong":[69,323,962,52],"h3":[69,589,962,23],"explain":[69,625,962,129]},"e0":{"start":[907,239,124,48],"card":[32,64,1036,260]},"e1":{"status":[69,155,962,50],"timer":[79,165,48,31],"right":[69,465,962,52],"nums":[69,598,962,106],"submit":[739,540,115,48],"next":[862,540,72,48],"card":[32,64,1036,687]},"e3":{"status":[69,155,962,50],"timer":[79,165,48,31],"right":[69,465,962,52],"nums":[69,598,962,106],"next":[862,540,72,48]},"e30":{"nums":[69,544,962,106],"submit":[739,486,115,48]},"eres":{"h3":[69,159,962,23],"score":[69,190,962,29],"review":[69,232,962,1981],"wrong":[69,957,938,45]},"eopen":{"wrong":[69,348,938,256],"explain":[69,-264,938,129]},"s0":{"start":[890,197,141,48],"card":[32,64,1036,218]},"s1":{"sign":[69,280,962,176],"q":[175,219,856,45],"right":[69,472,962,52],"status":[69,155,962,48]},"s2":{"sign":[69,280,962,176],"right":[69,472,962,52],"h3":[69,739,962,23],"explain":[69,774,962,129],"status":[69,155,962,48]},"m0":{"card":[32,64,1036,218],"go":[887,197,144,48],"p":[69,155,962,29]},"r0":{"card":[32,65,1036,272],"hist":[69,271,962,29],"p1":[69,156,962,29]}};
  const io = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], io(u)));
  const cam = (ctx, k, r, o = {}) => { const s = Math.min(OUT / r[2], 940 / r[3]); return cropAt(ctx, IMG[k], O, r, LC, (H - r[3] * s) / 2, s, o); };
  const swap = (ctx, t, a, b, t0, r, o = {}) => { const u = clamp((t - t0) / (o.fade || 0.2)); const g = cam(ctx, u < 1 ? a : b, r, o); if (u > 0 && u < 1) cam(ctx, b, r, { ...o, alpha: u, frame: false }); return g; };

  // paint the card's white over a page rect r (hides what lies below a short state)
  function blank(ctx, g, r, a = 1) { if (a <= 0) return; const s = g.map(r); ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.roundRect(g.x, g.y, g.w, g.h, 16); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(s[0], s[1], s[2], s[3] + 2); ctx.restore(); }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 150, 900, 900, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const sp = ease.outBack(clamp((t - ev.q1 - 0.15) / 0.55), 1.4);
    if (sp > 0) cropAt(ctx, IMG.hero, O, [32, 315, 1036, 325], 500, 150 + (1 - sp) * 900 - hop(t, 6), 0.86, { rot: -0.03, seed: 40 });
    const sp2 = ease.outBack(clamp((t - ev.q2 - 0.1) / 0.55), 1.4);
    if (sp2 > 0) cropAt(ctx, IMG.s1, O, [69, 150, 962, 386], 520, 520 + (1 - sp2) * 900 - hop(t, 6), 0.9, { rot: 0.025, seed: 41 });
    const X = 1450;
    he(ctx, 'מבחן תאוריה בקרוב?', X, 250, { size: 58, w: 800, color: C.muted, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 840 });
    popAt(ctx, t, ev.q2, X, 400, (c) => he(c, 'תאוריה עם בוגה', 0, 0, { size: 120, w: 900, color: C.red, maxW: 840 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 570, (c) => pill(c, 0, 0, 'מתרגלים עד שמרגישים מוכנים', { size: 42, w: 900, bg: C.blue, fg: '#fff', padX: 36, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
      pill(ctx, 0, 0, 'חינם, בלי הרשמה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. LICENCE AND MODE =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const b = BX.home, g = cam(ctx, 'home', [24, 56, 1052, 580], { seed: 50 });
    ring(ctx, t, ev.ringB, g.map(b.b), { color: C.orange, pad: 8, until: ev.ringLic });
    ring(ctx, t, ev.ringLic, g.map([60, 92, 900, 126]), { color: C.blue, pad: 4, until: ev.ringModes });
    ring(ctx, t, ev.ringModes, g.map(b.modes), { color: C.green, pad: 6 });
    tip(ctx, t, ev.tipA1, '🏍️ גם אופנוע ומשאית', 'כל דרגה מתורגלת|בנפרד', { seed: 301, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipA2, '🎯 5 מצבי תרגול', 'מסע, מבחן, תמרורים,|טעויות ומד מוכנות', { seed: 302, color: '#e3efff', y: 760 });
  }
  // ================= 2. TRIP BY TOPIC =================
  function shotTrip(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    let g;
    if (t < ev.tq) {
      g = cam(ctx, 'trip', [56, 110, 988, 500], { seed: 60 });
      ring(ctx, t, S.S.trip[0] + 0.4, g.map(BX.trip.st), { color: C.blue, pad: 5 });
      tapR(ctx, t, ev.stTap, g.map(BX.trip.st));
    } else {
      g = swap(ctx, t, 'tq', 'ta', ev.ta, [56, 140, 988, 630], { seed: 61 });
      if (t < ev.ta + 0.2) blank(ctx, g, [56, 572, 988, 198], 1 - clamp((t - ev.ta) / 0.2)); // footer + ad under the unanswered question
      ring(ctx, t, ev.ansTap - 0.5, g.map(BX.ta.right), { color: C.green, pad: 4, until: ev.ta + 0.6 });
      tapR(ctx, t, ev.ansTap, g.map(BX.ta.right), 'rgba(35,135,77,0.85)');
      ring(ctx, t, ev.ta + 0.6, g.map([69, 589, 962, 160]), { color: C.purple, pad: 6 });
    }
    tip(ctx, t, ev.tipB1, '⭐ 13 תחנות', 'ועד 3 כוכבים|בכל תחנה', { seed: 303, color: C.yellow, y: 480 });
    tip(ctx, t, ev.tipB2, '💡 הסבר ומקור', 'אחרי כל תשובה', { seed: 304, color: '#e3f6ea', y: 760 });
  }
  // ================= 3. EXAM =================
  function shotExam(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    let g; const R = [56, 140, 988, 575];
    if (t < ev.e1) {
      g = cam(ctx, 'e0', [24, 56, 1052, 290], { seed: 70 });
      ring(ctx, t, S.S.exam[0] + 0.4, g.map(BX.e0.start), { color: C.red, pad: 5 });
      tapR(ctx, t, ev.startTap, g.map(BX.e0.start));
    } else if (t < ev.eres) {
      g = swap(ctx, t, 'e1', 'e3', ev.e3, R, { seed: 71 });
      ring(ctx, t, ev.e1 + 0.2, g.map(BX.e1.timer), { color: C.red, pad: 8, until: ev.pickTap - 0.3 });
      tapR(ctx, t, ev.pickTap, g.map(BX.e3.right), 'rgba(138,79,216,0.85)');
      ring(ctx, t, ev.e3 + 0.2, g.map(BX.e3.nums), { color: C.blue, pad: 4, until: ev.submitTap - 0.4 });
      ring(ctx, t, ev.submitTap - 0.4, g.map(BX.e1.submit), { color: C.green, pad: 5 });
      tapR(ctx, t, ev.submitTap, g.map(BX.e1.submit), 'rgba(35,135,77,0.85)');
    } else {
      g = cam(ctx, 'eres', [56, 140, 988, 430], { seed: 72 });
      ring(ctx, t, ev.eres + 0.2, g.map([69, 155, 962, 68]), { color: C.green, pad: 6 });
    }
    confetti(ctx, t, ev.eres, LC, 260, { n: 24, seed: 4, spread: 600 });
    tip(ctx, t, ev.tipC1, '🔢 קופצים בין שאלות', 'ומגישים כשמסיימים', { seed: 305, color: '#ffe3ea', y: 480 });
    tip(ctx, t, ev.tipC2, '✅ הציון מיד', 'ואפשר לפתוח כל שאלה|ולקרוא את ההסבר', { seed: 306, color: '#e3efff', y: 760 });
  }
  // ================= 4. SIGN SPRINT =================
  function shotSigns(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    let g;
    if (t < ev.s1) {
      g = cam(ctx, 's0', [24, 56, 1052, 250], { seed: 80 });
      ring(ctx, t, S.S.signs[0] + 0.4, g.map(BX.s0.start), { color: C.green, pad: 5 });
      tapR(ctx, t, ev.sStart, g.map(BX.s0.start), 'rgba(35,135,77,0.85)');
    } else {
      g = swap(ctx, t, 's1', 's2', ev.s2, [56, 140, 988, 630], { seed: 81 });
      if (t < ev.s2 + 0.2) blank(ctx, g, [56, 726, 988, 44], 1 - clamp((t - ev.s2) / 0.2));
      ring(ctx, t, ev.s1 + 0.3, g.map(BX.s1.sign), { color: C.orange, pad: 4, until: ev.sTap - 0.5 });
      ring(ctx, t, ev.sTap - 0.5, g.map(BX.s2.right), { color: C.green, pad: 4 });
      tapR(ctx, t, ev.sTap, g.map(BX.s2.right), 'rgba(35,135,77,0.85)');
    }
    tip(ctx, t, ev.tipD1, '🛑 מזהים את התמרור', 'ובוחרים מה הוא אומר', { seed: 307, color: '#ffe3ea', y: 480 });
    tip(ctx, t, ev.tipD2, '🔥 רצף תשובות נכונות', 'נספר לאורך הסיבוב', { seed: 308, color: '#e3f6ea', y: 760 });
  }
  // ================= 5. MISTAKES + READINESS =================
  function shotReview(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const g = swap(ctx, t, 'm0', 'r0', ev.r0, [24, 56, 1052, 290], { seed: 90 });
    if (t < ev.r0) {
      ring(ctx, t, ev.mRing, g.map(BX.m0.p), { color: C.purple, pad: 6 });
      ring(ctx, t, ev.mRing + 0.6, g.map(BX.m0.go), { color: C.green, pad: 5 });
    } else {
      ring(ctx, t, ev.r0 + 0.2, g.map(BX.r0.p1), { color: C.blue, pad: 6 });
      ring(ctx, t, ev.r0 + 0.7, g.map(BX.r0.hist), { color: C.green, pad: 6 });
    }
    tip(ctx, t, ev.tipE1, '🔁 עניתם נכון?', 'השאלה יוצאת|מרשימת החזרה', { seed: 309, color: C.lilac, y: 640 });
    tip(ctx, t, ev.tipE2, '💾 בלי הרשמה', 'הכול נשמר בדפדפן|שבו תרגלתם', { seed: 310, color: C.yellow, y: 880 });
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
    he(ctx, 'תאוריה עם בוגה', X, 246, { size: 110, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/teoria', { size: 44, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'מה הכי קשה לכם בתאוריה? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
    he(ctx, 'כתבו לנו בתגובות', X, 885, { size: 46, maxW: 1100, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.1, 0.25) });
    const mp = ease.outBack(clamp((t - L[1].t) / 0.5), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, LX, 1035 + (1 - mp) * 400 - hop(t, 10), 270, { rot: 0.03 });
    confetti(ctx, t, ev.logo, LX, 360, { n: 80, seed: 9, spread: 1000 });
  }
  const SECTIONS = [
    { t0: 0, fn: shotHook }, { t0: S.S.pick[0], fn: shotPick }, { t0: S.S.trip[0], fn: shotTrip }, { t0: S.S.exam[0], fn: shotExam },
    { t0: S.S.signs[0], fn: shotSigns }, { t0: S.S.review[0], fn: shotReview }, { t0: S.S.end[0], fn: shotEnd },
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
      for (const k of ['hero', 'home', 'trip', 'tq', 'ta', 'e0', 'e1', 'e3', 'eres', 's0', 's1', 's2', 'm0', 'r0']) IMG[k] = await L(`img/${k}.png`);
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
