  // captures: the page at 1000 CSS px, DSF 2 (shoot.cjs, shoot3.cjs); print pages 862x1219 (shoot2.cjs)
  const O = [0, 0], PAGEBOX = [0, 0, 862, 1219];
  const HUB = [60, 20, 880, 562], TITLE = [160, 20, 680, 100], MODE = [330, 155, 340, 64], FIELDS = [116, 218, 768, 230];
  const BX = { noah: [68, 147, 207, 135], ready: [511, 164, 127, 47], fill: [362, 164, 140, 47], bw: [409, 227, 102, 47], name: [506, 386, 361, 47], grade: [133, 386, 361, 47], print: [116, 522, 220, 52] };
  const page = (c, k, cx, top, w, seed) => cropAt(c, IMG[k], O, PAGEBOX, cx, top, w / 862, { seed });
  // the six cut-out figures of the print page, up to the fold line: [x, y]
  const FIG = { noah: [554, 138], wife: [318, 138], dove: [82, 138], elephant: [554, 592], giraffe: [318, 592], rainbow: [82, 592] };
  function standing(ctx, t, t0, k, cx, bottom, h, { rot = 0, seed = 1 } = {}) {
    const p = ease.outBack(clamp((t - t0) / 0.35), 1.6); if (p <= 0) return;
    const s = h / 360, w = 218 * s;
    ctx.save(); ctx.translate(cx, bottom); ctx.rotate(rot); ctx.scale(1, p);
    ctx.fillStyle = 'rgba(20,22,45,0.22)'; ctx.beginPath(); ctx.ellipse(8, 4, w * 0.6, 14, 0, 0, Math.PI * 2); ctx.fill();
    cropAt(ctx, IMG.c3, O, [FIG[k][0] + 4, FIG[k][1] + 4, 218, 360], 0, -h, s, { seed: 500 + seed });
    ctx.restore();
  }

  // ================= HOOK =================
  function shotHook(ctx, t) {
    heroBg(ctx, t);
    card(ctx, 1000, 130, 880, 920, { fill: 'rgba(255,254,250,0.95)', r: 34, seed: 5, shadow: 10, lw: 4 });
    const b = -hop(t, 6);
    [['c1', 250, 330, -0.09, 0.02], ['c2', 760, 330, 0.08, 0.25], ['c0', 300, 690, 0.05, 0.5], ['c3', 690, 640, -0.03, 0.75]].forEach(([k, x, y, r, d], i) =>
      popAt(ctx, t, ev.q1 + d, x, y + b * (i % 2 ? 1 : -1), (c) => page(c, k, 0, -300, 420, 41 + i), { rot: r }));
    const X = 1440;
    he(ctx, 'קיבלתם עבודה בתנ״ך?', X, 232, { size: 66, w: 800, alpha: UI.fadeIn(t, ev.q1, 0.2), maxW: 810 });
    he(ctx, 'לא יודעים איך להתחיל?', X, 318, { size: 58, w: 900, color: C.blue, alpha: UI.fadeIn(t, ev.q1 + 0.25, 0.2), maxW: 810 });
    popAt(ctx, t, ev.q2, X, 470, (c) => he(c, 'עבודות בתנ״ך', 0, 0, { size: 132, w: 900, color: C.purple, maxW: 800 }), { rot: -0.02 });
    popAt(ctx, t, ev.title, X, 600, (c) => pill(c, 0, 0, 'בוחרים סיפור ומדפיסים', { size: 52, w: 900, bg: C.blue, fg: '#fff', padX: 38, seed: 12 }), { rot: -0.02, dur: 0.35 });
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
  // ================= 1. STORY =================
  function shotPick(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[0]);
    const g = cropAt(ctx, IMG.hub, O, HUB, LC, 70, 1.3, { seed: 50 });
    ring(ctx, t, ev.ringNoah, g.map(BX.noah), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapNoah, g.map(BX.noah));
    popAt(ctx, t, ev.opened, LC, 930, (c) => cropAt(c, IMG.p0, O, TITLE, 0, -65, 1.32, { seed: 51 }), { rot: -0.01 });
    tip(ctx, t, ev.tipStories, '📜 12 סיפורים', 'מבריאת העולם|עד יונה והדג הגדול', { seed: 301, color: '#ffedd5', y: 520 });
    tip(ctx, t, ev.tipGrades, '🎒 לאיזו כיתה?', 'מתאים בעיקר|לכיתות ב׳ עד ה׳', { seed: 302, color: '#e3efff', y: 790 });
  }
  // ================= 2. READY OR WRITE =================
  function shotMode(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[1]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, { t: ev.tapFill + 0.1, k: 'pfill' }], O, MODE, LC, 75, 2.5, { seed: 60, fade: 0.1 });
    ring(ctx, t, ev.ringReady, g.map(BX.ready), { color: C.blue, pad: 5, until: ev.tapFill - 0.1 });
    ring(ctx, t, ev.tapFill + 0.1, g.map(BX.fill), { color: C.red, pad: 5 });
    tapR(ctx, t, ev.tapFill, g.map(BX.fill));
    [['c0', 'עבודה מוכנה', C.yellow, ev.sheetReady], ['f0', 'הילד כותב לבד', '#ffe3ea', ev.sheetFill]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -298 : 298), 650, (c) => {
      cropAt(c, IMG[k], O, [50, 50, 762, 820], 0, -345, 0.72, { seed: 62 + i });
      pill(c, 0, 315, lbl, { size: 42, w: 900, bg: col, seed: 66 + i });
    }, { rot: [0.012, -0.012][i] }));
    tip(ctx, t, ev.tipReady, '📖 עבודה מוכנה', 'הסיפור, פסוק|ומה למדתי', { seed: 303, color: C.yellow, y: 520 });
    tip(ctx, t, ev.tipFill, '✏️ הילד כותב לבד', 'הכותרות נשארות,|ובמקום הטקסט יש שורות', { seed: 304, color: '#ffe3ea', y: 790 });
  }
  // ================= 3. NAME + COLOUR =================
  function shotName(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[2]);
    const g = states(ctx, t, [{ t: 0, k: 'p0' }, ...[1, 2, 3, 4].map((n) => ({ t: ev.type1 + (n - 1) * 0.13, k: 'n' + n })), { t: ev.grade, k: 'n5' }, { t: ev.tapBw + 0.1, k: 'nbw' }], O, FIELDS, LC, 70, 1.48, { seed: 70, fade: 0.05 });
    ring(ctx, t, ev.ringName, g.map(BX.name), { color: C.purple, pad: 4, until: ev.grade - 0.1 });
    ring(ctx, t, ev.grade, g.map(BX.grade), { color: C.purple, pad: 4, until: ev.cover + 0.4 });
    ring(ctx, t, ev.tapBw - 0.4, g.map(BX.bw), { color: C.red, pad: 4 });
    tapR(ctx, t, ev.tapBw, g.map(BX.bw));
    popAt(ctx, t, ev.cover, LC, 585, (c) => { const s = cropAt(c, IMG[t >= ev.tapBw + 0.1 ? "b0" : "c0"], O, [70, 62, 722, 186], 0, -122, 1.3, { seed: 72 }); ring(c, t, ev.cover + 0.4, s.map([192, 208, 596, 38]), { color: C.purple, pad: 2 }); });
    [['c3', 'בצבע', C.yellow, ev.colA], ['b3', 'שחור־לבן', '#eceef4', ev.colB]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -290 : 290), 878, (c) => {
      cropAt(c, IMG[k], O, [76, 134, 710, 374], 0, -140, 0.64, { seed: 74 + i });
      pill(c, 0, 142, lbl, { size: 34, w: 900, bg: col, seed: 76 + i });
    }));
    tip(ctx, t, ev.cover + 0.3, '👧 שם וכיתה', 'לא חובה. אפשר גם|להשאיר קו ולכתוב ביד', { seed: 305, color: C.lilac, y: 520 });
    tip(ctx, t, ev.colB, '🖍️ שחור־לבן', 'הילדים צובעים בעצמם|את השלטים והדמויות', { seed: 306, color: C.yellow, y: 790 });
  }
  // ================= 4. MODEL: the cut-outs stand on a tray, as in the page's building steps =================
  function ark(ctx, t) {
    // rainbow on card, behind the ark (step 4 of the page)
    const rp = ease.outCubic(clamp((t - ev.rainbow) / 0.5));
    if (rp > 0) ['#e5484d', '#f59a3c', '#f6d743', '#5bb667', '#4b8fe2', '#8a63d2'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 27; ctx.beginPath(); ctx.arc(LC, 640, 480 - i * 26, Math.PI, Math.PI + Math.PI * rp); ctx.stroke(); });
    // the blue tray (step 1)
    popAt(ctx, t, ev.model, LC, 860, (c) => {
      card(c, -575, -230, 1150, 400, { fill: '#9fd4f5', r: 60, seed: 90, shadow: 14, lw: 5 });
      c.save(); c.beginPath(); c.roundRect(-570, -225, 1140, 390, 56); c.clip();
      for (let r = 0; r < 6; r++) { c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 6; c.beginPath(); for (let x = -580; x <= 580; x += 10) c.lineTo(x, -190 + r * 66 + 8 * Math.sin(x / 34 + r * 2 + t * 2)); c.stroke(); }
      c.restore();
    }, { over: 1.4 });
    // the shoe box with brown strips and a roof (steps 2 and 3)
    popAt(ctx, t, ev.box, LC, 660, (c) => {
      card(c, -300, -120, 600, 240, { fill: '#c98f55', r: 14, seed: 91, shadow: 10, lw: 5 });
      for (let i = 1; i < 5; i++) G.line(c, [[-296, -120 + i * 48], [296, -120 + i * 48]], { color: '#8a5a2b', lw: 5, seed: 92 + i, amp: 1.5 });
      c.beginPath(); c.moveTo(-340, -116); c.lineTo(-210, -240); c.lineTo(210, -240); c.lineTo(340, -116); c.closePath(); c.fillStyle = '#a4672f'; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
      card(c, -62, 0, 124, 118, { fill: '#5b3a1c', r: 10, seed: 97, shadow: 0, lw: 5 });
      pill(c, 0, -62, 'תיבת נח', { size: 50, w: 900, bg: '#fff1cc', padX: 34, seed: 98, shadow: 5 });
    }, { over: 1.5 });
    standing(ctx, t, ev.figs, 'noah', LC + 238, 960, 300, { seed: 1, rot: 0.01 });
    standing(ctx, t, ev.figs + 0.25, 'wife', LC + 462, 985, 300, { seed: 2, rot: -0.015 });
    standing(ctx, t, ev.figs + 0.5, 'elephant', LC - 235, 960, 270, { seed: 3, rot: -0.01 });
    standing(ctx, t, ev.figs + 0.75, 'giraffe', LC - 450, 985, 290, { seed: 4, rot: 0.015 });
    standing(ctx, t, ev.figs + 1.0, 'dove', LC + 5, 1000, 210, { seed: 5 });
  }
  function shotModel(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[3]);
    const out = clamp((t - ev.model + 0.1) / 0.25);
    if (out < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - out; ctx.translate(0, out * 200);
      [['c2', 'שלטים לדגם', C.yellow, ev.labels], ['c3', 'דמויות עומדות', '#e3f6ea', ev.sheetFig]].forEach(([k, lbl, col, t0], i) => popAt(ctx, t, t0, LC + (i ? -298 : 298), 500, (c) => {
        cropAt(c, IMG[k], O, [56, 50, 750, 990], 0, -420, 0.72, { seed: 82 + i });
        pill(c, 0, 385, lbl, { size: 46, w: 900, bg: col, seed: 86 + i });
      }, { rot: [0.012, -0.012][i] }));
      ctx.restore();
    }
    if (t >= ev.model) ark(ctx, t);
    tip(ctx, t, ev.tipCut, '✂️ גוזרים ומקפלים', 'מדביקים את הרגלית,|והדמות עומדת', { seed: 307, color: '#e3f6ea', y: 520 });
    tip(ctx, t, ev.box, '🛠️ איך בונים דגם?', 'הוראות קצרות|מחכות בדף הסיפור', { seed: 308, color: '#ffedd5', y: 790 });
  }
  // ================= 5. PRINT =================
  function shotPrint(ctx, t) {
    bg(ctx); header(ctx, t, S.steps[4]);
    const out = clamp((t - ev.swapPr) / 0.2);
    if (out < 1) {
      const g = cropAt(ctx, IMG.side, O, [100, 460, 780, 640], LC, 110, 1.42, { seed: 80, alpha: 1 - out });
      ring(ctx, t, ev.ringPrint, g.map(BX.print), { color: C.red, pad: 5, until: ev.swapPr - 0.05 });
      tapR(ctx, t, ev.tapPrint, g.map(BX.print));
    }
    for (let i = 0; i < 4; i++) popAt(ctx, t, ev.swapPr + 0.1 + i * 0.2, LC + (1.5 - i) * 296, 400, (c) => { page(c, 'c' + i, 0, -240, 240, 81 + i); pill(c, 0, 168, ['עבודה', 'עבודה', 'שלטים', 'דמויות'][i], { size: 36, w: 900, bg: [C.yellow, C.yellow, '#ffe3ea', '#e3f6ea'][i], seed: 86 + i }); }, { rot: (i % 2 ? 1 : -1) * 0.015 });
    popAt(ctx, t, ev.dialog, LC, 830, (c) => { const g = cropAt(c, IMG.dlg, O, [644, 125, 298, 58], 0, -80, 2.8, { seed: 97 }); ring(c, t, ev.ringPdf, g.map([777, 131, 153, 46]), { color: C.red, pad: 5 }); });
    tip(ctx, t, ev.tipPages, '📄 ארבעה דפים', 'שני דפי עבודה,|שלטים ודמויות', { seed: 309, color: C.yellow, y: 520 });
    tip(ctx, t, ev.ringPdf, '🖨️ הדפסה או PDF', 'מדפיסים עכשיו|או שומרים כקובץ', { seed: 310, color: '#ffe3ea', y: 790 });
  }

