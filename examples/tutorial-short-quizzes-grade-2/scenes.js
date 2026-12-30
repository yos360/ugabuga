  // captures: the page at 1000 CSS px and the print pages 862x1219, DSF 2 (shoot.cjs)
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219], QUIZ = [70, 60, 722, 820], ANS = [452, 167, 327, 134];
  const TOPICS = [116, 582, 768, 172], VERS = [116, 752, 768, 100], NEWB = [300, 852, 400, 80], PREVIEW = [100, 960, 784, 312];
  const BX = { add: [498, 637, 210, 47], both: [530, 800, 135, 47], a: [432, 800, 91, 47], b: [335, 800, 89, 47], fresh: [408, 862, 184, 61], print: [116, 1013, 220, 52] };
  const CELL = (i) => [i % 2 ? 89 : 446, 224 + Math.floor(i / 2) * 167, 326, 148];
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });
  const crop = (c, k, r, w, seed) => cropAt(c, IMG[k], O, r, 0, -r[3] * w / r[2] / 2, w / r[2], { seed });
  const at = (ctx, x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(ctx); ctx.restore(); };
  const fade = (ctx, a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; fn(); ctx.restore(); };
  const FIVE = [['all0', 'חיבור וחיסור'], ['all2', 'בעיות מילוליות'], ['all4', 'קריאת שעון'], ['all6', 'חשבון בכסף'], ['all8', 'כפל ראשון']];

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['all4', 250, 300, -0.09, 0.02], ['all6', 740, 290, 0.08, 0.25], ['all8', 240, 790, 0.06, 0.5], ['all2', 750, 780, -0.06, 0.75], ['all0', 495, 545, 0.02, 1]].forEach(([k, x, y, r, d], n) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (n % 2 ? 1 : -1), (c) => page(c, k, 0, -270, 380, 500 + n), { rot: r }));
    const X = 1440;
    he(ctx, 'סיימתם נושא בחשבון?', X, 232, { size: 60, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'בודקים מה הילדים כבר יודעים', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'מבדקים בחשבון', 0, 0, { size: 132, w: 900, color: C.purple, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'לכיתה ב׳, מוכנים להדפסה', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. TOPIC =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapAdd + 0.1, k: 'padd' }], O, TOPICS, LC, 70, 1.48, { seed: 50, fade: 0.1 });
    ring(ctx, t, ev.ringAdd, g.map(BX.add), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapAdd, g.map(BX.add));
    fade(ctx, 1 - 0.82 * clamp((t - ev.tapAdd - 0.1) / 0.2), () => FIVE.forEach(([k, lbl], n) => popAt(ctx, t, ev.sheets + n * 0.16, LC + 478 - n * 239, 690, (c) => {
      page(c, k, 0, -230, 206, 51 + n); pill(c, 0, 112, lbl, { size: 29, w: 900, bg: ['#ffedd5', '#e3efff', '#e3f6ea', C.yellow, '#ffe3ea'][n], padX: 14, seed: 60 + n, shadow: 4 });
    }, { rot: (n % 2 ? 1 : -1) * 0.012 })));
    popAt(ctx, t, ev.opened, LC, 710, (c) => crop(c, 'add0', [70, 60, 722, 660], 680, 57), { over: 1.4 });
    tip(ctx, t, ev.tipFive, '📝 חמישה נושאים', 'בוחרים רק את|מה שכבר נלמד', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tip100, '💯 ציון עד 100', 'למעלה כתוב כמה נקודות|שווה כל שאלה', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. VERSION =================
  function shotVersion(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = cropAt(ctx, IMG.padd, O, VERS, LC, 60, 1.48, { seed: 60 });
    ring(ctx, t, ev.ringBoth, g.map(BX.both), { color: C.blue, pad: 5 });
    [['add0', 'גרסה א׳', '#ffedd5', ev.verA], ['add1', 'גרסה ב׳', '#e3efff', ev.verB]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -300 : 300), 620, (c) => {
      const m = crop(c, k, QUIZ, 545, 62 + i);
      ring(c, t, ev.same, m.map(CELL(3)), { color: C.red, pad: 2, until: ev.same2 - 0.05 }); ring(c, t, ev.same2, m.map(CELL(6)), { color: C.red, pad: 2 });
      pill(c, 0, 370, lbl, { size: 42, w: 900, bg: col, seed: 66 + i });
    }, { rot: [0.01, -0.01][i] }));
    tip(ctx, t, ev.same, '👥 יושבים זה ליד זה?', 'כל אחד מקבל גרסה אחרת,|באותה רמה', { seed: 303, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.same2 + 0.3, '🔢 מה ההבדל?', 'אותם סוגי שאלות,|מספרים אחרים', { seed: 304, color: '#e3efff', y: 790 });
  }
  // ================= 3. NEW NUMBERS =================
  function shotNew(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = cropAt(ctx, IMG.padd, O, NEWB, LC, 60, 2.1, { seed: 70 });
    ring(ctx, t, ev.ringNew, g.map(BX.fresh), { color: C.red, pad: 5 }); tapR(ctx, t, ev.tapNew, g.map(BX.fresh));
    // both sheets turn over and come back with other numbers
    const turn = (x, y, w, r, a, b, t0, seed) => popAt(ctx, t, seed === 71 ? ev.newA : ev.newB, x, y, (c) => {
      const u = clamp((t - t0) / 0.45); c.scale(Math.max(0.03, Math.abs(Math.cos(Math.PI * u))), 1); crop(c, u > 0.5 ? b : a, r, w, seed);
    });
    turn(LC + 305, 660, 540, QUIZ, 'add0', 'new0', ev.tapNew + 0.15, 71);
    turn(LC - 300, 470, 500, ANS, 'add2', 'new2', ev.tapNew + 0.4, 72);
    popAt(ctx, t, ev.newB, LC - 300, 655, (c) => pill(c, 0, 0, 'התשובות לגרסה א׳', { size: 42, w: 900, bg: '#e3f6ea', seed: 73 }));
    character(ctx, t, ev.tapNew + 0.5, IMG.mascot, { h: 230, x: LC - 300 });
    tip(ctx, t, ev.tapNew + 0.4, '🎲 בכל לחיצה', 'מבדק חדש|באותו נושא', { seed: 305, color: C.yellow, y: 520 });
    tip(ctx, t, ev.tapNew + 0.8, '✅ גם התשובות', 'דף התשובות מתחלף|יחד עם המבדק', { seed: 306, color: '#e3f6ea', y: 790 });
  }
  // ================= 4. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    fade(ctx, 1 - clamp((t - ev.swapPr) / 0.2), () => {
      const g = cropAt(ctx, IMG.pnew, O, PREVIEW, LC, 110, 1.45, { seed: 80 });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5 }); tapR(ctx, t, ev.tapPrint, g.map(BX.print));
      popAt(ctx, t, ev.dialog + 0.15, LC - 300, 800, (c) => cropAt(c, IMG.dlg, O, [59, 63, 169, 66], 0, -90, 2.8, { seed: 98 }));
      popAt(ctx, t, ev.dialog, LC + 290, 800, (c) => { const d = cropAt(c, IMG.dlg, O, [802, 121, 146, 66], 0, -90, 2.8, { seed: 97 }); ring(c, t, ev.dialog + 0.35, d.map([820, 131, 110, 46]), { color: C.red, pad: 5 }); });
    });
    [['new0', 'גרסה א׳', '#ffedd5'], ['new1', 'גרסה ב׳', '#e3efff'], ['new2', 'תשובות', '#e3f6ea']].forEach(([k, lbl, col], i) => popAt(ctx, t, ev.swapPr + 0.1 + i * 0.22, LC + 400 - i * 400, 520, (c) => {
      page(c, k, 0, -270, 355, 82 + i); pill(c, 0, 320, lbl, { size: 46, w: 900, bg: col, seed: 86 + i });
    }, { rot: [0.012, -0.01, 0.012][i] }));
    tip(ctx, t, ev.dialog + 0.15, '🖨️ שלושה דפים', 'שתי הגרסאות|ודף התשובות', { seed: 307, color: C.yellow, y: 520 });
    tip(ctx, t, ev.swapPr + 0.6, '📄 אפשר גם PDF', 'מורידים קובץ|ומדפיסים כשנוח', { seed: 308, color: '#e3efff', y: 790 });
  }
  // ================= 5. CHECK =================
  const WROTE = ['88', '63', '11', '82', '90', '38', '59', '41', '37', '19'], WRONG = 7;
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    popAt(ctx, t, ev.sheetC, LC + 262, 540, (c) => {
      const g = crop(c, 'add0', [70, 62, 722, 990], 650, 90), k = g.k;
      WROTE.forEach((s, i) => {
        const a = UI.fadeIn(t, ev.write + i * 0.1, 0.12), y = 270 + Math.floor(i / 2) * 167;
        const x = i === 8 ? 593 : i === 9 ? 237 : i % 2 ? 310 : 667;
        const q = g.map([x, y, 0, 0]); he(c, s, q[0], q[1], { size: 36 * k, w: 600, color: C.blue, alpha: a, dir: 'ltr', fam: 'Fredoka' });
        const cell = g.map(CELL(i)), bad = i === WRONG;
        popAt(c, t, ev.marks + i * 0.2, cell[0] + cell[2] / 2, cell[1] + cell[3] * 0.72, (d) => he(d, bad ? '✗' : '✓', 0, 20, { size: 66, w: 900, color: bad ? C.red : C.green, dir: 'ltr' }));
        if (bad) ring(c, t, ev.marks + i * 0.2, cell, { color: C.red, pad: 0 });
      });
      const s = g.map([165, 87, 0, 0]); popAt(c, t, ev.score, s[0], s[1], (d) => he(d, '90', 0, 0, { size: 27, w: 700, color: C.red, dir: 'ltr', fam: 'Fredoka' }));
    }, { over: 1.3 });
    const L = LC - 365;
    popAt(ctx, t, ev.key, L, 190, (c) => {
      const g = crop(c, 'add2', ANS, 430, 91);
      ring(c, t, ev.marks + WRONG * 0.2, g.map([548, 220, 58, 24]), { color: C.red, pad: 5, rad: 10 });
      pill(c, 0, 145, 'התשובות לגרסה א׳', { size: 36, w: 900, bg: '#e3f6ea', seed: 92, shadow: 5 });
    });
    fade(ctx, 1 - clamp((t - ev.again + 0.1) / 0.15), () => popAt(ctx, t, ev.score, L, 700, (c) => { pill(c, 0, 0, 'ציון: 90', { size: 84, w: 900, bg: C.yellow, padX: 44, seed: 93 }); }, { rot: -0.04 }));
    popAt(ctx, t, ev.again, L, 735, (c) => { crop(c, 'add1', [70, 60, 722, 660], 420, 94); pill(c, 0, -235, 'אחרי כמה ימים', { size: 38, w: 900, bg: '#ffedd5', seed: 95, shadow: 5 }); pill(c, 0, 225, 'גרסה ב׳', { size: 44, w: 900, bg: '#e3efff', seed: 96, shadow: 5 }); }, { rot: -0.015 });
    tip(ctx, t, ev.tipWords, '📖 ובבעיות מילוליות?', '20 נקודות לשאלה:|10 לתרגיל ו־10 לתשובה', { seed: 309, color: C.yellow, y: 520 });
    tip(ctx, t, ev.again + 0.2, '🎯 איפה טעו?', 'מתרגלים את החלק הזה|ובודקים שוב', { seed: 310, color: '#ffe3ea', y: 790 });
  }

