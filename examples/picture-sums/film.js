// THE FILM (9:16) — picture-sums: three balance scales (pumpkin, apples, strawberries), four answers, a 5 s clock. Pure function of t.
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
  const disc = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01))); R(cx - w, cy + y, w * 2 + 1, 1, c); } };
  const P = { wall: '#d8f3e3', wall2: '#c8ebd6', counter: '#d19657', counter2: '#b8793d', counterL: '#e3b077', beam: '#7a4a2a', beamL: '#a46a3c', pan: '#b9824a', pan2: '#8c5a2c', gold: '#f2b705', string: '#6b4a2e' };

  function sprite(kind, x, y) { // x = centre, y = bottom
    if (kind === 'apple') {
      disc(x, y - 6, 6, 6, '#c9242b'); disc(x + 1, y - 5, 5, 5, '#e0383d'); disc(x - 2, y - 8, 1, 1, '#ff9a95'); R(x - 3, y - 9, 2, 2, '#ff9a95');
      R(x, y - 13, 1, 3, '#5a331b'); R(x + 1, y - 13, 3, 2, '#23874d'); R(x - 2, y - 1, 5, 1, '#a51c22');
    } else if (kind === 'pumpkin') {
      disc(x, y - 9, 12, 9, '#e07b12'); disc(x - 7, y - 9, 6, 8, '#f08a1c'); disc(x + 7, y - 9, 6, 8, '#f08a1c'); disc(x, y - 9, 6, 9, '#f59a2a');
      for (const dx of [-5, 5]) R(x + dx, y - 16, 1, 15, '#b5600c'); R(x, y - 17, 1, 17, '#c96d10');
      R(x - 1, y - 21, 3, 5, '#4f7a2a'); R(x + 1, y - 21, 3, 2, '#23874d'); R(x - 9, y - 14, 3, 2, '#fbc062');
    } else if (kind === 'berry') {
      for (let r = 0; r < 8; r++) { const w = Math.round(5 - r * 0.5); R(x - w, y - 8 + r, w * 2 + 1, 1, '#e0284a'); }
      R(x - 1, y - 1, 3, 1, '#e0284a'); R(x - 3, y - 6, 1, 1, '#ffd23f'); R(x + 1, y - 5, 1, 1, '#ffd23f'); R(x - 1, y - 3, 1, 1, '#ffd23f'); R(x + 3, y - 7, 1, 1, '#ffd23f'); R(x - 4, y - 4, 1, 1, '#ff8da0');
      R(x - 4, y - 9, 9, 2, '#23874d'); R(x - 2, y - 10, 5, 1, '#2f9d5c'); R(x, y - 12, 1, 3, '#23874d');
    }
  }
  const QMARK = ['01110', '10001', '00001', '00110', '00100', '00000', '00100'];
  function qmark(x, y, k, c) { QMARK.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === '1') R(x + i * k, y + j * k, k, k, c); }); }

  // one balance scale; left / right are lists of [kind, count] or '?'
  function scale(cx, by, t, ph, left, right) {
    const bob = Math.round(Math.sin(t * 2.2 + ph) * 1);
    R(cx - 2, by, 5, 37, P.beam); R(cx - 15, by + 37, 31, 5, P.pan2); R(cx - 15, by + 37, 31, 2, P.pan);
    R(cx - 92, by - 2, 185, 5, P.beam); R(cx - 92, by - 2, 185, 2, P.beamL);
    for (const sx of [-92, 90]) disc(cx + sx + 1, by, 4, 4, P.gold);
    disc(cx, by, 6, 6, P.gold); disc(cx, by, 3, 3, '#a87b00');
    for (const [side, items] of [[-1, left], [1, right]]) {
      const pc = cx + side * 86, py = by + 32 + bob, hw = 38;
      for (const dx of [-hw + 2, hw - 2]) { const sx0 = cx + side * 90 + (side < 0 ? 2 : -2); for (let k = 0; k <= 30; k++) R(sx0 + (pc + dx - sx0) * k / 30, by + 2 + (py - by - 2) * k / 30, 1, 1, P.string); }
      R(pc - hw, py, hw * 2, 3, P.pan); R(pc - hw + 4, py + 3, hw * 2 - 8, 3, P.pan2); R(pc - hw + 9, py + 6, hw * 2 - 18, 2, P.pan2);
      if (items === '?') {
        const pulseK = 3, qx = pc - 7, qy = py - 23 + Math.round(Math.sin(t * 4) * 1);
        qmark(qx, qy, pulseK, '#cf2f56');
        continue;
      }
      const sizes = { apple: 12, pumpkin: 26, berry: 10 };
      const flat = []; for (const [kind, n] of items) for (let i = 0; i < n; i++) flat.push(kind);
      const gap = flat.length > 1 && flat.some((k) => k === 'pumpkin') ? 12 : 2;
      const tot = flat.reduce((s, k) => s + sizes[k], 0) + gap * (flat.length - 1);
      let x = pc - tot / 2;
      flat.forEach((kind, i) => {
        const w = sizes[kind]; sprite(kind, Math.round(x + w / 2), py - 1 - (Math.floor(t / BEAT) % flat.length === i ? Math.round(hop(t, 4)) : 0)); 
        if (i < flat.length - 1 && gap === 12) { const px = Math.round(x + w + gap / 2); R(px - 2, py - 10, 5, 1, P.beam); R(px, py - 12, 1, 5, P.beam); }
        x += w + gap;
      });
    }
  }
  const SC = [
    { by: 88, ph: 0, left: [['pumpkin', 1]], right: [['apple', 4]] },
    { by: 158, ph: 1.3, left: [['apple', 1]], right: [['berry', 3]] },
    { by: 228, ph: 2.6, left: [['pumpkin', 1], ['apple', 1]], right: '?' },
  ];
  function scene(t) {
    if (!pcv) { pcv = G.makeCanvas(PW, PH); pg = pcv.getContext('2d'); }
    R(0, 0, PW, PH, P.wall); for (let y = 8; y < 282; y += 12) for (let x = ((y / 12) % 2) * 6 + 4; x < PW; x += 12) R(x, y, 1, 1, P.wall2);
    // striped awning
    for (let x = 0; x < PW; x += 18) { R(x, 0, 9, 30, '#cf2f56'); R(x + 9, 0, 9, 30, '#fffefa'); }
    for (let x = 0; x < PW; x += 9) { const c = (x / 9) % 2 ? '#fffefa' : '#cf2f56'; R(x, 30, 9, 4, c); R(x + 1, 34, 7, 2, c); R(x + 3, 36, 3, 1, c); }
    R(0, 0, PW, 3, '#a21f40');
    // the counter
    R(0, 282, PW, PH - 282, P.counter); R(0, 282, PW, 4, P.counterL);
    for (let y = 298; y < PH; y += 16) R(0, y, PW, 1, P.counter2);
    for (let x = 20; x < PW; x += 58) for (let y = 298; y < PH; y += 32) R(x + (((y - 298) / 32) % 2) * 29, y, 1, 16, P.counter2);
    SC.forEach((s, i) => { if (t >= S_T[i] - 0.001) scene1(s, i, t); });
  }
  const S_T = S_Q_SC();
  function S_Q_SC() { return globalThis.SCORE.q.sc; }
  function scene1(s, i, t) { scale(135, s.by, t, s.ph, s.left, s.right); }
  function drawScene(ctx, t) {
    scene(t);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(pcv, 0, 0, PW, PH, 0, 0, W, H); ctx.restore();
  }

  // ---------- the question screen ----------
  const OPT_COL = ['#226bd7', '#cf2f56', '#8a4fd8', '#e08a00'];
  function clockBar(ctx, t, q) {
    const left = clamp((q.c1 - t) / q.len), done = t >= q.c1;
    const x = 40, y = 1480, w = 880, h = 52;
    card(ctx, x, y, w, h, { fill: '#fffefa', r: 26, seed: 7, shadow: 6, lw: 4 });
    const fw = Math.max(0, (w - 12) * (done ? 0 : left));
    if (fw > 4) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 6 + (w - 12 - fw), y + 6, fw, h - 12, 20); ctx.fillStyle = left < 0.34 ? C.red : left < 0.67 ? C.orange : C.green; ctx.fill(); ctx.restore(); }
    const secs = done ? 0 : Math.ceil(q.len * left - 1e-6);
    pill(ctx, x + 60, y + h / 2, String(secs), { size: 40, w: 900, bg: C.yellow, padX: 22, seed: 8, shadow: 4, dir: 'ltr', fam: 'Fredoka' });
  }
  function options(ctx, t, q) {
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2); // א top-right, ב top-left, ג bottom-right, ד bottom-left
      const cx = col === 0 ? 705 : 255, cy = 1236 + row * 146, pp = UI.pop(t, q.optT[i], 0.28, 1.8);
      if (pp <= 0) continue;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(pp, pp);
      card(ctx, -215, -66, 430, 132, { fill: '#ffffff', r: 32, seed: 40 + i, shadow: 9, lw: 4.5 });
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(155 + 4, 5, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = OPT_COL[i]; ctx.beginPath(); ctx.arc(155, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      he(ctx, S.LETTERS[i], 155, 21, { size: 60, w: 900, color: '#fff' });
      he(ctx, S.OPTS[i], 90, 18, { size: 54, w: 900, align: 'right', maxW: 290 });
      ctx.restore();
    }
  }
  function top(ctx, t) {
    pill(ctx, 540, 98, 'חידת מאזניים ⚖️', { size: 56, w: 900, bg: C.yellow, padX: 46, seed: 61, shadow: 8 });
    // the question, there from the first frame
    ctx.save(); ctx.translate(540, 196); ctx.rotate(-0.012);
    card(ctx, -400, -52, 800, 104, { fill: '#fffefa', r: 36, seed: 62, shadow: 9, lw: 4.5 });
    he(ctx, 'כמה תותים צריך?', 0, 28, { size: 80, w: 900, color: C.red, maxW: 740 });
    ctx.restore();
  }
  // small "=" badges on the beams (balanced)
  function equals(ctx, t) {
    SC.forEach((s, i) => {
      const p = 1 + 0.08 * hop(t, 1);
      ctx.save(); ctx.translate(540, s.by * PX - 52); ctx.scale(p, p);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(3, 4, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(-14, -10, 28, 6); ctx.fillRect(-14, 5, 28, 6);
      ctx.restore();
    });
  }
  const S_Q = globalThis.SCORE.q;

  // Buga presents the riddle, then ducks under the answers and keeps peeking from below
  function buga(ctx, t, q) {
    const e = ease.inOutCubic ? ease.inOutCubic(clamp((t - q.optT[0] + 0.4) / 0.4)) : clamp((t - q.optT[0] + 0.4) / 0.4);
    img(ctx, IMG.buga, 540, lerp(1965, 2110, e) - hop(t, 16), lerp(770, 470, e), { rot: 0.02 * Math.sin(t * Math.PI) });
  }

  function shotQ(ctx, t) {
    const q = S_Q;
    drawScene(ctx, t);
    equals(ctx, t);
    top(ctx, t);
    buga(ctx, t, q);
    options(ctx, t, q);
    if (t >= q.c0 - 0.4 && t < q.c1) clockBar(ctx, t, q);
    if (t >= q.c1) {
      const pr = Math.max(0.2, UI.pop(t, q.c1, 0.1, 1.6));
      ctx.save(); ctx.translate(480, 1510); ctx.rotate(-0.02); ctx.scale(pr, pr);
      card(ctx, -290, -46, 580, 92, { fill: C.red, r: 40, seed: 88, shadow: 10, lw: 5 });
      he(ctx, 'נגמר הזמן!', 0, 23, { size: 64, w: 900, color: '#fff' });
      ctx.restore();
      popAt(ctx, t, ev.ask, 480, 1612, (c) => pill(c, 0, 0, 'כתבו את האות בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 44, seed: 89, shadow: 7, maxW: 900 }), { rot: -0.02, dur: 0.35 });
    }
  }

  // ---------- end card ----------
  function shotEnd(ctx, t) {
    drawScene(ctx, t);
    ctx.fillStyle = 'rgba(20,18,51,0.5)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(0, 230);
    const L = ev.endLines, lp = UI.pop(t, ev.logo, 0.5, 2);
    ctx.save(); ctx.translate(540, 470); ctx.scale(lp, lp);
    card(ctx, -470, -330, 940, 1030, { fill: '#fffefa', r: 50, seed: 91, shadow: 14, lw: 5 });
    img(ctx, IMG.logo, 0, -110, 330);
    ctx.restore();
    const wp = UI.fadeIn(t, ev.logo + 0.1, 0.2);
    he(ctx, 'עוגה בוגה', 540, 560 + (1 - wp) * 24, { size: 112, w: 900, alpha: wp });
    he(ctx, 'התשובה מחכה בדף החידה', 540, 650, { size: 48, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[0], 0.25), maxW: 860 });
    popAt(ctx, t, L[1], 540, 760, (c) => pill(c, 0, 0, 'ugabuga.co.il/riddles/pumpkin-scales', { size: 36, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 92, maxW: 880 }));
    he(ctx, 'חידה חדשה כל יום · בחינם', 540, 860, { size: 42, w: 700, color: C.muted, alpha: UI.fadeIn(t, L[2], 0.25), maxW: 860 });
    popAt(ctx, t, L[3], 540, 1010, (c) => { card(c, -400, -92, 800, 184, { fill: C.red, r: 40, seed: 93, shadow: 8, lw: 4.5 }); he(c, 'כמה תותים צריך?', 0, -8, { size: 70, w: 900, color: '#fff' }); he(c, 'כתבו א, ב, ג או ד בתגובות', 0, 62, { size: 52, w: 800, color: '#fff4bb' }); }, { rot: -0.02 });
    confetti(ctx, t, ev.logo, 540, 600, { n: 30, seed: 9, spread: 900 });
    ctx.restore();
  }

  const SLIDE = 0.2;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      IMG.logo = (await L('img/mascot.png')) || (await L('img/logo.svg'));
      IMG.buga = await L('img/buga-class.png');
    },
    draw(ctx, t) {
      if (t < S.S.end[0]) { shotQ(ctx, t); return; }
      const u = clamp((t - S.S.end[0]) / SLIDE);
      if (u < 1) {
        const e = 1 - Math.pow(1 - u, 4);
        ctx.save(); ctx.translate(e * W, 0); shotQ(ctx, S.S.end[0] - 0.001); ctx.restore();
        ctx.save(); ctx.translate((e - 1) * W, 0); shotEnd(ctx, t); ctx.restore();
        ctx.fillStyle = C.yellow; ctx.fillRect(e * W - 14, 0, 28, H);
      } else shotEnd(ctx, t);
    },
    post: { paper: 0, vignette: 0.14, grain: 0.025 },
    fadeOut: 0,
  });
})();
