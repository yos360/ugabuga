import { A4, AnswerKey, Certificate, Cover, MatchPage } from './kit'
import { bookletBySlug } from './registry'

// "סיפורי חנוכה בניקוד לכיתה א׳": six short pointed Hanukkah stories, four comprehension questions after each.
// Every word (stories, questions, options, answers) uses only kamatz, patach, shva, chirik and cholam (plus dagesh
// and the shin/sin dot) — except the few holiday words in HOLIDAY_WORDS, which are taught on page 2.
// Each story: three questions with three options to circle (answer = index) and one question to answer in writing.
const PAGES = bookletBySlug('hanukkah-nikud-stories-grade-1').pages

export const HOLIDAY_WORDS = [['חֲנֻכָּה', '🕎'], ['חֲנֻכִּיָּה', '🕎'], ['נֵר', '🕯️'], ['נֵרוֹת', '🕯️'], ['סֻפְגָּנִיָּה', '🍩'], ['סֻפְגָּנִיּוֹת', '🍩'], ['שֶׁמֶן', '🫒'], ['נֵס', '✨']]

export const STORIES = [
  { title: 'הַסְּבִיבוֹן הַכָּחֹל', emoji: '🌀', text: 'לְנֹעַם סְבִיבוֹן כָּחֹל. לְתָמָר סְבִיבוֹן אָדֹם. הַסְּבִיבוֹן הַכָּחֹל רָקַד וְרָקַד, וְאָז נָפַל. הַסְּבִיבוֹן הָאָדֹם לֹא נָפַל. תָּמָר שָׂמְחָה מְאֹד.',
    qs: [['לְמִי סְבִיבוֹן כָּחֹל?', ['לְנֹעַם', 'לְתָמָר', 'לְאִמָּא'], 0], ['מָה לֹא נָפַל?', ['הַסְּבִיבוֹן הַכָּחֹל', 'הַסְּבִיבוֹן הָאָדֹם', 'הַכַּד'], 1], ['מִי שָׂמְחָה מְאֹד?', ['אִמָּא', 'סַבְתָּא', 'תָּמָר'], 2]],
    open: ['מָה עָשָׂה הַסְּבִיבוֹן הַכָּחֹל?', 'רָקַד וְרָקַד, וְאָז נָפַל'] },
  { title: 'נֵר רִאשׁוֹן', emoji: '🕯️', text: 'הַיּוֹם חֲנֻכָּה. אַבָּא שָׂם חֲנֻכִּיָּה בַּחַלּוֹן. אַבָּא הִדְלִיק שַׁמָּשׁ וְנֵר רִאשׁוֹן. שִׁירָה שָׁרָה שִׁיר. אוֹר קָטָן דָּלַק בַּחַלּוֹן.',
    qs: [['מִי הִדְלִיק נֵר רִאשׁוֹן?', ['אַבָּא', 'אִמָּא', 'שִׁירָה'], 0], ['מִי שָׁרָה שִׁיר?', ['סַבְתָּא', 'שִׁירָה', 'תָּמָר'], 1], ['מָה דָּלַק בַּחַלּוֹן?', ['אוֹר גָּדוֹל', 'אוֹר כָּחֹל', 'אוֹר קָטָן'], 2]],
    open: ['מָה שָׂם אַבָּא בַּחַלּוֹן?', 'חֲנֻכִּיָּה'] },
  { title: 'לְבִיבוֹת חַמּוֹת', emoji: '🥔', text: 'סַבְתָּא טִגְּנָה לְבִיבוֹת. הַלְּבִיבוֹת חַמּוֹת מְאֹד. יוֹאָב אָכַל שָׁלוֹשׁ לְבִיבוֹת. מִיכַל אָכְלָה אַרְבַּע לְבִיבוֹת. יוֹאָב אָמַר: תּוֹדָה, סַבְתָּא! טָעִים מְאֹד!',
    qs: [['מִי טִגְּנָה לְבִיבוֹת?', ['סַבְתָּא', 'אִמָּא', 'מִיכַל'], 0], ['כַּמָּה לְבִיבוֹת אָכַל יוֹאָב?', ['אַרְבַּע', 'שָׁלוֹשׁ', 'אַחַת'], 1], ['מִי אָכְלָה אַרְבַּע לְבִיבוֹת?', ['סַבְתָּא', 'שִׁירָה', 'מִיכַל'], 2]],
    open: ['מָה אָמַר יוֹאָב לְסַבְתָּא?', 'תּוֹדָה, סַבְתָּא! טָעִים מְאֹד!'] },
  { title: 'סֻפְגָּנִיָּה עִם רִבָּה', emoji: '🍩', text: 'אִמָּא בָּאָה עִם סֻפְגָּנִיּוֹת. רוֹנִי לָקַח סֻפְגָּנִיָּה עִם רִבָּה. הָרִבָּה נָזְלָה עַל הַיָּד. רוֹנִי צָחַק. אִמָּא נָתְנָה לְרוֹנִי מַפִּית.',
    qs: [['מִי בָּאָה עִם סֻפְגָּנִיּוֹת?', ['אִמָּא', 'סַבְתָּא', 'מִיכַל'], 0], ['עִם מָה הַסֻּפְגָּנִיָּה?', ['עִם דָּג', 'עִם רִבָּה', 'עִם חָלָב'], 1], ['עַל מָה נָזְלָה הָרִבָּה?', ['עַל הַחַלּוֹן', 'עַל הַכַּד', 'עַל הַיָּד'], 2]],
    open: ['מָה נָתְנָה אִמָּא לְרוֹנִי?', 'מַפִּית'] },
  { title: 'כַּד קָטָן', emoji: '🏺', text: 'מִזְּמַן הָיָה בַּמִּקְדָּשׁ כַּד קָטָן. בַּכַּד הָיָה רַק מְעַט שֶׁמֶן. הַשֶּׁמֶן דָּלַק יוֹם, וְעוֹד יוֹם, וְעוֹד יוֹם. הָאוֹר דָּלַק שְׁמוֹנָה יָמִים. כָּל הָעָם שָׂמַח: נֵס גָּדוֹל!',
    qs: [['מָה הָיָה בַּמִּקְדָּשׁ?', ['כַּד קָטָן', 'סְבִיבוֹן', 'חַלּוֹן'], 0], ['מָה הָיָה בַּכַּד?', ['רִבָּה', 'שֶׁמֶן', 'מַיִם'], 1], ['כַּמָּה יָמִים דָּלַק הָאוֹר?', ['שְׁלוֹשָׁה', 'אַרְבָּעָה', 'שְׁמוֹנָה'], 2]],
    open: ['מִי שָׂמַח?', 'כָּל הָעָם'] },
  { title: 'חַג בַּבַּיִת', emoji: '🎁', text: 'לַיְלָה. כָּל הַמִּשְׁפָּחָה בַּבַּיִת. בַּחֲנֻכִּיָּה דּוֹלְקִים שְׁמוֹנָה נֵרוֹת וְשַׁמָּשׁ. סַבָּא נָתַן לְנוֹגָה מַתָּנָה: סְבִיבוֹן גָּדוֹל. נוֹגָה אָמְרָה: תּוֹדָה, סַבָּא! הַיְלָדִים שָׁרִים וְרוֹקְדִים.',
    qs: [['מִי נָתַן מַתָּנָה?', ['סַבָּא', 'אַבָּא', 'יוֹאָב'], 0], ['כַּמָּה נֵרוֹת דּוֹלְקִים בַּחֲנֻכִּיָּה, וְעוֹד שַׁמָּשׁ?', ['שְׁלוֹשָׁה', 'שְׁמוֹנָה', 'אַרְבָּעָה'], 1], ['מָה הַמַּתָּנָה?', ['כַּד קָטָן', 'דָּג כָּחֹל', 'סְבִיבוֹן גָּדוֹל'], 2]],
    open: ['מָה עוֹשִׂים הַיְלָדִים?', 'שָׁרִים וְרוֹקְדִים'] },
]

const MARKS = [['ָ', 'קָמָץ', 'בָּ', 'נשמע אָ'], ['ַ', 'פַּתַח', 'בַּ', 'נשמע אַ — כמו הקמץ'], ['ְ', 'שְׁוָא', 'בְּ', 'לפעמים נשמע (לְבִיבוֹת) ולפעמים לא (סַבְתָּא)'], ['ִ', 'חִירִיק', 'בִּ', 'נשמע אִי'], ['ֹ', 'חוֹלָם', 'בּוֹ', 'נשמע אוֹ — עם ו (אוֹר) או בלי ו (כָּחֹל)']]
const PICTURE_WORDS = [['סְבִיבוֹן', '🌀'], ['חֲנֻכִּיָּה', '🕎'], ['נֵר', '🕯️'], ['סֻפְגָּנִיָּה', '🍩'], ['מַתָּנָה', '🎁'], ['כַּד', '🏺'], ['חַלּוֹן', '🪟']]
const cell = { border: '1.5px solid #111', padding: 7 }
const HE = 'Heebo, Arial, sans-serif'

function StoryPage({ n, s }) {
  return <A4 style={{ alignItems: 'stretch', direction: 'rtl' }}>
    <h2 style={{ margin: 0 }}>{s.emoji} {s.title}</h2>
    <p style={{ textAlign: 'center', margin: '4px 0 8px', fontSize: 14 }}>שם: ______________ &nbsp;·&nbsp; עמוד {n} בחוברת</p>
    <p style={{ fontSize: '12pt', margin: '0 0 5px', fontWeight: 700 }}>קוראים את הסיפור בקול, לאט, עם אצבע מתחת לכל מילה:</p>
    <div style={{ border: '2px solid #111', borderRadius: 14, padding: '14px 20px', fontSize: '23pt', lineHeight: 1.9, fontWeight: 600, fontFamily: HE }}>{s.text}</div>
    <p style={{ fontSize: '12pt', margin: '12px 0 2px', fontWeight: 700 }}>ארבע שאלות על הסיפור. בשאלות 1–3 מקיפים את התשובה הנכונה, ובשאלה 4 כותבים:</p>
    {s.qs.map(([q, opts], i) => <div key={q} style={{ margin: '5px 0', fontFamily: HE }}>
      <div style={{ fontSize: '15pt', fontWeight: 700 }}>{i + 1}. {q}</div>
      <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>{opts.map(o => <span key={o} style={{ flex: 1, textAlign: 'center', border: '2px solid #9aa5b5', borderRadius: 12, padding: '4px', fontSize: '15.5pt', fontWeight: 600 }}>{o}</span>)}</div>
    </div>)}
    <div style={{ margin: '7px 0 0', fontFamily: HE }}>
      <div style={{ fontSize: '15pt', fontWeight: 700 }}>4. {s.open[0]}</div>
      <div style={{ borderBottom: '2px solid #111', height: 40 }} />
      <div style={{ borderBottom: '2px solid #111', height: 40 }} />
    </div>
    <p style={{ fontSize: '12pt', margin: '12px 0 0' }}>קראתי: ◯ פעם אחת &nbsp; ◯ פעמיים &nbsp; ◯ שלוש פעמים</p>
  </A4>
}

function MarksPage({ n }) {
  return <A4 style={{ alignItems: 'stretch', direction: 'rtl' }}>
    <h2 style={{ margin: 0 }}>✏️ הניקוד שלנו ומילות החג</h2>
    <p style={{ textAlign: 'center', margin: '4px 0 10px', fontSize: 14 }}>שם: ______________ &nbsp;·&nbsp; עמוד {n} בחוברת</p>
    <p style={{ fontSize: '12.5pt', lineHeight: 1.6, margin: '0 0 8px' }}>חמישה סימני ניקוד מלווים אותנו בכל הסיפורים. מסתכלים על הסימן שליד האות, ומחליטים איך לקרוא אותה.</p>
    <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '14pt', textAlign: 'center' }}>
      <thead><tr>{['הסימן', 'השם', 'דוגמה', 'איך קוראים'].map(h => <th key={h} style={{ ...cell, background: '#f3f4f6' }}>{h}</th>)}</tr></thead>
      <tbody>{MARKS.map(([m, name, ex, how]) => <tr key={name}>
        <td style={{ ...cell, fontSize: '25pt' }}>◌{m}</td>
        <td style={{ ...cell, fontWeight: 700 }}>{name}</td>
        <td style={{ ...cell, fontSize: '25pt', fontWeight: 700 }}>{ex}</td>
        <td style={{ ...cell, fontSize: '11.5pt' }}>{how}</td>
      </tr>)}</tbody>
    </table>
    <p style={{ fontSize: '12.5pt', lineHeight: 1.6, margin: '14px 0 6px' }}><b>מילות החג:</b> בכמה מילים של חנוכה יש סימנים שעוד לא למדנו. קוראים אותן יחד עם מבוגר לפני שמתחילים, ואחר כך מזהים אותן בסיפורים.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
      {HOLIDAY_WORDS.map(([w, e]) => <div key={w} style={{ border: '2px dashed #111', borderRadius: 12, padding: '6px 2px', textAlign: 'center', fontFamily: HE }}>
        <div style={{ fontSize: 26 }} aria-hidden="true">{e}</div>
        <div style={{ fontSize: '17pt', fontWeight: 700 }}>{w}</div>
      </div>)}
    </div>
    <p style={{ fontSize: '12.5pt', lineHeight: 1.6, marginTop: 12 }}>
      <b>טיפ לקריאה:</b> קוראים אות אחרי אות, ורק אחרי זה את כל המילה. אם מילה קשה — קוראים אותה פעם נוספת לאט. בסוף כל סיפור שואלים: מי? מה? כמה?
    </p>
  </A4>
}

export default function HanukkahNikudStoriesBooklet() {
  return <>
    <Cover emoji="🕎📖" title="סיפורי חנוכה בניקוד" subtitle="כיתה א׳ — קמץ, פתח, שווא, חיריק וחולם, עם שאלות הבנה" pages={PAGES}
      note="שישה סיפורי חנוכה קצרים, ואחרי כל סיפור ארבע שאלות הבנה. הסיפורים והשאלות כתובים בניקוד מלא, ורק בחמשת הסימנים שלומדים ראשונים: קמץ, פתח, שווא, חיריק וחולם. יוצאות מן הכלל כמה מילות חג (כמו חנוכה ונר), שמופיעות בעמוד 2 וכדאי לקרוא אותן יחד מראש. כל עמוד הוא דף עבודה שלם, ואפשר להדפיס גם רק אותו." />
    <MarksPage n={2} />
    {STORIES.map((s, i) => <StoryPage key={s.title} n={i + 3} s={s} />)}
    <MatchPage n={9} seed={2026} title="מילה ותמונה" instruction="קוראים כל מילה ומותחים קו אל התמונה שמתאימה לה" pairs={PICTURE_WORDS.map(([text, emoji]) => [{ text }, { emoji }])} />
    <AnswerKey n={10} sections={STORIES.map((s, i) => ({ title: `עמוד ${i + 3} — ${s.title}`, answers: [...s.qs.map(([, opts, a]) => opts[a]), s.open[1]] }))} />
    <Certificate booklet="חוברת סיפורי חנוכה בניקוד" done="קראתי שישה סיפורי חנוכה בניקוד ועניתי על כל השאלות." cheer="חג אורים שמח, קורא/ת מצוין/ת!" />
  </>
}
