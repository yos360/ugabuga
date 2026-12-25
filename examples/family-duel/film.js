// THE FILM (9:16) — family-duel: parents vs kids, three real questions of the time-tunnel game. Pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, BAR, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const RIGHT = SAFE.x + SAFE.w; // 940

  const C = { paper: '#fffefa', ink: '#14162d', muted: '#686d87', red: '#cf2f56', blue: '#226bd7', green: '#23874d', yellow: '#fff4bb', cyan: '#00bfe8', orange: '#e08a00', purple: '#8a4fd8', lilac: '#f4edff', blush: '#fff1f5', lilacShadow: '#dcd0f7', line: '#dde2ed', card: '#ffffff', box: '#d9a76a', boxDark: '#b9824a' };
  UI.setTheme({ accent: C.red, accent2: C.blue, ok: C.green, ink: C.ink, muted: C.muted, app: C.paper });
  const IMG = {};
  const hop = (t, amp) => amp * Math.sin(Math.PI * clock.phase(t));

  // ---------- Hebrew text (Chrome RTL shaping, the site's font) ----------
  const fontOf = (size, w, fam = 'Heebo') => `${w} ${size}px "${fam}", "Noto Color Emoji", sans-serif`;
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
  function card(ctx, x, y, w, h, { fill = C.card, r = 34, seed = 1, shadow = 12, lw = 4.5, stroke = C.ink, shadowColor = C.ink } = {}) {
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
  function checkMark(ctx, x, y, r, p, color = C.green) {
    if (p <= 0) return;
    ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r * (0.7 + 0.3 * ease.outBack(clamp(p * 2), 2)), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const q = clamp(p * 1.6);
    ctx.beginPath(); ctx.moveTo(x - r * 0.45, y + r * 0.02);
    if (q < 0.4) ctx.lineTo(x - r * 0.45 + r * 0.3 * q / 0.4, y + r * 0.02 + r * 0.32 * q / 0.4);
    else { ctx.lineTo(x - r * 0.15, y + r * 0.34); ctx.lineTo(x - r * 0.15 + r * 0.6 * (q - 0.4) / 0.6, y + r * 0.34 - r * 0.7 * (q - 0.4) / 0.6); }
    ctx.stroke(); ctx.restore();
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

  // ---------- wrapping (RTL words, measured) ----------
  function wrap(ctx, s, size, w, maxW) {
    const words = s.split(' '), lines = []; let cur = '';
    for (const wd of words) {
      const test = cur ? cur + ' ' + wd : wd;
      if (cur && measure(ctx, test, size, w) > maxW) { lines.push(cur); cur = wd; } else cur = test;
    }
    if (cur) lines.push(cur);
    if (lines.length > 1) { // balance: narrowest width that keeps the same number of lines
      for (let mw = maxW; mw > maxW * 0.55; mw -= 12) {
        const tryL = []; let c2 = '';
        for (const wd of words) { const tt = c2 ? c2 + ' ' + wd : wd; if (c2 && measure(ctx, tt, size, w) > mw) { tryL.push(c2); c2 = wd; } else c2 = tt; }
        if (c2) tryL.push(c2);
        if (tryL.length > lines.length) break;
        lines.splice(0, lines.length, ...tryL);
      }
    }
    return lines;
  }

  // ---------- the pixel scene: 270×480 canvas, scaled ×4 with no smoothing ----------
  const PW = 270, PH = 480, PX = W / PW;
  let pcv = null, pg = null;
  const R = (x, y, w, h, c) => { pg.fillStyle = c; pg.fillRect(Math.round(x), Math.round(y), w, h); };
  const P = { sky: '#141233', sky2: '#1d1a47', wall: '#2c2150', wall2: '#352a5e', star: '#fff4bb', moon: '#fff1c2', hill: '#0d0c26',
    cloth: '#f6f1e6', cloth2: '#dcd3c0', cloth3: '#c4b9a3', wood: '#7a4a2a', woodD: '#5a331b', flame: '#ffd23f', flame2: '#ff8a1f', challah: '#d98a2b', challah2: '#a85f17', challah3: '#f2b24d' };
  const SKINS = ['#f1c8a0', '#e0a979', '#f6d2b3'];

  function person(cx, headY, o, t) {
    const s = o.kid ? 0.78 : 1, bob = Math.round(Math.sin(t * 5 + o.ph) * 1.2) + (o.jump ? -Math.round(o.jump * 6) : 0);
    const hw = Math.round(20 * s), hh = Math.round(20 * s), y0 = headY + bob;
    // shoulders / shirt
    const sw = Math.round(34 * s);
    R(cx - sw / 2, y0 + hh + 1, sw, 60, o.shirt); R(cx - sw / 2 + 2, y0 + hh + 1, sw - 4, 3, o.shirt2);
    R(cx - 3, y0 + hh, 6, 3, o.skin); // neck
    // arms up when cheering
    if (o.jump) { R(cx - sw / 2 - 4, y0 + hh - 8, 5, 14, o.shirt); R(cx + sw / 2 - 1, y0 + hh - 8, 5, 14, o.shirt); R(cx - sw / 2 - 4, y0 + hh - 11, 5, 4, o.skin); R(cx + sw / 2 - 1, y0 + hh - 11, 5, 4, o.skin); }
    // head
    R(cx - hw / 2, y0, hw, hh, o.skin); R(cx - hw / 2 - 1, y0 + 6, 1, 6, o.skin); R(cx + hw / 2, y0 + 6, 1, 6, o.skin);
    // hair
    R(cx - hw / 2 - 1, y0 - 2, hw + 2, 7, o.hair);
    if (o.long) { R(cx - hw / 2 - 2, y0 + 2, 3, hh + 6, o.hair); R(cx + hw / 2 - 1, y0 + 2, 3, hh + 6, o.hair); }
    if (o.pony) { R(cx + hw / 2 + 1, y0 + 3, 3, 4, o.hair); R(cx + hw / 2 + 2, y0 + 7, 3, 9, o.hair); R(cx + hw / 2 + 1, y0 + 2, 4, 2, '#cf2f56'); }
    if (o.cap) { R(cx - hw / 2 - 1, y0 - 4, hw + 2, 5, o.cap); R(cx - hw / 2 - 5, y0, hw / 2 + 5, 2, o.cap); }
    if (o.bald) { R(cx - hw / 2 - 1, y0 - 2, hw + 2, 3, o.skin); R(cx - hw / 2 - 1, y0 + 1, 3, 5, o.hair); R(cx + hw / 2 - 1, y0 + 1, 3, 5, o.hair); }
    // eyes (blink), mouth
    const blink = (t * 0.9 + o.ph) % 3.1 < 0.12;
    const ey = y0 + Math.round(hh * 0.45), ex = Math.round(hw * 0.24);
    if (blink) { R(cx - ex - 1, ey + 1, 3, 1, '#14162d'); R(cx + ex - 1, ey + 1, 3, 1, '#14162d'); }
    else { R(cx - ex - 1, ey, 2, 3, '#14162d'); R(cx + ex - 1, ey, 2, 3, '#14162d'); }
    if (o.glasses) { R(cx - ex - 3, ey - 1, 6, 1, '#14162d'); R(cx + ex - 3, ey - 1, 6, 1, '#14162d'); R(cx - ex - 3, ey + 3, 6, 1, '#14162d'); R(cx + ex - 3, ey + 3, 6, 1, '#14162d'); R(cx - ex + 3, ey, 2, 1, '#14162d'); }
    const my = y0 + Math.round(hh * 0.78);
    if (o.jump) { R(cx - 3, my - 1, 7, 3, '#14162d'); R(cx - 2, my, 5, 1, '#cf2f56'); }
    else if (o.think) { R(cx - 1, my, 3, 2, '#14162d'); }
    else R(cx - 3, my, 7, 1, '#14162d');
    R(cx - hw / 2 + 1, ey + 4, 3, 2, o.cheek); R(cx + hw / 2 - 4, ey + 4, 3, 2, o.cheek);
  }
  function bubble(x, y, label, t, kind) {
    R(x - 9, y - 8, 18, 12, '#fffefa'); R(x - 10, y - 7, 1, 10, '#fffefa'); R(x + 9, y - 7, 1, 10, '#fffefa'); R(x - 2, y + 4, 4, 2, '#fffefa'); R(x - 1, y + 6, 2, 1, '#fffefa');
    if (kind === 'dots') { const k = Math.floor(t * 3) % 4; for (let i = 0; i < 3; i++) if (i < k || k === 0) R(x - 6 + i * 5, y - 3, 3, 3, '#14162d'); }
    else if (kind === 'bang') { R(x - 1, y - 6, 3, 6, '#cf2f56'); R(x - 1, y + 1, 3, 2, '#cf2f56'); }
    else { R(x - 4, y - 6, 8, 2, '#14162d'); R(x + 2, y - 4, 2, 3, '#14162d'); R(x - 1, y - 2, 4, 2, '#14162d'); R(x - 1, y + 1, 2, 2, '#14162d'); }
  }
  function scene(t, mode) { // mode: 'think' | 'cheer' | 'ask'
    if (!pcv) { pcv = G.makeCanvas(PW, PH); pg = pcv.getContext('2d'); }
    // night window across the top
    R(0, 0, PW, 70, P.sky); for (let y = 0; y < 70; y += 4) R(0, y, PW, 2, P.sky2);
    for (let i = 0; i < 26; i++) { const x = Math.floor(U.hash(i * 3 + 1) * PW), y = Math.floor(U.hash(i * 3 + 2) * 56); if (Math.sin(t * 3 + i * 2.1) > -0.3) R(x, y, 1 + (i % 4 === 0), 1 + (i % 4 === 0), P.star); }
    for (let yy = -9; yy <= 9; yy++) for (let xx = -9; xx <= 9; xx++) { if (xx * xx + yy * yy <= 70 && (xx + 4) * (xx + 4) + (yy - 1) * (yy - 1) > 50) R(226 + xx, 20 + yy, 1, 1, P.moon); }
    for (let x = 0; x < PW; x++) { const h = 8 + Math.round(5 * Math.sin(x / 17) + 3 * Math.sin(x / 7 + 1)); R(x, 70 - h, 1, h, P.hill); }
    R(0, 70, PW, 4, P.woodD); R(0, 74, PW, 4, P.wood);
    // wall
    R(0, 78, PW, PH - 78, P.wall); for (let x = 0; x < PW; x += 9) R(x, 78, 3, PH - 78, P.wall2);
    // hanging lamp (swings a little)
    const lx = 135 + Math.round(Math.sin(t * 1.3) * 3);
    R(lx, 78, 1, 14, '#9a8fc8'); R(lx - 9, 92, 19, 5, '#ffd23f'); R(lx - 6, 88, 13, 4, '#ffd23f'); R(lx - 3, 97, 7, 2, '#fff4bb');
    const TY = 394;
    // people behind the table: parents on the right, kids on the left
    const cheer = mode === 'cheer' ? Math.abs(Math.sin(t * 9)) : 0, think = mode === 'think' || mode === 'ask';
    const base = { jump: cheer, think };
    person(36, TY - 48, { ...base, kid: true, ph: 0.4, shirt: '#8a4fd8', shirt2: '#a77be6', skin: SKINS[2], hair: '#5a331b', pony: true, cheek: '#f2a29a' }, t);
    person(82, TY - 46, { ...base, kid: true, ph: 1.9, shirt: '#23874d', shirt2: '#47a96d', skin: SKINS[0], hair: '#2b1b12', cap: '#e08a00', cheek: '#f2a29a' }, t);
    person(190, TY - 62, { ...base, ph: 2.7, shirt: '#cf2f56', shirt2: '#e45678', skin: SKINS[1], hair: '#3b2414', long: true, cheek: '#d98a7a' }, t);
    person(238, TY - 64, { ...base, ph: 4.2, shirt: '#226bd7', shirt2: '#4a8ae6', skin: SKINS[0], hair: '#6b6b78', bald: true, glasses: true, cheek: '#e8a58f' }, t);
    // table (drawn over the people, so the cloth hides their bodies)
    R(0, TY, PW, 6, P.cloth); R(0, TY + 6, PW, PH - TY - 6, P.cloth); R(0, TY + 6, PW, 2, P.cloth3);
    for (let x = 4; x < PW; x += 22) { R(x, TY + 9, 3, PH - TY - 9, P.cloth2); R(x + 3, TY + 9, 1, PH - TY - 9, P.cloth3); }
    // table top items: two challot and two candles
    R(0, TY - 1, PW, 2, '#fffefa');
    for (const cx of [112, 158]) { R(cx - 12, TY - 9, 24, 9, P.challah); R(cx - 12, TY - 9, 24, 2, P.challah3); for (let i = 0; i < 5; i++) R(cx - 10 + i * 5, TY - 8, 2, 7, P.challah2); }
    for (const cx of [126, 144]) {
      R(cx - 2, TY - 24, 4, 17, '#fffefa'); R(cx - 2, TY - 24, 4, 2, '#e8e2d0'); R(cx - 2, TY - 7, 4, 3, '#9a8fc8'); R(cx - 4, TY - 5, 8, 5, '#b9a7ea');
      const fl = Math.sin(t * 14 + cx) > 0 ? 1 : 0; R(cx - 1, TY - 30 - fl, 2, 5 + fl, P.flame); R(cx, TY - 28, 1, 3, P.flame2);
    }
  }
  function drawScene(ctx, t, mode) {
    scene(t, mode);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(pcv, 0, 0, PW, PH, 0, 0, W, H); ctx.restore();
  }

  // ---------- the question screen ----------
  const OPT_COL = ['#226bd7', '#cf2f56', '#8a4fd8', '#e08a00'];
  function clockBar(ctx, t, q) {
    const left = clamp((q.c1 - t) / q.len), done = t >= q.c1;
    const x = 70, y = 1236, w = 940, h = 52;
    card(ctx, x, y, w, h, { fill: '#fffefa', r: 26, seed: 7, shadow: 6, lw: 4 });
    const fw = Math.max(0, (w - 12) * (done ? 0 : left));
    if (fw > 4) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6 + (w - 12 - fw), y + 6, fw, h - 12, 20); ctx.fillStyle = left < 0.34 ? C.red : left < 0.67 ? C.orange : C.green; ctx.fill(); ctx.restore(); }
    const secs = done ? 0 : Math.ceil(q.len * left - 1e-6);
    pill(ctx, x + 60, y + h / 2, String(secs), { size: 40, w: 900, bg: C.yellow, padX: 22, seed: 8, shadow: 4, dir: 'ltr', fam: 'Fredoka' });
  }
  function question(ctx, t, q, mode) {
    const t0 = q.t0;
    const a = q.n === 1 ? 1 : UI.fadeIn(t, t0, 0.18);
    // lead + clue card
    ctx.save(); ctx.globalAlpha = a;
    const cy = 232, ch = 330;
    card(ctx, 70, cy, 940, ch, { fill: '#fffefa', r: 40, seed: 20 + q.n, shadow: 12, lw: 4.5 });
    he(ctx, q.lead, 540, cy + 78, { size: 50, w: 800, color: C.purple, maxW: 860 });
    const fs = q.size || 56, lines = wrap(ctx, q.clue, fs, 900, 860);
    const lh = q.size ? 100 : 76, y0 = cy + 168 + (lines.length < 3 ? 22 : 0) - (lines.length > 2 ? (lines.length - 2) * 14 : 0);
    lines.forEach((ln, i) => he(ctx, ln, 540, y0 + i * lh, { size: fs, w: 900, maxW: 880 }));
    ctx.restore();
    // options
    for (let i = 0; i < 4; i++) {
      const oy = 590 + i * 156, p = UI.pop(t, q.optT[i], 0.28, 1.8);
      if (q.n === 1 && t < 0.05) { /* first frame: already there */ }
      const pp = q.n === 1 ? Math.max(p, t < q.optT[i] ? 1 : p) : p;
      if (pp <= 0) continue;
      const rev = q.reveal && t >= q.c1, right = i === q.ans;
      const fill = rev ? (right ? '#dff5e6' : '#f1f1f4') : '#ffffff', dim = rev && !right;
      ctx.save(); ctx.translate(540, oy + 69); ctx.scale(pp, pp); ctx.globalAlpha *= dim ? 0.55 : 1;
      const pulseK = rev && right ? 1 + 0.03 * Math.sin((t - q.c1) * 14) * Math.exp(-(t - q.c1) * 3) : 1; ctx.scale(pulseK, pulseK);
      card(ctx, -470, -69, 940, 138, { fill, r: 32, seed: 40 + i + q.n * 4, shadow: rev && right ? 0 : 9, lw: rev && right ? 7 : 4.5, stroke: rev && right ? C.green : C.ink });
      // letter badge (right)
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(405 + 4, 5, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = OPT_COL[i]; ctx.beginPath(); ctx.arc(405, 0, 46, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      he(ctx, S.LETTERS[i], 405, 22, { size: 62, w: 900, color: '#fff' });
      const ol = wrap(ctx, q.opts[i], 44, 800, 700);
      const sz = ol.length > 1 ? 40 : q.size ? 64 : 46, lh2 = 48;
      ol.forEach((ln, k) => he(ctx, ln, 340, 14 + (k - (ol.length - 1) / 2) * lh2 - (ol.length > 1 ? 2 : 0), { size: sz, w: 800, align: 'right', maxW: 690 }));
      if (rev && right) checkMark(ctx, -405, 0, 42, UI.fadeIn(t, q.c1 + 0.05, 0.4));
      ctx.restore();
    }
  }
  function banner(ctx, t, qn, big) {
    // "הורים נגד ילדים" strip + three round dots
    pill(ctx, 540, 98, 'הורים ⚔️ ילדים', { size: 62, w: 900, bg: C.yellow, padX: 50, seed: 61, shadow: 8 });
    for (let i = 0; i < 3; i++) {
      const cx = 540 + (i - 1) * 78, cy = 188, on = i + 1 === qn, done = i + 1 < qn;
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx + 3, cy + 4, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = on ? C.red : done ? C.green : '#fffefa'; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      he(ctx, String(i + 1), cx, cy + 15, { size: 40, w: 900, color: on || done ? '#fff' : C.ink, dir: 'ltr', fam: 'Fredoka' });
    }
  }
  function sideTags(ctx, t, a = 1) {
    pill(ctx, 190, 1740, 'ילדים', { size: 44, w: 900, bg: '#fffefa', padX: 30, seed: 71, shadow: 5, h: 70 });
    pill(ctx, 890, 1740, 'הורים', { size: 44, w: 900, bg: '#fffefa', padX: 30, seed: 72, shadow: 5, h: 70 });
  }

  function shotQ(q) {
    return (ctx, t) => {
      const rev = q.reveal && t >= q.c1, locked = !q.reveal && t >= q.c1;
      const mode = rev ? 'cheer' : locked ? 'ask' : 'think';
      drawScene(ctx, t, mode);
      sideTags(ctx, t);
      banner(ctx, t, q.n);
      question(ctx, t, q, mode);
      if (t >= q.c0 - 0.4) clockBar(ctx, t, q);
      if (q.reveal && t >= q.c1 + 0.15) popAt(ctx, t, q.c1 + 0.15, 540, 1835, (c) => pill(c, 0, 0, 'מי צדק אצלכם?', { size: 44, w: 900, bg: C.yellow, padX: 40, seed: 80 + q.n, shadow: 6 }), { rot: -0.015, dur: 0.3 });
      if (!q.reveal) {
        if (t >= q.c1) {
          const pr = Math.max(0.2, UI.pop(t, q.c1, 0.1, 1.6));
          ctx.save(); ctx.translate(540, 1262); ctx.rotate(-0.03); ctx.scale(pr, pr);
          card(ctx, -300, -60, 600, 120, { fill: C.red, r: 40, seed: 88, shadow: 10, lw: 5 });
          he(ctx, 'נגמר הזמן!', 0, 27, { size: 78, w: 900, color: '#fff' });
          ctx.restore();
          popAt(ctx, t, ev.ask, 540, 1835, (c) => pill(c, 0, 0, 'כתבו את האות בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 44, seed: 89, shadow: 7, maxW: 900 }), { rot: -0.02, dur: 0.35 });
        }
      }
    };
  }

  // ---------- end card ----------
  function shotEnd(ctx, t) {
    drawScene(ctx, t, 'ask');
    ctx.fillStyle = 'rgba(20,18,51,0.55)'; ctx.fillRect(0, 0, W, H);
    const L = ev.endLines, lp = UI.pop(t, ev.logo, 0.5, 2);
    ctx.save(); ctx.translate(540, 470); ctx.scale(lp, lp);
    card(ctx, -470, -330, 940, 1030, { fill: '#fffefa', r: 50, seed: 91, shadow: 14, lw: 5 });
    img(ctx, IMG.logo, 0, -110, 330);
    ctx.restore();
    const wp = UI.fadeIn(t, ev.logo + 0.2, 0.3);
    he(ctx, 'עוגה בוגה', 540, 560 + (1 - wp) * 24, { size: 112, w: 900, alpha: wp });
    he(ctx, 'התשובה לשאלה 3 מחכה במנהרת הזמן', 540, 650, { size: 48, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[0], 0.25), maxW: 860 });
    popAt(ctx, t, L[1], 540, 760, (c) => pill(c, 0, 0, 'ugabuga.co.il/time-tunnel/12-25', { size: 38, w: 600, bg: C.blue, fg: '#fff', padX: 36, dir: 'ltr', fam: 'Fredoka', seed: 92, maxW: 880 }));
    he(ctx, 'חידון חדש כל יום · בחינם', 540, 860, { size: 42, w: 700, color: C.muted, alpha: UI.fadeIn(t, L[2], 0.25), maxW: 860 });
    popAt(ctx, t, L[3], 540, 1010, (c) => { card(c, -400, -92, 800, 184, { fill: C.red, r: 40, seed: 93, shadow: 8, lw: 4.5 }); he(c, 'מה התשובה לשאלה 3?', 0, -8, { size: 66, w: 900, color: '#fff' }); he(c, 'כתבו א, ב, ג או ד בתגובות', 0, 62, { size: 52, w: 800, color: '#fff4bb' }); }, { rot: -0.02 });
    confetti(ctx, t, ev.logo, 540, 600, { n: 30, seed: 9, spread: 900 });
  }

  const SECTIONS = [
    { t0: S.S.q1[0], fn: shotQ(S.QS[0]) }, { t0: S.S.q2[0], fn: shotQ(S.QS[1]) },
    { t0: S.S.q3[0], fn: shotQ(S.QS[2]) }, { t0: S.S.end[0], fn: shotEnd },
  ];
  const SLIDE = 0.2;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      IMG.logo = (await L('img/mascot.png')) || (await L('img/logo.svg'));
    },
    draw(ctx, t) {
      let i = 0;
      for (let k = 0; k < SECTIONS.length; k++) if (t >= SECTIONS[k].t0) i = k;
      const sec = SECTIONS[i], u = i > 0 ? clamp((t - sec.t0) / SLIDE) : 1;
      if (u < 1) {
        const e = 1 - Math.pow(1 - u, 4);
        ctx.save(); ctx.translate(e * W, 0); SECTIONS[i - 1].fn(ctx, sec.t0 - 0.001); ctx.restore();
        ctx.save(); ctx.translate((e - 1) * W, 0); sec.fn(ctx, t); ctx.restore();
        ctx.fillStyle = C.yellow; ctx.fillRect(e * W - 14, 0, 28, H);
      } else sec.fn(ctx, t);
    },
    post: { paper: 0, vignette: 0.14, grain: 0.025 },
    fadeOut: 0.8,
  });
})();
