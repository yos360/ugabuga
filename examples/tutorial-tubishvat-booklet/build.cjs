// Builds film.js, score.js and song.js of this tutorial from the 2026-12-25 one.
const fs = require('fs'), P = '../tutorial-2026-12-25-1/', rd = (n) => fs.readFileSync(P + n, 'utf8');
const rep = (x, a, b) => { if (!x.includes(a)) throw new Error('missing ' + a); return x.replace(a, () => b); };
const cut = (x, a, b, mid) => { const i = x.indexOf(a), j = x.indexOf(b, i); if (i < 0 || j < 0) throw new Error('cut ' + a); return x.slice(0, i) + mid + x.slice(j); };
let f = rd('film.js'), s = rd('score.js'), g = rd('song.js');
f = cut(f, '  // captures: the page', '  function shotEnd', fs.readFileSync('scenes.js', 'utf8'));
f = cut(f, '// THE FILM', '(function', '// THE FILM (16:9 tutorial): the Tu BiShvat booklet by class (/holidays/tu-bishvat). Real captures on the left, step header + tips on the right.\n// Hook and end card: the pixelcore reading room (px/), nearest-neighbour at 4x.\n');
f = rep(f, "he(ctx, 'זמנים באנגלית', X, 230", "he(ctx, 'חוברת ט״ו בשבט', X, 230");
f = rep(f, 'ugabuga.co.il/learn/english-grammar/worksheets', 'ugabuga.co.il/holidays/tu-bishvat').replace("{ size: 36, w: 600, bg: C.blue", "{ size: 50, w: 600, bg: C.blue");
f = rep(f, 'איזה זמן הכי מבלבל אתכם? 💬', 'לאיזו כיתה תדפיסו? 💬');
f = f.replace(/for \(const k of \['top'[^\]]*\]\)/, "for (const k of ['p0', 'pgan', 'pg1st', 'puncheck', 'n1', 'n2', 'n3', 'n4', 'song', 's0', 's1', 's2', 's3', 'dlg', 'w-gan', 'w-g56', ...Array.from({ length: 9 }, (_, i) => 'pg' + i)])");
f = cut(f, '    { t0: 0, fn: shotHook }', '  ];', '    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotMark }, { t0: T(8), fn: shotName },\n    { t0: T(10), fn: shotPrint }, { t0: T(13), fn: shotSong }, { t0: T(17), fn: shotEnd },\n');
s = cut(s, '// UGABUGA tutorial', '(function', '// UGABUGA tutorial (16:9): Tu BiShvat booklet by class (/holidays/tu-bishvat).\n// Facts and labels: src/components/tubishvat/TuBishvatPack.jsx, TuBishvatSong.jsx + data/tuBishvatPack.js. Screens: shoot.cjs, shoot2.cjs.\n');
s = s.replace(/const S = \{.*\};/, 'const S = { hook: [0, T(2)], pick: [T(2), T(5)], mark: [T(5), T(8)], name: [T(8), T(10)], print: [T(10), T(13)], song: [T(13), T(17)], end: [T(17), DURATION] };\n  const lines = [T(13, 2), T(14, 2), T(15, 2), T(16, 2)]; // the song on the page, one line a bar');
s = cut(s, "    [11, 0, 4, 'Am']", "    [17, 0, 4, 'C']", "    [11, 0, 4, 'F'], [12, 0, 2, 'Gsus'], [12, 2, 2, 'G'], [13, 0, 4, 'C'], [14, 0, 4, 'C'], [15, 0, 4, 'C'], [16, 0, 4, 'C'],\n");
s = cut(s, '    // 1. tense list', '    logo:', `    // 1. class
    ringGrades: T(2, 1), tapGan: T(2, 2.75), sheet1: T(2, 3.25), tipGrades: T(2, 1.75), tapG1: T(3, 1), sheet2: T(3, 1.5), sheet3: T(3, 3), tipSheet: T(3, 3.5),
    // 2. parts
    pages: T(5, 0.75), tipParts: T(5, 2), ringSearch: T(6, 0), tapOff: T(6, 1), tapOn: T(7, 0.5),
    // 3. name
    ringName: T(8, 0.75), type1: T(8, 1.25), cover: T(8, 2.5),
    // 4. print
    ringPrint: T(10, 0.5), tapPrint: T(10, 1.5), swapPr: T(10, 2.25), tipPages: T(11, 0.5), dialog: T(11, 2), ringPdf: T(12, 0),
    // 5. song
    tapPlay: T(13, 1.6),
`);
const st = [['pick', 'בוחרים כיתה', 'והחוברת מתאימה|את עצמה', '#e08a00'], ['mark', 'מסמנים דפים', 'מה שמסומן ב־✓|נכנס לחוברת', '#226bd7'], ['name', 'כותבים שם', 'והוא מופיע על|שער החוברת', '#8a4fd8'], ['print', 'מדפיסים', 'לחיצה אחת,|וכל הדפים יחד', '#cf2f56'], ['song', 'שרים יחד', 'לוחצים ״לנגן ולשיר״,|והשורה ששרים מוארת', '#23874d']];
s = cut(s, "    { n: 1, sec: 'pick'", '  ].map(', st.map(([sec, a, b, c], i) => `    { n: ${i + 1}, sec: '${sec}', title: '${a}', sub: '${b}', color: '${c}' },\n`).join(''));
s = s.replace(/const CHIPS = .*;/, "const CHIPS = [['🖍️', 'צביעה'], ['🔎', 'תפזורת'], ['🎵', 'שיר']];");
s = rep(s, 'steps, CHIPS,', 'steps, lines, CHIPS,');
g = rep(g, 'the English tense worksheets tutorial', 'the Tu BiShvat booklet tutorial');
g = cut(g, 'const taps = [', '// every finished step', `const taps = [ev.ringGrades, ev.tapGan, ev.tapG1, ev.ringSearch, ev.tapOff, ev.tapOn, ev.ringName, ev.type1, ev.type1 + 0.13, ev.type1 + 0.26, ev.type1 + 0.39, ev.ringPrint, ev.tapPrint, ev.ringPdf, ev.tapPlay];
const tapNotes = ['C5', 'E5', 'G5', 'E5', 'A5', 'C6', 'E5', 'C5', 'D5', 'E5', 'G5', 'E5', 'G5', 'D6', 'C6'];
for (const [i, t0] of taps.entries()) { fx.addMono(I.pop(1300 + (i % 8) * 70, 20 + i), t0, 0.28); keys.addMono(I.marimba(m(tapNotes[i])), t0, 0.24); }
for (const [i, t0] of [ev.tipGrades, ev.tipSheet, ev.tipParts, ev.tapOff + 0.2, ev.type1 + 0.6, ev.tipPages].entries()) { fx.addMono(I.pop(1400, 30 + i), t0, 0.22); keys.addMono(I.marimba(m('G5')), t0, 0.2); }
// sheets landing on the desk
for (const [i, t0] of [ev.sheet1, ev.sheet2, ev.sheet3, ev.pages, ev.pages + 0.2, ev.pages + 0.4, ...Array.from({ length: 9 }, (_, k) => ev.swapPr + 0.1 + k * 0.12)].entries()) fx.addMono(I.noiseSweep(0.12, 1200, 5000, { q: 0.8, pink: true }), t0, 0.14);
// the song of the page (TUNE in data/tuBishvatPack.js, "Frère Jacques", public domain): music box, one line a bar
{ const TUNE = [[['C', 1], ['D', 1], ['E', 1], ['C', 1]], [['E', 1], ['F', 1], ['G', 2]], [['G', 0.5], ['A', 0.5], ['G', 0.5], ['F', 0.5], ['E', 1], ['C', 1]], [['C', 1], ['G-', 1], ['C', 2]]];
  sc.lines.forEach((t0, i) => { let at = t0; for (const [n, beats] of TUNE[i]) { const k = n === 'G-' ? 'G4' : n + '5'; const mb = I.musicBox(m(k) + 12, { decay: 1.2 }); keys.addMono(mb, at, 0.34); verb.addMono(mb, at, 0.12); keys.addMono(I.marimba(m(k)), at, 0.34); at += beats * BEAT; } }); }
`);
g = rep(g, '[ev.tipSix + 0.1, ev.type2 + 0.1, ev.swap + 0.1, ev.swapFresh + 0.1, ev.ringPdf + 0.1]', '[ev.sheet3 + 0.1, ev.tapOn + 0.1, ev.cover + 0.1, ev.ringPdf + 0.1]');
g = cut(g, '// the page turn to the topic page', 'for (const [k, v] of Object.entries(ev))', "for (const t0 of [ev.swapPr, ev.dialog]) fx.addMono(I.noiseSweep(0.25, 900, 5000, { q: 0.8, pink: true }), t0 + 0.1, 0.16);\n");
fs.writeFileSync('film.js', f); fs.writeFileSync('score.js', s); fs.writeFileSync('song.js', g);
