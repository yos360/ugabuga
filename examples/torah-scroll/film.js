// THE FILM (9:16) — "ספר התורה": /learn/judaism/torah-scroll (what is written, the sofer, reading, quiz, worksheet) in the site own look. Pure function of t.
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
  // ================= the real page: /learn/judaism/torah-scroll (src/learn/subjects/data/judaism.js, lesson torah-scroll) =================
  const BADGE = [C.blue, C.green, C.purple, C.orange, C.red];
  const pixelBg = (ctx) => heroBg(ctx);

  // ================= HOOK (real quiz question of the lesson, options reshuffled, never marked) =================
  const OPTS = ['613', '22,000', '304,805', 'מיליון'];
  function shotHook(ctx, t) {
    pixelBg(ctx);
    popAt(ctx, t, 0.05, W / 2 + 150, 255, (c) => pill(c, 0, 0, '📜 ספר התורה', { size: 50, w: 900, bg: C.purple, fg: '#fff', padX: 44, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'כמה אותיות', 0, 0, { size: 110, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 625, (c) => he(c, 'יש בספר תורה?', 0, 0, { size: 110, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, ev.q1 + BEAT * 1.6, W / 2, 770, (c) => he(c, 'כתוב ביד, אות אחרי אות', 0, 0, { size: 56, w: 700, color: C.muted, maxW: SAFE.w }), { rot: -0.01 });
    S.hookDots.forEach((d, i) => popAt(ctx, t, d.t, W / 2 + 255 - (i % 2) * 510, 1040 + ((i / 2) | 0) * 250, (c) => {
      card(c, -235, -105, 470, 210, { fill: '#fff', r: 34, seed: 500 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = BADGE[i]; c.beginPath(); c.arc(180, -58, 36, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
      he(c, String(i + 1), 180, -35, { size: 44, w: 900, color: '#fff', dir: 'ltr' });
      he(c, OPTS[i], -20, 58, { size: 76, w: 900, maxW: 360, dir: i === 3 ? 'rtl' : 'ltr' });
    }, { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.01 : -0.01) }));
    const sp2 = clamp((t - ev.free) / 0.18);
    if (sp2 > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp2)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1610); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp2 * 2);
      pill(ctx, 0, 0, 'כתבו מספר בתגובות 👇', { size: 56, w: 900, bg: C.yellow, padX: 40 });
      ctx.restore();
    }
    mascot(ctx, W / 2 + 330, 1770 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 230, t, ev.q2);
  }

  function ideaCard(c, i, em, title, txt, col, h = 215) {
    card(c, -450, -h / 2, 900, h, { fill: i % 2 ? '#fffdf0' : '#fff', r: 32, seed: 800 + i, shadow: 9, lw: 4.5 });
    c.fillStyle = col; c.fillRect(432, -h / 2 + 26, 12, h - 52);
    he(c, em, -385, 26, { size: 84, w: 900 });
    he(c, title, 405, -h / 2 + 62, { size: 46, w: 900, align: 'right', maxW: 700 });
    const ls = wrap(c, txt, 36, 690, 600, 2);
    ls.forEach((l, k) => he(c, l, 405, -h / 2 + 118 + k * 46, { size: 36, w: 600, color: C.muted, align: 'right', maxW: 700 }));
  }

  // ================= 1. WHAT IS WRITTEN IN IT (section 1) =================
  const BOOKS = ['בראשית', 'שמות', 'ויקרא', 'במדבר', 'דברים'];
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    popAt(ctx, t, S.LEVELS[0].t - 0.1, W / 2, 575, (c) => pill(c, 0, 0, 'חמשת חומשי התורה', { size: 50, w: 900, bg: C.yellow, padX: 50, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    BOOKS.forEach((b, i) => popAt(ctx, t, S.LEVELS[i].t, W / 2, 735 + i * 160, (c) => {
      card(c, -450, -65, 900, 130, { fill: i % 2 ? '#fffdf0' : '#fff', r: 30, seed: 810 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = BADGE[i]; c.beginPath(); c.arc(375, 0, 40, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
      he(c, String(i + 1), 375, 18, { size: 50, w: 900, color: '#fff', dir: 'ltr' });
      he(c, b, 300, 22, { size: 62, w: 900, align: 'right', maxW: 560 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.LEVELS[5].t, W / 2 + 225, 1610, (c) => chip(c, 0, 0, 420, 110, 'אין ניקוד', { on: true, color: C.red, size: 48, seed: 70 }), { dur: 0.3, over: 1.4, rot: -0.01 });
    popAt(ctx, t, S.levelPills[0], W / 2 - 225, 1610, (c) => chip(c, 0, 0, 420, 110, 'רק אותיות', { on: false, size: 46, seed: 71 }), { dur: 0.3, over: 1.4, rot: 0.01 });
    popAt(ctx, t, S.levelPills[1], W / 2, 1780, (c) => pill(c, 0, 0, 'מבריאת העולם ועד מות משה', { size: 46, w: 900, bg: C.ink, fg: '#fff', seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 2. THE SOFER (section 2) =================
  const SOFER = [['📜', 'ספרי תורה', 'נכתבים ביד, כמעט שנה שלמה'], ['🙏', 'תפילין', 'כתובים על קלף ונכנסים לקופסה'], ['🚪', 'מזוזות', 'קלף קטן שמניחים בפתח הבית'], ['🪶', 'נוצה ודיו שחורה', 'על קלף, ובלי טעויות']];
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t - 0.15, W / 2, 575, (c) => pill(c, 0, 0, 'סת״ם = ספרי תורה, תפילין, מזוזות', { size: 44, w: 900, bg: C.yellow, padX: 40, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    SOFER.forEach(([em, ti, tx], i) => popAt(ctx, t, S.THEMES[i].t, W / 2, 790 + i * 240, (c) => ideaCard(c, i, em, ti, tx, BADGE[(i + 1) % 5]), { dur: 0.32, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.themePills[0], W / 2, 1790, (c) => pill(c, 0, 0, 'שנים של לימוד כדי לכתוב', { size: 50, w: 900, bg: C.ink, fg: '#fff', seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 3. READING IN THE SYNAGOGUE (section 3) =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    popAt(ctx, t, ev.solveStart - 0.9, W / 2, 575, (c) => pill(c, 0, 0, '🕍 קוראים בשבת', { size: 52, w: 900, bg: C.yellow, padX: 50, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    const R = [['📖', 'כל שבת פרשה אחת', 'פרשת השבוע'], ['🔢', 'מחולקת לפרשות', 'כל התורה במשך שנה'], ['👆', 'מצביעים במקל מיוחד', 'כדי לא לגעת בקלף']];
    R.forEach(([em, ti, tx], i) => popAt(ctx, t, S.solveT[i].t, W / 2, 800 + i * 215, (c) => {
      card(c, -450, -90, 900, 180, { fill: '#e8f4ff', r: 30, seed: 870 + i, shadow: 9, lw: 4.5 });
      he(c, em, -370, 28, { size: 84, w: 900 });
      he(c, ti, 410, -4, { size: 50, w: 900, align: 'right', maxW: 700 });
      he(c, tx, 410, 56, { size: 38, w: 600, align: 'right', color: C.muted, maxW: 700 });
    }, { dur: 0.32, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, ev.solveEnd, W / 2, 1530, (c) => {
      card(c, -450, -90, 900, 180, { fill: '#fff', r: 34, seed: 890, shadow: 9, lw: 4.5 });
      he(c, 'כמה פרשות יש? ❓', 0, -2, { size: 62, w: 900, maxW: 840 });
      he(c, 'התשובה בחידון באתר', 0, 62, { size: 42, w: 800, color: C.red, maxW: 840 });
    }, { dur: 0.3, over: 1.4, rot: 0.006 });
    popAt(ctx, t, S.solvePills[0], W / 2, 1740, (c) => pill(c, 0, 0, 'ובשמחת תורה מתחילים מחדש 💃', { size: 48, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. THE QUIZ (8 real questions; 3 shown without options marked) =================
  const QS = [['איך נקרא המקל שבו מצביעים על המילים?', '❓', C.blue], ['מה עושים עם ספר תורה ישן שאי אפשר לתקן?', '❓', C.green], ['למה בעל הקורא צריך להתכונן מראש?', '❓', C.purple]];
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    popAt(ctx, t, S.freshT[0].t, W / 2, 600, (c) => {
      card(c, -450, -70, 900, 140, { fill: '#fff4d6', r: 34, seed: 890, shadow: 9, lw: 4.5 });
      he(c, '✅ חידון של 8 שאלות', 0, 20, { size: 62, w: 900, maxW: 840 });
    }, { dur: 0.3, over: 1.4 });
    QS.forEach(([q, , col], i) => popAt(ctx, t, ev.newTap[i], W / 2, 860 + i * 250, (c) => {
      card(c, -450, -100, 900, 200, { fill: '#fff', r: 34, seed: 895 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = col; c.fillRect(432, -76, 12, 152);
      he(c, '❓', -370, 28, { size: 90, w: 900 });
      wrap(c, q, 50, 680, 900, 2).forEach((l, k, a) => he(c, l, 400, (a.length > 1 ? -8 : 20) + k * 60, { size: 50, w: 900, align: 'right', maxW: 700 }));
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, S.freshPills[0], W / 2, 1650, (c) => pill(c, 0, 0, 'כל תשובה עם הסבר', { size: 52, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1790, (c) => pill(c, 0, 0, 'לכיתות ג׳–ח׳', { size: 46, w: 900, bg: C.ink, fg: '#fff', seed: 92, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 5. WORKSHEET + DISCUSSION (real: "דף עבודה להדפסה", "שאלות לשיחה") =================
  const THINK = ['למה מקפידים לכתוב ספר תורה ביד גם היום?', 'מה דעתכם על הרעיון שהקריאה בתורה לעולם לא נגמרת?', 'איזה חפץ במשפחה שלכם שומרים עליו במיוחד, ולמה?'];
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, S.printT[0].t, W / 2, 575, (c) => pill(c, 0, 0, '🖨️ דף עבודה להדפסה', { size: 48, w: 900, bg: C.yellow, padX: 44, seed: 41, maxW: SAFE.w }), { rot: -0.015 });
    popAt(ctx, t, S.printT[1].t, W / 2, 700, (c) => he(c, '💬 שאלות לשיחה', 0, 0, { size: 52, w: 900, color: C.purple, maxW: SAFE.w }), { dur: 0.3 });
    THINK.forEach((q, i) => popAt(ctx, t, S.printT[i + 1].t + 0.05, W / 2, 880 + i * 240, (c) => {
      card(c, -450, -100, 900, 200, { fill: i % 2 ? '#fffdf0' : '#fff', r: 32, seed: 920 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = BADGE[(i + 2) % 5]; c.beginPath(); c.arc(375, 0, 40, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
      he(c, String(i + 1), 375, 18, { size: 50, w: 900, color: '#fff', dir: 'ltr' });
      wrap(c, q, 44, 620, 800, 2).forEach((l, k, a) => he(c, l, 305, (a.length > 1 ? -4 : 16) + k * 56, { size: 44, w: 800, align: 'right', maxW: 650 }));
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, ev.printBtn, W / 2, 1640, (c) => pill(c, 0, 0, '🖨️ להדפסה', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 80, seed: 55, h: 108, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, ev.tick, W / 2, 1745, (c) => pill(c, 0, 0, 'עם דף תשובות והסברים', { size: 46, w: 900, bg: C.yellow, seed: 75, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
    popAt(ctx, t, ev.tick + 0.4, W / 2, 1845, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 40, w: 900, bg: C.ink, fg: '#fff', seed: 76, padX: 28, maxW: SAFE.w }), { rot: 0.015, dur: 0.28 });
  }

  // ================= END =================
  function shotEnd(ctx, t) {
    pixelBg(ctx);
    const pa = UI.fadeIn(t, ev.logo, 0.3);
    ctx.save(); ctx.globalAlpha = 0.93 * pa; card(ctx, 60, 190, 960, 1500, { fill: C.paper, r: 56, seed: 188, shadow: 14, lw: 5 }); ctx.restore();
    mascot(ctx, W / 2, 400, 280, t, ev.logo);
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    he(ctx, 'עוגה בוגה', W / 2, 650 + (1 - wp) * 24, { size: 120, w: 900, alpha: wp });
    const L = S.endLines;
    he(ctx, 'שיעור על ספר התורה, עם חידון', W / 2, 730, { size: 52, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w - 80 });
    popAt(ctx, t, L[1].t, W / 2, 820, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 925, (c) => pill(c, 0, 0, 'ugabuga.co.il/learn/judaism', { size: 38, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w - 100 }));
    he(ctx, 'בעמוד ״יהדות ומסורת ישראל״ באתר', W / 2, 1020, { size: 36, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w - 60 });
    popAt(ctx, t, L[4].t, W / 2, 1260, (c) => { card(c, -420, -150, 840, 300, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'כמה אותיות', 0, -30, { size: 70, w: 900, color: '#fff', maxW: 780 }); he(c, 'יש בספר תורה? ❓', 0, 70, { size: 70, w: 900, color: '#fff', maxW: 780 }); }, { rot: -0.01, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1530, (c) => pill(c, 0, 0, 'כתבו מספר בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 44, seed: 199, maxW: SAFE.w - 40 }), { rot: -0.02, dur: 0.35 });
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
