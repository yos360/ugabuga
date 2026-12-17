// THE FILM (9:16) — "מה מציינים ב־17 בדצמבר?": /time-tunnel (today's game with hints, calendar of every date, facts with sources, Israel section, calendar facts) in the site own look (paper +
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
  // ================= the real page: /time-tunnel (src/pages/MaHayom.jsx + src/components/home/TodayGame.jsx + src/data/today-game/12.json) =================
  const BADGE = [C.blue, C.green, C.purple, C.orange, C.red];
  const pixelBg = (ctx) => heroBg(ctx);

  // ================= HOOK (real question of 12-17: type "day", clue + 4 options in the site order; the answer is never marked) =================
  const OPTS = ['יום הסוס', 'יום האחים רייט', 'יום הנינג׳ה', 'יום התעופה האזרחית'];
  function shotHook(ctx, t) {
    pixelBg(ctx);
    popAt(ctx, t, 0.05, W / 2 + 120, 255, (c) => pill(c, 0, 0, '⏳ מנהרת הזמן של בוגה', { size: 50, w: 900, bg: C.purple, fg: '#fff', padX: 44, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 440, (c) => he(c, 'ב־⁦17⁩ בדצמבר מציינים', 0, 0, { size: 84, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 575, (c) => he(c, 'שני אחים אמריקאים', 0, 0, { size: 96, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, ev.q1 + BEAT * 1.4, W / 2, 705, (c) => he(c, 'שהגשימו חלום עתיק', 0, 0, { size: 84, w: 900, maxW: SAFE.w }), { rot: -0.01 });
    popAt(ctx, t, ev.q1 + BEAT * 1.8, W / 2, 830, (c) => he(c, 'איזה יום זה?', 0, 0, { size: 96, w: 900, color: C.blue, maxW: SAFE.w }), { rot: 0.01 });
    S.hookDots.forEach((d, i) => popAt(ctx, t, d.t, W / 2 + 270 - (i % 2) * 540, 1040 + ((i / 2) | 0) * 190, (c) => {
      card(c, -245, -80, 490, 160, { fill: '#fff', r: 34, seed: 500 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = BADGE[i]; c.beginPath(); c.arc(190, 0, 34, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 3.5; c.stroke();
      he(c, String(i + 1), 190, 15, { size: 44, w: 900, color: '#fff', dir: 'ltr' });
      he(c, OPTS[i], 140, 17, { size: 42, w: 900, align: 'right', maxW: 360 });
    }, { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.01 : -0.01) }));
    const sp2 = clamp((t - ev.free) / 0.18);
    if (sp2 > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp2)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1480); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp2 * 2);
      pill(ctx, 0, 0, '⁦1, 2, 3⁩ או ⁦4⁩? כתבו בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 40, maxW: SAFE.w - 40 });
      ctx.restore();
    }
    mascot(ctx, W / 2 + 300, 1700 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 230, t, ev.q2);
  }

  // ================= 1. CLUE + HINTS (real: clue/hints of the 12-17 history question; 100 points, a hint costs 25) =================
  const HINTS = ['התרבות העתיקה חיה במקסיקו', 'האבן קשורה לספירת הימים והשנים', 'התרבות נקראת ״אצטקים״'];
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    popAt(ctx, t, S.LEVELS[0].t, W / 2, 690, (c) => {
      card(c, -450, -140, 900, 280, { fill: C.lilac, r: 34, seed: 800, shadow: 9, lw: 4.5 });
      he(c, '🗿', -380, -50, { size: 70, w: 900 });
      const ls = wrap(c, 'במרכז מקסיקו סיטי התגלתה אבן עגולה וענקית מתרבות עתיקה', 54, 760, 900, 3);
      ls.forEach((l, k) => he(c, l, 410, -20 + k * 72 - (ls.length - 1) * 30, { size: 54, w: 900, align: 'right', maxW: 760 }));
    }, { dur: 0.32, over: 1.4, rot: -0.006 });
    HINTS.forEach((h, i) => popAt(ctx, t, S.LEVELS[i + 1].t, W / 2, 930 + i * 150, (c) => {
      card(c, -450, -62, 900, 124, { fill: '#fffdf0', r: 28, seed: 810 + i, shadow: 7, lw: 4 });
      he(c, '💡', 395, 20, { size: 50, w: 900 });
      he(c, `רמז ⁦${i + 1}⁩: ${h}`, 335, 18, { size: 44, w: 800, align: 'right', maxW: 740 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.LEVELS[4].t, W / 2 + 225, 1440, (c) => chip(c, 0, 0, 420, 110, '⁦100⁩ נקודות', { on: true, color: C.green, size: 48, seed: 70 }), { dur: 0.3, over: 1.4, rot: -0.01 });
    popAt(ctx, t, S.LEVELS[5].t, W / 2 - 225, 1440, (c) => chip(c, 0, 0, 420, 110, 'רמז: ⁦−25⁩ נק׳', { on: false, size: 46, seed: 71 }), { dur: 0.3, over: 1.4, rot: 0.01 });
    popAt(ctx, t, S.levelPills[0], W / 2, 1590, (c) => pill(c, 0, 0, 'שאלות חדשות בכל יום', { size: 50, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.levelPills[1], W / 2, 1735, (c) => pill(c, 0, 0, 'אותן שאלות לכולם', { size: 52, w: 900, bg: C.ink, fg: '#fff', seed: 67, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 2. A CALENDAR OF EVERY DATE (real: month links + a page for each date, 366 incl. 29.2) =================
  const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 570, (c) => {
      MONTHS.slice(8).forEach((mn, i) => chip(c, 330 - i * 210, 0, 190, 84, mn, { on: i === 3, color: C.green, size: 36, seed: 20 + i }));
    }, { rot: -0.01 });
    const p1 = UI.pop(t, S.THEMES[1].t, 0.3, 1.3);
    if (p1 > 0) {
      ctx.save(); ctx.translate(W / 2, 960); ctx.scale(p1, p1);
      card(ctx, -450, -290, 900, 580, { fill: '#fff', r: 34, seed: 850, shadow: 9, lw: 4.5 });
      he(ctx, 'דצמבר', 410, -225, { size: 48, w: 900, align: 'right', color: C.muted });
      for (let d = 1; d <= 31; d++) {
        const col = (d - 1) % 7, row = ((d - 1) / 7) | 0, a = UI.pop(t, S.THEMES[1].t + 0.1 + d * 0.012, 0.22, 1.4);
        if (a <= 0) continue;
        const cx = 360 - col * 120, cy = -140 + row * 100;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(a, a);
        const cur = d === 17;
        G.rrect(ctx, -42, -38, 84, 76, 20, { fill: cur ? C.green : '#fffdf0', lw: cur ? 4 : 2.5, seed: 70 + d, stroke: cur ? C.ink : C.line });
        he(ctx, String(d), 0, 17, { size: 40, w: 900, color: cur ? '#fff' : C.ink, dir: 'ltr' });
        ctx.restore();
      }
      ctx.restore();
    }
    popAt(ctx, t, S.THEMES[2].t, W / 2, 1420, (c) => {
      card(c, -450, -100, 900, 200, { fill: C.yellow, r: 34, seed: 860, shadow: 9, lw: 4.5 });
      he(c, '🎂 יום ההולדת שלכם, של חבר,', 410, -22, { size: 48, w: 900, align: 'right', maxW: 820 });
      he(c, 'או סתם יום', 410, 48, { size: 48, w: 900, align: 'right', maxW: 820 });
    }, { dur: 0.32, over: 1.3, rot: -0.006 });
    popAt(ctx, t, S.THEMES[3].t, W / 2, 1600, (c) => {
      chip(c, 215, 0, 400, 100, '⁦366⁩ תאריכים', { on: true, color: C.purple, size: 46, seed: 70 });
      chip(c, -215, 0, 400, 100, 'דף לכל תאריך', { on: false, size: 46, seed: 71 });
    }, { dur: 0.3, over: 1.4, rot: 0.006 });
    popAt(ctx, t, S.themePills[0], W / 2, 1750, (c) => pill(c, 0, 0, 'ובו מה שקרה באותו יום', { size: 44, w: 900, bg: C.ink, fg: '#fff', seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 3. WHAT HAPPENED (real 21.12 entries: special day, event, birth) =================
  const FACTS = [['—', '🌅', 'מציינים את היום הקצר ביותר בשנה', C.green], ['1968', '🌙', 'אפולו 8 שוגרה – בני אדם יצאו לראשונה אל הירח', C.blue], ['1954', '🎾', 'נולד/ה: כריס אוורט, טניסאית', C.purple]];
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    popAt(ctx, t, ev.solveStart - 0.9, W / 2, 575, (c) => pill(c, 0, 0, '⏳ מה קרה ב־⁦21⁩ בדצמבר?', { size: 52, w: 900, bg: C.yellow, padX: 50, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    FACTS.forEach(([yr, em, txt, col], i) => popAt(ctx, t, S.solveT[i].t, W / 2, 800 + i * 280, (c) => {
      card(c, -450, -120, 900, 240, { fill: i === 1 ? C.lilac : '#fff', r: 34, seed: 870 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = col; c.fillRect(432, -92, 12, 184);
      const tw = Math.max(150, measure(c, yr === '—' ? 'כל שנה' : yr, 44, 900) + 50);
      pill(c, 330 - tw / 2 + 50, -62, yr === '—' ? 'כל שנה' : yr, { size: 44, w: 900, bg: col, fg: '#fff', padX: 25, seed: 120 + i, shadow: 4, h: 70, dir: yr === '—' ? 'rtl' : 'ltr' });
      he(c, em, -395, 20, { size: 78, w: 900 });
      const ls = wrap(c, txt, 46, 640, 800, 2);
      ls.forEach((l, k) => he(c, l, 410, 25 + k * 56, { size: 46, w: 800, align: 'right', maxW: 700 }));
    }, { dur: 0.32, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.solvePills[0], W / 2, 1700, (c) => pill(c, 0, 0, '📖 מקור לכל עובדה', { size: 54, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. ISRAEL AND THE JEWISH PEOPLE (real entries of TT_ISRAEL, each confirmed by two sources) =================
  const ISR = [['31 באוקטובר', '1917', '🐎', 'חיילים בריטים ואוסטרלים כבשו את באר שבע מידי העות׳מאנים, בהסתערות פרשים מפורסמת.'], ['31 באוקטובר', '1924', '📖', 'נולד הרב יהודה עמיטל, ראש ישיבת הר עציון ומייסד ישיבות ההסדר.'], ['30 באוקטובר', '1957', '🎻', 'נולד שלמה מינץ, כנר ישראלי שהופיע עם תזמורות גדולות ברחבי העולם.']];
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    popAt(ctx, t, S.freshT[0].t, W / 2, 600, (c) => {
      card(c, -450, -70, 900, 140, { fill: '#e6f7ec', r: 34, seed: 890, shadow: 9, lw: 4.5 });
      he(c, '🇮🇱 בישראל ובעם היהודי', 0, 20, { size: 58, w: 900, maxW: 840 });
    }, { dur: 0.3, over: 1.4 });
    ISR.forEach(([d, yr, em, txt], i) => popAt(ctx, t, ev.newTap[i], W / 2, 850 + i * 255, (c) => {
      card(c, -450, -112, 900, 224, { fill: '#fff', r: 34, seed: 895 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = C.purple; c.fillRect(432, -86, 12, 172);
      he(c, `${em} ${yr}`, 410, -52, { size: 46, w: 900, align: 'right', color: C.purple, dir: 'ltr' });
      he(c, d, -400, -52, { size: 34, w: 600, align: 'left', color: C.muted });
      const ls = wrap(c, txt, 40, 800, 700, 2);
      ls.forEach((l, k) => he(c, l, 410, 12 + k * 54, { size: 40, w: 700, align: 'right', maxW: 810 }));
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, S.freshPills[0], W / 2, 1650, (c) => pill(c, 0, 0, 'בלי ספוילרים למשחק', { size: 52, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1790, (c) => pill(c, 0, 0, 'שני מקורות לכל פריט', { size: 46, w: 900, bg: C.ink, fg: '#fff', seed: 92, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 5. THE DATE IN THE CALENDAR (real: day number of the year, days left, weekday + Hebrew date, season, holidays) =================
  const PARTS = [['1', 'היום ה־⁦351⁩ בשנה'], ['2', 'עוד ⁦14⁩ ימים עד סוף השנה'], ['3', 'באיזה יום בשבוע ומה התאריך העברי'], ['4', 'חגים ומועדים קרובים']];
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, S.printT[0].t - 0.0, W / 2, 575, (c) => pill(c, 0, 0, '📆 ⁦17⁩ בדצמבר בלוח השנה', { size: 46, w: 900, bg: C.yellow, padX: 44, seed: 41, maxW: SAFE.w }), { rot: -0.015 });
    PARTS.forEach(([n, txt], i) => popAt(ctx, t, S.printT[i].t + 0.05, W / 2, 745 + i * 165, (c) => {
      card(c, -450, -68, 900, 136, { fill: '#fffdf0', r: 30, seed: 910 + i, shadow: 9, lw: 4.5 });
      c.fillStyle = C.ink; c.beginPath(); c.arc(380 + 4, 4, 38, 0, Math.PI * 2); c.fill();
      c.fillStyle = BADGE[i]; c.beginPath(); c.arc(380, 0, 38, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
      he(c, n, 380, 18, { size: 52, w: 900, color: '#fff', dir: 'ltr' });
      he(c, txt, 320, 18, { size: 48, w: 900, align: 'right', maxW: 700 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, S.printT[4].t, W / 2, 1450, (c) => {
      card(c, -450, -85, 900, 170, { fill: C.lilac, r: 30, seed: 930, shadow: 9, lw: 4.5 });
      he(c, '🎂 נולדתם בתאריך הזה?', 0, -10, { size: 54, w: 900, maxW: 840 });
      he(c, 'גלו מי מפורסם נולד איתכם', 0, 56, { size: 42, w: 700, color: C.muted, maxW: 840 });
    }, { dur: 0.3, over: 1.4, rot: -0.006 });
    popAt(ctx, t, ev.printBtn, W / 2, 1625, (c) => pill(c, 0, 0, '→ אתמול ⁦ | ⁩ מחר ←', { size: 50, w: 900, bg: C.ink, fg: '#fff', padX: 70, seed: 55, h: 108, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, ev.tick, W / 2, 1770, (c) => pill(c, 0, 0, 'לכל ⁦366⁩ התאריכים', { size: 46, w: 900, bg: C.yellow, seed: 75, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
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
    he(ctx, 'מנהרת הזמן – מה קרה בתאריך הזה?', W / 2, 730, { size: 52, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w - 80 });
    popAt(ctx, t, L[1].t, W / 2, 820, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 925, (c) => pill(c, 0, 0, 'ugabuga.co.il/time-tunnel', { size: 38, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w - 100 }));
    he(ctx, 'בתפריט ״חידות, טריוויה ומשחקי שולחן״ באתר', W / 2, 1020, { size: 36, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w - 60 });
    popAt(ctx, t, L[4].t, W / 2, 1260, (c) => { card(c, -420, -150, 840, 300, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'מה מציינים ב־⁦17⁩ בדצמבר?', 0, -30, { size: 56, w: 900, color: '#fff', maxW: 780 }); he(c, '⁦1, 2, 3⁩ או ⁦4⁩?', 0, 78, { size: 88, w: 900, color: '#fff', maxW: 780 }); }, { rot: -0.015 });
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
