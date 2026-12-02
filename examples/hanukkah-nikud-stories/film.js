// THE FILM (9:16) — "כמה לביבות אכל יואב?": Hanukkah nikud stories (/booklets/hanukkah-nikud-stories-grade-1) in the site own look. Pure function of t.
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


  const BOX = (ctx, x, y, w, h, o) => card(ctx, x, y, w, h, o);
  // a chip (rounded pill) at center x,y with given fill
  function chip(ctx, cx, cy, w, h, s, { on = false, color = C.blue, size = 34, seed = 1 } = {}) {
    G.rrect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2, { fill: on ? color : '#fff', lw: on ? 4.5 : 3, seed, stroke: on ? C.ink : C.line });
    he(ctx, s, cx, cy + size * 0.36, { size, w: 800, color: on ? '#fff' : C.ink, maxW: w - 24 });
  }

  // the mascot (the owner's logo character); falls back to the old logo
  function mascot(ctx, cx, cy, d, t, t0) {
    popAt(ctx, t, t0, cx, cy, (c) => {
      c.rotate(Math.sin((t - t0) * 3) * 0.04);
      c.save(); c.shadowColor = 'rgba(20,22,45,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 12;
      if (IMG.logo) c.drawImage(IMG.logo, -d / 2, -d / 2, d, d);
      c.restore();
    }, { dur: 0.45, over: 1.8 });
  }



  // ---- helpers for this reel ----
  // a pointed story card: wraps the (nikud) text into lines, returns the card height
  function storyCard(c, cx, cy, text, { size = 46, w = 880, lines = 4, seed = 20, fill = '#fff' } = {}) {
    const ls = wrap(c, text, size, w - 70, 600, lines), lh = size * 1.7, h = ls.length * lh + 56;
    card(c, cx - w / 2, cy - h / 2, w, h, { fill, r: 30, seed, shadow: 10, lw: 4.5 });
    ls.forEach((ln, k) => he(c, ln, cx + w / 2 - 36, cy - h / 2 + 28 + lh * (k + 0.72), { size, w: 600, align: 'right', maxW: w - 72 }));
    return h;
  }
  // a hand-drawn red circle around an answer (progress p 0..1)
  function circleAround(c, cx, cy, rw, rh, p, seed = 7) {
    if (p <= 0) return;
    c.save(); c.strokeStyle = C.red; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath();
    const n = Math.floor(48 * clamp(p));
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / 44) * Math.PI * 2 * 1.04, k = 1 + 0.03 * Math.sin(i * 1.7 + seed); const x = cx + Math.cos(a) * rw * k, y = cy + Math.sin(a) * rh * k; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.restore();
  }
  function miniPage(c, kind, i) {
    card(c, -125, -175, 250, 350, { fill: '#fff', r: 12, seed: 90 + i, shadow: 9, lw: 4 });
    if (kind === 0) {
      he(c, '🕯️ נֵר רִאשׁוֹן', 0, -128, { size: 28, w: 900, color: '#1e3a8a', maxW: 220 });
      c.strokeStyle = '#111'; c.lineWidth = 2; c.strokeRect(-100, -104, 200, 84);
      for (let k = 0; k < 4; k++) { c.fillStyle = '#9aa5b5'; c.fillRect(-90 + k * 6, -92 + k * 18, 180 - k * 12, 6); }
      for (let k = 0; k < 3; k++) { c.strokeStyle = '#9aa5b5'; c.lineWidth = 2; for (let j = 0; j < 3; j++) { c.beginPath(); c.roundRect(-100 + j * 68, -4 + k * 38, 62, 24, 8); c.stroke(); } }
      c.fillStyle = '#111'; c.fillRect(-100, 112, 200, 3); c.fillRect(-100, 140, 200, 3);
    } else if (kind === 1) {
      he(c, 'דף תשובות', 0, -128, { size: 30, w: 900, color: '#1e3a8a', maxW: 220 });
      for (let k = 0; k < 6; k++) { const y = -96 + k * 46; c.fillStyle = '#bbb'; c.fillRect(-100, y, 200, 5); c.fillStyle = C.green; c.fillRect(-100, y + 14, 90 + (k % 3) * 25, 6); }
    } else {
      c.strokeStyle = C.orange; c.lineWidth = 6; c.strokeRect(-108, -158, 216, 316);
      he(c, '🏅', 0, -70, { size: 78, w: 800, dir: 'ltr' });
      he(c, 'תעודת סיום', 0, 0, { size: 34, w: 900, color: '#1e3a8a', maxW: 200 });
      c.fillStyle = '#bbb'; c.fillRect(-80, 34, 160, 5); c.fillRect(-60, 58, 120, 5);
      he(c, 'קורא/ת מצוין/ת!', 0, 128, { size: 22, w: 800, color: C.red, maxW: 200 });
    }
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 245, (c) => pill(c, 0, 0, '🕎 חנוכה בפתח: קוראים בניקוד', { size: 46, w: 900, bg: C.purple, fg: '#fff', padX: 44, seed: 12, maxW: SAFE.w }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 630, (c) => { storyCard(c, 0, 0, S.HOOK_STORY, { size: 50, lines: 5, seed: 21 }); }, { rot: -0.01, dur: 0.32, over: 1.5 });
    popAt(ctx, t, ev.q1 + BEAT * 2, W / 2, 965, (c) => he(c, S.HOOK_Q, 0, 0, { size: 78, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.012 });
    S.hookOpts.forEach((o) => {
      const x = 760 - o.i * 290;
      popAt(ctx, t, o.t, x, 1100, (c) => {
        card(c, -130, -52, 260, 104, { fill: '#fff', r: 28, seed: 25 + o.i, shadow: 8, lw: 4.5 });
        he(c, S.HOOK_OPTS[o.i], 0, 17, { size: 52, w: 800, maxW: 230 });
      }, { dur: 0.25, over: 1.6, rot: [-0.01, 0.012, -0.008][o.i] });
    });
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1245); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, 'כמה לביבות? כתבו בתגובות 👇', { size: 48, w: 900, bg: C.yellow, padX: 40, maxW: SAFE.w });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1480 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 380, t, ev.q2);
  }

  // ================= 1. PICK A STORY =================
  function shotAud(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const A = S.AUD, picked = t >= ev.pick, cols = [C.blue, C.red, C.green, C.orange, C.purple, '#00a6c8'];
    S.STORIES.forEach(([em, title], i) => {
      const on = i === S.PICK_STORY && picked, x = i % 2 === 0 ? 765 : 315, y = 610 + Math.floor(i / 2) * 205;
      popAt(ctx, t, A[i].t, x, y, (c) => {
        const pr = on ? 1 + 0.04 * pulse(t, ev.pick, 10) : 1; c.scale(pr, pr);
        card(c, -215, -88, 430, 176, { fill: on ? '#eef4ff' : '#fff', r: 28, seed: 30 + i, shadow: 8, lw: on ? 5.5 : 4.5 });
        he(c, em, 152, 22, { size: 70, w: 800, dir: 'ltr' });
        he(c, title, -40, 20, { size: 40, w: 800, align: 'center', color: cols[i], maxW: 200 });
        pill(c, 0, -52, '⁦' + (i + 1) + '⁩', { size: 24, w: 900, bg: cols[i], fg: '#fff', padX: 16, h: 36, seed: 70 + i, shadow: 3 });
      }, { dur: 0.25, over: 1.5, rot: [0.01, -0.01][i % 2] });
    });
    UI.tap(ctx, 315, 640, t, ev.pick, { color: 'rgba(34,107,215,0.8)', size: 120 });
    popAt(ctx, t, A[6].t, W / 2, 1290, (c) => {
      card(c, -440, -100, 880, 200, { fill: C.yellow, r: 28, seed: 37, shadow: 9, lw: 4.5 });
      he(c, 'כל סיפור הוא דף עבודה שלם', 400, -18, { size: 54, w: 900, align: 'right', maxW: 810 });
      he(c, 'אפשר להדפיס גם עמוד אחד', 400, 54, { size: 54, w: 900, align: 'right', color: C.red, maxW: 810 });
    }, { dur: 0.3, over: 1.4, rot: -0.006 });
    popAt(ctx, t, S.pills[0], W / 2, 1470, (c) => pill(c, 0, 0, 'הכול בניקוד מלא', { size: 46, w: 900, bg: C.lilac, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 2. READ WITH NIKUD =================
  function shotTopics(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const T0 = S.TOPICS;
    popAt(ctx, t, T0[0].t, W / 2, 680, (c) => { storyCard(c, 0, 0, S.STORY2.text, { size: 48, lines: 4, seed: 40 }); }, { dur: 0.3, over: 1.4, rot: -0.008 });
    UI.tap(ctx, 600, 700, t, ev.topic, { color: 'rgba(207,47,86,0.8)', size: 120 });
    S.MARKS.forEach(([mk, name, ex], i) => {
      popAt(ctx, t, T0[1].t + i * 0.09, 856 - i * 168, 1010, (c) => {
        card(c, -78, -88, 156, 176, { fill: '#fff', r: 22, seed: 50 + i, shadow: 6, lw: 4 });
        he(c, ex, 0, 18, { size: 66, w: 800, maxW: 130, color: [C.blue, C.red, C.green, C.orange, C.purple][i] });
        he(c, name, 0, 66, { size: 32, w: 800, maxW: 140 });
      }, { dur: 0.22, over: 1.6, rot: [-0.01, 0.01][i % 2] });
    });
    popAt(ctx, t, T0[2].t, W / 2, 1215, (c) => {
      card(c, -440, -62, 880, 124, { fill: C.yellow, r: 28, seed: 46, shadow: 8, lw: 4.5 });
      he(c, 'קוראים בקול, לאט,', 405, -8, { size: 46, w: 900, align: 'right', maxW: 820 });
      he(c, 'עם אצבע מתחת לכל מילה', 405, 46, { size: 46, w: 900, align: 'right', color: C.red, maxW: 820 });
    }, { dur: 0.3, over: 1.4, rot: 0.006 });
    popAt(ctx, t, ev.reasonCard, W / 2, 1385, (c) => pill(c, 0, 0, 'קוראים אות אחרי אות, ואז את כל המילה', { size: 40, w: 900, bg: C.lilac, seed: 48, maxW: SAFE.w, padX: 30 }), { rot: -0.015 });
    mascot(ctx, W / 2, 1535, 170, t, T0[3].t);
  }

  // ================= 3. QUESTIONS =================
  function shotModes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const M0 = S.MODES, Q = S.PROBLEM;
    popAt(ctx, t, M0[0].t, W / 2, 665, (c) => {
      card(c, -440, -160, 880, 320, { fill: '#fff', r: 28, seed: 50, shadow: 9, lw: 4.5 });
      he(c, '⁦1⁩. ' + Q.q, 405, -76, { size: 56, w: 900, align: 'right', maxW: 810 });
      Q.opts.forEach((o, i) => {
        const x = 285 - i * 285;
        G.rrect(c, x - 125, -10, 250, 100, 24, { fill: '#fff', lw: 3.5, seed: 52 + i, stroke: '#9aa5b5' });
        he(c, o, x, 58, { size: 48, w: 700, maxW: 220 });
      });
    }, { dur: 0.3, over: 1.4, rot: -0.008 });
    popAt(ctx, t, M0[1].t, W / 2, 940, (c) => pill(c, 0, 0, 'מקיפים את התשובה הנכונה', { size: 42, w: 900, bg: C.purple, fg: '#fff', padX: 44, seed: 54, maxW: SAFE.w }), { dur: 0.3, over: 1.6, rot: 0.01 });
    UI.tap(ctx, 1010 - 705 + 0, 700, t, ev.mode - 0.15, { color: 'rgba(207,47,86,0.8)', size: 110 });
    ctx.save(); ctx.translate(W / 2, 665); circleAround(ctx, 285 + 0, 40, 150, 70, (t - ev.mode) / 0.35, 3); ctx.restore();
    popAt(ctx, t, M0[2].t, W / 2, 1150, (c) => {
      card(c, -440, -125, 880, 250, { fill: '#fff', r: 28, seed: 56, shadow: 9, lw: 4.5 });
      he(c, '⁦4⁩. ' + Q.open, 405, -38, { size: 56, w: 900, align: 'right', maxW: 810 });
      c.fillStyle = C.ink; c.fillRect(-400, 30, 800, 4); c.fillRect(-400, 90, 800, 4);
      const wr = clamp((t - M0[3].t) / 0.5);
      if (wr > 0) { c.save(); c.beginPath(); c.rect(400 - 800 * wr, -10, 800 * wr, 90); c.clip(); he(c, 'חֲנֻכִּיָּה', 390, 14, { size: 62, w: 600, align: 'right', color: C.blue }); c.restore(); }
    }, { dur: 0.3, over: 1.4, rot: 0.006 });
    popAt(ctx, t, S.explainT, W / 2, 1345, (c) => pill(c, 0, 0, 'בסוף שואלים: מי? מה? כמה?', { size: 48, w: 900, bg: C.green, fg: '#fff', padX: 50, seed: 66 }), { rot: -0.015 });
    popAt(ctx, t, S.pills[2], W / 2, 1480, (c) => pill(c, 0, 0, 'שלוש שאלות לסמן, ושאלה אחת לכתוב', { size: 40, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w, padX: 30 }), { rot: 0.012 });
  }

  // ================= 4. HOLIDAY WORDS =================
  function shotPlay(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    popAt(ctx, t, T(8, 0.05), W / 2, 570, (c) => pill(c, 0, 0, '📖 עמוד ⁦2⁩ בחוברת: מילות החג', { size: 42, w: 900, bg: C.orange, fg: '#fff', padX: 44, seed: 83, maxW: SAFE.w }), { dur: 0.3, over: 1.6, rot: -0.01 });
    S.WORDS.forEach(([w, em], i) => {
      const row = Math.floor(i / 4), col = i % 4, t0 = (row ? S.ROWS[1].t : S.ROWS[0].t) + col * 0.07;
      popAt(ctx, t, t0, 825 - col * 215, 800 + row * 250, (c) => {
        card(c, -100, -112, 200, 224, { fill: '#fff', r: 24, seed: 90 + i, shadow: 7, lw: 4 });
        c.save(); c.setLineDash([10, 8]); c.strokeStyle = C.line; c.lineWidth = 3; c.beginPath(); c.roundRect(-88, -100, 176, 200, 18); c.stroke(); c.restore();
        he(c, em, 0, -22, { size: 74, w: 800, dir: 'ltr' });
        he(c, w, 0, 66, { size: 40, w: 800, maxW: 176 });
      }, { dur: 0.22, over: 1.6, rot: [-0.015, 0.012][(i + row) % 2] });
    });
    popAt(ctx, t, S.ROWS[2].t, W / 2, 1252, (c) => { card(c, -440, -62, 880, 124, { fill: C.yellow, r: 28, seed: 86, shadow: 8, lw: 4.5 }); he(c, 'בהן סימנים שעוד לא למדנו', 400, -6, { size: 50, w: 900, align: 'right', maxW: 810 }); he(c, 'שמונה מילים, כל אחת עם תמונה', 400, 46, { size: 40, w: 700, align: 'right', color: C.muted, maxW: 810 }); }, { dur: 0.25, over: 1.5, rot: 0.008 });
    popAt(ctx, t, ev.ans, W / 2, 1392, (c) => pill(c, 0, 0, 'קוראים יחד עם מבוגר 👨‍👧', { size: 50, w: 900, bg: C.green, fg: '#fff', padX: 52, seed: 84, maxW: SAFE.w }), { rot: -0.03, dur: 0.35 });
    popAt(ctx, t, S.pills[3], W / 2, 1520, (c) => pill(c, 0, 0, 'ועמוד מילה ותמונה: מותחים קו', { size: 42, w: 900, bg: C.lilac, seed: 68, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 5. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const I = S.sheetItems, labels = ['סיפור ושאלות', 'דף תשובות', 'תעודת סיום'];
    [0, 1, 2].forEach((i) => {
      popAt(ctx, t, I[i].t, 790 - i * 255, 800, (c) => { c.scale(0.9, 0.9); miniPage(c, i, i); }, { dur: 0.3, over: 1.5, rot: [-0.03, 0.02, -0.02][i] });
      popAt(ctx, t, I[i].t + 0.1, 790 - i * 255, 1005, (c) => he(c, labels[i], 0, 0, { size: 34, w: 800, maxW: 230, color: [C.blue, C.green, C.orange][i] }), { dur: 0.2 });
    });
    popAt(ctx, t, I[3].t, W / 2, 1150, (c) => {
      card(c, -440, -60, 880, 120, { fill: C.yellow, r: 28, seed: 110, shadow: 8, lw: 4.5 });
      he(c, '⁦11⁩ עמודים, ואפשר גם עמוד אחד לשיעור', 405, 16, { size: 46, w: 900, align: 'right', maxW: 830 });
    }, { dur: 0.3, over: 1.3, rot: 0.006 });
    popAt(ctx, t, I[4].t, W / 2, 1300, (c) => {
      card(c, -440, -66, 880, 132, { fill: '#e5f7ec', r: 28, seed: 112, shadow: 8, lw: 4.5 });
      he(c, '🖨️ שמירה כ־PDF או הדפסה', 405, -8, { size: 50, w: 900, align: 'right', color: C.green, maxW: 820 });
      he(c, 'מתאים גם לכיתה ב׳ ולתרגול נוסף', 405, 44, { size: 36, w: 700, align: 'right', color: '#3b3e5c', maxW: 820 });
    }, { dur: 0.3, over: 1.3, rot: -0.006 });
    popAt(ctx, t, ev.printBtn, W / 2, 1450, (c) => pill(c, 0, 0, 'חינם, להדפסה בבית ובכיתה', { size: 44, w: 900, bg: C.green, fg: '#fff', padX: 44, seed: 113, maxW: SAFE.w }), { rot: -0.03, dur: 0.35 });
  }

  // ================= END =================
  function shotEnd(ctx, t) {
    heroBg(ctx);
    ctx.save(); ctx.translate(W / 2, 440); ctx.rotate((t - ev.logo) * 0.3); ctx.globalAlpha = 0.16 * UI.fadeIn(t, ev.logo, 0.3);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ffbf3f' : '#7cc3ff'; const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 900, Math.sin(a0) * 900); ctx.lineTo(Math.cos(a1) * 900, Math.sin(a1) * 900); ctx.fill(); }
    ctx.restore();
    mascot(ctx, W / 2, 420, 340, t, ev.logo);
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    he(ctx, 'עוגה בוגה', W / 2, 700 + (1 - wp) * 24, { size: 130, w: 900, alpha: wp });
    const L = S.endLines;
    he(ctx, 'סיפורי חנוכה בניקוד לכיתה א׳', W / 2, 785, { size: 50, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 880, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 1000, (c) => pill(c, 0, 0, 'ugabuga.co.il', { size: 64, w: 600, bg: C.blue, fg: '#fff', padX: 50, dir: 'ltr', fam: 'Fredoka', seed: 191 }));
    popAt(ctx, t, L[4].t, W / 2, 1215, (c) => { card(c, -450, -105, 900, 210, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'כַּמָּה לְבִיבוֹת', 0, -22, { size: 66, w: 900, color: '#fff', maxW: 840 }); he(c, 'אָכַל יוֹאָב?', 0, 62, { size: 66, w: 900, color: '#fff', maxW: 840 }); }, { rot: 0.015, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.35, W / 2, 1410, (c) => pill(c, 0, 0, 'כתבו בתגובות 👇', { size: 50, w: 900, bg: C.yellow, padX: 44, seed: 193, maxW: SAFE.w }), { rot: -0.02, dur: 0.35 });
    confetti(ctx, t, ev.logo, W / 2, 600, { n: 36, seed: 9, spread: 1000 });
  }
  // ---------- the cut list ----------
  const SECTIONS = [
    { t0: 0, fn: shotHook },
    { t0: T(2), fn: shotAud },
    { t0: T(4), fn: shotTopics },
    { t0: T(6), fn: shotModes },
    { t0: T(8), fn: shotPlay },
    { t0: T(10), fn: shotPrint },
    { t0: T(12), fn: shotEnd },
  ];
  const SLIDE = 0.24;
  Studio.film({
    async init() {
      const L = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      IMG.boy = await L('img/home-detective-boy.png');
      IMG.girl = await L('img/home-schoolgirl.png');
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
