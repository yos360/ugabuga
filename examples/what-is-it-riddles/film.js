// THE FILM (9:16) — "מה זה?" (the snail riddle): the printable booklet /booklets/what-is-it-riddles in the site own look (paper + dot grid,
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

  // ================= helpers for the booklet pages =================
  const RIDDLE_REST = 'כשאני מפחד, אני נכנס פנימה ומתחבא. אין לי רגליים — אני זוחל על בטן רכה ומשאיר אחריי שביל מבריק.';
  const TITLES = ['ביום גשום', 'בשמי הלילה', 'בגינה אחרי הגשם', 'בקלמר', 'בפרדס', 'בין הפרחים', 'בחג האורים', 'לאט ובטוח', 'ברחוב', 'על הקיר'];
  // the booklet's own "example riddle" (page 2): words tagged with the clue group that gets underlined
  const EXAMPLE = [
    ['אני', 0], ['לבן', 1], ['וקר.', 1], ['אני', 0], ['נופל', 2], ['מהשמיים', 2], ['בחורף,', 2], ['ובארץ', 0], ['רואים', 0], ['אותי', 0], ['בעיקר', 0], ['על', 3], ['החרמון.', 3],
    ['ילדים', 0], ['בונים', 0], ['ממני', 0], ['איש', 3], ['עם', 0], ['אף', 0], ['של', 0], ['גזר.', 0], ['כשהשמש', 0], ['מחממת,', 0], ['אני', 0], ['נמס', 4], ['והופך', 0], ['למים.', 0],
  ];
  const QS = [
    ['איפה הבית שלי?', ['על הגב', 'מתחת לאדמה', 'על עץ'], 0],
    ['מתי אפשר לפגוש אותי בגינה?', ['בצהריים חמים', 'אחרי גשם', 'בשלג'], 1],
    ['מה ההפך של המילה ״לאט״?', ['בשקט', 'למטה', 'מהר'], 2],
  ];
  const ring = (ctx, cx, cy, w, h, p, color = C.red) => {
    if (p <= 0) return;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2 + 8, h / 2 + 8, -0.04, -Math.PI * 0.6, -Math.PI * 0.6 + Math.PI * 2.15 * clamp(p)); ctx.stroke(); ctx.restore();
  };
  const dashedFrame = (ctx, x, y, w, h, color = C.ink) => {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 5.5; ctx.setLineDash([24, 16]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 34); ctx.stroke(); ctx.restore();
  };
  const num = (ctx, cx, cy, n, color, r = 34) => {
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx + 3, cy + 4, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.stroke();
    he(ctx, String(n), cx, cy + r * 0.38, { size: r * 1.15, w: 900, color: '#fff', dir: 'ltr' });
  };

  // ================= HOOK: the real snail riddle =================
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 270, (c) => pill(c, 0, 0, '🔎 חידת ״מה זה?״', { size: 48, w: 900, bg: C.blue, fg: '#fff', padX: 44, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 450, (c) => he(c, 'אני הולך לאט מאוד', 0, 0, { size: 112, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 595, (c) => he(c, 'ואת הבית שלי', 0, 0, { size: 124, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, ev.q1 + BEAT * 1.5, W / 2, 735, (c) => he(c, 'אני סוחב על הגב', 0, 0, { size: 124, w: 900, color: C.red, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.hookDots[2].t, W / 2, 1010, (c) => {
      const lines = wrap(c, RIDDLE_REST, 46, 800, 600, 4), h = lines.length * 70 + 60;
      card(c, -450, -h / 2, 900, h, { fill: '#fff', r: 34, seed: 21, shadow: 10 });
      lines.forEach((l, i) => he(c, l, 410, -h / 2 + 76 + i * 70, { size: 46, w: 600, align: 'right', maxW: 820 }));
    }, { rot: -0.008, dur: 0.34, over: 1.4 });
    popAt(ctx, t, S.hookDots[3].t, W / 2, 1290, (c) => he(c, 'מה זה? 🤔', 0, 0, { size: 112, w: 900, color: C.purple, maxW: SAFE.w }), { dur: 0.3, over: 1.5, rot: -0.02 });
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1450); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, 'כתבו בתגובות 👇', { size: 56, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1720 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 290, t, ev.q2);
  }

  // ================= 1. TEN RIDDLES (the booklet's riddle pages) =================
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) {
      const idx = r * 2 + k, cx = W / 2 + (k === 0 ? 235 : -235), cy = 610 + r * 150;
      popAt(ctx, t, S.LEVELS[r].t + k * 0.12, cx, cy, (c) => {
        card(c, -215, -55, 430, 110, { fill: '#fff', r: 55, seed: 40 + idx, shadow: 7, lw: 4 });
        he(c, TITLES[idx], -48, 14, { size: 40, w: 800, maxW: 260 });
        num(c, 150, 0, idx + 1, [C.blue, C.green, C.red, C.purple, C.orange][r], 36);
      }, { dur: 0.28, over: 1.6, rot: (k ? 1 : -1) * 0.012 });
    }
    popAt(ctx, t, S.levelPills[0], W / 2, 1420, (c) => pill(c, 0, 0, 'דף עבודה שלם לכל חידה', { size: 48, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    img(ctx, IMG.girl, W / 2 - 300, 1900, 400, { alpha: UI.fadeIn(t, S.LEVELS[2].t, 0.3) });
    img(ctx, IMG.boy, W / 2 + 300, 1900, 400, { alpha: UI.fadeIn(t, S.LEVELS[3].t, 0.3) });
  }

  // ================= 2. MARK THE CLUES (the booklet's example riddle, underlined clues) =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 560, (c) => pill(c, 0, 0, 'נתרגל יחד: חידה לדוגמה', { size: 46, w: 900, bg: C.lilac, seed: 31, maxW: SAFE.w }), { dur: 0.3, rot: -0.01 });
    const size = 54, lh = 96, maxW = 800;
    // lay the words out right-to-left, greedy
    const sp = measure(ctx, ' ', size, 600), lines = [[]]; let used = 0;
    for (const [w, g] of EXAMPLE) {
      const ww = measure(ctx, w, size, 600);
      if (used + ww > maxW && lines[lines.length - 1].length) { lines.push([]); used = 0; }
      lines[lines.length - 1].push({ w, g, ww }); used += ww + sp;
    }
    const h = lines.length * lh + 70, cy = 640 + h / 2;
    popAt(ctx, t, S.THEMES[0].t + 0.1, W / 2, cy, (c) => {
      card(c, -450, -h / 2, 900, h, { fill: '#fff', r: 34, seed: 32, shadow: 10 });
      lines.forEach((ln, li) => {
        let x = 410; const y = -h / 2 + 90 + li * lh;
        ln.forEach((o) => {
          const k = o.g ? clamp((t - S.THEMES[o.g].t) / 0.28) : 0;
          if (k > 0) {
            const e = ease.outCubic(k);
            c.fillStyle = C.yellow; c.beginPath(); c.roundRect(x - o.ww * e - 6, y - 56, o.ww * e + 12, 74, 14); c.fill();
            G.line(c, [[x, y + 20], [x - o.ww * e, y + 22]], { color: C.red, lw: 7, seed: li * 9 + o.g, amp: 1 });
          }
          he(c, o.w, x, y, { size, w: 600, align: 'right' });
          x -= o.ww + sp;
        });
      });
    }, { rot: -0.006, dur: 0.34, over: 1.3 });
    popAt(ctx, t, S.themePills[0], W / 2 + 120, 1500, (c) => pill(c, 0, 0, 'אנחנו הבלשים 🔎', { size: 48, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.themePills[1], W / 2 + 120, 1640, (c) => pill(c, 0, 0, 'הרמזים מסומנים בקו', { size: 44, w: 900, bg: C.ink, fg: '#fff', padX: 44, seed: 67, maxW: SAFE.w }), { rot: 0.02 });
    img(ctx, IMG.boy, 230, 1900, 480, { alpha: UI.fadeIn(t, S.THEMES[2].t, 0.3) });
  }

  // ================= 3. THREE QUESTIONS (two on the text, one language) =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    QS.forEach(([q, opts, ans], i) => {
      const cy = 650 + i * 300, t0 = S.solveT[i].t;
      popAt(ctx, t, t0, W / 2, cy, (c) => {
        card(c, -450, -125, 900, 250, { fill: '#fff', r: 34, seed: 50 + i, shadow: 10 });
        he(c, q, 340, -48, { size: 48, w: 800, align: 'right', maxW: 700 });
        num(c, 390, -62, i + 1, [C.blue, C.green, C.red][i], 32);
        opts.forEach((o, k) => {
          const x = (1 - k) * 285;
          G.rrect(c, x - 130, 6, 260, 84, 42, { fill: '#fff', lw: 3.5, seed: 60 + i * 3 + k, stroke: '#9aa5b5' });
          he(c, o, x, 6 + 56, { size: 36, w: 700, maxW: 230 });
        });
      }, { dur: 0.32, over: 1.3, rot: i % 2 ? 0.006 : -0.006 });
      const tr = i === 0 ? ev.solveStart : i === 1 ? ev.solveEnd : null;
      if (tr !== null) ring(ctx, W / 2 + (1 - ans) * 285, cy + 48, 260, 84, (t - tr) / 0.35);
    });
    popAt(ctx, t, S.solvePills[0], W / 2, 1620, (c) => pill(c, 0, 0, 'מקיפים את התשובה הנכונה', { size: 46, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.solvePills[1], W / 2, 1760, (c) => pill(c, 0, 0, 'את השלישית השאירו לכם', { size: 44, w: 900, bg: C.ink, fg: '#fff', padX: 44, seed: 67, maxW: SAFE.w }), { rot: 0.02 });
  }

  // ================= 4. WRITE WHAT IT IS (first-letter hint) + DRAW IT =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    popAt(ctx, t, ev.newTap[0], W / 2, 650, (c) => {
      card(c, -450, -115, 900, 230, { fill: '#fff', r: 34, seed: 70, shadow: 10 });
      he(c, 'מה זה?', 400, -18, { size: 64, w: 900, align: 'right' });
      he(c, 'רמז: מתחיל באות', 130, -22, { size: 38, w: 700, align: 'right', color: C.muted });
      G.rrect(c, -300, -66, 76, 76, 14, { fill: '#fff', lw: 4.5, seed: 71, stroke: C.ink }); he(c, '❓', -262, -8, { size: 44 });
      G.line(c, [[-410, 72], [410, 74]], { color: C.ink, lw: 5, seed: 72, amp: 1 });
    }, { dur: 0.35, over: 1.4, rot: -0.008 });
    popAt(ctx, t, ev.newTap[1], W / 2, 1140, (c) => {
      he(c, 'מציירים את התשובה:', 450, -300, { size: 50, w: 800, align: 'right' });
      dashedFrame(c, -450, -250, 900, 500);
      he(c, '🖍️', 0, 40, { size: 150, alpha: 0.5 });
    }, { dur: 0.35, over: 1.3, rot: 0.006 });
    popAt(ctx, t, ev.newTap[2], W / 2 - 250, 1310, (c) => he(c, '✏️', 0, 0, { size: 150 }), { dur: 0.35, over: 1.8, rot: -0.3 });
    popAt(ctx, t, S.freshPills[0], W / 2 + 100, 1500, (c) => pill(c, 0, 0, 'מסגרת גדולה לציור', { size: 46, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2 + 60, 1640, (c) => pill(c, 0, 0, 'אפשר גם לענות בעל פה', { size: 44, w: 900, bg: C.ink, fg: '#fff', padX: 44, seed: 92, maxW: SAFE.w }), { rot: 0.02 });
    img(ctx, IMG.girl, 190, 1900, 440, { alpha: UI.fadeIn(t, ev.newTap[1], 0.3) });
  }

  // ================= 5. WRITE YOUR OWN RIDDLE (page 13: starters + a friend guesses) =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, ev.printBtn, W / 2, 610, (c) => { card(c, -450, -85, 900, 170, { fill: C.lilac, r: 34, seed: 80, shadow: 9 }); he(c, 'כותבים ארבעה רמזים,', 0, -2, { size: 52, w: 900, maxW: 840 }); he(c, 'בלי לכתוב את השם', 0, 64, { size: 52, w: 900, maxW: 840, color: C.red }); }, { dur: 0.35, over: 1.4, rot: -0.008 });
    const starters = ['אני…', 'יש לי…', 'אני עושה…', 'אפשר למצוא אותי…'];
    starters.forEach((s, i) => popAt(ctx, t, S.printT[i].t, W / 2, 830 + i * 135, (c) => {
      card(c, -450, -58, 900, 116, { fill: '#fff', r: 30, seed: 81 + i, shadow: 7, lw: 4 });
      he(c, s, 410, 14, { size: 46, w: 900, align: 'right' });
      const tw = measure(c, s, 46, 900);
      G.line(c, [[-400, 30], [410 - tw - 24, 32]], { color: C.ink, lw: 4.5, seed: 85 + i, amp: 1 });
    }, { dur: 0.28, over: 1.5, rot: (i % 2 ? 1 : -1) * 0.008 }));
    popAt(ctx, t, ev.tick, W / 2, 1450, (c) => {
      card(c, -450, -100, 900, 200, { fill: '#e3f6ea', r: 34, seed: 90, shadow: 9 });
      he(c, 'החבר/ה מנחש/ת — ניחש/ה נכון?', 0, -10, { size: 46, w: 800, maxW: 840 });
      he(c, '◯ כן     ◯ עוד לא', 0, 66, { size: 46, w: 800, maxW: 840 });
    }, { dur: 0.35, over: 1.4, rot: 0.008 });
    popAt(ctx, t, ev.chip, W / 2, 1680, (c) => pill(c, 0, 0, 'ובסוף: תעודת סיום 🏅', { size: 50, w: 900, bg: C.yellow, padX: 50, seed: 93, maxW: SAFE.w }), { rot: -0.02, dur: 0.3 });
    img(ctx, IMG.boy, 220, 1920, 330, { alpha: UI.fadeIn(t, ev.chip, 0.3) });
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
    he(ctx, 'חוברת חידות ״מה זה?״ להדפסה', W / 2, 840, { size: 48, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 935, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 1045, (c) => pill(c, 0, 0, 'ugabuga.co.il/booklets/what-is-it-riddles', { size: 46, w: 600, bg: C.blue, fg: '#fff', padX: 44, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w }));
    he(ctx, 'בעמוד חוברות העבודה של האתר', W / 2, 1150, { size: 38, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[4].t, W / 2, 1360, (c) => { card(c, -450, -118, 900, 236, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'הולך לאט, סוחב את הבית על הגב', 0, -26, { size: 56, w: 900, color: '#fff', maxW: 840 }); he(c, 'מה זה?', 0, 72, { size: 84, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1590, (c) => pill(c, 0, 0, 'כתבו בתגובות 👇', { size: 60, w: 900, bg: C.yellow, padX: 50, seed: 199 }), { rot: -0.02, dur: 0.35 });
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
      IMG.girl = await L('img/home-schoolgirl.png'); IMG.boy = await L('img/home-detective-boy.png');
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
