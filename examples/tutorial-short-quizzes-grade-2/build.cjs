// Builds film.js, score.js and song.js of this tutorial from the 2026-12-29 one.
const fs = require('fs'), P = '../tutorial-2026-12-29-1/', rd = (n) => fs.readFileSync(P + n, 'utf8').replace(/\r\n/g, '\n');
const rep = (x, a, b) => { if (!x.includes(a)) throw new Error('missing ' + a); return x.replace(a, () => b); };
const cut = (x, a, b, mid) => { const i = x.indexOf(a), j = x.indexOf(b, i); if (i < 0 || j < 0) throw new Error('cut ' + a); return x.slice(0, i) + mid + x.slice(j); };
let f = rd('film.js'), s = rd('score.js'), g = rd('song.js');
f = cut(f, '  // captures: the page', '  function shotEnd', fs.readFileSync('scenes.js', 'utf8'));
f = rep(f, 'reading cards by vowel (/printables/vowel-reading-cards)', 'short maths quizzes for grade 2 (/math/tests/grade-2/short-quizzes)');
f = rep(f, "{ h = 230, rot = 0.03, flip = false } = {}", "{ h = 230, rot = 0.03, flip = false, x = PC + 60 } = {}");
f = rep(f, 'img(ctx, im, PC + 60, 1060', 'img(ctx, im, x, 1060');
f = rep(f, 'כרטיסיות קריאה עם ניקוד', 'מבדקים בחשבון לכיתה ב׳');
f = rep(f, "'ugabuga.co.il/printables/vowel-reading-cards', { size: 41", "'ugabuga.co.il/math/tests/grade-2/short-quizzes', { size: 40");
f = rep(f, 'איזו תנועה תדפיסו קודם? 💬', 'איזה נושא תבדקו קודם? 💬');
f = cut(f, "for (const k of ['p0'", ') IMG[k]', "for (const k of ['p0', 'padd', 'pnew', 'dlg', 'all0', 'all2', 'all4', 'all6', 'all8', 'add0', 'add1', 'add2', 'new0', 'new1', 'new2']");
f = cut(f, '    { t0: 0, fn: shotHook }', '  ];', '    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotVersion }, { t0: T(8), fn: shotNew },\n    { t0: T(10), fn: shotPrint }, { t0: T(12, 2), fn: shotCheck }, { t0: T(17), fn: shotEnd },\n');
s = cut(s, '// UGABUGA tutorial', '(function', '// UGABUGA tutorial (16:9): short maths quizzes for grade 2 (/math/tests/grade-2/short-quizzes).\n// Facts and labels: src/math/ShortQuizzes.jsx + src/data/shortQuizzes.js. Screens: shoot.cjs.\n');
s = cut(s, 'const S = {', '  const { chords', 'const S = { hook: [0, T(2)], pick: [T(2), T(5)], version: [T(5), T(8)], fresh: [T(8), T(10)], print: [T(10), T(12, 2)], check: [T(12, 2), T(17)], end: [T(17), DURATION] };\n');
s = cut(s, '    [0, 0, 4,', '  ]);', `    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'],
    [5, 0, 4, 'Am'], [6, 0, 4, 'Em'], [7, 0, 2, 'Fmaj7'], [7, 2, 2, 'G'], [8, 0, 4, 'C'], [9, 0, 4, 'Dm'],
    [10, 0, 4, 'F'], [11, 0, 4, 'G'], [12, 0, 4, 'Am'], [13, 0, 4, 'F'], [14, 0, 4, 'C'], [15, 0, 4, 'Dm'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'Am'], [19, 0, 2, 'F'], [19, 2, 2, 'G'], [20, 0, 4, 'Cadd9'],
`);
s = cut(s, '    // 1. vowel', '    logo:', `    // 1. topic
    sheets: T(2, 0.5), tipFive: T(2, 2), ringAdd: T(3, 0.5), tapAdd: T(3, 1.5), opened: T(3, 2), tip100: T(3, 3.5),
    // 2. version
    ringBoth: T(5, 0.5), verA: T(5, 1.25), verB: T(5, 2), same: T(6, 0), same2: T(6, 3),
    // 3. new numbers
    newA: T(8, 0.4), newB: T(8, 0.8), ringNew: T(8, 1.25), tapNew: T(8, 2.25),
    // 4. print
    ringPrint: T(10, 0.5), tapPrint: T(10, 1.5), dialog: T(10, 2.25), swapPr: T(11, 0.75),
    // 5. check
    sheetC: T(12, 2.5), write: T(12, 3.5), key: T(13, 1.5), marks: T(13, 2.5), score: T(14, 3), tipWords: T(14, 3.5), again: T(15, 2),
`);
const st = [['pick', 'בוחרים נושא', 'עמוד אחד|לכל נושא', '#e08a00'], ['version', 'בוחרים גרסה', 'גרסה א׳, גרסה ב׳|או שתיהן', '#226bd7'], ['fresh', 'מספרים חדשים', 'לוחצים, והתרגילים|מתחלפים', '#8a4fd8'], ['print', 'מדפיסים', 'הכול יוצא|בהדפסה אחת', '#cf2f56'], ['check', 'בודקים', 'משווים לדף התשובות|ונותנים ציון', '#23874d']];
s = cut(s, "    { n: 1, sec: 'pick'", '  ].map(', st.map(([sec, a, b, c], i) => `    { n: ${i + 1}, sec: '${sec}', title: '${a}', sub: '${b}', color: '${c}' },\n`).join(''));
s = s.replace(/const CHIPS = .*;/, "const CHIPS = [['📝', 'חמישה נושאים'], ['👥', 'שתי גרסאות'], ['✅', 'דף תשובות']];");
g = rep(g, 'for the reading cards tutorial', 'for the grade 2 quizzes tutorial');
g = cut(g, 'const taps = [', '// every finished step', `const taps = [ev.ringAdd, ev.tapAdd, ev.ringBoth, ev.same, ev.same2, ev.ringNew, ev.tapNew, ev.ringPrint, ev.tapPrint, ev.dialog + 0.35, ev.key];
const tapNotes = ['C5', 'G5', 'D5', 'E5', 'G5', 'E5', 'A5', 'C5', 'G5', 'B5', 'E5'];
for (const [i, t0] of taps.entries()) { fx.addMono(I.pop(1300 + (i % 8) * 70, 20 + i), t0, 0.28); keys.addMono(I.marimba(m(tapNotes[i])), t0, 0.24); }
for (const [i, t0] of [ev.tipFive, ev.tip100, ev.tipWords, ev.again].entries()) { fx.addMono(I.pop(1400, 30 + i), t0, 0.22); keys.addMono(I.marimba(m('G5')), t0, 0.2); }
// sheets landing or turning over
for (const t0 of [ev.opened, ev.verA, ev.verB, ev.newA, ev.newB, ev.tapNew + 0.15, ev.tapNew + 0.4, ev.swapPr + 0.1, ev.swapPr + 0.32, ev.swapPr + 0.54, ev.sheetC, ev.again]) fx.addMono(I.noiseSweep(0.12, 1200, 5000, { q: 0.8, pink: true }), t0, 0.14);
for (let i = 0; i < 5; i++) keys.addMono(I.marimba(m(['C5', 'D5', 'E5', 'G5', 'A5'][i])), ev.sheets + i * 0.16, 0.22, 0.4 - i * 0.2);
// ten answers written (pencil ticks), then ten marks on a rising scale; the wrong one drops
for (let i = 0; i < 10; i++) fx.addMono(I.woodTick(2 + (i % 2) * 0.3), ev.write + i * 0.1, 0.13);
for (const [i, n] of ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E4', 'E6', 'G6'].entries()) keys.addMono(I.marimba(m(n)), ev.marks + i * 0.2, 0.22, i % 2 ? -0.25 : 0.25);
fx.addMono(I.thud(110, 0.08), ev.score, 0.45);
`);
g = rep(g, '[ev.opened, ev.sheetB + 0.1, ev.cut + 1.2, ev.reveal + 0.4, ev.jump + 0.5]', '[ev.opened, ev.verB + 0.1, ev.tapNew + 0.7, ev.swapPr + 0.6, ev.score]');
fs.writeFileSync('film.js', f); fs.writeFileSync('score.js', s); fs.writeFileSync('song.js', g);
