// Builds film.js, score.js and song.js of this tutorial from the 2026-12-28 one.
const fs = require('fs'), P = '../tutorial-2026-12-28-1/', rd = (n) => fs.readFileSync(P + n, 'utf8');
const rep = (x, a, b) => { if (!x.includes(a)) throw new Error('missing ' + a); return x.replace(a, () => b); };
const cut = (x, a, b, mid) => { const i = x.indexOf(a), j = x.indexOf(b, i); if (i < 0 || j < 0) throw new Error('cut ' + a); return x.slice(0, i) + mid + x.slice(j); };
let f = rd('film.js'), s = rd('score.js'), g = rd('song.js');
f = cut(f, '  // captures: the page', '  function shotEnd', fs.readFileSync('scenes.js', 'utf8'));
f = rep(f, 'Bible story projects to print (/printables/tanakh-projects)', 'reading cards by vowel (/printables/vowel-reading-cards)');
f = rep(f, "he(ctx, 'עבודות בתנ״ך להדפסה', X, 230", "he(ctx, 'כרטיסיות קריאה עם ניקוד', X, 230");
f = rep(f, "'ugabuga.co.il/printables/tanakh-projects', { size: 44", "'ugabuga.co.il/printables/vowel-reading-cards', { size: 41");
f = rep(f, 'alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1140', 'alpha: UI.fadeIn(t, L[0].t, 0.25), maxW: 1040');
f = rep(f, 'איזה סיפור תבחרו? 💬', 'איזו תנועה תדפיסו קודם? 💬');
f = rep(f, "      IMG.girl = await L('img/home-schoolgirl.png');\n", '');
f = cut(f, "for (const k of ['hub'", ') IMG[k]', "for (const k of ['p0', 'pi', 'pbw', 'dlg', 'a0', 'a1', 'i0', 'i1', 's0', 'b0']");
f = cut(f, '    { t0: 0, fn: shotHook }', '  ];', '    { t0: 0, fn: shotHook }, { t0: T(2), fn: shotPick }, { t0: T(5), fn: shotColor }, { t0: T(7), fn: shotPrint },\n    { t0: T(10), fn: shotRead }, { t0: T(14), fn: shotGames }, { t0: T(17), fn: shotEnd },\n');
s = cut(s, '// UGABUGA tutorial', '(function', '// UGABUGA tutorial (16:9): reading cards by vowel (/printables/vowel-reading-cards).\n// Facts and labels: src/pages/printables/VowelReadingCards.jsx + src/data/vowelCards.js. Screens: shoot.cjs.\n');
s = cut(s, 'const S = {', '  const { chords', 'const S = { hook: [0, T(2)], pick: [T(2), T(5)], color: [T(5), T(7)], print: [T(7), T(10)], read: [T(10), T(14)], games: [T(14), T(17)], end: [T(17), DURATION] };\n');
s = cut(s, '    [0, 0, 4,', '  ]);', `    [0, 0, 4, 'F'], [1, 0, 4, 'G'], [2, 0, 4, 'C'], [3, 0, 4, 'Am'], [4, 0, 4, 'F'],
    [5, 0, 4, 'Dm'], [6, 0, 2, 'Gsus'], [6, 2, 2, 'G'], [7, 0, 4, 'C'], [8, 0, 4, 'Em'], [9, 0, 4, 'F'],
    [10, 0, 4, 'Am'], [11, 0, 4, 'F'], [12, 0, 4, 'C'], [13, 0, 4, 'G'], [14, 0, 4, 'F'], [15, 0, 4, 'Em'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'F'], [19, 0, 4, 'G'], [20, 0, 4, 'Cadd9'],
`);
s = cut(s, '    // 1. story', '    logo:', `    // 1. vowel
    sheetsA: T(2, 0.75), tipDecks: T(2, 1.5), ringI: T(3, 0), tapI: T(3, 1), opened: T(3, 1.5), tipMarks: T(3, 3),
    // 2. colour
    ringColor: T(5, 0.75), sheetC: T(5, 1), tapBw: T(6, 0), sheetB: T(6, 0.5),
    // 3. print and cut
    ringPrint: T(7, 0.5), tapPrint: T(7, 1.5), dialog: T(7, 2.25), swapPr: T(8, 1.25), cut: T(8, 3),
    // 4. practice
    five: T(10, 0.5), three: T(10, 1.75), card1: T(11, 0), done1: T(11, 1.75), ok1: T(11, 2.5), card2: T(11, 3), cover: T(12, 0), reveal: T(12, 3), done2: T(13, 2),
    // 5. games
    g1: T(14, 0.5), flip: T(14, 1.75), g2: T(15, 0), sort: T(15, 0.75), g3: T(15, 3), say: T(16, 0), jump: T(16, 1),
`);
const st = [['pick', 'בוחרים תנועה', 'למשל חיריק,|והדפים מתחלפים', '#e08a00'], ['color', 'צבע או שחור־לבן', 'בוחרים מה נוח|להדפיס', '#226bd7'], ['print', 'מדפיסים וגוזרים', 'לוחצים על הדפסה,|וגוזרים לפי הקווים', '#cf2f56'], ['read', 'קוראים יחד', 'שמונה כרטיסיות|בכל פעם', '#23874d'], ['games', 'משחקים', 'שלושה משחקים|עם אותן כרטיסיות', '#8a4fd8']];
s = cut(s, "    { n: 1, sec: 'pick'", '  ].map(', st.map(([sec, a, b, c], i) => `    { n: ${i + 1}, sec: '${sec}', title: '${a}', sub: '${b}', color: '${c}' },\n`).join(''));
s = s.replace(/const CHIPS = .*;/, "const CHIPS = [['🃏', 'שש חפיסות'], ['🔍', 'אותיות גדולות'], ['🙈', 'בלי תמונות']];");
g = rep(g, 'the Bible projects tutorial', 'the reading cards tutorial');
g = cut(g, 'const taps = [', '// every finished step', `const taps = [ev.ringI, ev.tapI, ev.ringColor, ev.tapBw, ev.ringPrint, ev.tapPrint, ev.dialog + 0.35, ev.ok1, ev.say];
const tapNotes = ['C5', 'G5', 'D5', 'A5', 'E5', 'G5', 'B5', 'E6', 'G5'];
for (const [i, t0] of taps.entries()) { fx.addMono(I.pop(1300 + (i % 8) * 70, 20 + i), t0, 0.28); keys.addMono(I.marimba(m(tapNotes[i])), t0, 0.24); }
for (const [i, t0] of [ev.tipDecks, ev.tipMarks, ev.cover, ev.reveal, ev.g1, ev.g2, ev.g3].entries()) { fx.addMono(I.pop(1400, 30 + i), t0, 0.22); keys.addMono(I.marimba(m('G5')), t0, 0.2); }
// sheets and cards landing or flying
for (const t0 of [ev.sheetsA, ev.opened, ev.opened + 0.15, ev.sheetC, ev.sheetB, ev.swapPr, ev.card1, ev.done1, ev.card2, ev.done2, ev.flip, ev.flip + 0.35]) fx.addMono(I.noiseSweep(0.12, 1200, 5000, { q: 0.8, pink: true }), t0, 0.14);
// the scissors: five snips, then the eight cards part on a rising scale
for (let i = 0; i < 5; i++) fx.addMono(I.woodTick(2 + (i % 2) * 0.4), ev.cut + i * 0.11, 0.2);
for (const [i, n] of ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'].entries()) keys.addMono(I.marimba(m(n)), ev.cut + 0.55 + i * 0.07, 0.2, -0.35 + i * 0.1);
// eight cards in a row, then six cards sorted
for (let i = 0; i < 8; i++) keys.addMono(I.marimba(m(['A4', 'C5', 'D5', 'E5', 'G5', 'A4', 'C5', 'E5'][i])), (i < 5 ? ev.five + i * 0.09 : ev.three + (i - 5) * 0.09) + 0.1, 0.2, 0.4 - i * 0.1);
for (let i = 0; i < 6; i++) fx.addMono(I.pop(1200 + (i % 2) * 300, 60 + i), ev.sort + 0.25 + i * 0.16, 0.24);
fx.addMono(I.thud(110, 0.08), ev.jump + 0.5, 0.45);
`);
g = rep(g, '[ev.opened, ev.sheetFill + 0.1, ev.cover + 0.1, ev.figs + 1.3, ev.ringPdf + 0.1]', '[ev.opened, ev.sheetB + 0.1, ev.cut + 1.2, ev.reveal + 0.4, ev.jump + 0.5]');
g = rep(g, '[ev.swapPr, ev.dialog]', '[ev.dialog]');
fs.writeFileSync('film.js', f); fs.writeFileSync('score.js', s); fs.writeFileSync('song.js', g);
