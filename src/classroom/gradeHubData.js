// Stable resource links for the existing /classroom/by-grade hub.
const EARLY_PRINT = {
  1: [['דף חשבון עם פתרונות: עד 20', '/printables/math-worksheets/up-to-20'], ['דפי עברית עם פתרונות', '/printables/hebrew-worksheets-grade-1']],
  2: [['דף חשבון עם פתרונות: עד 100', '/printables/math-worksheets/up-to-100'], ['דפי עברית עם פתרונות לכיתות ב׳–ג׳', '/printables/hebrew-worksheets-grades-2-3']],
  3: [['דף כפל עם פתרונות', '/printables/math-worksheets/multiplication'], ['דפי עברית עם פתרונות לכיתות ב׳–ג׳', '/printables/hebrew-worksheets-grades-2-3']],
}
// The three selected workbooks for each elementary grade have answer pages in the booklet registry.
// They link to the real booklet, where PrintPreview supports student-only and answer-only printing.
function elementaryLinks(n, name) {
  return [
    [`חשבון לכיתה ${name} — תרגול והסברים`, `/math/grade-${n}`],
    [`חוברת חשבון לכיתה ${name} עם תשובות (PDF)`, `/booklets/math-grade-${n}`],
    [`הבנת הנקרא לכיתה ${name}`, `/learn/reading/grade-${n}`],
    [`חוברת עברית לכיתה ${name} עם תשובות (PDF)`, `/booklets/hebrew-grade-${n}`],
    [`אנגלית לכיתה ${name} — תרגול ולימוד`, `/learn/english/grade-${n}`],
    [`חוברת אנגלית לכיתה ${name} עם תשובות (PDF)`, `/booklets/english-grade-${n}`],
    ...(EARLY_PRINT[n] || []),
  ]
}

const GRADE_NAMES = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב']
const GAMES = ['kita-a', 'kita-b', 'kita-g', 'kita-d', 'kita-h', 'kita-v']
// ז׳–ט׳: a booklet per subject. י׳–י״ב: the bagrut booklets (owner, 24.12.2026: "up to 12th grade, there is material for the bagrut too").
const JUNIOR = {
  7: [['english', 'אנגלית'], ['hebrew', 'עברית ולשון'], ['science', 'מדעים'], ['history', 'היסטוריה'], ['geography', 'גאוגרפיה'], ['tanakh', 'תנ״ך']],
  8: [['english', 'אנגלית'], ['hebrew', 'עברית ולשון'], ['science', 'מדעים'], ['history', 'היסטוריה'], ['geography', 'גאוגרפיה'], ['tanakh', 'תנ״ך']],
  9: [['english', 'אנגלית'], ['hebrew', 'עברית ולשון'], ['science', 'מדעים'], ['history', 'היסטוריה'], ['tanakh', 'תנ״ך']],
}
const HIGH = {
  10: [['לשון לתיכון', '/booklets/hebrew-high-school'], ['היסטוריה לתיכון', '/booklets/history-high-school'], ['תנ״ך לתיכון', '/booklets/tanakh-high-school'], ['ספרות לתיכון', '/booklets/literature-high-school'], ['ביולוגיה לתיכון', '/booklets/biology-high-school'], ['בגרות באנגלית: חוברת תרגול', '/booklets/english-bagrut']],
  11: [['בגרות במתמטיקה, 3 יחידות', '/booklets/bagrut-math-3-units'], ['בגרות במתמטיקה, 4 יחידות', '/booklets/bagrut-math-4-units'], ['בגרות במתמטיקה, 5 יחידות', '/booklets/bagrut-math-5-units-a'], ['בגרות בהיסטוריה', '/booklets/bagrut-history-2-units'], ['בגרות בלשון', '/booklets/bagrut-lashon-2-units'], ['בגרות בתנ״ך', '/booklets/bagrut-tanakh-2-units'], ['אנסין לבגרות בעברית', '/unseen/hebrew/bagrut']],
  12: [['בגרות במתמטיקה, 5 יחידות, חלק ב׳', '/booklets/bagrut-math-5-units-b'], ['בגרות באזרחות', '/booklets/bagrut-civics-2-units'], ['בגרות בספרות', '/booklets/bagrut-literature-2-units'], ['בגרות בפיזיקה', '/booklets/bagrut-physics-5-units'], ['בגרות בכימיה', '/booklets/bagrut-chemistry-5-units'], ['בגרות בביולוגיה', '/booklets/bagrut-biology-5-units'], ['בגרות באנגלית', '/booklets/english-bagrut']],
}
const GIFTED = { 2: '/learn/gifted-test/grade-2', 3: '/learn/gifted-test/grade-3', 6: '/learn/gifted-test/grade-6' }
export const GRADE_CARDS = GRADE_NAMES.map((name, i) => {
  const n = i + 1
  return { n, name, links: [
    ...(n >= 10 ? [['🎓 כל החומר לבגרות', '/bagrut']] : []),
    ...(n <= 6 ? elementaryLinks(n, name) : [[`מתמטיקה לכיתה ${name}`, `/math/grade-${n}`]]),
    ...(n >= 10 ? [[`מבחן במתמטיקה לכיתה ${name}`, `/math/tests/grade-${n}`], [`אנגלית לכיתה ${name}`, `/learn/english/grade-${n}`]] : []),
    ...(n >= 7 && n <= 8 ? [[`הבנת הנקרא לכיתה ${name}`, `/learn/reading/grade-${n}`]] : []),
    ...(n <= 3 ? [['סיפורים לראשית קריאה', n === 1 ? '/letters/first-reading-stories' : `/letters/first-reading-stories?stage=g${n}`]] : []),
    ...(n === 1 ? [['קוראים רק מה שלמדנו', '/letters/reading-practice'], ['איפה שומעים את הצליל?', '/printables/sound-position']] : []),
    ...(n <= 4 ? [['הכתבה', '/learn/dictation']] : []),
    ...(n >= 7 && n <= 9 ? [[`אנגלית לכיתה ${name}`, `/learn/english/grade-${n}`]] : []),
    ...(n >= 5 && n <= 9 ? [[`אנסין באנגלית לכיתה ${name}`, `/unseen/english/grade-${n}`]] : []),
    ...(n >= 7 && n <= 9 ? [[`אנסין בעברית לכיתה ${name}`, `/unseen/hebrew/grade-${n}`]] : []),
    ...(n === 2 ? [['חוברת לשון לכיתה ב׳', '/booklets/lashon-grade-2']] : []),
    ...(n === 5 ? [['דפי עבודה לכיתה ה׳ בכל המקצועות', '/booklets/worksheets-grade-5']] : []),
    ...(JUNIOR[n] || []).map(([k, t]) => [`חוברת ${t} לכיתה ${name}`, `/booklets/${k}-grade-${n}`]),
    ...(HIGH[n] || []),
    ...(GIFTED[n] ? [['הכנה למבחן מחוננים', GIFTED[n]]] : []),
    ...(GAMES[i] ? [[`משחקים לכיתה ${name}`, `/games/${GAMES[i]}`]] : []),
  ] }
})
// Subject filter on /classroom/by-grade, by the address of each link. 'all' also keeps mixed links (gifted test, all subjects).
export const SUBJECTS = [
  ['all', 'כל המקצועות', /./],
  ['math', 'חשבון ומתמטיקה', /math/],
  ['hebrew', 'עברית, קריאה ולשון', /\/learn\/reading|dictation|\/letters\/|sound-position|unseen\/hebrew|hebrew|lashon/],
  ['english', 'אנגלית', /english/],
  ['more', 'מדעים, היסטוריה, תנ״ך ועוד', /science|history|geography|tanakh|civics|literature|physics|chemistry|biology/],
  ['print', 'דפי עבודה וחוברות', /^\/(?:booklets|printables)\//],
  ['games', 'משחקים', /^\/games\//],
]

export function visibleGradeCards(subject = 'all') {
  const match = (SUBJECTS.find(s => s[0] === subject) || SUBJECTS[0])[2]
  return GRADE_CARDS.map(g => ({ ...g, links: g.links.filter(([, to]) => match.test(to)) })).filter(g => g.links.length)
}

const GRADE_GROUPS = [
  ['math', '🔢 חשבון'],
  ['hebrew', '📖 עברית וקריאה'],
  ['english', '🔤 אנגלית'],
]
export function elementarySubjectGroups(links) {
  const seen = new Set()
  const groups = GRADE_GROUPS.map(([id, title]) => {
    const match = SUBJECTS.find(s => s[0] === id)[2]
    const selected = links.filter(([, to]) => match.test(to) && !seen.has(to))
    selected.forEach(([, to]) => seen.add(to))
    return { id, title, links: selected }
  }).filter(group => group.links.length)
  const other = links.filter(([, to]) => !seen.has(to))
  if (other.length) groups.push({ id: 'extra', title: '✨ חומרים נוספים', links: other })
  return groups
}
