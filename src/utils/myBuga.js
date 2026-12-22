// What this device remembers for the visitor (owner, 22.12.2026): the class and the last pages used. Never sent anywhere.
const LAST = 'buga-last', GRADE = 'buga-grade'
export const GRADES = { gan: 'הגן', 1: 'כיתה א׳', 2: 'כיתה ב׳', 3: 'כיתה ג׳', 4: 'כיתה ד׳', 5: 'כיתה ה׳', 6: 'כיתה ו׳' }
const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }
export const myGrade = () => { const g = String(read(GRADE, '')); return GRADES[g] ? g : '' }
export const saveGrade = g => write(GRADE, g)
const KITA = ['', 'a', 'b', 'g', 'd', 'h', 'v']
export const gradeLinks = g => g === 'gan'
  ? [['🗓️', 'השבוע בגן', '/classroom/this-week?k=gan'], ['🧸', 'הכול לגן', '/gan'], ['🖍️', 'דפי עבודה לגן', '/printables/kindergarten-worksheets'], ['🎲', 'משחקים לגן', '/games/kindergarten']]
  : [['🗓️', 'השבוע בכיתה', `/classroom/this-week?k=${g}`], ['🎒', `הכול ל${GRADES[g]}`, `/classroom/by-grade#grade-${g}`], ['📖', 'הבנת הנקרא', `/learn/reading/grade-${g}`], ['🎲', 'משחקים', `/games/kita-${KITA[g]}`]]
// Content pages only: no home, shared links, forms, payments or personal pages.
const OK = /^\/(printables|games|online-games|learn|math|tools|classroom|gan|holidays|stories|booklets|crafts|animals|ideas|letters|dictionary|unseen|english|chess|sudoku|excel|courses|adults|crosswords|escape|riddles|kids|travel|parasha|typing|recipes)\/[^?]+$/
export const worthKeeping = (path, search = '') => OK.test(path) && !search && !/\/(week|result|admin|play\/)/.test(path)
export function rememberPage(path, title) {
  const t = String(title || '').replace(/\s*[|–—]\s*(UGABUGA|עוגה בוגה).*$/, '').replace(/\s+/g, ' ').trim().slice(0, 60)
  if (t) write(LAST, [{ p: path, t }, ...read(LAST, []).filter(x => x?.p !== path)].slice(0, 6))
}
export const lastPages = () => read(LAST, []).filter(x => x?.t && worthKeeping(x.p || '')).slice(0, 3)
