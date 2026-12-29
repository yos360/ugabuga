  // captures: the page at 1000 CSS px and the print pages 862x1219, DSF 2 (shoot.cjs)
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219];
  const PANEL = [116, 147, 768, 198], COLORS = [316, 270, 368, 72], PREVIEW = [100, 365, 784, 320];
  const BX = { a: [695, 164, 109, 47], i: [532, 164, 76, 47], color: [470, 282, 198, 47], bw: [332, 282, 129, 47], print: [116, 418, 220, 52] };
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });
  // one reading card of a print page (k = page, i = 0..7 in reading order), centred on 0,0 and w px wide
  const CARDBOX = (i) => [(i % 2 ? 62 : 441) + 9, 121 + Math.floor(i / 2) * 240.6 + 9, 340, 208];
  function word(c, k, i, w, seed = 1) { const s = w / 340; return cropAt(c, IMG[k], O, CARDBOX(i), 0, -104 * s, s, { seed: 500 + seed }); }
  const at = (ctx, x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(ctx); ctx.restore(); };
  const go = (t, t0, d = 0.35) => ease.inOutCubic ? ease.inOutCubic(clamp((t - t0) / d)) : ease.outCubic(clamp((t - t0) / d));

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['i0', 2, 270, 220, -0.08, 0.02], ['a0', 0, 730, 330, 0.06, 0.25], ['s0', 2, 260, 570, 0.05, 0.5], ['i1', 5, 720, 700, -0.05, 0.75], ['a1', 0, 290, 900, -0.03, 1]].forEach(([k, i, x, y, r, d], n) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (n % 2 ? 1 : -1), (c) => word(c, k, i, 400, n), { rot: r }));
    const X = 1440;
    he(ctx, 'הילד מנחש לפי הציור', X, 232, { size: 66, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'במקום לקרוא את המילה?', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'כרטיסיות קריאה', 0, 0, { size: 132, w: 900, color: C.purple, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'עם ניקוד, לפי תנועות', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => popAt(ctx, t, T(1, 0.5 + i * 0.35), X + 270 - i * 270, 775, (c) => {
      card(c, -122, -72, 244, 144, { fill: [C.yellow, '#ffe3ea', '#e3f6ea'][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
      he(c, e, 0, -6, { size: 56, w: 800, dir: 'ltr' });
      he(c, lbl, 0, 50, { size: 34, w: 900, maxW: 220 });
    }, { rot: [-0.04, 0.03, -0.02][i] }));
    const fp = clamp((t - ev.free) / 0.18);
    if (fp > 0) {
      const sc = lerp(1.9, 1, ease.outCubic(fp)) - 0.06 * pulse(t, ev.free + 0.18, 12);
      ctx.save(); ctx.translate(X, 950); ctx.rotate(-0.03); ctx.scale(sc, sc); ctx.globalAlpha = clamp(fp * 2);
      pill(ctx, 0, 0, 'חינם, בלי הרשמה', { size: 52, w: 900, bg: C.yellow, padX: 44 });
      ctx.restore();
    }
  }
  // ================= 1. VOWEL =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapI + 0.1, k: 'pi' }], O, PANEL, LC, 70, 1.48, { seed: 50, fade: 0.1 });
    ring(ctx, t, ev.ringI, g.map(BX.i), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapI, g.map(BX.i));
    const old = 1 - clamp((t - ev.tapI - 0.1) / 0.15);
    [0, 1].forEach((n) => {
      const x = LC + (n ? -260 : 260);
      if (old > 0) { ctx.save(); ctx.globalAlpha *= old; popAt(ctx, t, ev.sheetsA + n * 0.15, x, 740, (c) => page(c, 'a' + n, 0, -297, 420, 51 + n)); ctx.restore(); }
      popAt(ctx, t, ev.opened + n * 0.15, x, 740, (c) => page(c, 'i' + n, 0, -297, 420, 53 + n), { rot: n ? -0.01 : 0.01 });
    });
    tip(ctx, t, ev.tipDecks, '🃏 שש חפיסות', 'בכל חפיסה 16 מילים,|בשני דפים', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipMarks, '🪜 צעד אחר צעד', 'בחפיסת החיריק יש גם|קמץ, פתח ושווא', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. COLOUR =================
  function shotColor(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = states(ctx, t, [{ t: 0, k: 'pi' }, { t: ev.tapBw + 0.1, k: 'pbw' }], O, COLORS, LC, 75, 2.6, { seed: 60, fade: 0.1 });
    ring(ctx, t, ev.ringColor, g.map(BX.color), { color: C.blue, pad: 5, until: ev.tapBw - 0.1 });
    ring(ctx, t, ev.tapBw + 0.1, g.map(BX.bw), { color: C.red, pad: 5 });
    tapR(ctx, t, ev.tapBw, g.map(BX.bw));
    [['i0', 'פס צבע', '#bfdbfe', ev.sheetC], ['b0', 'שחור־לבן', '#eceef4', ev.sheetB]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -298 : 298), 660, (c) => {
      cropAt(c, IMG[k], O, [50, 50, 762, 786], 0, -325, 0.72, { seed: 62 + i });
      pill(c, 0, 315, lbl, { size: 42, w: 900, bg: col, seed: 66 + i });
    }, { rot: [0.012, -0.012][i] }));
    tip(ctx, t, ev.sheetC + 0.15, '🎨 פס צבע', 'לכל חפיסה צבע משלה,|וקל למיין', { seed: 303, color: '#e3efff', y: 520 });
    tip(ctx, t, ev.sheetB + 0.15, '⚫ שחור־לבן', 'שם התנועה|נשאר כתוב למטה', { seed: 304, color: '#eceef4', y: 790 });
  }
  // ================= 3. PRINT + CUT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const out = clamp((t - ev.swapPr) / 0.2);
    if (out < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - out;
      const g = cropAt(ctx, IMG.pi, O, PREVIEW, LC, 110, 1.45, { seed: 80 });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.print));
      popAt(ctx, t, ev.dialog, LC, 800, (c) => { const d = cropAt(c, IMG.dlg, O, [644, 122, 298, 62], 0, -80, 2.8, { seed: 97 }); ring(c, t, ev.dialog + 0.35, d.map([656, 131, 110, 46]), { color: C.red, pad: 5 }); });
      ctx.restore();
    }
    if (t >= ev.swapPr) {
      const k = go(t, ev.cut + 0.55, 0.6), s0 = 0.8, top = 45;
      const sheet = 1 - clamp((t - ev.cut - 0.55) / 0.15);
      if (sheet > 0) { ctx.save(); ctx.globalAlpha *= sheet; popAt(ctx, t, ev.swapPr + 0.05, LC, 540, (c) => cropAt(c, IMG.i0, O, [20, 40, 822, 1050], 0, top - 500, 0.9, { seed: 81 })); ctx.restore(); }
      // the scissors run down the middle line, then the eight cards part
      const u = clamp((t - ev.cut) / 0.55);
      if (u > 0 && u < 1) at(ctx, LC, 130 + u * 860, Math.PI / 2 + Math.sin(t * 30) * 0.12, 1, (c) => he(c, '✂️', 0, 30, { size: 100, dir: 'ltr' }));
      if (sheet < 1) for (let i = 0; i < 8; i++) {
        const b = CARDBOX(i), x0 = LC + (b[0] + 170 - 431) * 0.9, y0 = 540 + top - 500 + (b[1] + 104 - 40) * 0.9;
        const x1 = LC + (i % 2 ? -295 : 295), y1 = 150 + Math.floor(i / 2) * 256;
        at(ctx, lerp(x0, x1, k), lerp(y0, y1, k), k * [0.03, -0.025, -0.02, 0.03, 0.025, -0.03, -0.015, 0.02][i], 1, (c) => word(c, 'i0', i, lerp(340 * 0.9, 330, k), i));
      }
    }
    tip(ctx, t, ev.dialog + 0.15, '🖨️ שני דפים', 'שמונה כרטיסיות|בכל דף A4', { seed: 305, color: C.yellow, y: 520 });
    tip(ctx, t, ev.cut + 0.3, '📄 כדאי על נייר עבה', 'כדי שלא יראו את המילה|מהצד השני', { seed: 306, color: '#e3f6ea', y: 790 });
  }
  // ================= 4. PRACTICE =================
  const NEW5 = [['i0', 4], ['i1', 4], ['i0', 2], ['i0', 3], ['i1', 3]], OLD3 = [['a0', 2], ['a1', 0], ['a0', 7]];
  function shotRead(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const row = [...NEW5, ...OLD3], RX = (n) => LC + 518 - n * 148, RY = 190;
    popAt(ctx, t, ev.five, LC + 222, 62, (c) => pill(c, 0, 0, 'חמש מהתנועה החדשה', { size: 36, w: 900, bg: '#bfdbfe', seed: 101, shadow: 5 }));
    popAt(ctx, t, ev.three, LC - 370, 62, (c) => pill(c, 0, 0, 'שלוש מוכרות', { size: 36, w: 900, bg: '#fecaca', seed: 102, shadow: 5 }));
    row.forEach(([k, i], n) => {
      if ((n === 0 && t >= ev.card1) || (n === 1 && t >= ev.card2)) return;
      popAt(ctx, t, n < 5 ? ev.five + 0.1 + n * 0.09 : ev.three + 0.1 + (n - 5) * 0.09, RX(n), RY, (c) => word(c, k, i, 118, n));
    });
    // where the read cards go
    popAt(ctx, t, ev.card1, LC - 420, 640, (c) => { c.save(); c.setLineDash([18, 14]); c.strokeStyle = C.green; c.lineWidth = 6; c.beginPath(); c.roundRect(-150, -110, 300, 220, 26); c.stroke(); c.restore(); pill(c, 0, 175, 'נקראו נכון', { size: 38, w: 900, bg: '#e3f6ea', seed: 103, shadow: 5 }); });
    const fly = (k, i, from, t0, t1, to, extra) => {
      if (t < t0) return;
      const a = go(t, t0), b = go(t, t1);
      const x = lerp(lerp(from, LC + 170, a), to[0], b), y = lerp(lerp(RY, 620, a), to[1], b), w = lerp(lerp(118, 640, a), to[2], b);
      at(ctx, x, y, 0, 1, (c) => { word(c, k, i, w, 9); if (extra) extra(c, w); });
    };
    fly('i0', 4, RX(0), ev.card1, ev.done1, [LC - 420, 640, 240]);
    popAt(ctx, t, ev.ok1, LC - 420 + 105, 540, (c) => pill(c, 0, 0, '✓', { size: 50, w: 900, bg: C.green, fg: '#fff', padX: 26, seed: 104, shadow: 5, dir: 'ltr' }));
    fly('i1', 4, RX(1), ev.card2, ev.done2, [RX(7) - 2, 335, 118], (c, w) => {
      // the end of the word is covered; the first syllable is the letter pe with its kamatz
      const on = go(t, ev.cover, 0.25), off = go(t, ev.reveal, 0.4); if (on <= 0 || off >= 1) return;
      const W1 = w * 0.60 * on * (1 - off), h = w * 0.62, x0 = -w * 0.44;
      c.save(); c.fillStyle = C.orange; c.strokeStyle = C.ink; c.lineWidth = 5; c.beginPath(); c.roundRect(x0, -h * 0.34, W1, h * 0.68, 20); c.fill(); c.stroke(); c.restore();
    });
    if (t < ev.done2) popAt(ctx, t, ev.cover + 0.1, LC + 170, 940, (c) => pill(c, 0, 0, t < ev.reveal ? 'קוראים את ההברה הראשונה' : 'מגלים עוד הברה', { size: 48, w: 900, bg: t < ev.reveal ? '#ffedd5' : '#e3f6ea', seed: 105 }));
    popAt(ctx, t, ev.done2 + 0.35, RX(5) - 60, 335, (c) => pill(c, 40, 0, 'לסוף התור', { size: 34, w: 900, bg: '#ffedd5', seed: 106, shadow: 5 }));
    tip(ctx, t, ev.three + 0.2, '⏱️ כמה זמן?', 'שלוש עד חמש דקות|זה מספיק', { seed: 307, color: C.yellow, y: 520 });
    tip(ctx, t, ev.cover, '✋ נתקעו במילה?', 'מכסים את סוף המילה|ומגלים לאט', { seed: 308, color: '#ffedd5', y: 790 });
  }
  // ================= 5. GAMES =================
  function shotGames(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const PXS = [LC + 400, LC, LC - 400], PWD = 372;
    const panel = (i, t0, lbl, col, fn) => popAt(ctx, t, t0, PXS[i], 540, (c) => {
      card(c, -PWD / 2, -460, PWD, 930, { fill: col, r: 34, seed: 110 + i, shadow: 11 });
      pill(c, 0, -390, lbl, { size: 50, w: 900, bg: '#fff', seed: 114 + i, shadow: 5 }); fn(c);
    }, { over: 1.3 });
    // memory: two copies of the deck, a pair is found
    panel(0, ev.g1, 'זיכרון', '#e3efff', (c) => {
      const sp = [[0, -235], [0, -40], [0, 155], [0, 350]], face = { 1: ['i0', 2], 3: ['i0', 2] };
      sp.forEach(([x, y], n) => {
        const f = face[n], u = f ? clamp((t - ev.flip - (n === 3 ? 0.35 : 0)) / 0.3) : 0, sx = f ? Math.abs(Math.cos(Math.PI * u)) : 1;
        c.save(); c.translate(x, y); c.scale(Math.max(sx, 0.02), 1);
        if (u > 0.5) word(c, f[0], f[1], 230, n); else { card(c, -127, -82, 254, 164, { fill: C.purple, r: 26, seed: 120 + n, shadow: 9 }); he(c, '?', 0, 34, { size: 100, w: 900, color: '#fff', dir: 'ltr' }); }
        c.restore();
      });
    });
    // sorting: two decks, two columns
    panel(1, ev.g2, 'מיון', C.yellow, (c) => {
      pill(c, 90, -290, 'חיריק', { size: 32, w: 900, bg: '#bfdbfe', padX: 22, seed: 121, shadow: 4 }); pill(c, -90, -290, 'קמץ ופתח', { size: 28, w: 900, bg: '#fecaca', padX: 14, seed: 122, shadow: 4 });
      [['i0', 6, 1], ['a0', 3, 0], ['a1', 6, 0], ['i0', 1, 1], ['i0', 4, 1], ['a0', 0, 0]].forEach(([k, i, right], n) => {
        const a = go(t, ev.sort + n * 0.16, 0.3), slot = [0, 0, 1, 1, 2, 2][n];
        at(c, lerp(0, right ? 88 : -88, a), lerp(370 - n * 5, -165 + slot * 200, a), lerp((n % 2 ? 1 : -1) * 0.08, 0, a), 1, (q) => word(q, k, i, lerp(190, 136, a), 130 + n));
      });
    });
    // jumping: cards on the floor
    panel(2, ev.g3, 'קופצים', '#e3f6ea', (c) => {
      const fl = [['i0', 5, 55, -50, 0.05], ['i1', 7, -55, 130, -0.05], ['i1', 3, 62, 345, 0.03]];
      fl.forEach(([k, i, x, y, r], n) => at(c, x, y, r, 1, (q) => word(q, k, i, 190, 140 + n)));
      const j = clamp((t - ev.jump) / 0.5), x = lerp(-95, -92, j), y = lerp(60, 425, j) - Math.sin(Math.PI * j) * 150;
      img(c, IMG.mascot, x, y, 170);
      popAt(c, t, ev.say, 0, -250, (q) => pill(q, 0, 0, '„מִיץ!”', { size: 58, w: 800, bg: '#fff', seed: 145, shadow: 6 }), { rot: -0.04 });
    });
    tip(ctx, t, ev.g1 + 0.2, '🧠 זיכרון', 'מדפיסים חפיסה פעמיים|וקוראים כל זוג בקול', { seed: 309, color: '#e3efff', y: 465 });
    tip(ctx, t, ev.g2 + 0.2, '🗂️ מיון', 'מערבבים שתי חפיסות|וממיינים לפי התנועה', { seed: 310, color: C.yellow, y: 675 });
    tip(ctx, t, ev.g3 + 0.2, '🦘 קופצים', 'אומרים מילה,|והילד קופץ אליה', { seed: 311, color: '#e3f6ea', y: 885 });
  }

