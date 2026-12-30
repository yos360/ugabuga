// THE FILM (9:16) — proverb format: three proverbs with the last word missing, four answers, a clock. Pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, BAR, ev, clock } = S; S.rounds.forEach((q, i) => { q.i = i; });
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

  // ---------- the pixel scene: 270×480 canvas, scaled ×4 with no smoothing: a wall of bookshelves + an owl ----------
  const PW = 270, PH = 480, PX = W / PW;
  let pcv = null, pg = null;
  const R = (x, y, w, h, c) => { pg.fillStyle = c; pg.fillRect(Math.round(x), Math.round(y), w, h); };
  const P = { wall: '#f6e9cf', wall2: '#ecdcb8', wood: '#8a5a2e', woodL: '#a97a45', woodD: '#6b4220', rug: '#cf2f56' };
  const BOOKS = ['#cf2f56', '#226bd7', '#23874d', '#e08a00', '#8a4fd8', '#00a6c8', '#c9a227', '#14162d', '#d9577a', '#3e9b6b'];
  const SHELVES = [74, 142, 210, 278, 346, 414, 482];
  function shelfBooks(by, seed) {
    let x = 4, k = 0;
    while (x < PW - 6) {
      const hh = 20 + Math.floor(U.hash(seed * 97 + k * 3 + 1) * 24), ww = 6 + Math.floor(U.hash(seed * 97 + k * 3 + 2) * 7);
      const c = BOOKS[Math.floor(U.hash(seed * 97 + k * 3 + 3) * BOOKS.length)];
      if (x + ww > PW - 4) break;
      R(x, by - hh, ww, hh, c); R(x, by - hh, 1, hh, 'rgba(255,255,255,0.28)'); R(x + ww - 1, by - hh, 1, hh, 'rgba(0,0,0,0.22)');
      R(x + 1, by - hh + 4, ww - 2, 1, 'rgba(255,255,255,0.45)'); R(x + 1, by - 6, ww - 2, 1, 'rgba(255,255,255,0.3)');
      x += ww + (U.hash(seed * 31 + k) > 0.8 ? 3 : 0); k++;
    }
  }
  function owl(x, y, t) { // x centre, y bottom
    const blink = (t % 3.1) < 0.14, look = Math.floor(t / (BEAT * 4)) % 3 - 1;
    R(x - 9, y - 26, 19, 26, '#8c5a2c'); R(x - 11, y - 28, 5, 6, '#8c5a2c'); R(x + 7, y - 28, 5, 6, '#8c5a2c');
    R(x - 6, y - 14, 13, 12, '#e8c89a'); for (let r = 0; r < 3; r++) R(x - 4, y - 12 + r * 4, 9, 1, '#c9a070');
    for (const dx of [-5, 3]) { R(x + dx - 1, y - 23, 6, 6, '#fffefa'); if (!blink) R(x + dx + 1 + look, y - 22, 3, 4, '#14162d'); else R(x + dx - 1, y - 20, 6, 1, '#14162d'); }
    R(x - 1, y - 18, 3, 3, '#e08a00'); R(x - 9, y - 1, 6, 2, '#e08a00'); R(x + 4, y - 1, 6, 2, '#e08a00');
  }
  function scene(t) {
    if (!pcv) { pcv = G.makeCanvas(PW, PH); pg = pcv.getContext('2d'); }
    R(0, 0, PW, PH, P.wall); for (let y = 6; y < PH; y += 12) for (let x = ((y / 12) % 2) * 6 + 3; x < PW; x += 12) R(x, y, 1, 1, P.wall2);
    SHELVES.forEach((by, i) => { shelfBooks(by - 1, i + 1); R(0, by, PW, 5, P.wood); R(0, by, PW, 2, P.woodL); R(0, by + 5, PW, 1, P.woodD); });
    owl(36, 210 - 1, t); owl(238, 346 - 1, t + 1.3);
    // dust sparkles that twinkle on the beat
    for (let i = 0; i < 14; i++) { const x = Math.round(U.hash(i * 5 + 1) * PW), y = Math.round(U.hash(i * 5 + 2) * PH), on = Math.sin(t * 3 + i * 1.9) > 0.6; if (on) { R(x, y, 1, 1, '#fff4bb'); R(x - 1, y, 3, 1, 'rgba(255,244,187,0.6)'); R(x, y - 1, 1, 3, 'rgba(255,244,187,0.6)'); } }
  }
  function drawScene(ctx, t) {
    scene(t);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(pcv, 0, 0, PW, PH, 0, 0, W, H); ctx.restore();
  }

  // ---------- one round ----------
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
      const rv = q.reveal != null && t >= q.reveal, good = i === q.ans;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(pp * (rv && good ? 1 + 0.05 * pulse(t, q.reveal, 0.4) : 1), pp * (rv && good ? 1 + 0.05 * pulse(t, q.reveal, 0.4) : 1));
      if (rv && !good) ctx.globalAlpha = 0.35;
      card(ctx, -215, -66, 430, 132, { fill: rv && good ? '#d8f5e3' : '#ffffff', r: 32, seed: 40 + i, shadow: 9, lw: rv && good ? 6 : 4.5, stroke: rv && good ? C.green : C.ink });
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(155 + 4, 5, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = OPT_COL[i]; ctx.beginPath(); ctx.arc(155, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      he(ctx, S.LETTERS[i], 155, 21, { size: 60, w: 900, color: '#fff' });
      he(ctx, q.opts[i], 90, 18, { size: 58, w: 900, align: 'right', maxW: 290 });
      ctx.restore();
    }
  }
  const SZ = 104, SLOTW = 270, GAP = 30;
  function proverbCard(ctx, t, q) {
    const n = q.lines.length, cardH = n === 1 ? 330 : 520, cy = 650;
    ctx.save(); ctx.translate(540, cy); ctx.rotate(q.i % 2 ? 0.01 : -0.01);
    card(ctx, -440, -cardH / 2, 880, cardH, { fill: '#fffefa', r: 40, seed: 70 + q.i, shadow: 11, lw: 5 });
    // round badge, top-right corner
    pill(ctx, 340, -cardH / 2 - 6, `פתגם ${q.i + 1} מתוך 3`, { size: 36, w: 800, bg: C.yellow, padX: 26, seed: 71 + q.i, shadow: 5 });
    const rv = q.reveal != null && t >= q.reveal;
    const gapY = 150, y0 = -((n - 1) * gapY) / 2 + 38;
    q.lines.forEach((ln, k) => {
      const y = y0 + k * gapY, isLast = k === n - 1;
      if (!isLast) { he(ctx, ln, 0, y, { size: SZ, w: 900, color: C.ink, maxW: 800 }); return; }
      let pw = measure(ctx, ln, SZ, 900), sz = SZ;
      if (pw + GAP + SLOTW > 800) { sz = SZ * 800 / (pw + GAP + SLOTW); pw = measure(ctx, ln, sz, 900); }
      const total = pw + GAP + SLOTW, xr = total / 2;
      he(ctx, ln, xr, y, { size: sz, w: 900, color: C.ink, align: 'right' });
      const sx = xr - pw - GAP - SLOTW / 2, sy = y - SZ * 0.34;
      if (!rv) {
        ctx.save(); ctx.fillStyle = '#fff4bb'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.setLineDash([16, 12]);
        ctx.beginPath(); ctx.roundRect(sx - SLOTW / 2, sy - 62, SLOTW, 124, 22); ctx.fill(); ctx.stroke(); ctx.restore();
        he(ctx, '?', sx, sy + 34, { size: 100, w: 900, color: C.red, alpha: 0.6 + 0.4 * Math.abs(Math.sin(t * Math.PI)) });
      } else {
        const p = UI.pop(t, q.reveal, 0.3, 2);
        ctx.save(); ctx.translate(sx, sy); ctx.scale(p, p);
        card(ctx, -SLOTW / 2, -62, SLOTW, 124, { fill: '#d8f5e3', r: 22, seed: 75 + q.i, shadow: 6, lw: 5, stroke: C.green });
        he(ctx, q.word, 0, 30, { size: 80, w: 900, color: C.green, maxW: SLOTW - 30 });
        ctx.restore();
      }
    });
    ctx.restore();
  }
  function buga(ctx, t, q) {
    const e = clamp((t - q.optT[0] + 0.4) / 0.4);
    img(ctx, IMG.buga, 540, lerp(1990, 2130, e) - hop(t, 16), lerp(780, 470, e), { rot: 0.02 * Math.sin(t * Math.PI) });
  }
  function shotRound(ctx, t, q) {
    drawScene(ctx, t);
    pill(ctx, 540, 98, 'השלימו את הפתגם 📜', { size: 56, w: 900, bg: C.yellow, padX: 46, seed: 61, shadow: 8 });
    buga(ctx, t, q);
    proverbCard(ctx, t, q);
    options(ctx, t, q);
    if (q.reveal != null && t >= q.reveal) confetti(ctx, t, q.reveal, 540, 460, { n: 28, seed: 3 + q.i, spread: 800 });
    if (t >= q.c0 - 0.4 && t < q.c1) clockBar(ctx, t, q);
    if (t >= q.c1 && q.open) {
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
    he(ctx, 'התשובה לפתגם השלישי מחכה בדף הפתגמים', 540, 650, { size: 48, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[0], 0.25), maxW: 860 });
    popAt(ctx, t, L[1], 540, 760, (c) => pill(c, 0, 0, 'ugabuga.co.il/learn/lashon/proverbs', { size: 36, w: 600, bg: C.blue, fg: '#fff', padX: 34, dir: 'ltr', fam: 'Fredoka', seed: 92, maxW: 880 }));
    he(ctx, 'בחינם, בלי הרשמה', 540, 860, { size: 42, w: 700, color: C.muted, alpha: UI.fadeIn(t, L[2], 0.25), maxW: 860 });
    popAt(ctx, t, L[3], 540, 1010, (c) => { card(c, -400, -92, 800, 184, { fill: C.red, r: 40, seed: 93, shadow: 8, lw: 4.5 }); he(c, 'איזהו חכם? הלומד מכל…', 0, -8, { size: 62, w: 900, color: '#fff', maxW: 740 }); he(c, 'כתבו א, ב, ג או ד בתגובות', 0, 62, { size: 52, w: 800, color: '#fff4bb' }); }, { rot: -0.02 });
    confetti(ctx, t, ev.logo, 540, 600, { n: 30, seed: 9, spread: 900 });
    ctx.restore();
  }

  const SLIDE = 0.2;
  const RS = S.rounds;
  const roundAt = (t) => { let r = 0; for (let i = 0; i < RS.length; i++) if (t >= RS[i].t0) r = i; return r; };
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      IMG.logo = (await L('img/mascot.png')) || (await L('img/logo.svg'));
      IMG.buga = await L('img/buga-class.png');
    },
    draw(ctx, t) {
      const E = S.endStart;
      const next = (prevDraw, nextDraw, t0) => {
        const u = clamp((t - t0) / SLIDE);
        if (u >= 1) { nextDraw(t); return; }
        const e = 1 - Math.pow(1 - u, 4);
        ctx.save(); ctx.translate(e * W, 0); prevDraw(t0 - 0.001); ctx.restore();
        ctx.save(); ctx.translate((e - 1) * W, 0); nextDraw(t); ctx.restore();
        ctx.fillStyle = C.yellow; ctx.fillRect(e * W - 14, 0, 28, H);
      };
      if (t >= E) { next((tt) => shotRound(ctx, tt, RS[2]), (tt) => shotEnd(ctx, tt), E); return; }
      const r = roundAt(t);
      if (r > 0 && t - RS[r].t0 < SLIDE) { next((tt) => shotRound(ctx, tt, RS[r - 1]), (tt) => shotRound(ctx, tt, RS[r]), RS[r].t0); return; }
      shotRound(ctx, t, RS[r]);
    },
    post: { paper: 0, vignette: 0.14, grain: 0.025 },
    fadeOut: 0,
  });
})();
