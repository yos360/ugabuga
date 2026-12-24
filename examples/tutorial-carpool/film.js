// THE FILM (16:9 tutorial) — carpool board (/tools/hasaot): real captures on the left, step header + tips on the right.
// Hook and end card stand in the pixel-art reading room rendered with the pixelcore skill (px/, owner 13.12.2026), drawn nearest-neighbour at 4x.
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


  const O = [0, 0], FORM = [0, 0, 702, 677], KP = 1.08;
  function phone(ctx, t, list, cx, top, k = KP, seed = 50) {
    const w = 400 * k + 34, h = 800 * k + 34;
    card(ctx, cx - w / 2, top - 17, w, h, { fill: C.ink, r: 52, seed, shadow: 10 });
    const g = { map: (b) => [cx - 200 * k + b[0] * k, top + b[1] * k, b[2] * k, b[3] * k] };
    const i = pick(t, list), a = i ? clamp((t - list[i].t) / 0.2) : 1;
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx - 200 * k, top, 400 * k, 800 * k, 36); ctx.clip();
    if (a < 1) ctx.drawImage(IMG[list[i - 1].k], cx - 200 * k, top, 400 * k, 800 * k);
    ctx.globalAlpha *= a; ctx.drawImage(IMG[list[i].k], cx - 200 * k, top, 400 * k, 800 * k); ctx.restore();
    return g;
  }
  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    popAt(ctx, t, ev.q1 + 0.05, 500, 330 + b, (c) => cropAt(c, IMG.m0, O, [22, 142, 356, 134], 0, -150, 2.2, { seed: 41 }), { rot: -0.03 });
    popAt(ctx, t, ev.q2, 500, 760 + b, (c) => cropAt(c, IMG.hero, O, [0, 0, 760, 270], 0, -150, 1.12, { seed: 42 }), { rot: 0.02 });
    const X = 1440;
    he(ctx, 'הילד קם עם חום, ודווקא היום תורכם להסיע.', X, 220, { size: 52, w: 800, color: C.ink, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'מי יסיע היום במקומכם?', X, 296, { size: 60, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 450, (c) => he(c, 'לוח הסעות', 0, 0, { size: 150, w: 900, color: C.red, maxW: 810 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 590, (c) => pill(c, 0, 0, 'לבית הספר, לחוג ולאימון', { size: 46, w: 900, bg: C.blue, fg: '#fff', padX: 34, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. WHERE AND WHEN =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 's1a' }, { t: ev.ringSix + 0.1, k: 's1b' }, { t: ev.swapG3 + 0.2, k: 's1c' }], O, FORM, LC, 66, 1.4, { seed: 50, fade: 0.15 });
    ring(ctx, t, ev.ringChips, g.map([562, 66, 120, 46]), { color: C.orange, pad: 6, until: ev.ringSix - 0.1 });
    ring(ctx, t, ev.ringSix, g.map([20, 213, 325, 49]), { color: C.blue, pad: 5, until: ev.swapG3 - 0.1 });
    ring(ctx, t, ev.swapG3, g.map([376, 310, 306, 44]), { color: C.red, pad: 6 });
    ring(ctx, t, ev.tipTen, g.map([20, 376, 662, 90]), { color: C.purple, pad: 5 });
    tip(ctx, t, ev.tipSix, '🏫 לאן נוסעים?', 'בית ספר, גן, חוג, אימון,|קייטנה או תנועת נוער', { seed: 301, color: '#ffedd5', y: 480 });
    tip(ctx, t, ev.tipTen, '📅 מתי נוסעים?', 'מסמנים ימים, ובוחרים|שעה להלוך ולחזור', { seed: 302, color: '#e3efff', y: 760 });
  }
  // ================= 2. FAMILIES =================
  function shotAnswer(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const out = clamp((t - ev.item3) / 0.25);
    if (out < 1) {
      const g = states(ctx, t, [{ t: 0, k: 'f0' }, { t: ev.ringGrid, k: 'f1' }, { t: ev.type1, k: 'f2' }, { t: ev.item2, k: 'f3' }], O, [0, 0, 702, 666], LC, 72, 1.4, { seed: 60, fade: 0.12, alpha: 1 - out });
      [[105, ev.ringGrid, ev.type1], [269, ev.type1, ev.item2], [433, ev.item2, ev.item3]].forEach(([y, a, b]) => ring(ctx, t, a, g.map([20, y, 662, 154]), { color: C.blue, pad: 3, until: b - 0.1 }));
    }
    if (out > 0) {
      const g = states(ctx, t, [{ t: 0, k: 'f4' }, { t: ev.type2 + 0.35, k: 'f5' }], O, [10, 262, 682, 440], LC, 170, 1.62, { seed: 61, alpha: out, fade: 0.12 });
      ring(ctx, t, ev.type2, g.map([180, 557, 173, 44]), { color: C.red, pad: 6 });
      tapR(ctx, t, ev.type2 + 0.1, g.map([269, 557, 84, 44])); tapR(ctx, t, ev.type2 + 0.3, g.map([180, 557, 81, 44]));
    }
    tip(ctx, t, ev.tipMix, '🔒 בלי כתובת וטלפון', 'לילדים כותבים|רק שם פרטי', { seed: 303, color: '#e3f6ea', y: 480 });
    tip(ctx, t, ev.tipPhone, '🚫 יש זמן שלא מתאים?', 'לוחצים עליו, והלוח|ישבץ משפחה אחרת', { seed: 304, color: '#ffe3ea', y: 760 });
  }
  // ================= 3. THE BOARD =================
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = cropAt(ctx, IMG.plan, O, [0, 0, 400, 682], LC + 300, 66, 1.38, { seed: 70 });
    ring(ctx, t, ev.ringCheck, g.map([14, 66, 372, 294]), { color: C.purple, pad: 0, until: ev.swap - 0.1 });
    popAt(ctx, t, ev.tapCheck, LC - 300, 230, (c) => {
      card(c, -260, -130, 520, 260, { fill: C.yellow, seed: 71, r: 34, shadow: 9, lw: 4 });
      he(c, '40 הסעות', 0, 0, { size: 96, w: 900, color: C.purple }); he(c, 'ל־4 שבועות', 0, 78, { size: 54, w: 800 });
    }, { rot: -0.02 });
    [['כהן', '14', '#11806b'], ['לוי', '13', '#d9480f'], ['מזרחי', '13', '#1c6dd0']].forEach(([n, v, col], i) => popAt(ctx, t, ev.swap + i * 0.24, LC - 300, 500 + i * 190, (c) => {
      card(c, -260, -78, 520, 156, { fill: col, seed: 72 + i, r: 30, shadow: 9, lw: 4 });
      he(c, n, 220, 24, { size: 68, w: 900, color: '#fff', align: 'right' }); he(c, v, -220, 32, { size: 92, w: 900, color: '#fff', align: 'left', dir: 'ltr' });
    }));
    ring(ctx, t, ev.ringScore, g.map([20, 547, 360, 56]), { color: C.red, pad: 6 });
    tapR(ctx, t, ev.ringScore + 0.5, g.map([20, 547, 360, 56]));
    tip(ctx, t, ev.ringRed, '⚖️ הוגן לכולם', 'מי שהסיע הכי מעט|מקבל את התור הבא', { seed: 305, color: C.lilac, y: 480 });
    tip(ctx, t, ev.tipNote, '👆 לחיצה אחת', 'הלוח נשמר,|ומקבלים קישור', { seed: 306, color: C.yellow, y: 760 });
  }
  // ================= 4. SEND THE LINK =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const g = cropAt(ctx, IMG.send, O, [16, 20, 368, 260], LC + 290, 120, 1.55, { seed: 80 });
    ring(ctx, t, ev.ringFresh, g.map([261, 115, 103, 48]), { color: C.red, pad: 6 });
    tapR(ctx, t, ev.tapFresh, g.map([261, 115, 103, 48]));
    popAt(ctx, t, ev.swapFresh, LC + 290, 770, (c) => {
      card(c, -285, -150, 570, 300, { fill: '#d9fdd3', seed: 82, r: 34, shadow: 9, lw: 4 });
      ['🚗 הסעות לבית הספר:', 'מי מסיע ומתי. נכנסים ובוחרים', 'את המשפחה שלכם:'].forEach((s, i) => he(c, s, 250, -76 + i * 60, { size: 38, w: i ? 500 : 900, align: 'right', maxW: 500 }));
      he(c, 'ugabuga.co.il/tools/hasaot/…', 250, 112, { size: 32, w: 500, color: C.blue, align: 'right', dir: 'ltr', fam: 'Fredoka' });
    }, { rot: 0.015 });
    popAt(ctx, t, ev.swapFresh + 0.35, LC - 310, 540, (c) => {
      c.translate(-(LC - 310), -540);
      const p = phone(c, t, [{ t: 0, k: 'pick0' }, { t: ev.pickFam + 0.35, k: 'pick1' }], LC - 310, 80, 1.15, 83);
      ring(c, t, ev.pickFam - 0.45, p.map([164, 186, 75, 46]), { color: C.red, pad: 5, until: ev.pickFam + 0.3 });
      tapR(c, t, ev.pickFam, p.map([164, 186, 75, 46]));
      ring(c, t, ev.tipTeach + 0.6, p.map([16, 136, 368, 244]), { color: C.green, pad: 3 });
    });
    tip(ctx, t, ev.tipFresh, '📱 בלי אפליקציה', 'פותחים את הקישור|בטלפון, בלי הרשמה', { seed: 307, color: '#e3f6ea', y: 480 });
    tip(ctx, t, ev.tipTeach, '👋 איזו משפחה אתם?', 'לוחצים פעם אחת,|והטלפון זוכר', { seed: 308, color: C.yellow, y: 760 });
  }
  // ================= 5. CAN'T DRIVE TODAY =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const leg = [36, 190, 328, 81], X1 = LC + 290, X2 = LC - 290;
    pill(ctx, X1, 72, 'הטלפון של כהן', { size: 40, w: 900, bg: '#11806b', fg: '#fff', seed: 90 });
    pill(ctx, X2, 72, 'הטלפון של מזרחי', { size: 40, w: 900, bg: '#1c6dd0', fg: '#fff', seed: 91 });
    const a = phone(ctx, t, [{ t: 0, k: 'c0' }, { t: ev.swapPr, k: 'c1' }, { t: ev.dropped, k: 'c2' }, { t: ev.taken + 0.25, k: 'c3' }], X1, 152, KP, 92);
    ring(ctx, t, ev.ringPrint, a.map(leg), { color: C.red, pad: 4, until: ev.swapPr - 0.05 }); tapR(ctx, t, ev.ringPrint + 0.45, a.map(leg));
    ring(ctx, t, ev.swapPr + 0.25, a.map([20, 520, 360, 48]), { color: C.red, pad: 5, until: ev.dropped - 0.05 }); tapR(ctx, t, ev.tapPrint, a.map([20, 520, 360, 48]));
    const b = phone(ctx, t, [{ t: 0, k: 'pick1' }, { t: ev.dropped + 0.3, k: 'm0' }, { t: ev.swapAns, k: 'm1' }, { t: ev.taken, k: 'm2' }], X2, 152, KP, 93);
    ring(ctx, t, ev.tipPages, b.map(leg), { color: C.red, pad: 4, until: ev.swapAns - 0.05 }); tapR(ctx, t, ev.openRed, b.map(leg));
    ring(ctx, t, ev.swapAns + 0.3, b.map([20, 519, 360, 48]), { color: C.green, pad: 5, until: ev.taken - 0.05 }); tapR(ctx, t, ev.ringPdf, b.map([20, 519, 360, 48]), 'rgba(35,135,77,0.85)');
    ring(ctx, t, ev.taken + 0.25, b.map(leg), { color: C.green, pad: 4 }); ring(ctx, t, ev.taken + 0.5, a.map(leg), { color: C.green, pad: 4 });
    tip(ctx, t, ev.tipPages, '🔴 צריך נהג', 'ההסעה נצבעת באדום|אצל כל המשפחות', { seed: 309, color: '#ffe3ea', y: 480 });
    tip(ctx, t, ev.tipAns, '🙌 נמצא נהג!', 'משפחת מזרחי לקחה,|והלוח התעדכן', { seed: 310, color: '#e3f6ea', y: 760 });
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
    he(ctx, 'לוח הסעות להורים', X, 230, { size: 100, w: 900, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140 });
    popAt(ctx, t, L[1].t, X, 370, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 54, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, X, 510, (c) => pill(c, 0, 0, 'ugabuga.co.il/tools/hasaot', { size: 50, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[3].t, X, 660, (c) => pill(c, 0, 0, 'נסו עכשיו 💛', { size: 60, w: 900, bg: C.red, fg: '#fff', padX: 56, seed: 192 }), { rot: 0.02 });
    he(ctx, 'כמה משפחות בהסעה שלכם? 💬', X, 810, { size: 54, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[4].t, 0.25), maxW: 1100 });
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
      IMG.mascot = await L('img/mascot.png'); IMG.logo = await L('img/logo.svg');
      for (const k of ['hero', 's1a', 's1b', 's1c', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'plan', 'send', 'pick0', 'pick1', 'c0', 'c1', 'c2', 'c3', 'm0', 'm1', 'm2']) IMG[k] = await L(`img/${k}.png`);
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
