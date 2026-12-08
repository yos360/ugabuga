// THE FILM (9:16) — "איזה מבני מתתיהו נפל מתחת לפיל?": /holidays/hanukkah/learn (summaries + test) in the site own look (paper + dot grid,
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
  // ================= the real page: /math/learning-stations (MathStations.jsx + data/mathStations.js) =================
  const BADGE = [C.blue, C.green, C.purple, C.orange];
  const rotation6 = (n) => Array.from({ length: n }, (_, round) => Array.from({ length: n }, (_, g) => (g + round) % n)); // same formula as the page
  function infoRow(ctx, cx, cy, n, label) {
    card(ctx, cx - 450, cy - 56, 900, 112, { fill: n === 3 ? C.yellow : '#fff', r: 36, seed: 500 + n, shadow: 8, lw: 4.5 });
    he(ctx, label, cx + 410, cy + 22, { size: 58, w: 800, align: 'right', maxW: 820 });
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 285, (c) => pill(c, 0, 0, '🧮 בעיה מכרטיס תחנה בחשבון', { size: 46, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'בגינה ⁦64⁩ פרחים,', 0, 0, { size: 112, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 615, (c) => he(c, 'כמה מהם צהובים?', 0, 0, { size: 124, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    const rows = ['🌷 בגינה: ⁦64⁩ פרחים', '🔴 אדומים: ⁦28⁩', '🟡 צהובים: השאר', '🧮 תחנה 6: בעיות מילוליות'];
    S.hookDots.forEach((d, i) => popAt(ctx, t, d.t, W / 2, 790 + i * 135, (c) => infoRow(c, 0, 0, i + 1, rows[i]), { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.006 : -0.006) }));
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1350); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, 'כמה צהובים? כתבו בתגובות 👇', { size: 54, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1560 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 300, t, ev.q2);
  }

  // ================= 1. THE FOUR TOPICS =================
  const TOPICS_4 = [['➕', 'חיבור וחיסור עד ⁦100⁩', C.yellow], ['✖️', 'כפל ראשון', '#e8f1ff'], ['🪙', 'כסף: שקלים ואגורות', '#e3f6ea'], ['🕒', 'שעון: שעות, חצאים ורבעים', '#fff0e0']];
  function topicCard(ctx, cx, cy, i) {
    const [em, title, fill] = TOPICS_4[i];
    card(ctx, cx - 225, cy - 125, 450, 250, { fill, r: 34, seed: 600 + i, shadow: 9, lw: 4.5 });
    he(ctx, em, cx, cy - 18, { size: 88, w: 700, dir: 'ltr' });
    he(ctx, title, cx, cy + 72, { size: 40, w: 900, maxW: 410 });
  }
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    S.LEVELS.slice(0, 4).forEach((L, i) => popAt(ctx, t, L.t, W / 2 + (i % 2 ? -245 : 245), 690 + Math.floor(i / 2) * 290, (c) => topicCard(c, 0, 0, i), { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.01 : -0.01) }));
    ['⁦6⁩ תחנות בכל נושא', '⁦4⁩ משימות בכל תחנה'].forEach((s, k) => popAt(ctx, t, S.LEVELS[4 + k].t, W / 2 + (k ? -245 : 245), 1330, (c) => pill(c, 0, 0, s, { size: 38, w: 900, bg: '#fff', seed: 70 + k, padX: 26, maxW: 440 }), { rot: k ? 0.02 : -0.02, dur: 0.3 }));
    popAt(ctx, t, S.levelPills[0], W / 2, 1560, (c) => pill(c, 0, 0, 'לכיתות ב׳–ג׳ ולחזרה בתחילת ד׳', { size: 46, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 2. ONE STATION CARD (multiply / skip: "קפיצות קבועות") =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 600, (c) => he(c, '🐸 קפיצות קבועות', 0, 0, { size: 90, w: 900, maxW: SAFE.w }), { dur: 0.3, over: 1.4 });
    popAt(ctx, t, S.THEMES[1].t, W / 2, 800, (c) => {
      card(c, -450, -115, 900, 230, { fill: '#fff8dc', r: 36, seed: 610, shadow: 10, lw: 4.5, });
      const ls = wrap(c, 'הצפרדע קופצת תמיד אותו מספר צעדים. המשיכו את הסדרה בשני מספרים.', 50, 810, 600, 3);
      ls.forEach((l, k) => he(c, l, 410, -25 + k * 66, { size: 50, w: 600, align: 'right', maxW: 820 }));
    }, { dur: 0.34, over: 1.3, rot: -0.006 });
    ['⁦4, 8, 12, ___, ___⁩', '⁦5, 10, 15, ___, ___⁩', '⁦3, 6, 9, ___, ___⁩'].forEach((s, k) => popAt(ctx, t, S.THEMES[2 + k].t, W / 2, 1060 + k * 150, (c) => {
      card(c, -450, -58, 900, 116, { fill: '#fff', r: 30, seed: 620 + k, shadow: 7, lw: 4 });
      ctx.fillStyle = [C.blue, C.green, C.purple][k]; ctx.fillRect(432, -38, 8, 76);
      he(c, ['א.', 'ב.', 'ג.'][k], 405, 22, { size: 56, w: 900, align: 'right', color: [C.blue, C.green, C.purple][k] });
      he(c, s, -40, 22, { size: 62, w: 800, dir: 'ltr', maxW: 700 });
    }, { dur: 0.28, over: 1.5, rot: (k % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.themePills[0], W / 2, 1600, (c) => pill(c, 0, 0, 'תחנה ⁦4⁩ מתוך ⁦6⁩ · כפל ראשון', { size: 44, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 3. THE ANSWER SHEET =================
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    popAt(ctx, t, S.solveT[0].t, W / 2, 690, (c) => {
      card(c, -450, -110, 900, 220, { fill: '#fff', r: 36, seed: 630, shadow: 10, lw: 4.5 });
      he(c, 'דף תשובות — כפל ראשון', 410, -28, { size: 58, w: 900, align: 'right', maxW: 820 });
      he(c, 'שם: ________ · קבוצה: ____', 410, 62, { size: 46, w: 500, align: 'right', color: C.muted, maxW: 820 });
    }, { dur: 0.32, over: 1.4, rot: -0.008 });
    [['⁦1⁩', '🍎', 'קבוצות שוות', C.blue], ['⁦2⁩', '🔁', 'מחיבור חוזר לכפל', C.green]].forEach(([n, em, name, col], i) => popAt(ctx, t, S.solveT[1 + i].t, W / 2, 1010 + i * 330, (c) => {
      card(c, -450, -140, 900, 280, { fill: '#fff', r: 36, seed: 640 + i, shadow: 10, lw: 4.5 });
      ctx.fillStyle = col; ctx.fillRect(432, -112, 12, 60);
      he(c, `תחנה ${n}: ${em} ${name}`, 405, -62, { size: 52, w: 900, align: 'right', maxW: 560 });
      he(c, 'עשיתי ✓', -420, -62, { size: 40, w: 600, align: 'left', color: C.muted });
      ['א.', 'ב.', 'ג.', 'ד.'].forEach((l, k) => { const gx = k < 2 ? 410 - k * 410 : 410 - (k - 2) * 410, gy = 30 + (k < 2 ? 0 : 90); he(c, l, gx, gy + 10, { size: 40, w: 900, align: 'right' }); G.line(c, [[gx - 54, gy + 14], [gx - 330, gy + 14]], { color: C.ink, lw: 3, seed: 20 + k + i * 5, amp: 0.8 }); });
    }, { dur: 0.32, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, S.solvePills[0], W / 2, 1620, (c) => pill(c, 0, 0, 'דף אחד לכל תלמיד', { size: 46, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. THE ROTATION TABLE (same formula as the page: group g, round r -> station (g + r) % n) =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const R = rotation6(6), cw = 118, rh = 104, x0 = 450, y0 = 620; // x0 = right edge of the group column
    popAt(ctx, t, S.freshT[0].t, W / 2, 0, (c) => {
      c.translate(-W / 2, 0);
      card(c, W / 2 - 450, y0 - 20, 900, 90 + 6 * rh + 24, { fill: '#fff', r: 30, seed: 650, shadow: 10, lw: 4.5 });
      he(c, 'קבוצה', W / 2 + 410, y0 + 48, { size: 38, w: 900, align: 'right', color: C.muted });
      for (let r = 0; r < 6; r++) he(c, `סבב ⁦${r + 1}⁩`, W / 2 + 280 - r * cw - 40, y0 + 48, { size: 36, w: 800, color: C.muted });
    }, { dur: 0.3, over: 1.2 });
    for (let g = 0; g < 6; g++) {
      const t0 = ev.newTap[Math.floor(g / 2)] + (g % 2) * 0.12;
      if (t < t0) continue;
      const a = UI.fadeIn(t, t0, 0.2), cy = y0 + 90 + g * rh + 50;
      ctx.save(); ctx.globalAlpha *= a;
      he(ctx, `⁦${g + 1}⁩`, W / 2 + 395, cy + 18, { size: 54, w: 900, align: 'right', color: BADGE[g % 4], dir: 'ltr' });
      for (let r = 0; r < 6; r++) {
        const st = R[r][g] + 1, cx = W / 2 + 280 - r * cw - 40;
        ctx.fillStyle = [C.blue, C.green, C.purple, C.orange, C.red, '#1fa3b8'][st - 1]; ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.stroke();
        he(ctx, String(st), cx, cy + 19, { size: 50, w: 900, color: '#fff', dir: 'ltr' });
      }
      ctx.restore();
    }
    popAt(ctx, t, S.freshPills[0], W / 2, 1470, (c) => pill(c, 0, 0, 'כל קבוצה עוברת בכל התחנות', { size: 46, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1610, (c) => pill(c, 0, 0, 'באות עוברים לתחנה הבאה', { size: 46, w: 900, bg: '#fff', seed: 92, maxW: SAFE.w }), { rot: 0.02 });
  }

  // ================= 5. WHAT TO PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const parts = [['🖨️ כרטיסי התחנות', 'עמוד אחד לכל תחנה', C.blue], ['📝 דף תשובות', 'אחד לכל תלמיד', C.green], ['🔄 טבלת סבב', 'לתלות על הלוח', C.purple], ['🔑 מפתח תשובות', 'למורה', C.orange]];
    parts.forEach(([a, b, col], i) => popAt(ctx, t, S.printT[i].t, W / 2, 660 + i * 190, (c) => {
      card(c, -450, -80, 900, 160, { fill: '#fff', r: 34, seed: 650 + i, shadow: 9, lw: 4.5 });
      ctx.fillStyle = col; ctx.fillRect(432, -56, 12, 112);
      he(c, a, 400, -8, { size: 58, w: 900, align: 'right', maxW: 800 });
      he(c, b, 400, 56, { size: 44, w: 500, align: 'right', color: C.muted, maxW: 800 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, ev.printBtn, W / 2, 1480, (c) => pill(c, 0, 0, '🖨️ מדפיסים והכיתה מתחילה', { size: 52, w: 900, bg: C.ink, fg: '#fff', padX: 70, seed: 55, h: 112, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, ev.tick, W / 2, 1620, (c) => pill(c, 0, 0, 'סבב שלם: כ־⁦50⁩ דקות', { size: 44, w: 900, bg: C.yellow, seed: 75, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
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
    he(ctx, 'תחנות למידה בחשבון לכיתות ב׳–ג׳', W / 2, 840, { size: 52, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 935, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 1045, (c) => pill(c, 0, 0, 'ugabuga.co.il/math/learning-stations', { size: 42, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w }));
    he(ctx, 'באזור החשבון באתר', W / 2, 1150, { size: 38, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[4].t, W / 2, 1360, (c) => { card(c, -450, -118, 900, 236, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'בגינה ⁦64⁩ פרחים: ⁦28⁩ אדומים', 0, -26, { size: 58, w: 900, color: '#fff', maxW: 840 }); he(c, 'כמה פרחים צהובים?', 0, 62, { size: 66, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1590, (c) => pill(c, 0, 0, 'כתבו מספר בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 44, seed: 199, maxW: SAFE.w }), { rot: -0.02, dur: 0.35 });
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
