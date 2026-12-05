// THE FILM (9:16) — "איזה משחק זה?": the rainy-day movement games /ideas/what-to-do-rainy-day in the site own look (paper + dot grid,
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

  // ================= the real data: src/data/rainyMovementGames.js =================
  const AGES = [{ id: 'all', label: 'כל הגילים' }, { id: '3-5', label: 'גיל ⁦3–5⁩' }, { id: '6-8', label: 'גיל ⁦6–8⁩' }, { id: '9-12', label: 'גיל ⁦9–12⁩' }];
  const AGE6 = [
    { e: '🪞', t: 'המראה', time: '⁦10⁩ דקות' }, { e: '🌋', t: 'הרצפה היא לבה', time: '⁦15⁩ דקות' },
    { e: '🔢', t: 'סופרים וזזים', time: '⁦10⁩ דקות' }, { e: '⚽', t: 'ספורט בהילוך איטי', time: '⁦10⁩ דקות' },
    { e: '🧦', t: 'שומר האוצר', time: '⁦10–15⁩ דקות' },
  ];
  const LAVA = ['מפזרים כריות ומגבות על הרצפה כמו אבנים בנהר.', 'הרצפה היא לבה, ועוברים מצד אחד של החדר לשני רק על האבנים.', 'בכל סבב מוציאים אבן אחת.', 'לא קופצים מספה — רק מאבן לאבן על הרצפה.'];
  const NEEDS = [
    { e: '🪞', t: 'המראה', n: 'כלום', col: '#e3f6ea' }, { e: '🎵', t: 'פסלים מוזיקליים', n: 'מוזיקה מהטלפון', col: C.lilac },
    { e: '🎈', t: 'בלון באוויר', n: 'בלון', col: '#ffe3e8' }, { e: '🧦', t: 'שומר האוצר', n: 'גרב מגולגלת', col: C.yellow },
  ];
  const HOOK_OPTS = ['גשר ומנהרה', 'חיות בסלון', 'פסלים מוזיקליים']; // the right answer is never marked
  const SHEET = [['🚦', 'רמזור'], ['🐸', 'חיות בסלון'], ['🎵', 'פסלים מוזיקליים'], ['🎨', 'לגעת בצבע'], ['🌉', 'גשר ומנהרה'], ['🪞', 'המראה']];

  const gameRow = (ctx, y, e, title, right, { fill = '#fff', seed = 1, h = 110 } = {}) => {
    card(ctx, -450, y - h / 2, 900, h, { fill, r: 30, seed, shadow: 8, lw: 4.5 });
    he(ctx, e, 400, y + 20, { size: 56, w: 800, align: 'center' });
    he(ctx, title, 340, y + 18, { size: 50, w: 900, align: 'right', maxW: 520 });
    if (right) he(ctx, right, -420, y + 14, { size: 34, w: 700, color: C.muted, align: 'left', maxW: 300 });
  };

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 285, (c) => pill(c, 0, 0, '🌧️ משחקי תנועה ליום גשם', { size: 46, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'צפרדע קופצת, נחש זוחל,', 0, 0, { size: 88, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + 0.12, W / 2, 585, (c) => he(c, 'פיל צועד בכבדות', 0, 0, { size: 88, w: 900, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 760, (c) => he(c, 'איזה משחק זה?', 0, 0, { size: 132, w: 900, color: C.red, maxW: SAFE.w }), { rot: -0.02 });
    HOOK_OPTS.forEach((o, i) => popAt(ctx, t, S.hookDots[i].t, W / 2, 950 + i * 150, (c) => {
      card(c, -450, -62, 900, 124, { fill: '#fff', r: 34, seed: 310 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = [C.blue, C.green, C.purple][i]; c.beginPath(); c.arc(375, 0, 42, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
      he(c, String(i + 1), 375, 24, { size: 56, w: 900, color: '#fff', dir: 'ltr' });
      he(c, o, 310, 20, { size: 60, w: 900, align: 'right', maxW: 640 });
    }, { dur: 0.3, over: 1.4, rot: (i - 1) * 0.008 }));
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1450); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, 'כתבו מספר בתגובות 👇', { size: 56, w: 900, bg: C.yellow, padX: 44, maxW: SAFE.w });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1720 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 280, t, ev.q2);
  }

  // ================= 1. PICK AN AGE =================
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const tTap = S.LEVELS[1].t;
    AGES.forEach((a, i) => popAt(ctx, t, S.LEVELS[0].t + i * 0.1, W / 2 + (1.5 - i) * 225, 590, (c) => chip(c, 0, 0, 210, 100, a.label, { on: t > tTap && i === 2, color: C.blue, size: 38, seed: 20 + i }), { dur: 0.25, over: 1.6 }));
    if (t > tTap - 0.04) UI.tap(ctx, W / 2 + (1.5 - 2) * 225, 600, t, tTap - 0.04, { color: 'rgba(20,22,45,0.7)', size: 110 });
    AGE6.forEach((g, i) => popAt(ctx, t, tTap + 0.1 + i * 0.12, W / 2, 770 + i * 128, (c) => gameRow(c, 0, g.e, g.t, g.time, { seed: 330 + i }), { dur: 0.28, over: 1.3, rot: (i % 2 ? 0.004 : -0.004) }));
    popAt(ctx, t, S.LEVELS[2].t, W / 2, 1480, (c) => he(c, '15 משחקים, חמישה בכל גיל', 0, 0, { size: 52, w: 800, color: C.muted, maxW: SAFE.w }), { dur: 0.3, over: 1.3 });
    popAt(ctx, t, S.levelPills[0], W / 2, 1600, (c) => pill(c, 0, 0, 'בלי ריצה, מתאים לסלון', { size: 46, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 2. A CARD: the real lava game =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 890, (c) => {
      card(c, -450, -330, 900, 660, { fill: '#fff', r: 36, seed: 340, shadow: 11, lw: 5 });
      c.setLineDash([16, 12]); c.strokeStyle = C.line; c.lineWidth = 3; c.beginPath(); c.roundRect(-430, -310, 860, 620, 28); c.stroke(); c.setLineDash([]);
      he(c, '🌋 הרצפה היא לבה', 410, -230, { size: 68, w: 900, align: 'right', maxW: 820 });
      he(c, 'גיל ⁦6–8⁩ · ⁦15⁩ דקות · משתתפים: 1 ומעלה', 410, -165, { size: 34, w: 700, align: 'right', color: C.muted, maxW: 820 });
      he(c, 'צריך: כריות או מגבות', 410, -118, { size: 34, w: 700, align: 'right', color: C.muted, maxW: 820 });
    }, { dur: 0.34, over: 1.3, rot: -0.005 });
    let ty = 890 - 40;
    LAVA.forEach((s, i) => {
      const lines = wrap(ctx, s, 40, 800, 600, 3), a = UI.fadeIn(t, S.THEMES[i + 1].t, 0.2);
      lines.forEach((ln, k) => he(ctx, ln, W / 2 + 410, ty + k * 52, { size: 40, w: 600, align: 'right', alpha: a, maxW: 830 }));
      ty += lines.length * 52 + 14;
    });
    // the lava river with stepping stones (one stone is taken away each round)
    const ly = 1370;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(W / 2 - 450 + 6, ly - 70 + 9, 900, 150, 34); ctx.fill();
    G.rrect(ctx, W / 2 - 450, ly - 70, 900, 150, 34, { fill: '#ff8a3d', lw: 4.5, seed: 350, stroke: C.ink });
    for (let k = 0; k < 6; k++) {
      const gone = k === 3 && t > S.THEMES[3].t + 0.2;
      const p = UI.pop(t, S.THEMES[0].t + 0.2 + k * 0.06, 0.25, 1.5), sc = gone ? Math.max(0, 1 - (t - S.THEMES[3].t - 0.2) / 0.2) : p;
      if (sc <= 0) continue;
      ctx.save(); ctx.translate(W / 2 + 375 - k * 150, ly + 5 + Math.sin(t * 2 + k) * 3); ctx.scale(sc, sc);
      G.rrect(ctx, -52, -34, 104, 68, 30, { fill: k % 2 ? '#cfe3ff' : '#fff', lw: 4, seed: 360 + k, stroke: C.ink }); ctx.restore();
    }
    popAt(ctx, t, S.themePills[0], W / 2, 1560, (c) => pill(c, 0, 0, 'בכל סבב מוציאים אבן אחת', { size: 46, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.themePills[1], W / 2, 1680, (c) => pill(c, 0, 0, 'ככה זה נראה על כל כרטיס', { size: 40, w: 900, bg: C.lilac, seed: 67, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 3. WHAT YOU NEED (real "צריך:" lines) =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const times = [S.solveT[0].t, S.solveT[1].t, ev.solveStart, ev.solveEnd];
    NEEDS.forEach((g, i) => popAt(ctx, t, times[i], W / 2, 640 + i * 205, (c) => {
      card(c, -450, -88, 900, 176, { fill: g.col, r: 34, seed: 370 + i, shadow: 9, lw: 4.5 });
      he(c, g.e, 385, 24, { size: 70, w: 800, align: 'center' });
      he(c, g.t, 310, -4, { size: 56, w: 900, align: 'right', maxW: 650 });
      he(c, `צריך: ${g.n}`, 310, 52, { size: 42, w: 700, align: 'right', color: C.muted, maxW: 650 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.solvePills[0], W / 2, 1520, (c) => pill(c, 0, 0, 'משחקים בלי ריצה ובלי ציוד מיוחד', { size: 44, w: 900, bg: C.ink, fg: '#fff', padX: 44, seed: 55, h: 112, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, S.solvePills[1], W / 2, 1650, (c) => pill(c, 0, 0, 'ולא מעירים את השכנים', { size: 46, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. A WHOLE RAINY DAY (the article's own section titles) =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const BLOCKS = [
      { t: 'בוקר: תנועה בתוך הבית', s: '⁦15⁩ משחקים לפי גיל, עם כרטיסים', e: '🏃', col: '#e3f6ea' },
      { t: 'אמצע היום: פעילות ארוכה', s: 'ציד אוצרות מוכן בתוך הדירה', e: '🗺️', col: C.yellow },
      { t: 'משחקים רגועים ויצירה', s: 'טריוויה, חידות, פנטומימה ובינגו', e: '🧩', col: C.lilac },
    ];
    const times = [S.freshT[0].t, ev.newTap[1], ev.newTap[2]];
    BLOCKS.forEach((b, i) => popAt(ctx, t, times[i], W / 2, 680 + i * 280, (c) => {
      card(c, -450, -118, 900, 236, { fill: b.col, r: 36, seed: 380 + i, shadow: 10, lw: 4.5 });
      he(c, b.e, 380, 30, { size: 92, w: 800, align: 'center' });
      he(c, b.t, 310, -12, { size: 56, w: 900, align: 'right', maxW: 650 });
      he(c, b.s, 310, 62, { size: 42, w: 600, align: 'right', color: C.muted, maxW: 650 });
    }, { dur: 0.34, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.freshPills[0], W / 2, 1560, (c) => pill(c, 0, 0, 'ציד אוצרות: ⁦20–30⁩ דקות לילדים לבד', { size: 42, w: 900, bg: '#fff', seed: 91, h: 110, maxW: SAFE.w }), { rot: -0.015 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1680, (c) => pill(c, 0, 0, 'לבית, לכיתה ולצהרון', { size: 46, w: 900, bg: C.yellow, seed: 92, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 5. PRINT THE CARDS =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, S.printT[0].t, W / 2, 570, (c) => pill(c, 0, 0, '🖨️ הדפסת הכרטיסים', { size: 54, w: 900, bg: C.yellow, padX: 60, seed: 400, h: 112 }), { dur: 0.3, over: 1.4 });
    if (t >= ev.printBtn - 0.04) UI.tap(ctx, W / 2 + 60, 585, t, ev.printBtn - 0.04, { color: 'rgba(20,22,45,0.7)', size: 110 });
    const sp = ease.outCubic(clamp((t - (ev.printBtn + 0.1)) / 0.5));
    if (sp > 0) {
      ctx.save(); ctx.translate(W / 2, 960 + (1 - sp) * 500); ctx.rotate(-0.012); ctx.globalAlpha = clamp(sp * 2);
      card(ctx, -400, -300, 800, 600, { fill: '#fff', r: 18, seed: 410, shadow: 12, lw: 4.5 });
      SHEET.forEach((g, i) => {
        const col = i % 2, row = (i / 2) | 0, x = 380 - col * 385 - 365, y = -270 + row * 190;
        ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, 350, 168, 22); ctx.stroke(); ctx.setLineDash([]);
        he(ctx, g[0], x + 175, y + 74, { size: 62, w: 800, align: 'center' });
        he(ctx, g[1], x + 175, y + 138, { size: 38, w: 900, align: 'center', maxW: 310 });
      });
      if (t > ev.tick) checkMark(ctx, 392, -292, 46, clamp((t - ev.tick) / 0.35));
      ctx.restore();
    }
    popAt(ctx, t, S.printT[1].t, W / 2, 1380, (c) => pill(c, 0, 0, 'משעמם לי? שולפים כרטיס', { size: 50, w: 900, bg: C.ink, fg: '#fff', padX: 48, seed: 73, h: 118, maxW: SAFE.w }), { dur: 0.35, over: 1.5, rot: -0.01 });
    popAt(ctx, t, S.printT[2].t, W / 2, 1510, (c) => pill(c, 0, 0, 'מדפיסים לפי הגיל שבחרתם', { size: 44, w: 900, bg: '#fff0e0', padX: 48, seed: 72, maxW: SAFE.w }), { dur: 0.35, over: 1.3, rot: 0.01 });
    popAt(ctx, t, S.printT[3].t, W / 2, 1630, (c) => pill(c, 0, 0, 'זמן, משתתפים וציוד על כל כרטיס', { size: 40, w: 900, bg: C.lilac, padX: 44, seed: 74, h: 106, maxW: SAFE.w }), { dur: 0.3, over: 1.5, rot: -0.01 });
  }

  // ================= END =================
  function shotEnd(ctx, t) {
    heroBg(ctx);
    ctx.save(); ctx.translate(W / 2, 400); ctx.rotate((t - ev.logo) * 0.3); ctx.globalAlpha = 0.16 * UI.fadeIn(t, ev.logo, 0.3);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#ffbf3f' : '#7cc3ff'; const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 900, Math.sin(a0) * 900); ctx.lineTo(Math.cos(a1) * 900, Math.sin(a1) * 900); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    mascot(ctx, W / 2, 430, 300, t, ev.logo);
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    he(ctx, 'עוגה בוגה', W / 2, 700 + (1 - wp) * 24, { size: 120, w: 900, alpha: wp });
    const L = S.endLines;
    he(ctx, 'משחקי תנועה ליום גשם: לבית, לכיתה ולצהרון', W / 2, 775, { size: 42, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 865, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 44, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 975, (c) => pill(c, 0, 0, 'ugabuga.co.il/ideas/what-to-do-rainy-day', { size: 38, w: 600, bg: C.blue, fg: '#fff', padX: 36, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w }));
    he(ctx, 'בעמוד: מה עושים ביום גשום עם ילדים', W / 2, 1075, { size: 36, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[4].t, W / 2, 1290, (c) => { card(c, -450, -140, 900, 280, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'צפרדע קופצת, נחש זוחל, פיל צועד', 0, -44, { size: 52, w: 900, color: '#fff', maxW: 840 }); he(c, 'איזה משחק זה?', 0, 64, { size: 84, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    he(ctx, '⁦1⁩ גשר ומנהרה · ⁦2⁩ חיות בסלון · ⁦3⁩ פסלים מוזיקליים', W / 2, 1500, { size: 38, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[4].t + 0.3, 0.3), maxW: SAFE.w });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1610, (c) => pill(c, 0, 0, 'כתבו מספר בתגובות 👇', { size: 58, w: 900, bg: C.yellow, padX: 50, seed: 199, maxW: SAFE.w }), { rot: -0.02, dur: 0.35 });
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
