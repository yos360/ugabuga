// THE FILM (9:16) — "35 + 47 — התוצאה זוגית או אי־זוגית?": /math/even-odd (EvenOdd.jsx + data/evenOdd.js) in the site own look, real characters only (no caveman). Pure function of t.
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

  // ---------- backgrounds ----------
  function bg(ctx) {
    ctx.drawImage(Studio.cache('bg', (x) => {
      x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(20,22,45,0.09)';
      for (let yy = 30; yy < H; yy += 44) for (let xx = 30; xx < W; xx += 44) { x.beginPath(); x.arc(xx, yy, 2.6, 0, Math.PI * 2); x.fill(); }
    }, { variants: 1 }), 0, 0, W, H);
  }
  // the elections page hero: lilac → pink → yellow
  function heroBg(ctx) {
    ctx.drawImage(Studio.cache('hero', (x) => {
      const g = x.createLinearGradient(W, 0, 0, H);
      g.addColorStop(0, C.lilac); g.addColorStop(0.55, C.blush); g.addColorStop(1, C.yellow);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(20,22,45,0.06)';
      for (let yy = 30; yy < H; yy += 44) for (let xx = 30; xx < W; xx += 44) { x.beginPath(); x.arc(xx, yy, 2.6, 0, Math.PI * 2); x.fill(); }
    }, { variants: 1 }), 0, 0, W, H);
  }

  // ---------- the step header: number badge + title + subtitle (RTL) ----------
  function header(ctx, t, f) {
    popAt(ctx, t, f.t, RIGHT - 52, 318, (c) => {
      c.fillStyle = C.ink; c.beginPath(); c.arc(5, 7, 52, 0, Math.PI * 2); c.fill();
      c.fillStyle = f.color; c.beginPath(); c.arc(0, 0, 52, 0, Math.PI * 2); c.fill();
      c.strokeStyle = C.ink; c.lineWidth = 4.5; c.stroke();
      he(c, String(f.n), 0, 22, { size: 64, w: 900, color: '#fff', dir: 'ltr' });
    });
    const a = UI.fadeIn(t, f.t + 0.06, 0.2), dx = (1 - ease.outCubic(UI.fadeIn(t, f.t + 0.06, 0.35))) * -40;
    he(ctx, f.title, RIGHT - 126 + dx, 345, { size: 72, w: 900, align: 'right', alpha: a, maxW: SAFE.w - 130 });
    he(ctx, f.sub, RIGHT, 428, { size: 40, w: 500, color: C.muted, align: 'right', alpha: UI.fadeIn(t, f.t + 0.2, 0.25), maxW: SAFE.w });
    const u = ease.outCubic(UI.fadeIn(t, f.t + 0.15, 0.4));
    if (u > 0) {
      const x1 = RIGHT - 126, len = Math.min(measure(ctx, f.title, 72, 900), SAFE.w - 130) * u;
      G.line(ctx, [[x1, 366], [x1 - len, 370]], { color: f.color, lw: 9, seed: f.n * 3, amp: 1.2 });
    }
  }

  // wrap a Hebrew line into at most `max` lines that fit width w
  function wrap(ctx, str, size, w, weight = 500, max = 2) {
    const words = str.split(' '), lines = []; let cur = '';
    for (const wd of words) { const tryS = cur ? cur + ' ' + wd : wd; if (measure(ctx, tryS, size, weight) > w && cur) { lines.push(cur); cur = wd; } else cur = tryS; }
    if (cur) lines.push(cur); return lines.slice(0, max);
  }

  function chip(ctx, cx, cy, w, h, s, { on = false, color = C.blue, size = 34, seed = 1, dir = 'rtl', fam } = {}) {
    G.rrect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2, { fill: on ? color : '#fff', lw: on ? 4.5 : 3, seed, stroke: on ? C.ink : C.line });
    he(ctx, s, cx, cy + size * 0.36, { size, w: 800, color: on ? '#fff' : C.ink, maxW: w - 24, dir, fam });
  }
  // the mascot (the owner's logo character)
  function mascot(ctx, cx, cy, d, t, t0) {
    popAt(ctx, t, t0, cx, cy, (c) => {
      c.rotate(Math.sin((t - t0) * 3) * 0.04);
      c.save(); c.shadowColor = 'rgba(20,22,45,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 12;
      if (IMG.logo) c.drawImage(IMG.logo, -d / 2, -d / 2, d, d);
      c.restore();
    }, { dur: 0.45, over: 1.8 });
  }
  // ================= the real page: /holidays/hanukkah/learn (HanukkahLearn.jsx + data/hanukkahLearn.js) =================
  const BADGE = [C.blue, C.green, C.purple, C.orange];
  // a multiple-choice option row, as in the page's test ("א. …") but numbered for the comments
  function optionRow(ctx, cx, cy, n, label) {
    card(ctx, cx - 450, cy - 56, 900, 112, { fill: '#fff', r: 36, seed: 500 + n, shadow: 8, lw: 4.5 });
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx + 370 + 4, cy + 5, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BADGE[n - 1]; ctx.beginPath(); ctx.arc(cx + 370, cy, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
    he(ctx, String(n), cx + 370, cy + 21, { size: 56, w: 900, color: '#fff', dir: 'ltr' });
    he(ctx, label, cx + 310, cy + 24, { size: 62, w: 800, align: 'right', maxW: 560 });
  }

  // ================= HOOK =================
  // real exercise from the units-digit sheet (SUMS pair [35, 47]): even or odd result, without computing to the end. Answer never shown.
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 285, (c) => pill(c, 0, 0, '👫 זוגי ואי־זוגי · כיתות א׳–ב׳', { size: 46, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12, maxW: SAFE.w }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'בלי לחשב עד הסוף,', 0, 0, { size: 100, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 665, (c) => he(c, '⁦35 + 47⁩', 0, 0, { size: 190, w: 900, color: C.red, dir: 'ltr', maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, S.hookDots[0].t, W / 2, 830, (c) => he(c, 'התוצאה זוגית או אי־זוגית?', 0, 0, { size: 84, w: 900, maxW: SAFE.w }), { dur: 0.3, over: 1.6 });
    popAt(ctx, t, S.hookDots[1].t, W / 2, 1010, (c) => optionRow(c, 0, 0, 1, 'זוגית'), { dur: 0.3, over: 1.5, rot: -0.008 });
    popAt(ctx, t, S.hookDots[2].t, W / 2, 1160, (c) => optionRow(c, 0, 0, 2, 'אי־זוגית'), { dur: 0.3, over: 1.5, rot: 0.008 });
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1350); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, '⁦1⁩ או ⁦2⁩? כתבו בתגובות 👇', { size: 54, w: 900, bg: C.yellow, padX: 44, maxW: SAFE.w });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1600 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 290, t, ev.q2);
  }

  function infoCard(ctx, cx, cy, big, small, col, seed, { bigDir = 'rtl', bigSize = 80, h = 240, bigFill } = {}) {
    card(ctx, cx - 450, cy - h / 2, 900, h, { fill: bigFill || '#fff', r: 36, seed, shadow: 10, lw: 4.5 });
    ctx.fillStyle = col; ctx.fillRect(cx + 430, cy - h / 2 + 34, 12, h - 68);
    he(ctx, big, cx + 400, cy - 4, { size: bigSize, w: 900, align: 'right', color: col, dir: bigDir, maxW: 790 });
    if (small) he(ctx, small, cx + 400, cy + h / 2 - 50, { size: 44, w: 600, align: 'right', color: C.ink, maxW: 790 });
  }

  // ================= 1. pairs: 6 vs 7 (real figures from the page: Pairs n=6 / n=7, lone dot in red) =================
  function pairsDots(ctx, cx, cy, n, gap = 78, r = 29) {
    const cols = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const c = Math.floor(i / 2), row = i % 2, alone = n % 2 === 1 && i === n - 1;
      const x = cx + ((cols - 1) / 2 - c) * gap * -1 * -1, y = cy + (row - 0.5) * gap;
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + 3, y + 4, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = alone ? C.red : '#0f9d8a'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.stroke();
    }
  }
  function pairCard(ctx, t, n, cy, t0, tv) {
    popAt(ctx, t, t0, W / 2, cy, (c) => {
      card(c, -450, -165, 900, 330, { fill: '#fff', r: 36, seed: 700 + n, shadow: 10, lw: 4.5 });
      pairsDots(c, -215, -45, n);
      he(c, String(n), 320, 30, { size: 190, w: 900, dir: 'ltr', color: C.ink });
      he(c, n % 2 ? 'שלושה זוגות' : 'שלושה זוגות', 320, 100, { size: 40, w: 700, color: C.muted, maxW: 300 });
      if (n % 2) he(c, 'ואחד לבד', 320, 146, { size: 40, w: 700, color: C.red, maxW: 300 });
    }, { dur: 0.32, over: 1.4, rot: n % 2 ? 0.008 : -0.008 });
    popAt(ctx, t, tv, W / 2 - 200, cy + 112, (c) => pill(c, 0, 0, n % 2 ? 'אי־זוגי' : 'זוגי', { size: 46, w: 900, bg: n % 2 ? C.red : C.green, fg: '#fff', padX: 36, seed: 710 + n, shadow: 6 }), { dur: 0.28, over: 1.8, rot: -0.02 });
  }
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    pairCard(ctx, t, 6, 760, S.LEVELS[0].t, S.LEVELS[2].t);
    pairCard(ctx, t, 7, 1150, S.LEVELS[1].t, S.LEVELS[2].t + 0.35);
    popAt(ctx, t, S.levelPills[0], W / 2, 1520, (c) => pill(c, 0, 0, 'אף אחד לא לבד = זוגי', { size: 54, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.levelPills[0] + 0.5, W / 2, 1670, (c) => pill(c, 0, 0, 'נשאר אחד לבד = אי־זוגי', { size: 54, w: 900, bg: '#ffe3e8', seed: 67, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 2. the units-digit trick (real copy: 0,2,4,6,8 even; 1,3,5,7,9 odd; 58 even, 243 odd) =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 640, (c) => {
      he(c, '⁦243⁩', 0, 0, { size: 190, w: 900, dir: 'ltr', color: C.ink });
      c.strokeStyle = C.red; c.lineWidth = 8; c.beginPath(); c.arc(112, -66, 74, 0, Math.PI * 2); c.stroke();
    }, { dur: 0.34, over: 1.5, rot: -0.01 });
    popAt(ctx, t, S.THEMES[1].t, W / 2, 920, (c) => infoCard(c, 0, 0, '0 · 2 · 4 · 6 · 8', 'ספרת היחידות כזו: המספר זוגי', C.green, 610, { bigDir: 'ltr', bigSize: 84 }), { dur: 0.32, over: 1.4, rot: -0.008 });
    popAt(ctx, t, S.THEMES[2].t, W / 2, 1180, (c) => infoCard(c, 0, 0, '1 · 3 · 5 · 7 · 9', 'ספרת היחידות כזו: אי־זוגי', C.red, 611, { bigDir: 'ltr', bigSize: 84 }), { dur: 0.32, over: 1.4, rot: 0.008 });
    popAt(ctx, t, S.THEMES[3].t, W / 2, 1420, (c) => { card(c, -450, -75, 900, 150, { fill: '#fff', r: 34, seed: 612, shadow: 9, lw: 4.5 }); he(c, '⁦58⁩ זוגי', 0, 24, { size: 70, w: 900, color: C.green, maxW: 800 }); }, { dur: 0.3, over: 1.4, rot: -0.006 });
    popAt(ctx, t, S.THEMES[4].t, W / 2, 1600, (c) => { card(c, -450, -75, 900, 150, { fill: '#fff', r: 34, seed: 613, shadow: 9, lw: 4.5 }); he(c, '⁦243⁩ אי־זוגי', 0, 24, { size: 70, w: 900, color: C.red, maxW: 800 }); }, { dur: 0.3, over: 1.4, rot: 0.006 });
  }

  // ================= 3. the sorting game (SortGame: two houses, 16 numbers, score at the end) =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    popAt(ctx, t, S.solveT[0].t, W / 2, 800, (c) => {
      card(c, -450, -230, 900, 460, { fill: '#fff', r: 40, seed: 630, shadow: 12, lw: 4.5 });
      he(c, '🏠 משחק: לאיזה בית המספר הולך?', 0, -150, { size: 46, w: 900, maxW: 820 });
      he(c, 'מספר ⁦1⁩ מתוך ⁦16⁩', 0, -85, { size: 38, w: 600, color: C.muted, maxW: 800 });
      he(c, '71', 0, 95, { size: 230, w: 900, dir: 'ltr' });
    }, { dur: 0.34, over: 1.4, rot: -0.008 });
    popAt(ctx, t, S.solveT[1].t, W / 2, 1230, (c) => {
      card(c, 30, -85, 410, 170, { fill: '#fcd34d', r: 40, seed: 631, shadow: 9, lw: 4.5 });
      he(c, '🏠 בית', 235, -5, { size: 52, w: 900, maxW: 360 }); he(c, 'הזוגיים', 235, 55, { size: 52, w: 900, maxW: 360 });
      card(c, -440, -85, 410, 170, { fill: '#7dd3fc', r: 40, seed: 632, shadow: 9, lw: 4.5 });
      he(c, '🏡 בית', -235, -5, { size: 52, w: 900, maxW: 360 }); he(c, 'האי־זוגיים', -235, 55, { size: 52, w: 900, maxW: 360 });
    }, { dur: 0.32, over: 1.5, rot: 0.008 });
    popAt(ctx, t, S.solveT[2].t, W / 2, 1480, (c) => infoCard(c, 0, 0, 'ציון מתוך ⁦16⁩ 🎉', 'בסוף אפשר לשחק שוב', C.green, 633, { bigSize: 76, h: 210, bigFill: '#e6f6ec' }), { dur: 0.34, over: 1.5, rot: -0.008 });
    popAt(ctx, t, S.solvePills[0], W / 2, 1700, (c) => pill(c, 0, 0, 'על המסך, בלי להדפיס', { size: 46, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. the hundred chart: evens get coloured (real printable, "מה רואים בלוח?") =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const cell = 82, gx = W / 2 - cell * 5, gy = 520;
    const g = UI.pop(t, S.freshT[0].t, 0.35, 1.3);
    if (g > 0) {
      ctx.save(); ctx.translate(W / 2, gy + cell * 5); ctx.scale(g, g); ctx.translate(-W / 2, -(gy + cell * 5));
      card(ctx, gx - 14, gy - 14, cell * 10 + 28, cell * 10 + 28, { fill: '#fff', r: 24, seed: 640, shadow: 10, lw: 4.5 });
      for (let n = 1; n <= 100; n++) {
        const r = Math.floor((n - 1) / 10), cc = (n - 1) % 10, x = gx + (9 - cc) * cell, y = gy + r * cell;
        const wave = r < 3 ? ev.newTap[0] : r < 7 ? ev.newTap[1] : ev.newTap[2];
        const on = n % 2 === 0 && t >= wave + cc * 0.025;
        if (on) { ctx.fillStyle = '#ffd84d'; ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4); }
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, cell, cell);
        he(ctx, String(n), x + cell / 2, y + cell / 2 + 13, { size: 36, w: n % 2 === 0 ? 900 : 600, color: C.ink, dir: 'ltr' });
      }
      ctx.restore();
    }
    popAt(ctx, t, S.freshPills[0], W / 2, 1480, (c) => pill(c, 0, 0, 'צובעים כל מספר זוגי', { size: 54, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1640, (c) => pill(c, 0, 0, 'מה רואים בלוח? 🤔', { size: 54, w: 900, bg: '#f1e8ff', fg: C.purple, seed: 92, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 5. the four printable sheets + the answer key (real PRINTS list) =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const rows = [['🔵 זוגות בציור', 'כיתות א׳–ב׳', C.blue], ['💯 לוח המאה לצביעה', 'צובעים ומגלים', C.purple], ['🏠 מיון לשני בתים', 'זוגיים ואי־זוגיים', C.green], ['🔢 ספרת היחידות', 'כיתות ב׳–ג׳', C.orange]];
    rows.forEach(([a, d, col], i) => popAt(ctx, t, S.printT[i].t, W / 2, 640 + i * 190, (c) => {
      card(c, -450, -80, 900, 160, { fill: '#fff', r: 34, seed: 650 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = col; c.fillRect(432, -54, 12, 108);
      he(c, a, 400, -2, { size: 58, w: 900, align: 'right', color: col, maxW: 760 });
      he(c, d, 400, 56, { size: 38, w: 600, align: 'right', color: C.muted, maxW: 760 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, ev.printBtn, W / 2, 1480, (c) => pill(c, 0, 0, '🖨️ כל הדפים עם התשובות', { size: 50, w: 900, bg: C.ink, fg: '#fff', padX: 60, seed: 55, h: 108, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, ev.tick, W / 2, 1640, (c) => pill(c, 0, 0, '🔑 ובסוף דף תשובות', { size: 46, w: 900, bg: C.yellow, seed: 75, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
  }

  // ================= END =================
  function shotEnd(ctx, t) {
    heroBg(ctx);
    ctx.save(); ctx.translate(W / 2, 400); ctx.rotate((t - ev.logo) * 0.3); ctx.globalAlpha = 0.16 * UI.fadeIn(t, ev.logo, 0.3);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ffbf3f' : '#7cc3ff'; const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 900, Math.sin(a0) * 900); ctx.lineTo(Math.cos(a1) * 900, Math.sin(a1) * 900); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    mascot(ctx, W / 2, 470, 320, t, ev.logo);
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    he(ctx, 'עוגה בוגה', W / 2, 760 + (1 - wp) * 24, { size: 124, w: 900, alpha: wp });
    const L = S.endLines;
    he(ctx, 'זוגי ואי־זוגי לכיתות א׳–ב׳', W / 2, 840, { size: 52, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 935, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 1045, (c) => pill(c, 0, 0, 'ugabuga.co.il/math/even-odd', { size: 36, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w }));
    he(ctx, 'באתר: חשבון › זוגי ואי־זוגי', W / 2, 1150, { size: 38, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[4].t, W / 2, 1360, (c) => { card(c, -450, -118, 900, 236, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, '⁦35 + 47⁩ — התוצאה', 0, -26, { size: 66, w: 900, color: '#fff', maxW: 840 }); he(c, 'זוגית או אי־זוגית?', 0, 62, { size: 70, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1590, (c) => pill(c, 0, 0, 'זוגית או אי־זוגית? כתבו בתגובות 👇', { size: 48, w: 900, bg: C.yellow, padX: 44, seed: 199, maxW: SAFE.w }), { rot: -0.02, dur: 0.35 });
    confetti(ctx, t, ev.logo, W / 2, 700, { n: 36, seed: 9, spread: 1000 });
  }

  // ---------- the cut list ----------
  const SECTIONS = [
    { t0: 0, fn: shotHook },
    { t0: T(2), fn: shotLevels },
    { t0: T(4), fn: shotThemes },
    { t0: T(6), fn: shotSolve },
    { t0: T(8), fn: shotFresh },
    { t0: T(10), fn: shotPrint },
    { t0: T(12), fn: shotEnd },
  ];
  const SLIDE = 0.24;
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
        const f = S.steps[i - 1] || { color: C.blue };
        ctx.fillStyle = f.color; ctx.fillRect(e * W - 18, 0, 36, H);
        const fl = 0.55 * (1 - clamp((t - sec.t0) / 0.1)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
      } else sec.fn(ctx, t);
    },
    post: { paper: 0.2, vignette: 0.08, grain: 0.02 },
    fadeOut: 0.9,
  });
})();
