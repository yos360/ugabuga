// Builds film.js, score.js and song.js of this tutorial from the 2026-12-26 one.
const fs = require('fs'), P = '../tutorial-2026-12-26-1/', rd = (n) => fs.readFileSync(P + n, 'utf8');
const rep = (x, a, b) => { if (!x.includes(a)) throw new Error('missing ' + a); return x.replace(a, () => b); };
const cut = (x, a, b, mid) => { const i = x.indexOf(a), j = x.indexOf(b, i); if (i < 0 || j < 0) throw new Error('cut ' + a); return x.slice(0, i) + mid + x.slice(j); };
let f = rd('film.js'), s = rd('score.js'), g = rd('song.js');
f = cut(f, '  // captures: #pack', '  function shotEnd', fs.readFileSync('scenes.js', 'utf8'));
f = cut(f, '// THE FILM', '(function', '// THE FILM (16:9 tutorial): the daily crossword (/daily-crossword). Real captures on the left, step header + tips on the right.\n// Hook and end card: the pixelcore reading room (px/), nearest-neighbour at 4x.\n');
f = rep(f, "he(ctx, 'חוברת ט״ו בשבט', X, 230", "he(ctx, 'התשבץ היומי', X, 230");
f = rep(f, "'ugabuga.co.il/holidays/tu-bishvat', { size: 50", "'ugabuga.co.il/daily-crossword', { size: 56");
f = rep(f, 'לאיזו כיתה תדפיסו? 💬', 'אילו נושאים תבחרו? 💬');
f = f.replace(/for \(const k of \['p0'.*?\)\]\)/, "for (const k of ['a0', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'c0', 'c1', 'c3', 'd0', 'd1', 'e0', 'e1', 'e2', 'e3', 'e4', 'pr0', 'pr1'])");
f = cut(f, '    { t0: 0, fn: shotHook }', '  ];', '    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotOpen }, { t0: T(4), fn: shotWrite }, { t0: T(7), fn: shotStuck },\n    { t0: T(10), fn: shotWon }, { t0: T(12), fn: shotTopics }, { t0: T(15), fn: shotPrint }, { t0: T(17), fn: shotEnd },\n');
s = cut(s, '// UGABUGA tutorial', '(function', '// UGABUGA tutorial (16:9): the daily crossword (/daily-crossword).\n// Facts and labels: src/dailycw/{Game.jsx,text.js,core.js,DailyCrosswordPage.jsx}. Screens: shoot.cjs (puzzle no. 1, already over).\n');
s = cut(s, '  const S = {', '  const { chords', '  const S = { hook: [0, T(2)], open: [T(2), T(4)], write: [T(4), T(7)], stuck: [T(7), T(10)], won: [T(10), T(12)], topics: [T(12), T(15)], print: [T(15), T(17)], end: [T(17), DURATION] };\n  const typing = [0, 1, 2, 3, 4].map((i) => T(4, 3 + i * 0.5)); // ח מ ס י נ, one key every half beat\n');
s = cut(s, "[13, 0, 4, 'C']", "    [17, 0, 4, 'C']", "[13, 0, 4, 'Am'], [14, 0, 4, 'F'], [15, 0, 4, 'Dm'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],\n");
s = cut(s, '    // 1. class', '    logo:', `    // 1. open
    ringToday: T(2, 1), tipNew: T(2, 0.75), tipSame: T(2, 3),
    // 2. write
    ringClue: T(4, 1), tapClue: T(4, 2), tipKeys: T(4, 2.75), ringFinal: T(5, 2),
    // 3. stuck
    ringCheck: T(7, 1), tapCheck: T(7, 1.75), ringNote: T(7, 2.75), ringHint: T(8, 1), tapHint: T(8, 2),
    // 4. solved
    won: T(10, 0.75), ringTime: T(10, 1.5), ringWa: T(10, 3.5),
    // 5. topics
    ringMine: T(12, 0.5), pick1: T(12, 1.5), pick2: T(12, 2.25), pick3: T(12, 3), tapGo: T(13, 0.5), swap: T(13, 1.25), ringLine: T(13, 2.5),
    // 6. print
    ringPrint: T(15, 0.25), tapPrint: T(15, 0.75), page1: T(15, 1.25), page2: T(15, 2.75),
`);
const st = [['open', 'פותחים תשבץ', 'כעשר הגדרות,|בערך חמש דקות', '#e08a00'], ['write', 'כותבים תשובה', 'לוחצים על הגדרה|ומקלידים אות אחרי אות', '#226bd7'], ['stuck', 'נתקעתם?', 'שני כפתורים|שמצילים את המצב', '#8a4fd8'], ['won', 'פתרתם!', 'עכשיו התור|של החברים', '#cf2f56'], ['topics', 'הנושאים שלי', 'בוחרים מה אוהבים|ומקבלים תשבץ אישי', '#23874d'], ['print', 'מדפיסים', 'למי שאוהב עט ונייר,|וגם לסבא ולסבתא', '#e08a00']];
s = cut(s, "    { n: 1, sec:", '  ].map(', st.map(([sec, a, b, c], i) => `    { n: ${i + 1}, sec: '${sec}', title: '${a}', sub: '${b}', color: '${c}' },\n`).join(''));
s = s.replace(/const CHIPS = .*;/, "const CHIPS = [['⏱️', 'חמש דקות'], ['🎯', 'לפי נושאים'], ['🖨️', 'גם להדפסה']];");
s = rep(s, 'steps, lines, CHIPS,', 'steps, typing, CHIPS,');
g = rep(g, 'the Tu BiShvat booklet tutorial', 'the daily crossword tutorial');
g = cut(g, 'const taps = [', '// every finished step', `const taps = [ev.ringToday, ev.ringClue, ev.tapClue, ev.ringCheck, ev.tapCheck, ev.ringHint, ev.tapHint, ev.ringTime, ev.ringWa, ev.ringMine, ev.pick1, ev.pick2, ev.pick3, ev.tapGo, ev.ringLine, ev.ringPrint, ev.tapPrint];
const tapNotes = ['C5', 'E5', 'G5', 'E5', 'A4', 'E5', 'C6', 'E5', 'G5', 'E5', 'A5', 'C6', 'E6', 'G5', 'C6', 'D5', 'A5'];
for (const [i, t0] of taps.entries()) { fx.addMono(I.pop(1300 + (i % 8) * 70, 20 + i), t0, 0.28); keys.addMono(I.marimba(m(tapNotes[i])), t0, 0.24); }
// the word being typed: a key click and a rising note for each letter
for (const [i, t0] of sc.typing.entries()) { drums.addMono(I.woodTick(1.2 + i * 0.06), t0, 0.32); keys.addMono(I.marimba(m(['G4', 'A4', 'B4', 'D5', 'G5'][i])), t0, 0.32); }
for (const [i, t0] of [ev.tipNew, ev.tipSame, ev.tipKeys, ev.ringNote].entries()) { fx.addMono(I.pop(1400, 30 + i), t0, 0.22); keys.addMono(I.marimba(m('G5')), t0, 0.2); }
// solved: a small fanfare
for (const [i, n] of ['C5', 'E5', 'G5', 'C6', 'E6'].entries()) { const mb = I.musicBox(m(n) + 12, { decay: 1.4 }); keys.addMono(mb, ev.won + i * 0.07, 0.3); verb.addMono(mb, ev.won + i * 0.07, 0.14); }
drums.addMono(CR, ev.won, 0.26, 0.1);
for (const t0 of [ev.page1, ev.page2]) fx.addMono(I.noiseSweep(0.14, 1200, 5000, { q: 0.8, pink: true }), t0, 0.2);
`);
g = rep(g, '[ev.sheet3 + 0.1, ev.tapOn + 0.1, ev.cover + 0.1, ev.ringPdf + 0.1]', '[ev.ringFinal, ev.tapHint + 0.1, ev.ringLine + 0.1, ev.page2 + 0.1]');
g = rep(g, '[ev.swapPr, ev.dialog]', '[ev.swap]');
f = f.replace(/.*home-schoolgirl.*\n/, '');
fs.writeFileSync('film.js', f); fs.writeFileSync('score.js', s); fs.writeFileSync('song.js', g);
