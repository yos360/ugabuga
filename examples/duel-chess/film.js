// THE FILM (9:16) — "כמה כלי שחמט יש לכל שחקן?": the Buga Duel page in the site own look (paper + dot grid,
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
  // the real question gm8 (liveQuizPacks.js, general / medium): four answer cards 1-4, a timer bar, no answer
  function optBtn(ctx, cx, cy, num, label, color, seed) {
    card(ctx, cx - 205, cy - 100, 410, 200, { fill: '#fff', r: 34, seed, shadow: 11, lw: 4.5 });
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx + 140, cy, 48, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.stroke();
    he(ctx, num, cx + 140, cy + 22, { size: 62, w: 900, color: '#fff', dir: 'ltr' });
    he(ctx, label, cx - 40, cy + 30, { size: 92, w: 900, dir: 'ltr', maxW: 230 });
  }
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 285, (c) => pill(c, 0, 0, '⚔️ דו-קרב בוגה: שאלה אחת, 15 שניות', { size: 48, w: 900, bg: C.blue, fg: '#fff', padX: 44, seed: 12, maxW: SAFE.w }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'כמה כלי שחמט', 0, 0, { size: 118, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 625, (c) => he(c, 'יש לכל שחקן?', 0, 0, { size: 118, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    const cols = [C.blue, C.green, C.purple, C.orange], pos = [[1, 0], [0, 0], [1, 1], [0, 1]];
    S.hookDots.forEach((d, k) => {
      const [cx, cy] = pos[k];
      popAt(ctx, t, d.t, W / 2 + (cx ? 225 : -225), 860 + cy * 240, (c) => optBtn(c, 0, 0, String(k + 1), S.HOOK_OPTS[k], cols[k], 31 + k), { rot: cx ? 0.02 : -0.02, dur: 0.32, over: 1.6 });
    });
    const tb = clamp((t - S.hookDots[0].t) / 0.5);
    if (tb > 0) { // the 15-second timer bar of the page, draining
      const left = clamp(1 - Math.max(0, t - ev.free) / 6);
      ctx.save(); ctx.globalAlpha = tb; G.rrect(ctx, 140, 1245, 800, 34, 17, { fill: '#e6e9f2', lw: 3, seed: 44, stroke: C.ink });
      ctx.fillStyle = left < 0.3 ? C.red : C.purple; ctx.beginPath(); ctx.roundRect(143, 1248, Math.max(8, 794 * left), 28, 14); ctx.fill(); ctx.restore();
    }
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1390); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, 'כתבו מספר בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1700 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 330, t, ev.q2);
  }

  // ================= 1. AVATAR + TOPIC + LEVEL =================
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    // who are you: the real 8 nicknames, 🦁 אריה selected
    popAt(ctx, t, S.LEVELS[0].t, W / 2, 770, (c) => {
      he(c, 'מי אתם?', 440, -250, { size: 44, w: 900, align: 'right' });
      S.PLAYERS.forEach(([e, n], i) => {
        const x = 330 - (i % 4) * 220, y = -120 + Math.floor(i / 4) * 215, sel = i === 0;
        card(c, x - 100, y - 90, 200, 190, { fill: sel ? '#ede4ff' : '#fff', r: 28, seed: 20 + i, shadow: 7, lw: sel ? 5 : 3.5 });
        he(c, e, x, y + 12, { size: 84, w: 400, dir: 'ltr' });
        he(c, n, x, y + 70, { size: 38, w: 900, maxW: 180 });
      });
    }, { dur: 0.32, over: 1.3 });
    popAt(ctx, t, S.LEVELS[1].t, W / 2, 1130, (c) => {
      he(c, 'על מה השאלות?', 440, -66, { size: 44, w: 900, align: 'right' });
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([cx, cy], i) => {
        const [e, n] = S.TOPICS[i];
        chip(c, 215 - cx * 440, 8 + cy * 84, 410, 72, `${e} ${n}`, { on: i === 0, color: C.purple, size: 34, seed: 70 + i });
      });
    }, { dur: 0.32, over: 1.3, rot: -0.004 });
    popAt(ctx, t, S.LEVELS[2].t, W / 2, 1385, (c) => {
      he(c, 'באיזו רמה?', 440, -62, { size: 44, w: 900, align: 'right' });
      S.DIFFS.forEach(([e, n], i) => chip(c, 295 - i * 295, 0, 270, 72, `${e} ${n}`, { on: i === 0, color: C.green, size: 34, seed: 80 + i }));
    }, { dur: 0.32, over: 1.3, rot: 0.004 });
    popAt(ctx, t, S.levelPills[0], W / 2, 1560, (c) => pill(c, 0, 0, '🎲 עשר קטגוריות של שאלות', { size: 44, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 2. INVITE A FRIEND =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 640, (c) => {
      card(c, -450, -140, 900, 280, { fill: '#f1ebff', r: 40, seed: 41, shadow: 10, lw: 4.5 });
      he(c, 'שלחו את הקישור לחבר', 0, -50, { size: 62, w: 900, maxW: 820 });
      G.rrect(c, -400, -2, 800, 96, 24, { fill: '#fff', lw: 4, seed: 42, stroke: C.ink });
      he(c, 'ugabuga.co.il/duel/K7M2P', 0, 66, { size: 54, w: 700, dir: 'ltr', fam: 'Fredoka', maxW: 760 });
    }, { dur: 0.32, over: 1.3, rot: -0.006 });
    popAt(ctx, t, S.THEMES[1].t, W / 2 + 215, 930, (c) => pill(c, 0, 0, 'שליחה בוואטסאפ', { size: 44, w: 900, bg: '#16a34a', fg: '#fff', padX: 40, seed: 43, h: 110 }), { rot: 0.02, dur: 0.3 });
    popAt(ctx, t, S.THEMES[2].t, W / 2 - 230, 930, (c) => pill(c, 0, 0, '📋 העתקת הקישור', { size: 44, w: 900, bg: '#fff', padX: 40, seed: 44, h: 110 }), { rot: -0.02, dur: 0.3 });
    popAt(ctx, t, S.THEMES[3].t, W / 2, 1110, (c) => {
      card(c, -450, -70, 900, 140, { fill: '#fff', r: 34, seed: 45, shadow: 8, lw: 4 });
      he(c, '⏳ מחכים שהחבר ייכנס…', 0, -4, { size: 50, w: 900, maxW: 820 });
      he(c, 'המשחק יתחיל לבד', 0, 48, { size: 38, w: 600, color: C.muted, maxW: 820 });
    }, { dur: 0.3, over: 1.3 });
    popAt(ctx, t, S.THEMES[4].t, W / 2, 1330, (c) => pill(c, 0, 0, '🤖 אין חבר? משחקים מול בוגה', { size: 48, w: 900, bg: C.yellow, seed: 46, maxW: SAFE.w }), { rot: 0.02, dur: 0.3 });
    popAt(ctx, t, S.themePills[0], W / 2, 1480, (c) => pill(c, 0, 0, 'בלי הרשמה, כל אחד בטלפון שלו', { size: 44, w: 900, bg: C.green, fg: '#fff', padX: 44, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 3. THE GAME SCREEN =================
  function scoreBarDraw(ctx, a, b) {
    card(ctx, -450, -112, 900, 224, { fill: '#0f172a', r: 36, seed: 51, shadow: 9, lw: 4.5 });
    const P = S.PLAYERS;
    he(ctx, P[0][0], 300, -22, { size: 76, w: 400, dir: 'ltr' }); he(ctx, `${P[0][1]} (אני)`, 300, 38, { size: 36, w: 900, color: '#fff', maxW: 250 }); he(ctx, String(a), 300, 92, { size: 56, w: 900, color: '#fff', dir: 'ltr' });
    he(ctx, '⚔️', 0, 14, { size: 68, w: 400, dir: 'ltr' });
    he(ctx, P[3][0], -300, -22, { size: 76, w: 400, dir: 'ltr' }); he(ctx, P[3][1], -300, 38, { size: 36, w: 900, color: '#fff', maxW: 250 }); he(ctx, String(b), -300, 92, { size: 56, w: 900, color: '#fff', dir: 'ltr' });
  }
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    popAt(ctx, t, S.solveT[0].t, W / 2, 920, (c) => {
      c.save(); c.translate(0, -300); c.scale(0.92, 0.92); scoreBarDraw(c, 250, 200); c.restore();
      he(c, 'שאלה 3 מתוך 8', 440, -120, { size: 38, w: 900, align: 'right' });
      he(c, '⭐ 2 · ⏱️ 3 שניות בבנק', -440, -120, { size: 38, w: 800, align: 'left', maxW: 480 });
      const left = clamp(1 - (t - ev.solveStart) / (ev.solveEnd - ev.solveStart) * 0.6);
      G.rrect(c, -440, -92, 880, 34, 17, { fill: '#e6e9f2', lw: 3, seed: 52, stroke: C.ink });
      c.fillStyle = C.purple; c.beginPath(); c.roundRect(-437, -89, Math.max(8, 874 * left), 28, 14); c.fill();
      card(c, -450, -30, 900, 150, { fill: '#fff', r: 34, seed: 53, shadow: 9, lw: 4.5 });
      he(c, 'כמה מעלות יש בזווית ישרה?', 0, 62, { size: 54, w: 900, maxW: 830 });
      [45, 90, 120, 180].forEach((n, i) => {
        const x = 225 - (i % 2) * 450, y = 190 + Math.floor(i / 2) * 120;
        card(c, x - 205, y - 48, 410, 96, { fill: '#fff', r: 26, seed: 55 + i, shadow: 6, lw: 4 });
        he(c, String(n), x, y + 22, { size: 58, w: 900, dir: 'ltr' });
      });
    }, { rot: -0.006, dur: 0.35, over: 1.3 });
    popAt(ctx, t, S.solveT[1].t, W / 2, 1420, (c) => {
      [['50:50', '2 ⭐', '#fff7e0', C.orange], ['חשיפה', '1 ⭐', '#fff7e0', C.orange], ['+5 שניות', '5 שניות מהבנק', '#e8f4ff', C.blue]].forEach(([a, b, f, bc], i) => {
        const x = 300 - i * 300;
        card(c, x - 138, -62, 276, 124, { fill: f, r: 26, seed: 60 + i, shadow: 7, lw: 4 });
        he(c, a, x, -4, { size: 42, w: 900, maxW: 250 }); he(c, b, x, 42, { size: 28, w: 700, color: C.muted, maxW: 250 });
      });
    }, { dur: 0.35, over: 1.3, rot: 0.006 });
    popAt(ctx, t, S.solvePills[0], W / 2, 1565, (c) => pill(c, 0, 0, '🛟 גלגלי הצלה לשאלה קשה', { size: 46, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, S.solvePills[1], W / 2, 1680, (c) => pill(c, 0, 0, 'שמונה שאלות בכל משחק', { size: 44, w: 900, bg: C.lilac, seed: 68, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. THE RULES (points, stars, time bank) =================
  const RULESX = [
    { big: '100 נקודות לתשובה נכונה', small: 'ועוד 50 למי שענה נכון ומהר יותר', color: C.blue, e: '✅' },
    { big: 'כוכב ⭐ בתוך 5 שניות', small: 'עניתם נכון מהר? הרווחתם כוכב', color: C.orange, e: '⭐' },
    { big: 'שניות מהיריב ⏱️', small: 'שניות הבנק קונות תוספת זמן', color: C.green, e: '⏱️' },
  ];
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    popAt(ctx, t, S.freshT[0].t, W / 2, 610, (c) => {
      card(c, -450, -62, 900, 124, { fill: '#e3f6ea', r: 32, seed: 61, shadow: 8, lw: 4 });
      he(c, '✅ נכון! +150 נקודות', 0, 18, { size: 56, w: 900, color: C.green, maxW: 840 });
    }, { dur: 0.3, over: 1.4, rot: -0.008 });
    ev.newTap.forEach((k, i) => {
      const B = RULESX[i];
      popAt(ctx, t, k, W / 2, 850 + i * 245, (c) => {
        card(c, -450, -100, 900, 200, { fill: '#fff', r: 32, seed: 62 + i, shadow: 10, lw: 4.5 });
        c.fillStyle = B.color; c.beginPath(); c.arc(375, 0, 56, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4.5; c.stroke();
        he(c, B.e, 375, 24, { size: 62, w: 400, dir: 'ltr' });
        he(c, B.big, 290, -4, { size: 52, w: 900, align: 'right', maxW: 640 });
        he(c, B.small, 290, 58, { size: 36, w: 600, align: 'right', color: C.muted, maxW: 640 });
      }, { dur: 0.3, over: 1.5, rot: [0.008, -0.008, 0.008][i] });
    });
    popAt(ctx, t, S.freshPills[0], W / 2, 1670, (c) => pill(c, 0, 0, 'מהר וגם נכון מנצח', { size: 48, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 5. THE GOLDEN QUESTION + END OF THE GAME =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, S.printT[0].t, W / 2, 600, (c) => { c.save(); c.rotate(0); card(c, -450, -70, 900, 140, { fill: '#fff4bb', r: 36, seed: 71, shadow: 9, lw: 4.5 }); he(c, '🏆 שאלת הזהב: נקודות כפולות', 0, 18, { size: 54, w: 900, maxW: 840 }); c.restore(); }, { dur: 0.35, over: 1.4, rot: -0.01 });
    popAt(ctx, t, S.printT[1].t, W / 2, 940, (c) => { c.save(); c.scale(0.92, 0.92); scoreBarDraw(c, 1050, 900); c.restore(); }, { dur: 0.35, over: 1.3, rot: 0.006 });
    popAt(ctx, t, S.printT[2].t, W / 2, 1240, (c) => he(c, '🏆 ניצחתם!', 0, 0, { size: 110, w: 900, color: C.green, maxW: SAFE.w }), { dur: 0.35, over: 1.8, rot: -0.02 });
    popAt(ctx, t, S.printT[3].t, W / 2, 1470, (c) => { pill(c, 0, -10, '🔁 דו-קרב חוזר', { size: 54, w: 900, bg: C.purple, fg: '#fff', padX: 70, seed: 72, h: 120 }); }, { dur: 0.3, over: 1.5, rot: 0.02 });
    const pr = t >= ev.printBtn ? 1 : 0; // (kept for the sound hit)
    if (pr) UI.tap(ctx, W / 2 + 40, 1465, t, ev.printBtn - 0.04, { color: 'rgba(20,22,45,0.7)', size: 120 });
    popAt(ctx, t, ev.tick, W / 2, 1650, (c) => pill(c, 0, 0, 'חידון לכל הכיתה בדף אחר', { size: 40, w: 900, bg: C.lilac, seed: 73, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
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
    he(ctx, 'דו-קרב בוגה: חידון אחד על אחד', W / 2, 840, { size: 50, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 935, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 1045, (c) => pill(c, 0, 0, 'ugabuga.co.il/duel', { size: 62, w: 600, bg: C.blue, fg: '#fff', padX: 50, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[4].t, W / 2, 1260, (c) => { card(c, -450, -82, 900, 164, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'כמה כלי שחמט', 0, -14, { size: 58, w: 900, color: '#fff', maxW: 840 }); he(c, 'יש לכל שחקן? ♟️', 0, 56, { size: 58, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    S.HOOK_OPTS.forEach((o, k) => popAt(ctx, t, L[4].t + 0.35 + k * 0.12, W / 2 + 330 - k * 220, 1440, (c) => pill(c, 0, 0, `${k + 1}  ⁦${o}⁩`, { size: 50, w: 900, bg: '#fff', padX: 24, seed: 194 + k, shadow: 5, dir: 'ltr' }), { rot: k % 2 ? 0.02 : -0.02, dur: 0.28 }));
    popAt(ctx, t, L[4].t + 0.95, W / 2, 1580, (c) => pill(c, 0, 0, 'כתבו מספר בתגובות 👇', { size: 56, w: 900, bg: C.yellow, padX: 44, seed: 199 }), { rot: -0.02, dur: 0.35 });
    he(ctx, 'בדף המשחקים של האתר', W / 2, 1700, { size: 40, w: 600, color: C.muted, alpha: UI.fadeIn(t, L[4].t + 1.2, 0.3) });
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
