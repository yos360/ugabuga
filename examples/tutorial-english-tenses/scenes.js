  // captures: the page's .ts section, 820 CSS px wide, DSF 2 (shoot.cjs -> shots/boxes.json)
  const O = [0, 0];
  const CTRL = [285, 0, 535, 150], FILL = [6, 250, 716, 420], PAGE = [20, 0, 800, 655], PICK = [30, 698, 560, 88];
  const BX = { select: [513, 33, 307, 44], levels: [297, 28, 204, 49], hard: [297, 28, 68, 49], fresh: [707, 91, 113, 55], print: [467, 91, 230, 55], row2: [22, 309, 508, 40], row4: [22, 413, 658, 40] };
  const TENSES = [['הווה פשוט', 'Present Simple'], ['הווה מתמשך', 'Present Progressive'], ['עבר פשוט', 'Past Simple'], ['עבר מתמשך', 'Past Progressive'], ['עתיד עם will', 'Future: will'], ['הווה מושלם', 'Present Perfect'], ['כל הזמנים יחד', 'Mixed Tenses']];

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.93)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    popAt(ctx, t, ev.q1 + 0.05, 500, 350 + b, (c) => { const g = cropAt(c, IMG.top, O, FILL, 0, -270, 1.2, { seed: 41 }); ring(c, t, ev.q1 + 0.5, g.map(BX.row2), { color: C.red, pad: 2 }); }, { rot: -0.02 });
    popAt(ctx, t, ev.q2, 420, 830 + b, (c) => cropAt(c, IMG.top, O, PICK, 0, -60, 1.3, { seed: 42 }), { rot: 0.02 });
    popAt(ctx, t, ev.title, 890, 810 + b, (c) => { card(c, -80, -100, 160, 200, { fill: C.yellow, seed: 43, r: 30, shadow: 9, lw: 4 }); he(c, '?', 0, 58, { size: 160, w: 900, color: C.red, dir: 'ltr' }); }, { rot: 0.05 });
    const X = 1440;
    he(ctx, 'Dana ____ the guitar every week.', X, 222, { size: 50, w: 800, dir: 'ltr', alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 800 });
    he(ctx, 'מה נכון: play או plays?', X, 304, { size: 60, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 450, (c) => he(c, 'זמנים באנגלית', 0, 0, { size: 122, w: 900, color: C.red, maxW: 810 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 590, (c) => pill(c, 0, 0, 'דף עבודה חדש בכל לחיצה', { size: 48, w: 900, bg: C.blue, fg: '#fff', padX: 34, seed: 12 }), { rot: -0.02, dur: 0.35 });
    S.CHIPS.forEach(([e, lbl], i) => popAt(ctx, t, T(1, 0.5 + i * 0.35), X + 270 - i * 270, 770, (c) => {
      card(c, -122, -72, 244, 144, { fill: [C.yellow, '#ffe3ea', C.lilac][i], r: 26, seed: 20 + i, shadow: 8, lw: 4 });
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
  // ================= 1. TENSE + LEVEL =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = cropAt(ctx, IMG.top, O, CTRL, LC, 70, 2.05, { seed: 50 });
    ring(ctx, t, ev.ringChips, g.map(BX.select), { color: C.orange, pad: 5, until: ev.swapG3 - 0.15 });
    TENSES.forEach(([h, e], i) => {
      const wide = i === 6, w = wide ? 1160 : 560, x = wide ? LC : LC + (i % 2 ? -300 : 300), y = 500 + Math.floor(i / 2) * 145;
      popAt(ctx, t, ev.tipSix + i * 0.14, x, y, (c) => {
        card(c, -w / 2, -56, w, 112, { fill: wide ? C.yellow : i === 0 ? '#ffe3ea' : C.card, r: 24, seed: 51 + i, shadow: 7, lw: 4 });
        if (wide) { he(c, h, 210, 16, { size: 46, w: 900 }); he(c, e, -210, 14, { size: 38, w: 600, color: C.muted, dir: 'ltr' }); return; }
        he(c, h, w / 2 - 28, 15, { size: 40, w: 900, align: 'right' });
        he(c, e, -w / 2 + 24, 13, { size: 26, w: 600, color: C.muted, dir: 'ltr', align: 'left' });
      });
    });
    ring(ctx, t, ev.swapG3, g.map(BX.levels), { color: C.red, pad: 5 });
    tip(ctx, t, ev.tipSix, '📚 שישה זמנים', 'או כל הזמנים יחד,|לחזרה לפני מבחן', { seed: 301, color: '#ffedd5', y: 500 });
    tip(ctx, t, ev.swapG3, '🎚️ שלוש רמות', 'קל, בינוני וקשה', { seed: 302, color: '#e3efff', y: 780 });
  }
  // ================= 2. SOLVE =================
  function shotAnswer(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const list = [{ t: 0, k: 'top' }, { t: ev.ringGrid, k: 'f1' }, { t: ev.type1, k: 'f2' }];
    for (let i = 3; i <= 8; i++) list.push({ t: ev.item2 + (i - 3) * 0.13, k: 'f' + i });
    const g = states(ctx, t, list, O, FILL, LC, 75, 1.62, { seed: 60, fade: 0.08 });
    ring(ctx, t, ev.ringGrid + 0.4, g.map(BX.row2), { color: C.red, pad: 3, until: ev.item2 });
    const p = clamp((t - ev.item3 + 0.45) / 0.2);
    if (p > 0) {
      const s = states(ctx, t, [{ t: 0, k: 'top' }, { t: ev.type2, k: 'full' }], O, PICK, LC, 855 + (1 - p) * 60, 1.95, { seed: 61, alpha: p, fade: 0.1 });
      tapR(ctx, t, ev.type2, s.map([116, 741, 70, 44]));
    }
    tip(ctx, t, ev.type1 + 0.15, '✍️ מוסיפים s', 'בהווה פשוט, אחרי|he, she, it או Dana', { seed: 303, color: '#e3efff', y: 500 });
    tip(ctx, t, ev.item3, '👆 ואז בוחרים', 'שלוש צורות,|ורק אחת נכונה', { seed: 304, color: C.lilac, y: 780 });
  }
  // ================= 3. CHECK =================
  function shotCheck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = states(ctx, t, [{ t: 0, k: 'full' }, { t: ev.tapCheck + 0.15, k: 'checked' }], O, FILL, LC, 75, 1.62, { seed: 70, fade: 0.12 });
    const on = t >= ev.tapCheck + 0.15, y0 = on ? 1645 : 1414;
    const s = cropAt(ctx, IMG[on ? 'checked' : 'full'], O, [470, y0, 345, 81], LC, 845, 2.3, { seed: 71 });
    ring(ctx, t, ev.ringCheck, s.map([637, y0 + 13, 163, 55]), { color: C.purple, pad: 5, until: ev.tapCheck + 0.4 });
    tapR(ctx, t, ev.tapCheck, s.map([637, y0 + 13, 163, 55]), 'rgba(138,79,216,0.85)');
    ring(ctx, t, ev.swap, g.map(BX.row4), { color: C.red, pad: 3 });
    ring(ctx, t, ev.ringScore, s.map([490, y0 + 24, 142, 33]), { color: C.green, pad: 4 });
    tip(ctx, t, ev.swap, '❌ יש טעות?', 'רואים מיד את הצורה|הנכונה: speaks', { seed: 305, color: '#ffe3ea', y: 500 });
    tip(ctx, t, ev.ringScore, '⭐ 15 מתוך 16', 'מתקנים את הפועל|ובודקים שוב', { seed: 306, color: C.yellow, y: 780 });
  }
  // ================= 4. NEW SHEET, HARD LEVEL =================
  function shotFresh(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const a = clamp((t - ev.parts) / 0.25);
    if (a < 1) {
      const g = states(ctx, t, [{ t: 0, k: 'top' }, { t: ev.swapFresh, k: 'fresh' }, { t: ev.tipTeach + 0.35, k: 'hard' }], O, PAGE, LC, 70, 1.42, { seed: 80, alpha: 1 - a, fade: 0.15 });
      ring(ctx, t, ev.ringFresh, g.map(BX.fresh), { color: C.green, pad: 5, until: ev.swapFresh + 0.2 });
      tapR(ctx, t, ev.tapFresh, g.map(BX.fresh), 'rgba(35,135,77,0.85)');
      ring(ctx, t, ev.tipTeach, g.map(BX.hard), { color: C.red, pad: 4, until: ev.parts - 0.1 });
      tapR(ctx, t, ev.tipTeach + 0.2, g.map(BX.hard));
    }
    [673, 1047, 1420].forEach((y, i) => popAt(ctx, t, ev.parts + 0.1 + i * 0.3, LC, 190 + i * 335, (c) => cropAt(c, IMG.hard, O, [20, y, 790, 197], 0, -138, 1.4, { seed: 82 + i })));
    tip(ctx, t, ev.tipFresh, '🔁 משפטים חדשים', 'ממשיכים לתרגל|כמה שצריך', { seed: 307, color: '#e3f6ea', y: 500 });
    tip(ctx, t, ev.tipTeach, '💪 רמה קשה', 'גם שלילה, שאלות|ותיקון טעויות', { seed: 308, color: C.yellow, y: 780 });
  }
  // ================= 5. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const out = clamp((t - ev.swapPr) / 0.25);
    if (out < 1) {
      const g = cropAt(ctx, IMG.top, O, PAGE, LC, 70, 1.42, { seed: 90, alpha: 1 - out });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5, until: ev.swapPr - 0.05 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.print));
    }
    [['pg1', 'דף לתלמיד', '#ffe3ea', ev.swapPr], ['pg2', 'דף תשובות', '#e3f6ea', ev.tipPages + 0.3]].forEach(([k, s, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -292 : 292), 455, (c) => {
      cropAt(c, IMG[k], O, [0, 0, 862, 1219], 0, -395, 0.62, { seed: 91 + i });
      pill(c, 0, 150, s, { size: 42, w: 900, bg: col, seed: 95 + i });
    }));
    popAt(ctx, t, ev.swapAns, LC, 965, (c) => { const g = cropAt(c, IMG.dlg, O, [645, 108, 297, 71], 0, -72, 2.0, { seed: 97 }); ring(c, t, ev.ringPdf, g.map([777, 120, 154, 47]), { color: C.red, pad: 5 }); });
    tip(ctx, t, ev.tipPages, '📄 שני דפים', 'אחד לתלמיד|ואחד עם התשובות', { seed: 309, color: C.yellow, y: 500 });
    tip(ctx, t, ev.tipAns, '🖨️ הדפסה או PDF', 'מדפיסים עכשיו|או שומרים כקובץ', { seed: 310, color: '#ffe3ea', y: 780 });
  }
