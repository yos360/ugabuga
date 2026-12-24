// THE FILM (9:16) — "חוברת לשולחן הילדים בחתונה": /wedding/kids-booklet in the site own look. Pure function of t.
// Real facts only (src/kidstable/he.js + engine.js); no caveman. The riddle answer is never shown.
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
  // ================= the real page: /wedding/kids-booklet (src/kidstable/*) =================
  const BADGE = [C.blue, C.green, C.purple, C.orange, C.red];
  const pixelBg = (ctx) => heroBg(ctx);

  // --- the booklet's own engine (src/kidstable/engine.js), so the grid and the maze are the real ones ---
  function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
  const seedOf = (tt) => [...String(tt)].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);
  function shuffle(list, r) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function search(words, letters, seed, size = 11) {
    const r = rng(seed), n = Math.max(size, ...words.map((w) => w.length));
    for (let t = 0; t < 300; t++) {
      const g = Array(n * n).fill(''), placed = [];
      for (const w of [...words].sort((a, b) => b.length - a.length)) {
        const opts = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dy, dx] of [[0, 1], [1, 0]]) {
          if (y + dy * (w.length - 1) >= n || x + dx * (w.length - 1) >= n) continue;
          const k = [...w].map((_, i) => (y + dy * i) * n + x + dx * i);
          if (k.every((c, i) => !g[c] || g[c] === w[i])) opts.push(k);
        }
        if (!opts.length) break;
        const k = opts[Math.floor(r() * opts.length)]; k.forEach((c, i) => { g[c] = w[i]; }); placed.push({ w, k });
      }
      if (placed.length === words.length) return { n, placed, grid: g.map((c) => c || letters[Math.floor(r() * letters.length)]) };
    }
    return null;
  }
  function maze(cols, rows, seed) {
    const r = rng(seed), D = [[0, -1, 2], [1, 0, 3], [0, 1, 0], [-1, 0, 1]], open = Array.from({ length: cols * rows }, () => [0, 0, 0, 0]), seen = new Set([0]), stack = [[0, 0]], from = new Map();
    while (stack.length) {
      const [x, y] = stack[stack.length - 1], o = shuffle([0, 1, 2, 3], r).find((d) => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < cols && b < rows && !seen.has(b * cols + a); });
      if (o === undefined) { stack.pop(); continue; }
      const a = x + D[o][0], b = y + D[o][1];
      open[y * cols + x][o] = 1; open[b * cols + a][D[o][2]] = 1; seen.add(b * cols + a); from.set(b * cols + a, y * cols + x); stack.push([a, b]);
    }
    const path = []; for (let k = cols * rows - 1; k !== undefined; k = from.get(k)) path.unshift(k);
    return { cols, rows, open, path };
  }
  const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת';
  const NAME1 = 'נועה', NAME2 = 'אורי', COUPLE = 'נועה ואורי';
  const SEARCH_WORDS = [NAME1, NAME2, 'שמחה', 'ריקוד', 'אהבה', 'זר'];
  const WS = search(SEARCH_WORDS, LETTERS, seedOf(`${NAME1}|${NAME2}|0`));
  const MZ = maze(13, 15, seedOf(`${NAME1}|${NAME2}|0`));

  // ================= HOOK: one real riddle of the booklet; the answer (4 letters) is never shown =================
  function shotHook(ctx, t) {
    pixelBg(ctx);
    popAt(ctx, t, 0.05, W / 2 + 80, 255, (c) => pill(c, 0, 0, '🖍️ חידה משולחן הילדים בחתונה', { size: 46, w: 900, bg: C.purple, fg: '#fff', padX: 44, seed: 12, maxW: SAFE.w }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'יש לי ארבעה עמודים וגג,', 0, 0, { size: 88, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT * 0.6, W / 2, 600, (c) => he(c, 'אבל אף אחד לא גר בי.', 0, 0, { size: 88, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    popAt(ctx, t, ev.q1 + BEAT * 1.6, W / 2, 770, (c) => he(c, 'מה אני? 🤔', 0, 0, { size: 100, w: 900, color: C.ink, maxW: SAFE.w }), { rot: -0.01 });
    S.hookDots.forEach((d, i) => popAt(ctx, t, d.t + 0.35, W / 2 + (1.5 - i) * 210, 1090, (c) => {
      card(c, -90, -105, 180, 210, { fill: '#fff', r: 30, seed: 500 + i, shadow: 9, lw: 4.5 });
      he(c, '?', 0, 28, { size: 100, w: 900, color: BADGE[i], dir: 'ltr' });
    }, { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.02 : -0.02) }));
    popAt(ctx, t, S.hookDots[3].t + 0.9, W / 2, 1290, (c) => he(c, 'תשובה של ארבע אותיות', 0, 0, { size: 46, w: 700, color: C.muted, maxW: SAFE.w }), { dur: 0.3 });
    const sp2 = clamp((t - ev.free) / 0.18);
    if (sp2 > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp2)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1560); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp2 * 2);
      pill(ctx, 0, 0, 'כתבו בתגובות 👇', { size: 60, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
    mascot(ctx, W / 2 + 330, 1770 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 230, t, ev.q2);
  }

  // ================= 1. THE FORM (real labels and placeholders of he.js) + the cover =================
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    popAt(ctx, t, S.LEVELS[0].t - 0.15, W / 2, 575, (c) => pill(c, 0, 0, '✍️ כותבים בטופס', { size: 48, w: 900, bg: C.yellow, padX: 50, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    const field = (c, x, w, lab, val, col, sd) => { card(c, x - w / 2, -62, w, 124, { fill: '#fff', r: 28, seed: sd, shadow: 8, lw: 4.5 }); he(c, lab, x + w / 2 - 24, -14, { size: 30, w: 600, align: 'right', color: C.muted, maxW: w - 40 }); he(c, val, x + w / 2 - 24, 36, { size: 52, w: 900, align: 'right', color: col, maxW: w - 40 }); };
    popAt(ctx, t, S.LEVELS[0].t, W / 2, 715, (c) => { field(c, 232, 436, 'שם אחד', NAME1, C.blue, 810); field(c, -232, 436, 'שם שני', NAME2, C.blue, 811); }, { dur: 0.3, over: 1.4, rot: -0.008 });
    popAt(ctx, t, S.LEVELS[1].t, W / 2, 855, (c) => field(c, 0, 900, 'תאריך או מקום (לא חובה)', '15 ביוני 2027', C.ink, 812), { dur: 0.3, over: 1.4, rot: 0.008 });
    popAt(ctx, t, S.LEVELS[2].t, W / 2, 995, (c) => field(c, 0, 900, 'שמות הילדים, שם בכל שורה (לא חובה)', 'איתמר · תמר', C.green, 813), { dur: 0.3, over: 1.4, rot: -0.008 });
    popAt(ctx, t, S.LEVELS[3].t, W / 2, 1380, (c) => {
      card(c, -400, -300, 800, 600, { fill: '#fff', r: 36, seed: 820, shadow: 12, lw: 5 });
      he(c, 'מתחתנים!', 0, -215, { size: 52, w: 800, color: C.muted });
      he(c, COUPLE, 0, -100, { size: 116, w: 900, color: C.ink, maxW: 720 });
      c.save(); c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.arc(-50, -5, 46, 0, 7); c.stroke(); c.beginPath(); c.arc(50, -5, 46, 0, 7); c.stroke(); c.restore();
      he(c, 'החוברת של שולחן הילדים', 0, 105, { size: 54, w: 900, color: C.purple, maxW: 720 });
    }, { dur: 0.36, over: 1.4, rot: 0.01 });
    popAt(ctx, t, S.LEVELS[4].t, W / 2, 1590, (c) => he(c, 'שמי: איתמר', 0, 0, { size: 46, w: 800, color: C.ink, maxW: 700 }), { dur: 0.3 });
    popAt(ctx, t, S.levelPills[0], W / 2, 1745, (c) => pill(c, 0, 0, 'כל ילד מקבל שער עם השם שלו', { size: 46, w: 900, bg: C.red, fg: '#fff', seed: 70, maxW: SAFE.w }), { dur: 0.3, over: 1.4, rot: -0.01 });
    popAt(ctx, t, S.levelPills[1], W / 2, 1850, (c) => he(c, 'השמות לא נשלחים לשום מקום', 0, 0, { size: 38, w: 700, color: C.muted, maxW: SAFE.w }), { dur: 0.28 });
  }

  // ================= 2. THE WORD SEARCH WITH THE COUPLE'S NAMES (the booklet's real search() output) =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t - 0.15, W / 2, 570, (c) => pill(c, 0, 0, '🔤 תפזורת עם השמות של הזוג', { size: 46, w: 900, bg: C.yellow, padX: 44, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    const n = WS.n, cs = 64, gw = n * cs, x0 = W / 2 + gw / 2, y0 = 650;
    popAt(ctx, t, S.THEMES[0].t, W / 2, y0 + gw / 2, (c) => {
      c.translate(-W / 2, -(y0 + gw / 2));
      card(c, W / 2 - gw / 2 - 18, y0 - 18, gw + 36, gw + 36, { fill: '#fff', r: 26, seed: 830, shadow: 10, lw: 5 });
      const hit = new Map();
      WS.placed.forEach((p) => { const on = (p.w === NAME1 && t >= S.THEMES[1].t) || (p.w === NAME2 && t >= S.THEMES[2].t); if (on) p.k.forEach((k) => hit.set(k, p.w === NAME1 ? C.yellow : '#ffd9e2')); });
      WS.grid.forEach((ch, i) => {
        const col = n - 1 - (i % n), row = (i / n) | 0, cx = W / 2 - gw / 2 + col * cs + cs / 2, cy = y0 + row * cs + cs / 2;
        if (hit.has(i)) { c.fillStyle = hit.get(i); c.beginPath(); c.roundRect(cx - cs / 2 + 3, cy - cs / 2 + 3, cs - 6, cs - 6, 14); c.fill(); }
        he(c, ch, cx, cy + 17, { size: 46, w: hit.has(i) ? 900 : 600, color: hit.has(i) ? C.ink : '#3b405f' });
      });
    }, { dur: 0.34, over: 1.25 });
    const words = SEARCH_WORDS.filter((_, i) => i !== 6);
    popAt(ctx, t, S.THEMES[0].t + 0.25, W / 2, 1450, (c) => words.forEach((w, i) => he(c, '☐ ' + w, 330 - (i % 3) * 330, (i / 3 | 0) * 80 - 20, { size: 46, w: 800, color: i < 2 ? C.red : C.ink, maxW: 300 })), { dur: 0.3 });
    popAt(ctx, t, S.themePills[0], W / 2, 1650, (c) => pill(c, 0, 0, 'מימין לשמאל או מלמעלה למטה', { size: 44, w: 900, bg: C.ink, fg: '#fff', seed: 66, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.themePills[1], W / 2, 1775, (c) => pill(c, 0, 0, 'ועוד תשבץ, בלי אותיות סופיות', { size: 44, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 3. THE MAZE "אבדו הטבעות!" (the booklet's real maze(13, 15)) =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const cols = MZ.cols, rows = MZ.rows, cs = 47, mw = cols * cs, mh = rows * cs, mx = W / 2 - mw / 2, my = 700;
    popAt(ctx, t, S.solveT[0].t - 0.15, W / 2, 565, (c) => he(c, 'הביאו את הטבעות אל ' + COUPLE, 0, 0, { size: 44, w: 800, color: C.ink, maxW: SAFE.w }), { dur: 0.3 });
    popAt(ctx, t, S.solveT[0].t, W / 2, my + mh / 2, (c) => {
      c.translate(-W / 2, -(my + mh / 2));
      card(c, mx - 22, my - 22, mw + 44, mh + 44, { fill: '#fff', r: 24, seed: 840, shadow: 10, lw: 5 });
      c.strokeStyle = C.ink; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const o = MZ.open[y * cols + x], a = mx + x * cs, b = my + y * cs, first = !x && !y, last = x === cols - 1 && y === rows - 1;
        if (!o[0] && !first) { c.moveTo(a, b); c.lineTo(a + cs, b); }
        if (!o[3]) { c.moveTo(a, b); c.lineTo(a, b + cs); }
        if (y === rows - 1 && !last) { c.moveTo(a, b + cs); c.lineTo(a + cs, b + cs); }
        if (x === cols - 1) { c.moveTo(a + cs, b); c.lineTo(a + cs, b + cs); }
      }
      c.stroke();
    }, { dur: 0.34, over: 1.2 });
    // the ring walks the way (just the page's task, drawn)
    const q = clamp((t - ev.solveStart) / (ev.solveEnd - ev.solveStart)), pos = q * (MZ.path.length - 1), i0 = Math.min(MZ.path.length - 2, Math.floor(pos)), f = pos - i0;
    const pt = (k) => [mx + (k % cols) * cs + cs / 2, my + Math.floor(k / cols) * cs + cs / 2];
    if (q > 0) {
      ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([2, 14]); ctx.beginPath();
      for (let i = 0; i <= i0; i++) { const [px, py] = pt(MZ.path[i]); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      const [ax, ay] = pt(MZ.path[i0]), [bx, by] = pt(MZ.path[i0 + 1]), rx = lerp(ax, bx, f), ry = lerp(ay, by, f); ctx.lineTo(rx, ry); ctx.stroke(); ctx.restore();
      he(ctx, '💍', rx, ry + 18, { size: 44, w: 900, dir: 'ltr' });
    }
    popAt(ctx, t, S.solveT[1].t, mx + 20, my - 46, (c) => he(c, '💍 מתחילים כאן', 0, 0, { size: 34, w: 700, color: C.muted, align: 'left' }), { dur: 0.28 });
    if (q >= 1) popAt(ctx, t, ev.solveEnd, mx + mw - 90, my + mh + 62, (c) => he(c, 'הגענו 💞', 0, 0, { size: 38, w: 800, color: C.red }), { dur: 0.3 });
    popAt(ctx, t, S.solvePills[0], W / 2, 1650, (c) => pill(c, 0, 0, 'מוצאים את הדרך, ומגיעים', { size: 46, w: 900, bg: C.red, fg: '#fff', seed: 67, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.solvePills[1], W / 2, 1775, (c) => pill(c, 0, 0, '🎲 מבוך אחר בכל פעם', { size: 44, w: 900, bg: C.yellow, seed: 68, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 4. WEDDING DETECTIVES (real hunt items of he.js; the boxes stay empty) =================
  const HUNT = [['💃', 'מישהי שרוקדת בלי נעליים'], ['🌸', 'פרח ורוד'], ['👔', 'עניבה מצחיקה'], ['👓', 'מישהו עם משקפיים אדומים'], ['👵', 'סבתא של אחד מבני הזוג'], ['🧦', 'גרביים צבעוניים']];
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    popAt(ctx, t, S.freshT[0].t, W / 2, 570, (c) => pill(c, 0, 0, '🔍 מסמנים כל מה שמצאתם', { size: 46, w: 900, bg: C.yellow, padX: 44, seed: 40, maxW: SAFE.w }), { rot: -0.015 });
    HUNT.forEach(([em, x], i) => popAt(ctx, t, ev.newTap[i], W / 2, 740 + i * 150, (c) => {
      card(c, -450, -60, 900, 120, { fill: i % 2 ? '#fffdf0' : '#fff', r: 30, seed: 895 + i, shadow: 8, lw: 4.5 });
      he(c, em, 385, 24, { size: 66, w: 900 });
      he(c, x, 330, 18, { size: 46, w: 800, align: 'right', maxW: 560 });
      c.strokeStyle = C.ink; c.lineWidth = 4.5; c.beginPath(); c.roundRect(-410, -30, 60, 60, 12); c.stroke();
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.freshPills[0], W / 2, 1700, (c) => pill(c, 0, 0, 'לילדים בערך מגיל 4 עד 11', { size: 46, w: 900, bg: C.purple, fg: '#fff', seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1815, (c) => pill(c, 0, 0, 'ועוד חידות: קוראים בקול', { size: 44, w: 900, bg: C.ink, fg: '#fff', seed: 92, maxW: SAFE.w }), { rot: 0.015 });
  }

  // ================= 5. THE PAGES + PRINT (real page names and the real button label for 2 kids, 10 pages) =================
  const PAGES = ['שער', 'עוגה לצביעה', 'תשבץ', 'תפזורת עם השמות', 'מבוך', 'בלשי החתונה', 'חידות', 'ציור מסיבה', 'משחק לשניים', 'ציור וברכה לזוג'];
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, S.printT[0].t - 0.05, W / 2, 570, (c) => pill(c, 0, 0, 'מה יהיה בחוברת?', { size: 48, w: 900, bg: C.yellow, padX: 50, seed: 41, maxW: SAFE.w }), { rot: -0.015 });
    for (let r = 0; r < 5; r++) popAt(ctx, t, S.printT[r].t + 0.05, W / 2, 705 + r * 100, (c) => {
      [0, 1].forEach((k) => { const idx = r * 2 + k; chip(c, 232 - k * 464, 0, 440, 82, '✓ ' + PAGES[idx], { on: true, color: BADGE[idx % 5], size: 34, seed: 930 + idx }); });
    }, { dur: 0.3, over: 1.4, rot: (r % 2 ? 0.006 : -0.006) });
    popAt(ctx, t, ev.chip, W / 2, 1290, (c) => he(c, 'הכול בשחור־לבן, כדי לחסוך דיו', 0, 0, { size: 42, w: 800, color: C.muted, maxW: SAFE.w }), { dur: 0.28 });
    popAt(ctx, t, ev.printBtn, W / 2, 1450, (c) => pill(c, 0, 0, '🖨️ 2 חוברות · 21 דפים', { size: 56, w: 900, bg: C.blue, fg: '#fff', padX: 64, seed: 55, h: 116, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, ev.tick, W / 2, 1610, (c) => pill(c, 0, 0, 'ודף פתרונות למבוגרים', { size: 46, w: 900, bg: C.yellow, seed: 75, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
    popAt(ctx, t, ev.tick + 0.4, W / 2, 1740, (c) => pill(c, 0, 0, 'בחינם', { size: 44, w: 900, bg: C.ink, fg: '#fff', seed: 76, padX: 40, maxW: SAFE.w }), { rot: 0.015, dur: 0.28 });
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
    he(ctx, 'חוברת לשולחן הילדים בחתונה', W / 2, 730, { size: 52, w: 800, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w - 80 });
    popAt(ctx, t, L[1].t, W / 2, 820, (c) => pill(c, 0, 0, 'בחינם, בשחור־לבן', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 925, (c) => pill(c, 0, 0, 'ugabuga.co.il/wedding/kids-booklet', { size: 34, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w - 100 }));
    he(ctx, 'בתפריט ״מתכננים מסיבה״ באתר', W / 2, 1020, { size: 36, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w - 60 });
    popAt(ctx, t, L[4].t, W / 2, 1260, (c) => { card(c, -420, -150, 840, 300, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'ארבעה עמודים וגג,', 0, -40, { size: 66, w: 900, color: '#fff', maxW: 780 }); he(c, 'ואף אחד לא גר בי. מה אני? ❓', 0, 60, { size: 62, w: 900, color: '#fff', maxW: 780 }); }, { rot: -0.01, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1530, (c) => pill(c, 0, 0, 'כתבו בתגובות 👇', { size: 56, w: 900, bg: C.yellow, padX: 44, seed: 199, maxW: SAFE.w - 40 }), { rot: -0.02, dur: 0.35 });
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
