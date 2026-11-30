// THE FILM (9:16) — "מה מדליקים קודם?": the Hanukkah candle-times page in the site own look (paper + dot grid,
// ink-outlined cards with an offset shadow, Heebo), real characters only (no caveman). Pure function of t.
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
  // ---------- hanukkiah (candles light one by one) ----------
  function flame(ctx, x, y, t, k) {
    const f = 1 + 0.08 * Math.sin(t * 14 + k * 2.1);
    ctx.save(); ctx.translate(x, y); ctx.scale(f, f);
    ctx.shadowColor = 'rgba(255,170,0,.8)'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(22, -16, 18, 4, 0, 6); ctx.bezierCurveTo(-18, 4, -22, -16, 0, -46); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(9, -10, 8, -2, 0, 0); ctx.bezierCurveTo(-8, -2, -9, -10, 0, -26); ctx.fill();
    ctx.restore();
  }
  // lit = how many of the new candles are lit (0..3); the helper candle (centre, higher) lights first
  function hanukkiah(ctx, t, tStart, tEnd, count) {
    const gap = 92, base = 120, shamashAt = 4;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-440 + 8, base - 6 + 10, 880, 36, 14); ctx.fill();
    G.rrect(ctx, -440, base - 6, 880, 36, 14, { fill: C.yellow, lw: 4, seed: 77, stroke: C.ink });
    ctx.fillStyle = C.ink; ctx.fillRect(-14, base + 28, 28, 40); ctx.beginPath(); ctx.roundRect(-110, base + 64, 220, 22, 10); ctx.fill();
    const prog = clamp((t - tStart) / (tEnd - tStart)) * (count + 1);
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * gap, top = i === shamashAt ? 5 : 45; // candle top y
      const col = i === shamashAt ? C.orange : (i % 2 ? '#fff' : '#cfe3ff');
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(x - 17 + 4, top + 5, 34, base - top, 6); ctx.fill();
      G.rrect(ctx, x - 17, top, 34, base - top, 6, { fill: col, lw: 3.5, seed: 200 + i, stroke: C.ink });
      // the new-night candles sit on the right (index 8,7,6), the helper in the middle
      const order = i === shamashAt ? 0 : i > shamashAt ? 1 + (8 - i) : -1; // 1..4 on the right side
      if (order >= 0 && order <= count && prog > order) flame(ctx, x, top - 6, t, i);
    }
  }

  // ================= HOOK =================
  function optCard(ctx, cx, cy, letter, emoji, label, color, seed) {
    card(ctx, cx - 215, cy - 170, 430, 340, { fill: '#fff', r: 34, seed, shadow: 11, lw: 4.5 });
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx + 150, cy - 105, 50, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.stroke();
    he(ctx, letter, cx + 150, cy - 84, { size: 66, w: 900, color: '#fff' });
    he(ctx, emoji, cx, cy + 18, { size: 120, w: 400, dir: 'ltr' });
    he(ctx, label, cx, cy + 128, { size: 52, w: 900, maxW: 390 });
  }
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 290, (c) => pill(c, 0, 0, '🕎 חנוכה מתחיל ביום שישי', { size: 50, w: 900, bg: C.blue, fg: '#fff', padX: 46, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 465, (c) => he(c, 'בערב שישי של חנוכה', 0, 0, { size: 112, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 615, (c) => he(c, 'מה מדליקים קודם?', 0, 0, { size: 110, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    he(ctx, 'הנר הראשון: ערב שבת, ⁦4.12⁩', W / 2, 705, { size: 36, w: 700, color: '#3b3e5c', alpha: UI.fadeIn(t, ev.q1 + BEAT * 1.6, 0.25), maxW: SAFE.w });
    popAt(ctx, t, S.hookDots[0].t, W / 2 + 235, 975, (c) => optCard(c, 0, 0, 'א׳', '🕎', 'נרות חנוכה', C.blue, 31), { rot: 0.02, dur: 0.35, over: 1.6 });
    popAt(ctx, t, S.hookDots[1].t, W / 2 - 235, 975, (c) => optCard(c, 0, 0, 'ב׳', '🕯️', 'נרות שבת', C.purple, 32), { rot: -0.02, dur: 0.35, over: 1.6 });
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1290); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, 'א׳ או ב׳? כתבו בתגובות 👇', { size: 50, w: 900, bg: C.yellow, padX: 40 });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1545 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 370, t, ev.q2);
  }

  // ================= 1. PICK YOUR CITY =================
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    popAt(ctx, t, S.steps[0].t + 0.1, W / 2, 560, (c) => {
      he(c, 'העיר שלכם', 0, -66, { size: 40, w: 800, align: 'center' });
      G.rrect(c, -440, -40, 880, 96, 24, { fill: '#fff', lw: 4, seed: 14, stroke: C.ink });
      he(c, S.CITIES[0], 400, 24, { size: 48, w: 800, align: 'right' });
      he(c, '▾', -400, 20, { size: 44, w: 700, dir: 'ltr' });
    }, { dur: 0.3, over: 1.4 });
    S.LEVELS.forEach((L) => {
      const y = 760 + L.i * 138, sel = L.i === 0;
      popAt(ctx, t, L.t, W / 2, y, (c) => {
        card(c, -440, -56, 880, 112, { fill: sel ? '#e8f4ff' : '#fff', r: 26, seed: 30 + L.i, shadow: 8, lw: 4.5 });
        c.fillStyle = L.color; c.beginPath(); c.arc(375, 0, 30, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
        he(c, '🕯️', 375, 14, { size: 36, w: 400, dir: 'ltr' });
        he(c, L.label, 320, 18, { size: 52, w: 900, align: 'right', maxW: 520 });
        he(c, 'זמני הדלקה', -400, 14, { size: 34, w: 700, align: 'left', color: C.muted, maxW: 240 });
      }, { dur: 0.3, over: 1.4, rot: [0.006, -0.006, 0.006, -0.006, 0.006][L.i] });
    });
    popAt(ctx, t, S.levelPills[0], W / 2, 1560, (c) => pill(c, 0, 0, '📍 ועוד ערים וישובים בכל הארץ', { size: 44, w: 900, bg: C.yellow, seed: 66 }), { rot: -0.02 });
  }

  // ================= 2. EIGHT NIGHTS =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const top = 520, rh = 100;
    popAt(ctx, t, S.steps[1].t + 0.1, W / 2, top - 10, (c) => {
      card(c, -450, -42, 900, 84, { fill: '#e3f6ea', r: 22, seed: 40, shadow: 7, lw: 4 });
      he(c, 'נר', 405, 14, { size: 38, w: 900, align: 'right', color: C.green });
      he(c, 'תאריך', 30, 14, { size: 38, w: 900, align: 'center', color: C.green });
      he(c, 'מתי מדליקים', -405, 14, { size: 38, w: 900, align: 'left', color: C.green });
    }, { dur: 0.28, over: 1.3 });
    S.THEMES.forEach((N) => {
      const y = top + 90 + N.i * rh;
      popAt(ctx, t, N.t, W / 2, y, (c) => {
        card(c, -450, -44, 900, 88, { fill: N.kind === 'friday' ? '#fff1f5' : '#fff', r: 22, seed: 50 + N.i, shadow: 6, lw: 4 });
        he(c, `🕯️ ${N.label}`, 415, 14, { size: 34, w: 900, align: 'right', maxW: 250 });
        he(c, `${N.day} ⁦${N.date}⁩`, 30, 14, { size: 30, w: 700, align: 'center', maxW: 210 });
        if (N.kind === 'friday') he(c, '❓', -400, 18, { size: 44, w: 400, align: 'left', dir: 'ltr' });
        else he(c, N.kind === 'saturday' ? `אחרי צאת השבת ⁦${N.time}⁩` : `בצאת הכוכבים ⁦${N.time}⁩`, -415, 12, { size: 28, w: 800, align: 'left', color: C.ink, maxW: 280 });
      }, { dur: 0.26, over: 1.3, rot: [0.005, -0.005][N.i % 2] });
    });
    popAt(ctx, t, S.themePills[0], W / 2, 1480, (c) => pill(c, 0, 0, '🕯️ בכל ערב מוסיפים נר', { size: 50, w: 900, bg: C.green, fg: '#fff', padX: 44, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.themePills[1], W / 2, 1590, (c) => pill(c, 0, 0, 'הזמנים לפי העיר, בשעון ישראל', { size: 42, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: 0.02 });
  }

  // ================= 3. HOW MANY CANDLES TONIGHT =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    popAt(ctx, t, S.solveT[0].t, W / 2, 700, (c) => {
      const g = c.createLinearGradient(0, -190, 0, 190); g.addColorStop(0, '#1d4ed8'); g.addColorStop(1, '#312e81');
      c.fillStyle = C.ink; c.beginPath(); c.roundRect(-450 + 8, -190 + 10, 900, 380, 44); c.fill();
      c.fillStyle = g; c.beginPath(); c.roundRect(-450, -190, 900, 380, 44); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 5; c.stroke();
      he(c, '🕯️ הערב מדליקים שלושה נרות', 0, -30, { size: 60, w: 900, color: '#fff', maxW: 840 });
      he(c, 'נר שלישי של חנוכה, ועוד השמש', 0, 50, { size: 40, w: 600, color: '#dbeafe', maxW: 840 });
      he(c, 'בצאת הכוכבים — ⁦16:54⁩', 0, 118, { size: 40, w: 800, color: '#fff', maxW: 840 });
    }, { rot: -0.008, dur: 0.35, over: 1.4 });
    popAt(ctx, t, S.solveT[1].t, W / 2, 1060, (c) => { c.translate(0, 0); hanukkiah(c, t, ev.solveStart, ev.solveEnd, 3); }, { dur: 0.35, over: 1.3 });
    popAt(ctx, t, S.solvePills[0], W / 2, 1500, (c) => pill(c, 0, 0, 'בכל ערב מוסיפים נר', { size: 48, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.solvePills[1], W / 2, 1600, (c) => pill(c, 0, 0, 'אחד בראשון ועד שמונה באחרון', { size: 42, w: 900, bg: C.lilac, seed: 67, maxW: SAFE.w }), { rot: 0.02 });
  }

  // ================= 4. THE BLESSINGS ON THE SHEET =================
  const BLESS = [
    { big: 'להדליק נר של חנוכה', small: 'בכל ערב', color: C.blue },
    { big: 'שעשה ניסים', small: 'בכל ערב', color: C.green },
    { big: 'שהחיינו', small: 'מוסיפים בערב הראשון', color: C.purple },
  ];
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    ev.newTap.forEach((k, i) => {
      const B = BLESS[i];
      popAt(ctx, t, k, W / 2, 610 + i * 250, (c) => {
        card(c, -450, -100, 900, 200, { fill: '#fff', r: 32, seed: 60 + i, shadow: 10, lw: 4.5 });
        c.fillStyle = B.color; c.beginPath(); c.arc(375, 0, 56, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4.5; c.stroke();
        he(c, String(i + 1), 375, 24, { size: 66, w: 900, color: '#fff', dir: 'ltr' });
        he(c, B.big, 290, -4, { size: 58, w: 900, align: 'right', maxW: 640 });
        he(c, B.small, 290, 58, { size: 40, w: 600, align: 'right', color: C.muted, maxW: 640 });
      }, { dur: 0.3, over: 1.5, rot: [0.008, -0.008, 0.008][i] });
    });
    popAt(ctx, t, S.freshPills[0], W / 2, 1420, (c) => pill(c, 0, 0, 'מדליקים קודם את הנר החדש (השמאלי)', { size: 40, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1530, (c) => pill(c, 0, 0, 'הנרות דולקים לפחות חצי שעה', { size: 44, w: 900, bg: C.lilac, seed: 92, maxW: SAFE.w }), { rot: 0.02 });
  }

  // ================= 5. FRIDGE SHEET =================
  function sheet(ctx, t) {
    const w = 640, h = 820;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-w / 2 + 9, -h / 2 + 11, w, h, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
    he(ctx, '🕎 הדלקת נרות חנוכה — ירושלים', 0, -h / 2 + 62, { size: 38, w: 900, maxW: w - 40 });
    he(ctx, 'שעון ישראל', 0, -h / 2 + 106, { size: 26, w: 600, color: C.muted });
    const y0 = -h / 2 + 150, rh = 66;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w / 2 + 24, y0); ctx.lineTo(w / 2 - 24, y0); ctx.stroke();
    ['נר', 'תאריך', 'מתי מדליקים', '✓'].forEach((s, k) => he(ctx, s, [w / 2 - 36, 130, -90, -w / 2 + 50][k], y0 - 14, { size: 26, w: 900, align: k === 0 ? 'right' : 'center', dir: s === '✓' ? 'ltr' : 'rtl' }));
    S.NIGHTS.forEach((N, i) => {
      const y = y0 + 30 + i * rh;
      ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w / 2 + 24, y + 30); ctx.lineTo(w / 2 - 24, y + 30); ctx.stroke();
      he(ctx, `${N.n} 🕯️`, w / 2 - 36, y + 12, { size: 30, w: 900, align: 'right', dir: 'ltr' });
      he(ctx, `${N.day} ⁦${N.date}⁩`, 130, y + 12, { size: 26, w: 700, maxW: 190 });
      if (N.kind === 'friday') he(ctx, '❓', -90, y + 14, { size: 30, w: 400, dir: 'ltr' });
      else he(ctx, N.kind === 'saturday' ? `אחרי צאת השבת ⁦${N.time}⁩` : `בצאת הכוכבים ⁦${N.time}⁩`, -90, y + 12, { size: 22, w: 700, maxW: 250 });
      G.rrect(ctx, -w / 2 + 28, y - 18, 40, 40, 6, { fill: '#fff', lw: 3, seed: 300 + i, stroke: C.ink });
      if (i === 0 && t >= ev.tick) checkMark(ctx, -w / 2 + 48, y + 2, 18, clamp((t - ev.tick) / 0.3));
    });
    he(ctx, 'הברכות: להדליק נר של חנוכה, שעשה ניסים, ובראשון גם שהחיינו', 0, h / 2 - 28, { size: 22, w: 600, color: C.muted, maxW: w - 40 });
  }
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const pr = t >= ev.printBtn ? 1 - 0.08 * pulse(t, ev.printBtn, 10) : 1;
    popAt(ctx, t, S.printT[0].t, W / 2, 565, (c) => { c.scale(pr, pr); pill(c, 0, 0, '🖨️ לוח למקרר', { size: 52, w: 900, bg: C.purple, fg: '#fff', padX: 70, seed: 122, maxW: SAFE.w }); }, { rot: -0.02 });
    UI.tap(ctx, W / 2 + 40, 565, t, ev.printBtn - 0.04, { color: 'rgba(20,22,45,0.7)', size: 120 });
    popAt(ctx, t, ev.printBtn + 0.15, W / 2, 1070, (c) => sheet(c, t), { rot: -0.012, dur: 0.4, over: 1.4 });
    UI.tap(ctx, W / 2 - 260, 1070 - 410 + 150 + 30 + 2, t, ev.tick - 0.04, { color: 'rgba(35,135,77,0.8)', size: 90 });
    popAt(ctx, t, S.printT[2].t, W / 2, 1565, (c) => pill(c, 0, 0, '✓ מסמנים כל ערב שהדלקתם', { size: 44, w: 900, bg: C.yellow, seed: 133, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, S.printT[3].t, W / 2, 1675, (c) => pill(c, 0, 0, 'הכול בחינם, בלי הרשמה', { size: 42, w: 900, bg: C.lilac, seed: 134, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= END =================
  function shotEnd(ctx, t) {
    heroBg(ctx);
    ctx.save(); ctx.translate(W / 2, 400); ctx.rotate((t - ev.logo) * 0.3); ctx.globalAlpha = 0.16 * UI.fadeIn(t, ev.logo, 0.3);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ffbf3f' : '#7cc3ff'; const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 900, Math.sin(a0) * 900); ctx.lineTo(Math.cos(a1) * 900, Math.sin(a1) * 900); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    mascot(ctx, W / 2, 400, 320, t, ev.logo);
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    he(ctx, 'עוגה בוגה', W / 2, 670 + (1 - wp) * 24, { size: 130, w: 900, alpha: wp });
    const L = S.endLines;
    he(ctx, 'זמני הדלקת נרות חנוכה לפי עיר', W / 2, 745, { size: 48, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 825, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 925, (c) => pill(c, 0, 0, 'ugabuga.co.il', { size: 64, w: 600, bg: C.blue, fg: '#fff', padX: 50, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    he(ctx, 'באתר: חנוכה לילדים ← זמני הדלקת נרות 🕯️', W / 2, 1018, { size: 38, w: 700, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[4].t, W / 2, 1152, (c) => { card(c, -450, -82, 900, 164, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'בערב שישי של חנוכה,', 0, -14, { size: 54, w: 900, color: '#fff', maxW: 840 }); he(c, 'מה מדליקים קודם? 🕎', 0, 52, { size: 54, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.35, W / 2, 1282, (c) => pill(c, 0, 0, 'כתבו א׳ או ב׳ בתגובות 👇', { size: 46, w: 900, bg: C.yellow, padX: 40, seed: 193 }), { rot: -0.02, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2 + 235, 1470, (c) => pill(c, 0, 0, 'א׳ נרות חנוכה', { size: 38, w: 900, bg: '#e8f4ff', padX: 26, seed: 194, shadow: 5 }), { rot: -0.02, dur: 0.3 });
    popAt(ctx, t, L[4].t + 0.85, W / 2 - 235, 1470, (c) => pill(c, 0, 0, 'ב׳ נרות שבת', { size: 38, w: 900, bg: C.lilac, padX: 26, seed: 195, shadow: 5 }), { rot: 0.02, dur: 0.3 });
    confetti(ctx, t, ev.logo, W / 2, 600, { n: 36, seed: 9, spread: 1000 });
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
