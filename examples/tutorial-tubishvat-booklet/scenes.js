  // captures: #pack (968x508 CSS px) and #song, DSF 2 (shoot.cjs, shoot2.cjs); print pages 862x1219
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219];
  const TOPBAR = [372, 14, 584, 142], PARTS = [12, 154, 944, 238], NAME = [388, 396, 568, 98];
  const BX = { grades: [380, 102, 566, 44], gan: [897, 102, 49, 44], g1: [797, 102, 92, 44], g56: [380, 102, 117, 44], search: [22, 239, 458, 69], name: [658, 434, 288, 52], print: [397, 434, 249, 52], play: [788, 96, 158, 48] };
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['pg5', 250, 330, -0.09, 0.02], ['pg3', 760, 330, 0.08, 0.25], ['pg4', 300, 690, 0.05, 0.5], ['pg0', 640, 620, -0.03, 0.75]].forEach(([k, x, y, r, d], i) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (i % 2 ? 1 : -1), (c) => page(c, k, 0, -300, 420, 41 + i), { rot: r }));
    const X = 1440;
    he(ctx, 'ט״ו בשבט מתקרב!', X, 232, { size: 62, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'צריכים חוברת לכיתה או לבית?', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'חוברת ט״ו בשבט', 0, 0, { size: 122, w: 900, color: C.green, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'בוחרים כיתה ומדפיסים', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. CLASS =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapGan + 0.1, k: 'pgan' }, { t: ev.tapG1 + 0.1, k: 'pg1st' }], O, TOPBAR, LC, 75, 1.96, { seed: 50, fade: 0.1 });
    ring(ctx, t, ev.ringGrades, g.map(BX.grades), { color: C.orange, pad: 6, until: ev.tapGan - 0.1 });
    tapR(ctx, t, ev.tapGan, g.map(BX.gan)); tapR(ctx, t, ev.tapG1, g.map(BX.g1));
    [['w-gan', 'גן', '#ffe3ea', ev.sheet1], ['pg1', 'כיתה א׳', C.yellow, ev.sheet2], ['w-g56', 'כיתות ה׳–ו׳', '#e3efff', ev.sheet3]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (1 - i) * 396, 690, (c) => {
      { const r = i === 2 ? [100, 14, 762, 803] : [230, 14, 632, 666]; cropAt(c, IMG[k], O, r, 0, -250, 344 / r[2], { seed: 52 + i }); }
      pill(c, 0, 205, lbl, { size: 42, w: 900, bg: col, seed: 55 + i });
    }, { rot: [0.02, -0.01, -0.02][i] }));
    tip(ctx, t, ev.tipGrades, '🏫 מגן עד כיתה ו׳', 'לוחצים על הכיתה שלכם', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipSheet, '✏️ דף עבודה מתאים', 'לכל שכבת גיל|דף עבודה משלה', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. PARTS =================
  function shotMark(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = states(ctx, t, [{ t: 0, k: 'pg1st' }, { t: ev.tapOff + 0.1, k: 'puncheck' }, { t: ev.tapOn + 0.1, k: 'pg1st' }], O, PARTS, LC, 75, 1.22, { seed: 60, fade: 0.1 });
    ring(ctx, t, ev.ringSearch, g.map(BX.search), { color: C.red, pad: 3 });
    tapR(ctx, t, ev.tapOff, g.map(BX.search)); tapR(ctx, t, ev.tapOn, g.map(BX.search));
    [['pg3', 'צביעה'], ['pg4', 'צביעה'], ['pg5', 'תפזורת']].forEach(([k, lbl], i) => {
      const gone = i === 2 ? UI.fadeIn(t, ev.tapOff + 0.1, 0.35) * (1 - UI.fadeIn(t, ev.tapOn + 0.1, 0.3)) : 0;
      ctx.save(); ctx.globalAlpha *= 1 - gone; ctx.translate(0, gone * 260);
      popAt(ctx, t, ev.pages + i * 0.2, LC + (1 - i) * 396, 715, (c) => {
        cropAt(c, IMG[k], O, [30, 40, 802, 1020], 0, -275, 0.44, { seed: 62 + i });
        pill(c, 0, 240, lbl, { size: 40, w: 900, bg: [C.yellow, C.yellow, '#ffe3ea'][i], seed: 66 + i });
      }, { rot: [0.02, -0.015, 0.015][i] });
      ctx.restore();
    });
    tip(ctx, t, ev.tipParts, '✅ שישה חלקים', 'שער, דף עבודה, צביעה,|תפזורת, שיר ותשובות', { seed: 303, color: '#e3f6ea', y: 520 });
    tip(ctx, t, ev.tapOff + 0.2, '👆 לא צריכים חלק?', 'מורידים את הסימון,|והוא לא יודפס', { seed: 304, color: C.lilac, y: 790 });
  }
  // ================= 3. NAME =================
  function shotName(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, ...[1, 2, 3, 4].map((n) => ({ t: ev.type1 + (n - 1) * 0.13, k: 'n' + n }))], O, NAME, LC, 80, 2.0, { seed: 70, fade: 0.05 });
    ring(ctx, t, ev.ringName, g.map(BX.name), { color: C.purple, pad: 5, until: ev.cover });
    popAt(ctx, t, ev.cover, LC, 660, (c) => { const s = cropAt(c, IMG.pg0, O, [161, 78, 540, 405], 0, -325, 1.62, { seed: 72 }); ring(c, t, ev.cover + 0.45, s.map([338, 152, 186, 44]), { color: C.red, pad: 4 }); }, { rot: -0.01 });
    tip(ctx, t, ev.type1 + 0.2, '👧 של מי החוברת?', 'של ילד, משפחה|או כיתה שלמה', { seed: 305, color: C.lilac, y: 520 });
    tip(ctx, t, ev.cover + 0.6, '✏️ אפשר גם בלי', 'ואז נשאר בשער|קו לכתיבת השם', { seed: 306, color: C.yellow, y: 790 });
  }
  // ================= 4. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const out = clamp((t - ev.swapPr) / 0.2);
    if (out < 1) {
      const g = cropAt(ctx, IMG.n4, O, [0, 0, 968, 508], LC, 180, 1.2, { seed: 80, alpha: 1 - out });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5, until: ev.swapPr - 0.05 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.print));
    }
    for (let i = 0; i < 9; i++) {
      const top = i < 5, x = top ? LC + (2 - i) * 238 : LC + (1.5 - (i - 5)) * 238;
      popAt(ctx, t, ev.swapPr + 0.1 + i * 0.12, x, top ? 235 : 600, (c) => page(c, 'pg' + i, 0, -150, 200, 81 + i), { rot: (i % 2 ? 1 : -1) * 0.012 });
    }
    popAt(ctx, t, ev.dialog, LC, 935, (c) => { const g = cropAt(c, IMG.dlg, O, [646, 112, 296, 62], 0, -68, 2.2, { seed: 97 }); ring(c, t, ev.ringPdf, g.map([777, 120, 154, 47]), { color: C.red, pad: 5 }); });
    tip(ctx, t, ev.tipPages, '📄 תשעה דפים', 'בחוברת המלאה|לכיתה א׳', { seed: 309, color: C.yellow, y: 520 });
    tip(ctx, t, ev.ringPdf, '🖨️ הדפסה או PDF', 'מדפיסים עכשיו|או שומרים כקובץ', { seed: 310, color: '#ffe3ea', y: 790 });
  }
  // ================= 5. SONG: the page's own tune, each line lit when it is played =================
  function shotSong(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const list = [{ t: 0, k: 'song' }, ...S.lines.map((l, i) => ({ t: l, k: 's' + i }))];
    const g = states(ctx, t, list, O, [12, 14, 944, 136], LC, 75, 1.22, { seed: 90, fade: 0.05 });
    tapR(ctx, t, ev.tapPlay, g.map(BX.play));
    states(ctx, t, list, O, [638, 152, 316, 282], LC + 210, 345, 2.35, { seed: 91, fade: 0.05 });
    const on = t >= S.lines[0], sway = on ? Math.sin((t - S.lines[0]) / clock.BEAT * Math.PI) : 0;
    img(ctx, IMG.mascot, 255, 1010 - (on ? hop(t, 26) : 0), 400, { rot: 0.06 * sway });
    for (let i = 0; on && i < 5; i++) { const a = ((t - S.lines[0]) * 0.45 + i / 5) % 1; he(ctx, i % 2 ? '♪' : '♫', 130 + i * 70 + 20 * Math.sin(a * 6 + i), 590 - a * 170, { size: 60, w: 900, color: [C.red, C.blue, C.green, C.purple, C.orange][i], alpha: Math.sin(a * Math.PI), dir: 'ltr' }); }
    tip(ctx, t, S.lines[1], '🎶 מנגינה מוכרת', 'שרים במנגינה של|״אחינו יעקב״', { seed: 311, color: '#ffe3ea', y: 520 });
    tip(ctx, t, S.lines[2], '🙌 תנועות לכל בית', 'והמילים מנוקדות,|גם בדף המודפס', { seed: 312, color: '#e3f6ea', y: 790 });
  }
