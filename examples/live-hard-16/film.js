// THE FILM (9:16) — BUGA LIVE, HARD: the live-quiz opening, then four hard questions (true/false and four
// answers, alternating) with a running clock. Look from live-quiz.css: navy stage, purple B! orb, ▲◆●■.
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




  const L = { navy: '#111633', purple: '#6338e6', cyan: '#28d8e6', pink: '#ff4f91', yellow: '#ffd84c', bg: '#f7f8ff' };
  const ANS = [['#d9385d', '▲'], ['#2777df', '◆'], ['#e79b13', '●'], ['#258a55', '■']];
  function stage(ctx) {
    ctx.drawImage(Studio.cache('stage', (x) => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ece2f8'); g.addColorStop(0.5, '#f9edf3'); g.addColorStop(1, '#fbf1d2');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }, { variants: 1 }), 0, 0, W, H);
  }
  function lightBg(ctx) {
    ctx.drawImage(Studio.cache('light', (x) => {
      x.fillStyle = L.bg; x.fillRect(0, 0, W, H);
      for (const [cx, cy, r, c] of [[130, 100, 480, 'rgba(217,250,255,1)'], [980, 170, 480, 'rgba(238,229,255,1)']]) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(247,248,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    }, { variants: 1 }), 0, 0, W, H);
  }
  function orb(ctx, cx, cy, s) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.09);
    ctx.fillStyle = 'rgba(99,56,230,0.35)'; ctx.beginPath(); ctx.roundRect(-s / 2 + 6, -s / 2 + 18, s, s, s * 0.34); ctx.fill();
    const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, L.purple); g.addColorStop(1, '#8b5cff');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.34); ctx.fill();
    he(ctx, 'B!', 0, s * 0.17, { size: s * 0.48, w: 700, color: '#fff', dir: 'ltr', fam: 'Fredoka' });
    ctx.restore();
  }
  function gradText(ctx, s, x, y, size, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = fontOf(size, 900); ctx.direction = 'rtl'; ctx.textAlign = 'center';
    const w = ctx.measureText(s).width, g = ctx.createLinearGradient(x + w / 2, 0, x - w / 2, 0);
    g.addColorStop(0, '#6338e6'); g.addColorStop(0.5, '#9b3fd8'); g.addColorStop(1, '#e0357f');
    ctx.fillStyle = g; ctx.fillText(s, x, y); ctx.restore();
  }
  // step header; dark=true on the navy stage
  function header(ctx, t, f, dark) {
    popAt(ctx, t, f.t, RIGHT - 52, 318, (c) => {
      c.fillStyle = dark ? 'rgba(0,0,0,0.5)' : C.ink; c.beginPath(); c.arc(5, 7, 52, 0, Math.PI * 2); c.fill();
      c.fillStyle = f.color; c.beginPath(); c.arc(0, 0, 52, 0, Math.PI * 2); c.fill();
      he(c, String(f.n), 0, 22, { size: 64, w: 900, color: '#fff', dir: 'ltr' });
    });
    const a = UI.fadeIn(t, f.t + 0.06, 0.2), dx = (1 - ease.outCubic(UI.fadeIn(t, f.t + 0.06, 0.35))) * -40;
    he(ctx, f.title, RIGHT - 126 + dx, 345, { size: 72, w: 900, align: 'right', alpha: a, maxW: SAFE.w - 130, color: dark ? '#fff' : L.navy });
    he(ctx, f.sub, RIGHT, 428, { size: 38, w: 500, color: dark ? '#b9bde0' : C.muted, align: 'right', alpha: UI.fadeIn(t, f.t + 0.2, 0.25), maxW: SAFE.w });
    const u = ease.outCubic(UI.fadeIn(t, f.t + 0.15, 0.4));
    if (u > 0) { const x1 = RIGHT - 126, len = Math.min(measure(ctx, f.title, 72, 900), SAFE.w - 130) * u; G.line(ctx, [[x1, 366], [x1 - len, 370]], { color: f.color, lw: 9, seed: f.n * 3, amp: 1.2 }); }
  }
  function softCard(ctx, x, y, w, h, { fill = '#fff', r = 24, shadow = 'rgba(46,52,80,0.12)', stroke = '#e2e4f4' } = {}) {
    ctx.fillStyle = shadow; ctx.beginPath(); ctx.roundRect(x, y + 8, w, h, r); ctx.fill();
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
  }


  // word-wrap Hebrew into lines no wider than maxW
  function wrap(ctx, s, size, w, maxW) {
    const words = s.split(' '), lines = [];
    let cur = '';
    for (const wd of words) { const nx = cur ? cur + ' ' + wd : wd; if (cur && measure(ctx, nx, size, w) > maxW) { lines.push(cur); cur = wd; } else cur = nx; }
    if (cur) lines.push(cur);
    return lines;
  }

  // the two site kids watching from the bottom corners
  function kids(ctx, t, t0) {
    const gp = ease.outBack(clamp((t - t0 - 0.3) / 0.45), 1.5);
    if (gp <= 0) return;
    img(ctx, IMG.boy, 150, 1790 + (1 - gp) * 300 - hop(t, 10), 250, { rot: -0.04 });
    img(ctx, IMG.girl, 930, 1790 + (1 - gp) * 300 - hop(t + 0.1, 10), 250, { rot: 0.04 });
  }

  // ================= HOOK (the Buga Live opening) =================
  function shotHook(ctx, t) {
    stage(ctx);
    popAt(ctx, t, ev.orb, W / 2, 470, (c) => orb(c, 0, 0, 230), { dur: 0.4, over: 2 });
    const tp = UI.pop(t, ev.title, 0.35, 1.8);
    if (tp > 0) { ctx.save(); ctx.translate(W / 2, 760); ctx.scale(tp, tp); gradText(ctx, 'בוגה לייב', 0, 0, 200); ctx.restore(); }
    popAt(ctx, t, ev.ask, W / 2, 868, (c) => pill(c, 0, 0, '🔥 רמה מאתגרת #16', { size: 46, w: 900, bg: L.yellow, seed: 4, shadow: 0 }), { rot: -0.03 });
    he(ctx, 'מה המרחק של הקפה אחת', W / 2, 978, { size: 60, w: 900, color: L.navy, alpha: UI.fadeIn(t, ev.orb, 0.2), maxW: SAFE.w });
    he(ctx, 'במסלול אתלטיקה תקני חיצוני? בלי לבדוק בגוגל!', W / 2, 1034, { size: 40, w: 800, color: L.purple, alpha: UI.fadeIn(t, ev.sub, 0.2), maxW: SAFE.w });
    S.pills.forEach((p) => popAt(ctx, t, p.t, W / 2, 1100 + p.i * 95, (c) => pill(c, 0, 0, p.s, { size: 36, w: 800, bg: '#fff', seed: 5 + p.i, shadow: 0 }), { rot: [-0.03, 0.03, -0.02][p.i] }));
    const gp = ease.outBack(clamp((t - ev.title) / 0.45), 1.5);
    if (gp > 0) { img(ctx, IMG.boy, 170, 1600 + (1 - gp) * 420 - hop(t, 12), 330, { rot: -0.04 }); img(ctx, IMG.girl, 900, 1600 + (1 - gp) * 420 - hop(t + 0.1, 12), 330, { rot: 0.04 }); }
  }

  // ================= QUESTIONS =================
  function shotQuestion(Q) {
    return function (ctx, t) {
      stage(ctx);
      const rev = !Q.open && t >= Q.reveal, tf = Q.kind === 'tf';
      // top row: "question n of 4" + the kind chip (right), the clock (left)
      he(ctx, `שאלה ${Q.n + 1} מתוך 4`, W / 2 + SAFE.w / 2, 330, { size: 50, w: 900, color: L.navy, align: 'right', alpha: UI.fadeIn(t, Q.t0, 0.2) });
      popAt(ctx, t, Q.t0 + 0.12, W / 2 + SAFE.w / 2 - 150, 410, (c) => pill(c, 0, 0, tf ? '✅ נכון או לא נכון?' : '🔢 ארבע תשובות', { size: 32, w: 800, bg: Q.color, fg: '#fff', seed: 30 + Q.n, shadow: 0, padX: 26 }));
      // progress dots
      for (let k = 0; k < 4; k++) { ctx.fillStyle = k < Q.n ? '#3ddc84' : k === Q.n ? Q.color : 'rgba(17,22,51,0.15)'; ctx.beginPath(); ctx.arc(W / 2 - SAFE.w / 2 + 200 + k * 44, 410, k === Q.n ? 14 : 11, 0, Math.PI * 2); ctx.fill(); }
      // the clock
      const ticks = Q.ticks.filter((x) => t >= x).length;
      const secs = (rev || (Q.open && t >= Q.reveal)) ? 0 : Math.max(0, S.SECONDS - ticks);
      const tp = ticks ? pulse(t, Q.ticks[ticks - 1], 10) : 0;
      ctx.save(); ctx.translate(W / 2 - SAFE.w / 2 + 70, 345); ctx.scale(1 + 0.1 * tp, 1 + 0.1 * tp);
      ctx.strokeStyle = 'rgba(17,22,51,0.12)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = secs <= 4 ? L.pink : L.cyan; ctx.beginPath(); ctx.arc(0, 0, 56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (secs / S.SECONDS)); ctx.stroke();
      he(ctx, String(secs), 0, 20, { size: 54, w: 900, color: L.navy, dir: 'ltr' }); ctx.restore();
      // the question card
      const size = wrap(ctx, Q.text, 58, 900, SAFE.w - 90).length > 2 ? 52 : 58, lines = wrap(ctx, Q.text, size, 900, SAFE.w - 90), lh = size * 1.22, ch = lines.length * lh + 80;
      popAt(ctx, t, Q.qIn, W / 2, 720, (c) => {
        c.fillStyle = 'rgba(46,52,80,0.12)'; c.beginPath(); c.roundRect(-SAFE.w / 2, -ch / 2 + 8, SAFE.w, ch, 28); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-SAFE.w / 2, -ch / 2, SAFE.w, ch, 28); c.fill(); c.strokeStyle = '#e2e4f4'; c.lineWidth = 2.5; c.stroke();
        lines.forEach((ln, i) => he(c, ln, 0, -((lines.length - 1) * lh) / 2 + i * lh + size * 0.36, { size, w: 900, color: L.navy, maxW: SAFE.w - 60 }));
      }, { dur: 0.3, over: 1.6 });
      // the answers
      Q.answers.forEach((ans, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = W / 2 + (col ? -231 : 231), y = tf ? 1120 : 1010 + row * 215, hh = tf ? 340 : 190;
        const ok = i === Q.correct;
        popAt(ctx, t, Q.ansIn[i], x, y, (c) => {
          const s = rev && ok ? 1 + 0.07 * pulse(t, Q.reveal, 8) : 1; c.scale(s, s);
          c.globalAlpha = rev && !ok ? 0.28 : 1;
          c.fillStyle = ANS[i][0]; c.beginPath(); c.roundRect(-212, -hh / 2, 424, hh, 26); c.fill();
          if (rev && ok) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke(); }
          if (tf) {
            he(c, ANS[i][1], 0, -40, { size: 72, w: 900, color: '#fff', dir: 'ltr' });
            he(c, ans, 0, 70, { size: 70, w: 900, color: '#fff' });
          } else {
            he(c, ANS[i][1], 160, 22, { size: 64, w: 900, color: '#fff', dir: 'ltr' });
            he(c, ans, 110, 20, { size: 56, w: 900, color: '#fff', align: 'right', maxW: 290, dir: /[א-ת]/.test(ans) ? 'rtl' : 'ltr' });
          }
          if (rev && ok) checkMark(c, tf ? -150 : -160, tf ? -120 : -50, 34, clamp((t - Q.reveal) / 0.3), '#258a55');
        }, { dur: 0.25, over: 2 });
      });
      const below = tf ? 1410 : 1450;
      kids(ctx, t, Q.t0);
      if (rev) {
        popAt(ctx, t, Q.reveal + 0.1, W / 2, below, (c) => { c.save(); const w = Math.min(measure(c, Q.note, 42, 900) + 70, SAFE.w); c.fillStyle = '#258a55'; c.beginPath(); c.roundRect(-w / 2, -44, w, 88, 44); c.fill(); he(c, Q.note, 0, 15, { size: 42, w: 900, color: '#fff', maxW: SAFE.w - 60 }); c.restore(); });
      } else if (Q.open && t >= Q.reveal) {
        popAt(ctx, t, Q.reveal, W / 2, below, (c) => pill(c, 0, 0, '⏰ נגמר הזמן! מה התשובה?', { size: 48, w: 900, bg: L.yellow, seed: 70, shadow: 0 }), { rot: -0.02 });
        popAt(ctx, t, Q.reveal + BEAT, W / 2, below + 120, (c) => he(c, 'כתבו בתגובות 👇', 0, 18, { size: 54, w: 900, color: L.navy }));
      } else if (t >= Q.ticks[0]) {
        he(ctx, 'חשבו מהר…', W / 2, below + 14, { size: 44, w: 800, color: '#55597a', alpha: 0.6 + 0.4 * Math.abs(Math.sin((t - Q.ticks[0]) * Math.PI / BEAT / 2)) });
      }
    };
  }

  // ================= END =================
  function shotEnd(ctx, t) {
    stage(ctx);
    popAt(ctx, t, ev.logo, W / 2, 440, (c) => orb(c, 0, 0, 220), { dur: 0.45, over: 1.8 });
    const wp = UI.fadeIn(t, ev.logo + 0.15, 0.25);
    gradText(ctx, 'בוגה לייב', W / 2, 720 + (1 - wp) * 24, 150, wp);
    const Ls = S.endLines, last = S.Qs[S.Qs.length - 1];
    popAt(ctx, t, Ls[0].t, W / 2, 890, (c) => { const lns = wrap(c, last.text, 52, 900, SAFE.w - 120); const hh = lns.length * 70 + 44; c.fillStyle = L.yellow; c.beginPath(); c.roundRect(-SAFE.w / 2, -hh / 2, SAFE.w, hh, 40); c.fill(); lns.forEach((ln, i) => he(c, ln, 0, -((lns.length - 1) * 70) / 2 + i * 70 + 19, { size: 52, w: 900, color: L.navy, maxW: SAFE.w - 60 })); }, { rot: -0.02 });
    he(ctx, 'כתבו את המספר בתגובות 👇', W / 2, 1085, { size: 54, w: 900, color: L.navy, alpha: UI.fadeIn(t, Ls[1].t, 0.25) });
    popAt(ctx, t, Ls[2].t, W / 2, 1210, (c) => pill(c, 0, 0, 'ugabuga.co.il/live', { size: 58, w: 600, bg: L.pink, fg: '#fff', padX: 46, dir: 'ltr', fam: 'Fredoka', seed: 121, shadow: 0 }));
    he(ctx, '🎮 זה משחק אמיתי באתר, בחינם', W / 2, 1340, { size: 44, w: 900, color: L.navy, alpha: UI.fadeIn(t, Ls[3].t, 0.25), maxW: SAFE.w });
    he(ctx, '👥 עד 100 משתתפים מתחברים בשנייה', W / 2, 1402, { size: 44, w: 900, color: L.purple, alpha: UI.fadeIn(t, Ls[3].t + 0.15, 0.25), maxW: SAFE.w });
    kids(ctx, t, ev.logo);
    confetti(ctx, t, ev.logo, W / 2, 460, { n: 70, seed: 9, spread: 1000 });
  }

  // ---------- the cut list ----------
  const SECTIONS = [{ t0: 0, fn: shotHook, color: L.pink }, ...S.Qs.map((q) => ({ t0: q.t0, fn: shotQuestion(q), color: q.color })), { t0: ev.logo, fn: shotEnd, color: L.purple }];
  const SLIDE = 0.24;
  Studio.film({
    async init() {
      const Ld = (n) => Studio.loadImage(n).catch((e) => { console.error(String(e)); return null; });
      await Studio.loadFont('Heebo', 'fonts/Heebo.ttf', '100 900');
      await Studio.loadFont('Fredoka', 'fonts/Fredoka.ttf', '300 700');
      IMG.girl = await Ld('img/home-schoolgirl.png');
      IMG.boy = await Ld('img/home-detective-boy.png');
    },
    draw(ctx, t) {
      let i = 0;
      for (let k = 0; k < SECTIONS.length; k++) if (t >= SECTIONS[k].t0) i = k;
      const sec = SECTIONS[i], u = i > 0 ? clamp((t - sec.t0) / SLIDE) : 1;
      if (u < 1) {
        const e = 1 - Math.pow(1 - u, 4);
        ctx.save(); ctx.translate(e * W, 0); SECTIONS[i - 1].fn(ctx, sec.t0 - 0.001); ctx.restore();
        ctx.save(); ctx.translate((e - 1) * W, 0); sec.fn(ctx, t); ctx.restore();
        ctx.fillStyle = SECTIONS[i - 1].color; ctx.fillRect(e * W - 18, 0, 36, H);
        const fl = 0.55 * (1 - clamp((t - sec.t0) / 0.1)); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
      } else sec.fn(ctx, t);
    },
    post: { paper: 0.12, vignette: 0.1, grain: 0.02 },
    fadeOut: 0.9,
  });
})();
