import { Certificate, ChoicePage, Cover, FillPage, Head, MatchPage, Pic, SvgPage, AnswerKey } from './kit'
import { bookletBySlug } from './registry'
import { VOWELS, syllable, CHOLAM_MALE, CHOLAM_CHASER, CHOLAM_SORT, CHOLAM_PAIRS } from './nikudData'

// "חוברת תנועות וניקוד" — one page for each vowel: six letters with the vowel under them and a picture of a
// word that starts with that letter and vowel, then syllables to read, a matching page and a choice page.
const PAGES = bookletBySlug('nikud').pages
const FONT = 'Heebo, Arial, sans-serif'

function VowelPage({ n, vowel }) {
  const { name, mark, sound, vav, words } = vowel
  return <SvgPage label={`תנועה: ${name}`}>
    <Head n={n} title={`התנועה ${name}`} instruction={`היא נשמעת כמו ${sound}. קוראים כל הברה ואת המילה שמתחת`} />
    <g fontFamily={FONT} textAnchor="middle" fill="#111">
      <text x="300" y="168" fontSize="64" fontWeight="800">{vav ? mark : `◌${mark}`}</text>
      {words.map(([word, emoji], i) => {
        const cx = 500 - (i % 3) * 200, top = i < 3 ? 195 : 490
        return <g key={word}>
          <rect x={cx - 85} y={top} width="170" height="270" rx="16" fill="none" stroke="#9aa5b5" strokeWidth="2" />
          <text x={cx} y={top + 85} fontSize="78" fontWeight="800">{syllable(word, vav)}</text>
          <Pic item={{ emoji }} x={cx} y={top + 160} size={90} />
          <text x={cx} y={top + 242} fontSize="28" fontWeight="700" direction="rtl">{word}</text>
        </g>
      })}
    </g>
  </SvgPage>
}

const ROWS = 'למנרסזה'
const SYLLABLE_LINES = [...ROWS].map(l => ['ַ', 'ָ', 'ֵ', 'ֶ', 'ִ', 'ֹ'].map(m => l + m).concat(l + 'וּ', l + 'ֻ').join('   '))
// Practice pages follow the vowel pages (cover is page 1).
const P = VOWELS.length + 2
const MATCH = [['בָּ', '🎈'], ['דַּ', '🐟'], ['לֵ', '❤️'], ['דֶּ', '🚪'], ['פִּ', '🐘'], ['סוֹ', '🐴']]
const CHOICE = [
  { pic: '🎈', options: ['בִּ', 'בָּ', 'בּוּ'], answer: 'בָּ' }, { pic: '🐟', options: ['דַּ', 'דִּ', 'דֹּ'], answer: 'דַּ' },
  { pic: '❤️', options: ['לוּ', 'לִ', 'לֵ'], answer: 'לֵ' }, { pic: '🐕', options: ['כֹּ', 'כּוּ', 'כֶּ'], answer: 'כֶּ' },
  { pic: '🐘', options: ['פָּ', 'פִּ', 'פֹּ'], answer: 'פִּ' }, { pic: '🐴', options: ['סוּ', 'סִ', 'סוֹ'], answer: 'סוֹ' },
]

// Cholam male / chaser: explanation with pictures, sorting into two columns, picking the right spelling, reading pairs.
function CholamPage({ n }) {
  const col = (x, title, mark, words) => <g>
    <rect x={x - 135} y="200" width="270" height="590" rx="18" fill="none" stroke="#9aa5b5" strokeWidth="2" />
    <text x={x} y="240" fontSize="26" fontWeight="800">{title}</text>
    <text x={x} y="300" fontSize="54" fontWeight="800">{mark}</text>
    {words.slice(0, 4).map(([w, e], i) => <g key={w}>
      <Pic item={{ emoji: e }} x={x + 70} y={370 + i * 110} size={70} />
      <text x={x - 40} y={385 + i * 110} fontSize="40" fontWeight="800">{w}</text>
    </g>)}
  </g>
  return <SvgPage label="חולם מלא וחולם חסר">
    <Head n={n} title="חוֹלָם מָלֵא וְחוֹלָם חָסֵר" instruction="שניהם נשמעים אוֹ — רק הכתיבה שונה" />
    <g fontFamily={FONT} textAnchor="middle" fill="#111" direction="rtl">
      <text x="300" y="140" fontSize="16">בחולם מלא יש ו׳ ועליה נקודה. בחולם חסר אין ו׳ — רק נקודה למעלה, משמאל לאות.</text>
      <text x="300" y="168" fontSize="16">קוראים בקול כל מילה ומחפשים איפה הנקודה של החולם.</text>
      {col(445, 'חוֹלָם מָלֵא', 'בּוֹ', CHOLAM_MALE)}
      {col(155, 'חוֹלָם חָסֵר', 'בֹּ', CHOLAM_CHASER)}
    </g>
  </SvgPage>
}

function CholamSortPage({ n }) {
  return <SvgPage label="ממיינים: חולם מלא או חולם חסר">
    <Head n={n} title="ממיינים: מלא או חסר?" instruction="קוראים כל מילה ומעתיקים אותה לעמודה המתאימה" />
    <g fontFamily={FONT} textAnchor="middle" fill="#111" direction="rtl">
      <rect x="30" y="125" width="540" height="150" rx="14" fill="#fff8dc" stroke="#e0c56e" strokeWidth="2" />
      {CHOLAM_SORT.map((w, i) => <text key={w} x={510 - (i % 4) * 140} y={170 + Math.floor(i / 4) * 45} fontSize="30" fontWeight="800">{w}</text>)}
      {[[445, 'חוֹלָם מָלֵא — בּוֹ'], [155, 'חוֹלָם חָסֵר — בֹּ']].map(([x, t]) => <g key={x}>
        <rect x={x - 135} y="300" width="270" height="490" rx="18" fill="none" stroke="#9aa5b5" strokeWidth="2" />
        <text x={x} y="340" fontSize="24" fontWeight="800">{t}</text>
        {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${x - 105} ${410 + i * 64} H${x + 105}`} stroke="#111" strokeWidth="1.5" />)}
      </g>)}
    </g>
  </SvgPage>
}

// Four words from each group; the right spelling alternates sides so it is not always in the same place.
const SPELL = [...CHOLAM_MALE, ...CHOLAM_CHASER].filter((_, i) => i % 6 < 4)
  .map(([w, e, wrong], i) => ({ pic: { emoji: e }, options: i % 2 ? [wrong, w] : [w, wrong], answer: w }))
const PAIR_LINES = CHOLAM_PAIRS.map(([a, b]) => `${a}     ${b}`)

export default function NikudBooklet({ seed }) {
  return <>
    <Cover emoji="🔤✨" title="חוברת תנועות וניקוד" subtitle="עמוד לכל תנועה: אות, ניקוד ותמונה של מילה שמתחילה בהן" pages={PAGES}
      note="שמונה התנועות הבסיסיות מופיעות כאן. פַּתָח וקָמָץ נשמעות אותו דבר (אַ), וגם צֵירֶה וסֶגּוֹל (אֵ), ושׁוּרוּק וקֻבּוּץ נשמעות אוּ. לחולם יש שתי צורות, חולם מלא (וֹ) וחולם חסר (נקודה מעל האות), ובסוף החוברת יש להן ארבעה עמודים. החטפים והשווא יבואו בשלב מאוחר יותר. כדאי לקרוא כל הברה בקול, ואחר כך את המילה כולה." />
    {VOWELS.map((v, i) => <VowelPage key={v.key} n={i + 2} vowel={v} />)}
    <FillPage n={P} title="קוראים הברות" instruction="קוראים בקול כל שורה — אותה אות עם כל התנועות" lines={SYLLABLE_LINES} size={28} />
    <MatchPage n={P + 1} title="מתאימים הברה לתמונה" instruction="מושכים קו מההברה לתמונה שהמילה שלה מתחילה בה" pairs={MATCH.map(([s, e]) => [{ text: s }, { emoji: e }])} seed={seed} />
    <ChoicePage n={P + 2} title="באיזו הברה מתחילה המילה?" instruction="מקיפים את ההברה הנכונה" items={CHOICE.map(c => ({ pic: { emoji: c.pic }, options: c.options }))} />
    <CholamPage n={P + 3} />
    <CholamSortPage n={P + 4} />
    <ChoicePage n={P + 5} title="איך כותבים נכון?" instruction="מקיפים את המילה שכתובה נכון בניקוד" items={SPELL} />
    <FillPage n={P + 6} title="קוראים צמדים: בּוֹ ו־בֹּ" instruction="מימין חולם מלא, משמאל חולם חסר. קוראים בקול — נשמע אותו דבר!" lines={PAIR_LINES} size={40} />
    <AnswerKey n={P + 7} sections={[
      { title: `עמוד ${P + 1} — התאמה`, answers: MATCH.map(([s, e]) => `${s} ← ${e}`) },
      { title: `עמוד ${P + 2} — באיזו הברה מתחילה המילה`, answers: CHOICE.map(c => `${c.pic} ${c.answer}`) },
      { title: `עמוד ${P + 4} — חולם מלא`, answers: CHOLAM_SORT.filter(w => w.includes('וֹ')) },
      { title: `עמוד ${P + 4} — חולם חסר`, answers: CHOLAM_SORT.filter(w => !w.includes('וֹ')) },
      { title: `עמוד ${P + 5} — איך כותבים נכון`, answers: SPELL.map(c => `${c.pic.emoji} ${c.answer}`) },
    ]} />
    <Certificate booklet="חוברת התנועות" done="קראתי את כל התנועות, הברות ומילים עם ניקוד." cheer="כל הכבוד, קורא/ת מצוין/ת!" />
  </>
}
