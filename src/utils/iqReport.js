// The two ways to open the result of the IQ test (owner, 29.12.2026): free = score range + strongest ability; 3.90 = the
// estimated score; 9.90 = the score with the extended report. The server takes the price from here too
// (functions/api/pay/_packs.js), so the price shown is the price charged. New pack ids on purpose: old "iq" orders of
// 3.90 carry a second test, these do not. Older packs (iq, iq2, iq10) keep opening everything they were sold with.
export const IQ_TIERS = {
  iqb: { sum: '3.90', name: 'ציון IQ משוער', list: ['הציון המשוער המלא שלכם, במספר אחד', 'כניסה ללוח השיאים'] },
  iqr: { sum: '9.90', name: 'ציון ודוח מורחב', list: ['הציון המשוער המלא, וכניסה ללוח השיאים', 'ניתוח של חמישה תחומי חשיבה', 'הסבר לכל שאלה, עם התשובה הנכונה', 'המלצות אישיות לשיפור, מהתחום החלש לחזק', 'תעודה אישית להורדה'] },
}
// After a paid score (owner, 29.12.2026): the report costs only the difference, and the brain training has a price for IQ customers. The
// server checks the paid order first (functions/api/pay/index.js).
export const IQ_UPGRADE = (Number(IQ_TIERS.iqr.sum) - Number(IQ_TIERS.iqb.sum)).toFixed(2)
export const BRAIN_FULL = '30', BRAIN_IQ = '18', BRAIN_KEY = 'ug-room-iq'
// Five tests to use any way they like, and the brain pass: those five with the thirty days (owner, 29.12.2026, 22:24: 14.90 and 27.90).
export const FIVE_SUM = '14.90', PASS_SUM = '27.90', APART = (Number(FIVE_SUM) + Number(BRAIN_IQ)).toFixed(2), SAVE = String(Number(APART) - Number(PASS_SUM))
export const hasReport = pack => pack !== 'iqb'
export const IQ_PACK_RE = /^iq([br2]|10)?$/
export const freeRange = iq => { const low = Math.max(60, Math.min(140, Math.floor((iq - 10) / 5) * 5)); return [low, low + 20] }

// Five areas for the report. Only a view of the same answers: the questions and the score do not change.
export const AREAS = {
  series: { name: 'סדרות ומספרים', kinds: ['series', 'numgrid'], tip: 'כתבו את ההפרש בין כל שני מספרים מתחת לסדרה. אם ההפרשים לא קבועים, חפשו כפל או סדרה של הפרשים.' },
  rules: { name: 'חישוב וכללים', kinds: ['operator', 'function', 'scales'], tip: 'מצאו כלל שמתאים לדוגמה הראשונה, ומיד בדקו אותו על השנייה. אם הוא נופל שם, זרקו אותו ונסו כלל אחר.' },
  visual: { name: 'תפיסה חזותית', kinds: ['matrix', 'rotation', 'shapeseq'], tip: 'בדקו כל פעם תכונה אחת בלבד: צורה, מילוי, מספר, ואז כיוון. בסיבוב, עקבו אחרי פינה אחת.' },
  logic: { name: 'היגיון וסדר', kinds: ['grid', 'order', 'letters'], tip: 'ציירו את הנתונים כשורה או כטבלה קטנה על דף לפני שבוחרים תשובה.' },
  words: { name: 'חשיבה מילולית', kinds: ['analogy', 'oddone'], tip: 'אמרו את הקשר בין שתי המילים במשפט אחד ("X הוא סוג של Y"), ואז בדקו איזו תשובה מתאימה לאותו משפט.' },
}
// → [{ id, name, tip, right, total, pct }], strongest first. A hard question weighs more, as in the score.
export function areasOf(questions, answers) {
  return Object.entries(AREAS).map(([id, a]) => {
    let right = 0, total = 0, got = 0, all = 0
    questions.forEach((q, i) => { if (!a.kinds.includes(q.kind)) return; const ok = answers[i] === q.answer; total++; all += q.level + 1; if (ok) { right++; got += q.level + 1 } })
    return { id, name: a.name, tip: a.tip, right, total, pct: all ? Math.round(got * 100 / all) : 0 }
  }).filter(a => a.total).sort((a, b) => b.pct - a.pct)
}
