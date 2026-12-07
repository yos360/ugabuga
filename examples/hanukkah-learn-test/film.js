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
  const HOOK_OPTIONS = ['יהודה', 'אלעזר', 'שמעון', 'יונתן']; // real question: HANUKKAH_TEST.mc[11], answer never shown
  function shotHook(ctx, t) {
    heroBg(ctx);
    for (let i = 0; i < 14; i++) { const x = 90 + U.hash(i * 3 + 1) * 900, y = 120 + U.hash(i * 3 + 2) * 1500, a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,191,63,${a + 0.1})`; ctx.beginPath(); ctx.arc(x, y, 4 + U.hash(i) * 5, 0, Math.PI * 2); ctx.fill(); }
    popAt(ctx, t, 0.05, W / 2, 285, (c) => pill(c, 0, 0, '🕎 שאלה מתוך המבחן על חנוכה', { size: 46, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12 }), { rot: -0.03, dur: 0.3 });
    popAt(ctx, t, ev.q1, W / 2, 470, (c) => he(c, 'איזה מבני מתתיהו', 0, 0, { size: 104, w: 900, maxW: SAFE.w }), { rot: -0.03 });
    popAt(ctx, t, ev.q1 + BEAT, W / 2, 615, (c) => he(c, 'נפל מתחת לפיל?', 0, 0, { size: 124, w: 900, color: C.red, maxW: SAFE.w }), { rot: 0.02 });
    S.hookDots.forEach((d, i) => popAt(ctx, t, d.t, W / 2, 790 + i * 135, (c) => optionRow(c, 0, 0, i + 1, HOOK_OPTIONS[i]), { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.006 : -0.006) }));
    const sp = clamp((t - ev.free) / 0.18);
    if (sp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(sp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(W / 2, 1350); ctx.rotate(-0.02); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sp * 2);
      pill(ctx, 0, 0, '⁦1, 2, 3⁩ או ⁦4⁩? כתבו בתגובות 👇', { size: 54, w: 900, bg: C.yellow, padX: 44, maxW: SAFE.w });
      ctx.restore();
    }
    mascot(ctx, W / 2, 1560 - (t > ev.q2 + 0.45 ? hop(t, 10) : 0), 300, t, ev.q2);
  }

  // topic cards of the hub (emoji + title), real titles
  const TOPIC_CARDS = [['📜', 'סיפור חנוכה בקצרה', C.yellow], ['🛡️', 'המכבים', '#e8f1ff'], ['👴', 'מתתיהו הכהן', '#e3f6ea'], ['🫙', 'נס פך השמן', '#fff0e0'], ['🕯️', 'איך מדליקים נרות חנוכה', C.lilac], ['🎲', 'הסביבון', C.blush]];
  function topicCard(ctx, cx, cy, i) {
    const [em, title, fill] = TOPIC_CARDS[i];
    card(ctx, cx - 225, cy - 115, 450, 230, { fill, r: 34, seed: 600 + i, shadow: 9, lw: 4.5 });
    he(ctx, em, cx, cy - 18, { size: 80, w: 700, dir: 'ltr' });
    he(ctx, title, cx, cy + 62, { size: 40, w: 900, maxW: 410 });
  }

  // ================= 1. THE SUMMARIES HUB =================
  function shotLevels(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    S.LEVELS.forEach((L, i) => popAt(ctx, t, L.t, W / 2 + (i % 2 ? -245 : 245), 690 + Math.floor(i / 2) * 270, (c) => topicCard(c, 0, 0, i), { dur: 0.3, over: 1.5, rot: (i % 2 ? 0.01 : -0.01) }));
    popAt(ctx, t, S.levelPills[0], W / 2, 1560, (c) => pill(c, 0, 0, 'לכיתות ג׳–ח׳, להורים ולמורות', { size: 46, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 2. ONE SUMMARY: "בקצרה" + chapters =================
  function shotThemes(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    popAt(ctx, t, S.THEMES[0].t, W / 2, 600, (c) => he(c, '🫙 נס פך השמן', 0, 0, { size: 84, w: 900, maxW: SAFE.w }), { dur: 0.3, over: 1.4 });
    popAt(ctx, t, S.THEMES[1].t, W / 2, 900, (c) => {
      card(c, -450, -215, 900, 430, { fill: '#fff8dc', r: 36, seed: 610, shadow: 10, lw: 4.5 });
      he(c, 'בקצרה', 430, -145, { size: 52, w: 900, align: 'right', color: C.orange });
      const ls = wrap(c, 'לפי התלמוד הבבלי, כשהמכבים נכנסו למקדש מצאו שהיוונים טימאו את כל השמן. נמצא רק פך אחד, חתום בחותם של הכוהן הגדול, ובו שמן ליום אחד.', 44, 800, 600, 5);
      ls.forEach((l, k) => he(c, l, 430, -70 + k * 62, { size: 44, w: 600, align: 'right', maxW: 810 }));
    }, { dur: 0.34, over: 1.3, rot: -0.006 });
    ['מאיפה הסיפור', 'למה דווקא שמן טהור', 'מה מזכיר לנו את הנס'].forEach((s, k) => popAt(ctx, t, S.THEMES[2 + k].t, W / 2, 1240 + k * 120, (c) => {
      card(c, -450, -48, 900, 96, { fill: '#fff', r: 30, seed: 620 + k, shadow: 7, lw: 4 });
      ctx.fillStyle = [C.blue, C.green, C.purple][k]; ctx.fillRect(432, -30, 8, 60);
      he(c, s, 405, 19, { size: 46, w: 900, align: 'right', maxW: 780 });
    }, { dur: 0.28, over: 1.5, rot: (k % 2 ? 0.006 : -0.006) }));
    popAt(ctx, t, S.themePills[0], W / 2, 1625, (c) => pill(c, 0, 0, 'על פי ספרי המקבים והתלמוד', { size: 44, w: 900, bg: C.yellow, seed: 66, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 3. KEY WORDS =================
  const WORDS = [['פך', 'כד קטן', C.blue], ['טמא', 'מה שאסור להשתמש בו במקדש', C.red], ['כוהן גדול', 'הכוהן הראשי של בית המקדש', C.green]];
  function shotSolve(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    WORDS.forEach(([w, m, col], i) => popAt(ctx, t, S.solveT[i].t, W / 2, 730 + i * 290, (c) => {
      card(c, -450, -115, 900, 230, { fill: '#fff', r: 36, seed: 630 + i, shadow: 10, lw: 4.5 });
      ctx.fillStyle = col; ctx.fillRect(430, -80, 12, 160);
      he(c, w, 400, -10, { size: 76, w: 900, align: 'right', maxW: 780 });
      he(c, m, 400, 68, { size: 48, w: 500, align: 'right', color: C.muted, maxW: 780 });
    }, { dur: 0.32, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, S.solvePills[0], W / 2, 1620, (c) => pill(c, 0, 0, 'ואחרי המילים באות שאלות', { size: 46, w: 900, bg: C.yellow, seed: 67, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 4. REVIEW QUESTIONS (details: think first, then tap to check) =================
  const REVIEW = [['איפה מופיע סיפור פך השמן?', ''], ['לכמה ימים הספיק השמן?', 'ליום אחד, אבל דלק שמונה ימים.'], ['מה מסמלות אותיות הסביבון?', '']];
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const open = t >= S.freshPills[0];
    const ys = [740, 1010, 1330], hs = [150, open ? 290 : 150, 150];
    REVIEW.forEach(([q, a], i) => popAt(ctx, t, ev.newTap[i], W / 2, ys[i], (c) => {
      const h = hs[i];
      card(c, -450, -h / 2, 900, h, { fill: i === 1 && open ? '#e3f6ea' : '#fff', r: 34, seed: 640 + i, shadow: 9, lw: 4.5 });
      he(c, `⁦${i + 1}⁩. ${q}`, 410, i === 1 && open ? -h / 2 + 88 : 17, { size: 48, w: 900, align: 'right', maxW: 820 });
      if (i === 1 && open) he(c, a, 410, 70, { size: 46, w: 600, align: 'right', color: C.green, maxW: 820, alpha: UI.fadeIn(t, S.freshPills[0] + 0.05, 0.2) });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    if (t >= S.freshPills[0] - 0.04) UI.tap(ctx, W / 2 - 200, ys[1] - 30, t, S.freshPills[0] - 0.04, { color: 'rgba(20,22,45,0.7)', size: 110 });
    popAt(ctx, t, S.freshT[0].t, W / 2, 590, (c) => he(c, 'חושבים על התשובה, ואז לוחצים', 0, 0, { size: 50, w: 800, maxW: SAFE.w, color: C.muted }), { dur: 0.3 });
    popAt(ctx, t, S.freshPills[1], W / 2, 1580, (c) => pill(c, 0, 0, 'בלי להציץ בתשובה 😉', { size: 46, w: 900, bg: C.yellow, seed: 91, maxW: SAFE.w }), { rot: -0.02 });
  }

  // ================= 5. THE TEST + ANSWER KEY (TestSheets: 15 MC x 4 = 60, order = 10, 3 open x 10 = 30) =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, S.printT[0].t, W / 2, 640, (c) => he(c, '📝 מבחן: סיפור חנוכה', 0, 0, { size: 78, w: 900, maxW: SAFE.w }), { dur: 0.32, over: 1.4 });
    const parts = [['חלק א׳', '⁦15⁩ שאלות אמריקאיות', '⁦60⁩ נקודות', C.blue], ['חלק ב׳', 'סידור אירועים לפי הסדר', '⁦10⁩ נקודות', C.green], ['חלק ג׳', '⁦3⁩ שאלות פתוחות', '⁦30⁩ נקודות', C.purple]];
    parts.forEach(([a, b, p, col], i) => popAt(ctx, t, S.printT[1 + i].t, W / 2, 830 + i * 200, (c) => {
      card(c, -450, -85, 900, 170, { fill: '#fff', r: 34, seed: 650 + i, shadow: 9, lw: 4.5 });
      ctx.fillStyle = col; ctx.fillRect(432, -60, 12, 120);
      he(c, a, 400, -15, { size: 44, w: 900, align: 'right', color: col });
      he(c, b, 400, 55, { size: 52, w: 800, align: 'right', maxW: 560 });
      he(c, p, -420, 40, { size: 46, w: 900, align: 'left', color: C.muted, maxW: 260 });
    }, { dur: 0.3, over: 1.4, rot: (i % 2 ? 0.008 : -0.008) }));
    popAt(ctx, t, ev.printBtn, W / 2, 1480, (c) => pill(c, 0, 0, '🖨️ מדפיסים עם המחוון', { size: 52, w: 900, bg: C.ink, fg: '#fff', padX: 70, seed: 55, h: 112, maxW: SAFE.w }), { rot: 0.01, dur: 0.3 });
    popAt(ctx, t, ev.tick, W / 2, 1620, (c) => pill(c, 0, 0, '45 דקות, לכיתות ג׳–ו׳', { size: 44, w: 900, bg: C.yellow, seed: 75, maxW: SAFE.w }), { rot: -0.02, dur: 0.28 });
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
    he(ctx, 'סיכומים ומבחן על חנוכה', W / 2, 840, { size: 52, w: 700, color: C.ink, alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[1].t, W / 2, 935, (c) => pill(c, 0, 0, 'חינם, בלי הרשמה', { size: 46, w: 900, bg: C.yellow, seed: 190 }), { rot: -0.03 });
    popAt(ctx, t, L[2].t, W / 2, 1045, (c) => pill(c, 0, 0, 'ugabuga.co.il/holidays/hanukkah/learn', { size: 42, w: 600, bg: C.blue, fg: '#fff', padX: 40, dir: 'ltr', fam: 'Fredoka', seed: 191, maxW: SAFE.w }));
    he(ctx, 'באזור חנוכה באתר', W / 2, 1150, { size: 38, w: 500, color: C.muted, alpha: UI.fadeIn(t, L[3].t, 0.25), maxW: SAFE.w });
    popAt(ctx, t, L[4].t, W / 2, 1360, (c) => { card(c, -450, -118, 900, 236, { fill: C.red, r: 40, seed: 192, shadow: 8, lw: 4.5 }); he(c, 'איזה מבני מתתיהו', 0, -26, { size: 62, w: 900, color: '#fff', maxW: 840 }); he(c, 'נפל מתחת לפיל?', 0, 62, { size: 66, w: 900, color: '#fff', maxW: 840 }); }, { rot: -0.015, dur: 0.35 });
    popAt(ctx, t, L[4].t + 0.7, W / 2, 1590, (c) => pill(c, 0, 0, '⁦1, 2, 3⁩ או ⁦4⁩? כתבו בתגובות 👇', { size: 52, w: 900, bg: C.yellow, padX: 44, seed: 199, maxW: SAFE.w }), { rot: -0.02, dur: 0.35 });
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
