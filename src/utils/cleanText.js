// The shirt and flyer designer has no room for hate or incitement (owner, 29.12.2026: "if somebody writes it, it cancels the design").
// hateIn(text) → true when the text holds hate, a threat, a call for violence or a curse. It catches the common wordings, not every trick.
const FINAL = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }
export const plain = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\u0591-\u05C7\u200b-\u200f\u202a-\u202e]/g, '').replace(/[ךםןףץ]/g, c => FINAL[c]).replace(/["'׳״.\-_*|]/g, '').replace(/(.)\1{2,}/g, '$1').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const list = s => s.split(',').map(plain).filter(Boolean)
// Anywhere in the text, also when it is written without spaces.
const ANYWHERE = list('נאצי,היטלר,בן זונה,בני זונות,כוסאמק,כוס אמק,שרמוטה,ימח שמ,תחי כהנא,כהנא צדק,מות לערבי,מוות לערבי,מוות ליהוד,מוות לשמאל,מוות לימנ,מוות לחרד,מוות להומ,עמלקי,להשמיד את,להרוג את,לרצוח את,שיישרפ,שישרפו,ערבים החוצה,ערבים לעזה,יהודים החוצה,מוחקים את עזה,למחוק את עזה,nazi,hitler,heil,fuck,nigger,faggot,kill all,kill the,death to,gas the,الموت,اقتلوا,نازي')
// Only as whole words, with the usual prefixes, so that ordinary words stay possible.
const WORDS = new Set(list('בוגד,בוגדת,בוגדים,בוגדות,רוצח,רוצחים,רוצחת,רצח,מוות,להרוג,לרצוח,להשמיד,להכחיד,נהרוג,נרצח,תהרגו,תמותו,תמות,תישרף,תישרפו,לשרוף,זונה,זונות,מניאק,מניאקים,הומואים,כושי,כושים,ערבושים,ערבוש,חרא,זבל,זבלים,חלאות,חלאה,תולעים,ג׳וקים,תת אדם,עמלק,משתמטים,פרזיטים,פרזיט,נקמה,קפלניסטים,ביביסטים,kill,murder,hate,traitor,traitors,scum,vermin,bitch,shit,terrorist'))
const PRE = /^(?:וה|של|מה|כש|שה|לה|[והשבלכמ])/
export function hateIn(text) {
  const t = plain(text), tight = t.replace(/ /g, '')
  if (!t) return false
  if (ANYWHERE.some(w => t.includes(w) || (w.length > 5 && tight.includes(w.replace(/ /g, ''))))) return true
  if (/^(?:\S ){3,}\S$/.test(t) && WORDS.has(tight)) return true // letters with spaces between them
  return t.split(' ').some(w => WORDS.has(w) || WORDS.has(w.replace(PRE, '')))
}
