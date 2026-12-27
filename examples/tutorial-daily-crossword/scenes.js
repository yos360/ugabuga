  // captures: .dcw (1000 CSS px wide), DSF 2 (shoot.cjs); print pages 688x1016 CSS px (A4 without its 14 mm margins)
  const O = [0, 0];
  const WIDE = [0, 0, 1000, 648], PLAY = [440, 118, 546, 690], FULL = [440, 118, 546, 784], LIST = [14, 122, 414, 465], WORD5 = [683, 275, 251, 50], WON = [0, 63, 1000, 748], TOPICS = [0, 0, 1000, 377];
  const BX = { today: [494, 0, 162, 51], mine: [344, 0, 142, 51], clue6: [22, 268, 398, 39], row6: [683, 425, 250, 50], n: [683, 425, 50, 50], check: [784, 838, 100, 51], hint: [657, 838, 119, 51], print: [532, 838, 117, 51], note: [598, 807, 220, 26], res: [365, 187, 270, 30], wa: [432, 226, 228, 53], t1: [724, 171, 99, 53], t2: [833, 171, 96, 53], t3: [471, 171, 139, 53], go: [400, 302, 199, 53], mineLine: [335, 66, 335, 40] };
  const KEYS = [[846, 726], [749, 777], [541, 777], [782, 726], [697, 777]].map(([x, y]) => [x - 24, y - 23, 48, 46]); // ח מ ס י נ
  function sheet(ctx, k, cx, top, w, seed) { // A4 page with its margin around the capture
    const h = w * 297 / 210, pad = w * 14 / 210, im = IMG[k], iw = w - pad * 2;
    card(ctx, cx - w / 2, top, w, h, { r: 14, seed, shadow: 9, lw: 4 });
    if (im) ctx.drawImage(im, cx - iw / 2, top + pad, iw, iw * im.height / im.width);
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    popAt(ctx, t, ev.q1 + 0.02, 300, 420 + b, (c) => sheet(c, 'pr0', 0, -330, 470, 41), { rot: -0.07 });
    popAt(ctx, t, ev.q1 + 0.3, 640, 690 - b, (c) => cropAt(c, IMG.c3, O, [472, 118, 472, 464], 0, -265, 1.14, { seed: 42 }), { rot: 0.045 });
    const X = 1440;
    he(ctx, 'קפה ביד, חמש דקות שקט.', X, 232, { size: 62, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'בא לכם לפתור משהו?', X, 318, { size: 62, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 475, (c) => he(c, 'התשבץ היומי', 0, 0, { size: 142, w: 900, color: C.green, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 605, (c) => pill(c, 0, 0, 'תשבץ חדש בכל יום', { size: 56, w: 900, bg: C.blue, fg: '#fff', padX: 40, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. OPEN =================
  function shotOpen(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = cropAt(ctx, IMG.a0, O, WIDE, LC, 130, 1.16, { seed: 50 });
    ring(ctx, t, ev.ringToday, g.map(BX.today), { color: C.orange, pad: 6, rad: 40 });
    tip(ctx, t, ev.tipNew, '🌙 מתחלף בחצות', 'בכל יום מחכה לכם|תשבץ אחר', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipSame, '👪 אותו תשבץ לכולם', 'אפשר להשוות זמנים|עם המשפחה', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. WRITE =================
  function shotWrite(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const list = [{ t: 0, k: 'a0' }, { t: ev.tapClue + 0.1, k: 'b0' }, ...S.typing.map((x, i) => ({ t: x + 0.06, k: 'b' + (i + 1) }))];
    const l = states(ctx, t, list, O, LIST, DX + 200, 85, 0.95, { seed: 60, fade: 0.05 });
    const g = states(ctx, t, list, O, PLAY, 893, 85, 1.33, { seed: 61, fade: 0.05 });
    ring(ctx, t, ev.ringClue, l.map(BX.clue6), { color: C.blue, pad: 2, until: ev.tapClue + 0.3 });
    tapR(ctx, t, ev.tapClue, l.map(BX.clue6));
    S.typing.forEach((x, i) => tapR(ctx, t, x, g.map(KEYS[i])));
    ring(ctx, t, ev.ringFinal, g.map(BX.n), { color: C.red, pad: 5, rad: 10 });
    const mp = ease.outBack(clamp((t - S.steps[1].t - 0.3) / 0.45), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, DX + 200, 1005 + (1 - mp) * 500 - hop(t, 12), 350, { rot: 0.03 });
    tip(ctx, t, ev.tipKeys, '⌨️ מקלדת על המסך', 'במחשב אפשר גם|במקלדת הרגילה', { seed: 303, color: '#e3efff', y: 520 });
    tip(ctx, t, ev.ringFinal, '✨ אותיות סופיות', 'כותבים נ, ובסוף המילה|היא הופכת לבד ל־ן', { seed: 304, color: C.lilac, y: 790 });
  }
  // ================= 3. STUCK =================
  function shotStuck(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const list = [{ t: 0, k: 'c0' }, { t: ev.tapCheck + 0.1, k: 'c1' }, { t: ev.tapHint + 0.1, k: 'c3' }];
    const g = states(ctx, t, list, O, FULL, 925, 85, 1.18, { seed: 70, fade: 0.08 });
    ring(ctx, t, ev.ringCheck, g.map(BX.check), { color: C.purple, pad: 4, rad: 40, until: ev.tapCheck + 0.2 });
    tapR(ctx, t, ev.tapCheck, g.map(BX.check));
    ring(ctx, t, ev.ringNote, g.map(BX.note), { color: C.red, pad: 6, until: ev.ringHint });
    ring(ctx, t, ev.ringHint, g.map(BX.hint), { color: C.purple, pad: 4, rad: 40, until: ev.tapHint + 0.2 });
    tapR(ctx, t, ev.tapHint, g.map(BX.hint));
    he(ctx, 'מקפיצים את הכדור ורצים', DX + 230, 215, { size: 40, w: 800, maxW: 450, alpha: UI.fadeIn(t, S.steps[2].t + 0.3, 0.2) });
    states(ctx, t, list, O, WORD5, DX + 230, 255, 1.66, { seed: 71, fade: 0.08 });
    popAt(ctx, t, ev.tapHint + 0.25, DX + 230, 450, (c) => pill(c, 0, 0, 'דריבל!', { size: 60, w: 900, bg: '#e3f6ea', seed: 73 }), { rot: -0.03 });
    const mp = ease.outBack(clamp((t - S.steps[2].t - 0.3) / 0.45), 1.5);
    if (mp > 0) img(ctx, IMG.mascot, DX + 230, 1005 + (1 - mp) * 500 - hop(t, 12), 440, { rot: 0.03 });
    tip(ctx, t, ev.tapCheck + 0.3, '✓ בדיקה', 'אות לא נכונה|נצבעת באדום', { seed: 305, color: '#ffe3ea', y: 520 });
    tip(ctx, t, ev.tapHint + 0.3, '💡 גלו אות', 'האות הנכונה נכנסת|למשבצת שעומדים עליה', { seed: 306, color: C.yellow, y: 790 });
  }
  // ================= 4. SOLVED =================
  function shotWon(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const g = states(ctx, t, [{ t: 0, k: 'd0' }, { t: ev.won, k: 'd1' }], O, WON, LC, 95, 1.16, { seed: 80, fade: 0.12 });
    ring(ctx, t, ev.ringTime, g.map(BX.res), { color: C.red, pad: 6, until: ev.ringWa - 0.1 });
    ring(ctx, t, ev.ringWa, g.map(BX.wa), { color: C.red, pad: 6, rad: 44 });
    tip(ctx, t, ev.ringTime, '⏱️ רואים את הזמן', 'וכמה אותיות|גיליתם בדרך', { seed: 307, color: C.yellow, y: 520 });
    tip(ctx, t, ev.ringWa, '💬 מאתגרים חברים', 'שולחים בוואטסאפ,|בלי הפתרון', { seed: 308, color: '#e3f6ea', y: 790 });
    confetti(ctx, t, ev.won + 0.1, LC, 330, { n: 70, seed: 4 });
  }
  // ================= 5. TOPICS =================
  function shotTopics(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const out = clamp((t - ev.swap) / 0.2);
    if (out < 1) {
      const list = [{ t: 0, k: 'e0' }, { t: ev.pick1 + 0.08, k: 'e1' }, { t: ev.pick2 + 0.08, k: 'e2' }, { t: ev.pick3 + 0.08, k: 'e3' }];
      ctx.save(); ctx.globalAlpha *= 1 - out;
      const g = states(ctx, t, list, O, TOPICS, LC, 290, 1.16, { seed: 90, fade: 0.05 });
      ring(ctx, t, ev.ringMine, g.map(BX.mine), { color: C.green, pad: 6, rad: 40, until: ev.pick1 - 0.05 });
      [[ev.pick1, 't1'], [ev.pick2, 't2'], [ev.pick3, 't3'], [ev.tapGo, 'go']].forEach(([x, k]) => tapR(ctx, t, x, g.map(BX[k])));
      ctx.restore();
    }
    if (t >= ev.swap) {
      const g = cropAt(ctx, IMG.e4, O, [0, 0, 1000, 753], LC, 95, 1.16, { seed: 91, alpha: out });
      ring(ctx, t, ev.ringLine, g.map(BX.mineLine), { color: C.green, pad: 4 });
    }
    tip(ctx, t, ev.pick1, '🎯 לפחות שלושה', 'מתוך עשרה נושאים', { seed: 309, color: '#e3f6ea', y: 520 });
    tip(ctx, t, ev.ringLine, '📌 הבחירה נשמרת', 'וגם מחר יחכה לכם|תשבץ מהנושאים שלכם', { seed: 310, color: C.yellow, y: 790 });
  }
  // ================= 6. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[5]);
    const g = cropAt(ctx, IMG.a0, O, [520, 830, 376, 66], LC, 85, 1.75, { seed: 95 });
    ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5, rad: 50 });
    tapR(ctx, t, ev.tapPrint, g.map(BX.print));
    [['pr0', 'התשבץ', C.yellow, ev.page1, 300], ['pr1', 'הפתרון', '#e3f6ea', ev.page2, -300]].forEach(([k, lbl, col, t0, dx], i) => popAt(ctx, t, t0, LC + dx, 620, (c) => {
      sheet(c, k, 0, -360, 500, 96 + i);
      pill(c, 0, 370, lbl, { size: 44, w: 900, bg: col, seed: 98 + i });
    }, { rot: [0.012, -0.015][i] }));
    tip(ctx, t, ev.page1 + 0.2, '👓 אותיות גדולות', 'נוח לפתור גם על נייר', { seed: 311, color: '#e3efff', y: 520 });
    tip(ctx, t, ev.page2 + 0.3, '✅ פתרון בנפרד', 'בדף השני, כדי|לא להציץ בטעות', { seed: 312, color: '#ffe3ea', y: 790 });
  }
