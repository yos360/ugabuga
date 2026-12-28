// Builds film.js, score.js and song.js of this tutorial from the 2026-12-26 one.
const fs = require('fs'), P = '../tutorial-2026-12-26-1/', rd = (n) => fs.readFileSync(P + n, 'utf8');
const rep = (x, a, b) => { if (!x.includes(a)) throw new Error('missing ' + a); return x.replace(a, () => b); };
const cut = (x, a, b, mid) => { const i = x.indexOf(a), j = x.indexOf(b, i); if (i < 0 || j < 0) throw new Error('cut ' + a); return x.slice(0, i) + mid + x.slice(j); };
let f = rd('film.js'), s = rd('score.js'), g = rd('song.js');
f = cut(f, '  // captures: #pack', '  function shotEnd', fs.readFileSync('scenes.js', 'utf8'));
f = rep(f, 'the Tu BiShvat booklet by class (/holidays/tu-bishvat)', 'Bible story projects to print (/printables/tanakh-projects)');
f = rep(f, "he(ctx, 'חוברת ט״ו בשבט', X, 230", "he(ctx, 'עבודות בתנ״ך להדפסה', X, 230");
f = rep(f, "'ugabuga.co.il/holidays/tu-bishvat', { size: 50", "'ugabuga.co.il/printables/tanakh-projects', { size: 44");
f = rep(f, 'לאיזו כיתה תדפיסו? 💬', 'איזה סיפור תבחרו? 💬');
f = cut(f, "for (const k of ['p0'", ') IMG[k]', "for (const k of ['hub', 'p0', 'pfill', 'n1', 'n2', 'n3', 'n4', 'n5', 'nbw', 'side', 'dlg', 'c0', 'c1', 'c2', 'c3', 'b0', 'b3', 'f0']");
f = cut(f, '    { t0: 0, fn: shotHook }', '  ];', '    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotMode }, { t0: T(8), fn: shotName },\n    { t0: T(11), fn: shotModel }, { t0: T(14), fn: shotPrint }, { t0: T(17), fn: shotEnd },\n');
s = cut(s, '// UGABUGA tutorial', '(function', '// UGABUGA tutorial (16:9): Bible story projects (/printables/tanakh-projects).\n// Facts and labels: src/pages/printables/TanakhProjects.jsx + data/tanakhProjects.js. Screens: shoot.cjs, shoot2.cjs, shoot3.cjs.\n');
s = cut(s, 'const S = {', '  const { chords', 'const S = { hook: [0, T(2)], pick: [T(2), T(5)], mode: [T(5), T(8)], name: [T(8), T(11)], model: [T(11), T(14)], print: [T(14), T(17)], end: [T(17), DURATION] };\n');
s = rep(s, "[13, 0, 4, 'C'], [14, 0, 4, 'C'], [15, 0, 4, 'C'], [16, 0, 4, 'C'],", "[13, 0, 4, 'Am'], [14, 0, 4, 'C'], [15, 0, 4, 'F'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],");
s = cut(s, '    // 1. class', '    logo:', `    // 1. story
    tipStories: T(2, 1.5), ringNoah: T(3, 0), tapNoah: T(3, 1), opened: T(3, 1.75), tipGrades: T(3, 2),
    // 2. ready or write
    ringReady: T(5, 0.75), sheetReady: T(5, 1.25), tipReady: T(5, 2.25), tapFill: T(6, 1), sheetFill: T(6, 1.5), tipFill: T(6, 1.5),
    // 3. name, class, colour
    ringName: T(8, 0.5), type1: T(8, 1), grade: T(8, 2.5), cover: T(8, 3.25), tapBw: T(9, 2.5), colA: T(9, 1.5), colB: T(9, 3),
    // 4. model
    labels: T(11, 0.5), sheetFig: T(11, 1), tipCut: T(11, 2), model: T(12, 0.5), box: T(12, 1.25), figs: T(12, 2), rainbow: T(12, 1.75),
    // 5. print
    ringPrint: T(14, 0.5), tapPrint: T(14, 1.75), swapPr: T(14, 2.5), tipPages: T(15, 0), dialog: T(15, 1), ringPdf: T(15, 2),
`);
const st = [['pick', 'בוחרים סיפור', 'לוחצים עליו,|והעבודה נפתחת', '#e08a00'], ['mode', 'בוחרים גרסה', 'עבודה מוכנה,|או שורות לכתיבה', '#226bd7'], ['name', 'שם וצבע', 'השם מופיע בעבודה|ועל אחד השלטים', '#8a4fd8'], ['model', 'בונים דגם', 'עם השלטים והדמויות|שמודפסים עם העבודה', '#23874d'], ['print', 'מדפיסים', 'לחיצה אחת,|וכל הדפים יחד', '#cf2f56']];
s = cut(s, "    { n: 1, sec: 'pick'", '  ].map(', st.map(([sec, a, b, c], i) => `    { n: ${i + 1}, sec: '${sec}', title: '${a}', sub: '${b}', color: '${c}' },\n`).join(''));
s = s.replace(/const CHIPS = .*;/, "const CHIPS = [['📄', 'עבודה'], ['🏷️', 'שלטים'], ['🧍', 'דמויות']];");
s = rep(s, 'steps, lines, CHIPS,', 'steps, CHIPS,');
g = rep(g, 'the Tu BiShvat booklet tutorial', 'the Bible projects tutorial');
g = cut(g, 'const taps = [', '// every finished step', `const taps = [ev.ringNoah, ev.tapNoah, ev.ringReady, ev.tapFill, ev.ringName, ev.type1, ev.type1 + 0.13, ev.type1 + 0.26, ev.type1 + 0.39, ev.grade, ev.tapBw, ev.ringPrint, ev.tapPrint, ev.ringPdf];
const tapNotes = ['C5', 'G5', 'E5', 'A5', 'E5', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'E5', 'G5', 'D6'];
for (const [i, t0] of taps.entries()) { fx.addMono(I.pop(1300 + (i % 8) * 70, 20 + i), t0, 0.28); keys.addMono(I.marimba(m(tapNotes[i])), t0, 0.24); }
for (const [i, t0] of [ev.tipStories, ev.tipGrades, ev.tipReady, ev.tipFill, ev.cover + 0.3, ev.tipCut, ev.tipPages].entries()) { fx.addMono(I.pop(1400, 30 + i), t0, 0.22); keys.addMono(I.marimba(m('G5')), t0, 0.2); }
// sheets landing on the desk
for (const t0 of [ev.sheetReady, ev.sheetFill, ev.colA, ev.colB, ev.labels, ev.sheetFig, ...[0, 1, 2, 3].map((k) => ev.swapPr + 0.1 + k * 0.2)]) fx.addMono(I.noiseSweep(0.12, 1200, 5000, { q: 0.8, pink: true }), t0, 0.14);
// the model: the tray and the box land, five figures stand up on a rising scale, the rainbow is a harp of bells
fx.addMono(I.thud(90, 0.08), ev.model, 0.4); fx.addMono(I.thud(120, 0.07), ev.box, 0.45);
for (const [i, n] of ['A4', 'C5', 'E5', 'G5', 'A5'].entries()) { keys.addMono(I.marimba(m(n)), ev.figs + i * 0.25, 0.32, -0.3 + i * 0.15); fx.addMono(I.pop(1100 + i * 90, 60 + i), ev.figs + i * 0.25, 0.25); }
for (const [i, n] of ['A5', 'C6', 'E6', 'G6', 'A6', 'C7'].entries()) { const mb = I.musicBox(m(n), { decay: 1.2 }); keys.addMono(mb, ev.rainbow + i * 0.08, 0.16); verb.addMono(mb, ev.rainbow + i * 0.08, 0.1); }
`);
g = rep(g, '[ev.sheet3 + 0.1, ev.tapOn + 0.1, ev.cover + 0.1, ev.ringPdf + 0.1]', '[ev.opened, ev.sheetFill + 0.1, ev.cover + 0.1, ev.figs + 1.3, ev.ringPdf + 0.1]');
fs.writeFileSync('film.js', f); fs.writeFileSync('score.js', s); fs.writeFileSync('song.js', g);
