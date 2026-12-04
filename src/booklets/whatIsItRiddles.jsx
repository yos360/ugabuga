import { A4, AnswerKey, Certificate, Cover } from './kit'
import { bookletBySlug } from './registry'

// "מה זה? חידות קריאה": ten short "what am I?" riddle texts. On each page the child reads the riddle, answers
// three multiple-choice questions (answer = index), writes what it is (with a first-letter hint) and draws it.
// The answer word itself never appears in the riddle text (tests/booklets-what-is-it.test.mjs).
const PAGES = bookletBySlug('what-is-it-riddles').pages

export const RIDDLES = [
  { title: 'ביום גשום', answer: 'מטרייה', emoji: '☂️', text: 'כשהשמיים אפורים ויורד גשם, לוקחים אותי מהבית. אני נפתחת למעלה כמו גג קטן ושומרת עליכם שלא תירטבו. כשהגשם נגמר, סוגרים אותי ומנערים ממני את הטיפות. יש לי ידית מעוקלת שנוח להחזיק. ביום שמש אני מחכה בפינה ליד הדלת.',
    qs: [['מתי לוקחים אותי מהבית?', ['כשיורד גשם', 'ביום חם', 'בלילה'], 0], ['איפה אני מחכה ביום שמש?', ['במטבח', 'בפינה ליד הדלת', 'בתיק'], 1], ['מה ההפך של המילה "נפתחת"?', ['נשברת', 'רטובה', 'נסגרת'], 2]] },
  { title: 'בשמי הלילה', answer: 'ירח', emoji: '🌙', text: 'אני גר בשמיים, אבל רואים אותי בעיקר בלילה. אין לי אור משלי — אני מחזיר את האור של השמש. בכל לילה הצורה שלי משתנה קצת: פעם אני עגול ומלא, ופעם דק ומעוקל כמו בננה. אנשים כבר טסו אליי והלכו עליי. בלוח העברי, ראש חודש מגיע כשכמעט לא רואים אותי.',
    qs: [['של מי האור שאני מחזיר?', ['של הכוכבים', 'של השמש', 'של הפנס'], 1], ['למה אני דומה כשאני דק?', ['לבננה', 'לכדור', 'לכיסא'], 0], ['מה ההפך של המילה "דק"?', ['ארוך', 'חם', 'עבה'], 2]] },
  { title: 'בגינה אחרי הגשם', answer: 'חלזון', emoji: '🐌', text: 'אני הולך לאט מאוד, ואת הבית שלי אני סוחב על הגב. כשאני מפחד, אני נכנס פנימה ומתחבא. אין לי רגליים — אני זוחל על בטן רכה ומשאיר אחריי שביל מבריק. על הראש יש לי מחושים, ובקצה של שניים מהם יש עיניים. אחרי גשם אפשר לפגוש אותי בגינה.',
    qs: [['איפה הבית שלי?', ['על הגב', 'מתחת לאדמה', 'על עץ'], 0], ['מתי אפשר לפגוש אותי בגינה?', ['בצהריים חמים', 'אחרי גשם', 'בשלג'], 1], ['מה ההפך של המילה "לאט"?', ['בשקט', 'למטה', 'מהר'], 2]] },
  { title: 'בקלמר', answer: 'עיפרון', emoji: '✏️', text: 'בעזרתי כותבים ומציירים במחברת. יש לי קצה חד ושחור. כשהקצה נשבר או מתקהה, מכניסים אותי למחדד. בכל פעם שמחדדים אותי, אני נעשה קצר יותר. בקצה השני יש לפעמים מחק קטן, כדי לתקן טעויות.',
    qs: [['מה עושים בעזרתי?', ['גוזרים נייר', 'כותבים ומציירים', 'מודדים חום'], 1], ['מה קורה לי כשמחדדים אותי?', ['אני נעשה קצר יותר', 'אני נעשה ארוך יותר', 'אני משנה צבע'], 0], ['מה ההפך של המילה "חד"?', ['שחור', 'קטן', 'קהה'], 2]] },
  { title: 'בפרדס', answer: 'תפוז', emoji: '🍊', text: 'אני פרי עגול וכתום. אני גדל על עץ ירוק בפרדס ומבשיל בחורף. כדי לאכול אותי, מקלפים את הקליפה שלי. בפנים אני מחולק לפלחים עסיסיים, ולפעמים יש בי גרעינים. אפשר גם לסחוט אותי ולשתות מיץ.',
    qs: [['איפה אני גדל?', ['בים', 'באדמה', 'בפרדס'], 2], ['מתי אני מבשיל?', ['בחורף', 'בקיץ', 'בלילה'], 0], ['מה הרבים של המילה "פרי"?', ['פריים', 'פירות', 'פרייה'], 1]] },
  { title: 'בין הפרחים', answer: 'דבורה', emoji: '🐝', text: 'יש לי פסים צהובים ושחורים ושש רגליים. אני עפה מפרח לפרח ואוספת צוף. מהצוף אני והאחיות שלי מכינות דבש. אנחנו גרות יחד, אלפים רבים, בכוורת. אם מפריעים לי, אני יכולה לעקוץ — אז עדיף לתת לי לעוף בשקט.',
    qs: [['מה אני אוספת מהפרחים?', ['מים', 'צוף', 'עלים'], 1], ['איפה אנחנו גרות?', ['בכוורת', 'בקן', 'במערה'], 0], ['כמה רגליים יש לי?', ['ארבע', 'שמונה', 'שש'], 2]] },
  { title: 'בחג האורים', answer: 'סביבון', emoji: '🌀', text: 'בחנוכה ילדים משחקים בי. מסובבים אותי מלמעלה, ואני רוקד ומסתובב עד שאני נופל על הצד. יש לי ארבע פאות, ועל כל פאה כתובה אות אחת. בארץ ישראל האותיות הן נ, ג, ה, פ — נס גדול היה פה. אפשר להכין אותי גם בבית, מקרטון ומקיסם.',
    qs: [['באיזה חג משחקים בי?', ['בפורים', 'בחנוכה', 'בפסח'], 1], ['כמה אותיות כתובות עליי?', ['ארבע', 'שלוש', 'שש'], 0], ['מה ההפך של המילה "נופל"?', ['שוכב', 'בוכה', 'קם'], 2]] },
  { title: 'לאט ובטוח', answer: 'צב', emoji: '🐢', text: 'יש לי שריון קשה על הגב. כשאני מפחד, אני מכניס פנימה את הראש ואת הרגליים. אני הולך לאט, ואני לא ממהר לשום מקום. אין לי שיניים — יש לי מקור חזק, ואני אוכל עלים ופרחים. יש מאיתנו שחיים יותר ממאה שנה.',
    qs: [['מה יש לי על הגב?', ['כנפיים', 'שריון קשה', 'פרווה'], 1], ['מה אני אוכל?', ['עלים ופרחים', 'דגים', 'לחם'], 0], ['מה ההפך של המילה "קשה"?', ['ירוק', 'קטן', 'רך'], 2]] },
  { title: 'ברחוב', answer: 'אוטובוס', emoji: '🚌', text: 'אני ארוך וגדול, ויש בי הרבה מושבים וחלונות. אני נוסע בכביש ועוצר בתחנות. בדרך כלל עולים אליי בדלת הקדמית ויורדים בדלת האחורית. נהג אחד מסיע בי עשרות נוסעים. כדי לנסוע בי צריך לשלם — בכרטיס רב־קו או בטלפון.',
    qs: [['איפה אני עוצר?', ['בתחנות', 'בשדה', 'בים'], 0], ['מאיזו דלת עולים אליי בדרך כלל?', ['מהאחורית', 'מהקדמית', 'מהגג'], 1], ['מה ההפך של המילה "עולים"?', ['נוסעים', 'משלמים', 'יורדים'], 2]] },
  { title: 'על הקיר', answer: 'שעון', emoji: '🕰️', text: 'יש לי פנים עגולות, ועליהן המספרים מ־1 עד 12. יש לי שני מחוגים: מחוג קצר שמראה את השעות, ומחוג ארוך שמראה את הדקות. אני עובד כל הזמן, ביום ובלילה. בזכותי יודעים מתי ללכת לבית הספר. אפשר למצוא אותי על הקיר וגם על היד.',
    qs: [['כמה מחוגים יש לי?', ['שניים', 'שלושה', 'אחד'], 0], ['מה מראה המחוג הקצר?', ['את הדקות', 'את השעות', 'את מזג האוויר'], 1], ['מה ההפך של המילה "קצר"?', ['עגול', 'ארוך', 'מהיר'], 1]] },
]

const HE = 'Heebo, Arial, sans-serif'
const STEPS = [
  ['📖', 'קוראים את החידה לאט, פעם אחת או פעמיים.'],
  ['🖍️', 'מסמנים בטקסט את הרמזים החשובים: איך זה נראה? מה זה עושה? איפה זה נמצא?'],
  ['⭕', 'עונים על שלוש השאלות — מקיפים את התשובה הנכונה. התשובות נמצאות בטקסט.'],
  ['✍️', 'כותבים מה זה. יש רמז: האות הראשונה של התשובה.'],
  ['🎨', 'מציירים את התשובה במסגרת. אפשר להוסיף פרטים מהטקסט!'],
]

function RiddlePage({ n, i, r }) {
  return <A4 style={{ alignItems: 'stretch', direction: 'rtl' }}>
    <h2 style={{ margin: 0 }}>🔎 חידה {i + 1}: {r.title}</h2>
    <p style={{ textAlign: 'center', margin: '2px 0 6px', fontSize: 13 }}>שם: ______________ &nbsp;·&nbsp; עמוד {n} בחוברת</p>
    <p style={{ fontSize: '11.5pt', margin: '0 0 4px', fontWeight: 700 }}>קוראים את החידה ומסמנים את הרמזים:</p>
    <div style={{ border: '2px solid #111', borderRadius: 14, padding: '8px 16px', fontSize: '15.5pt', lineHeight: 1.65, fontWeight: 500, fontFamily: HE }}>{r.text}</div>
    {r.qs.map(([q, opts], k) => <div key={q} style={{ margin: '5px 0 0', fontFamily: HE }}>
      <div style={{ fontSize: '13pt', fontWeight: 700 }}>{k + 1}. {q}</div>
      <div style={{ display: 'flex', gap: 10, marginTop: 3 }}>{opts.map(o => <span key={o} style={{ flex: 1, textAlign: 'center', border: '2px solid #9aa5b5', borderRadius: 10, padding: '2px 4px', fontSize: '13pt' }}>{o}</span>)}</div>
    </div>)}
    <div style={{ margin: '7px 0 0', fontFamily: HE, fontSize: '13pt', fontWeight: 700, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
      <span>4. מה זה? &nbsp;(רמז: מתחיל באות <span style={{ border: '2px solid #111', borderRadius: 6, padding: '0 7px' }}>{r.answer[0]}</span>)</span>
      <span style={{ flex: 1, borderBottom: '2px solid #111', height: 26 }} />
    </div>
    <div style={{ fontFamily: HE, fontSize: '13pt', fontWeight: 700, margin: '7px 0 3px' }}>5. מציירים את התשובה:</div>
    <div style={{ flex: 1, minHeight: 0, border: '2.5px dashed #111', borderRadius: 16, marginBottom: '11mm' }} />
  </A4>
}

function GuidePage({ n }) {
  return <A4 style={{ alignItems: 'stretch', direction: 'rtl' }}>
    <h2 style={{ margin: 0 }}>💡 איך פותרים חידת ״מה זה?״</h2>
    <p style={{ textAlign: 'center', margin: '4px 0 10px', fontSize: 14 }}>עמוד {n} בחוברת</p>
    <p style={{ fontSize: '13pt', lineHeight: 1.6, margin: '0 0 8px' }}>בכל חידה מישהו או משהו מספר על עצמו — אבל לא אומר את השם שלו. אנחנו הבלשים: אוספים רמזים מהטקסט ומגלים מה זה. חמישה צעדים בכל עמוד:</p>
    <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {STEPS.map(([e, t], k) => <li key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', border: '2px solid #9aa5b5', borderRadius: 12, padding: '6px 10px', margin: '0 0 6px', fontSize: '13pt' }}>
        <span style={{ fontSize: 26 }} aria-hidden="true">{e}</span><span><b>{k + 1}.</b> {t}</span>
      </li>)}
    </ol>
    <p style={{ fontSize: '13pt', fontWeight: 700, margin: '10px 0 4px' }}>נתרגל יחד — חידה לדוגמה:</p>
    <div style={{ border: '2px solid #111', borderRadius: 14, padding: '8px 16px', fontSize: '15pt', lineHeight: 1.65, fontFamily: HE }}>
      אני <u>לבן</u> ו<u>קר</u>. אני <u>נופל מהשמיים בחורף</u>, ובארץ רואים אותי בעיקר <u>על החרמון</u>. ילדים בונים ממני <u>איש</u> עם אף של גזר. כשהשמש מחממת, אני <u>נמס</u> והופך למים.
    </div>
    <p style={{ fontSize: '13pt', lineHeight: 1.6, margin: '8px 0 0' }}>הרמזים מסומנים בקו. לבן, קר, נופל מהשמיים ונמס — <b>מה זה? שלג!</b> ❄️ עכשיו אפשר לצייר איש שלג עם אף של גזר.</p>
    <p style={{ fontSize: '12pt', lineHeight: 1.6, margin: '10px 0 0' }}><b>להורים ולמורים:</b> אפשר להקריא את החידה לילדים שעוד מתקשים בקריאה ולתת להם לענות בעל פה. השאלה השלישית בכל עמוד היא שאלת שפה — הפכים, רבים או פרט מהטקסט.</p>
  </A4>
}

function OwnRiddlePage({ n }) {
  const line = { borderBottom: '2px solid #111', height: 34, flex: 1 }
  const starters = ['אני…', 'יש לי…', 'משתמשים בי / אני עושה…', 'אפשר למצוא אותי…']
  return <A4 style={{ alignItems: 'stretch', direction: 'rtl' }}>
    <h2 style={{ margin: 0 }}>✍️ עכשיו אני כותב/ת חידה</h2>
    <p style={{ textAlign: 'center', margin: '4px 0 8px', fontSize: 14 }}>שם: ______________ &nbsp;·&nbsp; עמוד {n} בחוברת</p>
    <p style={{ fontSize: '12.5pt', lineHeight: 1.6, margin: '0 0 6px' }}>בוחרים חפץ, חיה או מקום — ולא מגלים לאף אחד! כותבים ארבעה רמזים, בלי לכתוב את השם. אחר כך נותנים לחבר או לחברה לקרוא ולנחש.</p>
    {starters.map(s => <div key={s} style={{ display: 'flex', alignItems: 'flex-end', gap: 8, fontSize: '14pt', fontFamily: HE, margin: '6px 0' }}>
      <b style={{ whiteSpace: 'nowrap' }}>{s}</b><span style={line} />
    </div>)}
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, fontSize: '14pt', fontFamily: HE, margin: '6px 0' }}><span style={line} /></div>
    <p style={{ fontSize: '14pt', fontWeight: 700, margin: '12px 0 4px', fontFamily: HE }}>מה זה? 🤫 הציור של התשובה (מקפלים את הדף כדי להסתיר):</p>
    <div style={{ flex: 1, minHeight: 0, border: '2.5px dashed #111', borderRadius: 16, marginBottom: '11mm' }} />
    <p style={{ fontSize: '12.5pt', margin: '8px 0 0' }}>החבר/ה שניחש/ה: ______________ &nbsp; ניחש/ה נכון? ◯ כן &nbsp; ◯ עוד לא</p>
  </A4>
}

export default function WhatIsItRiddlesBooklet() {
  const last = RIDDLES.length + 3
  return <>
    <Cover emoji="🔎❓" title="מה זה? חידות קריאה" subtitle="קוראים, עונים ומציירים — כיתות א׳–ג׳" pages={PAGES}
      note="עשר חידות קצרות שבהן משהו מספר על עצמו בלי לומר את שמו. אחרי כל חידה שלוש שאלות הבנה ושפה לבחירה, שאלה ״מה זה?״ עם רמז של האות הראשונה, ומסגרת לציור. בעמוד 2 יש הסבר וחידה לדוגמה, ובסוף עמוד שבו הילד כותב חידה משלו. אפשר להדפיס עמוד בודד לכל שיעור." />
    <GuidePage n={2} />
    {RIDDLES.map((r, i) => <RiddlePage key={r.answer} n={i + 3} i={i} r={r} />)}
    <OwnRiddlePage n={last} />
    <AnswerKey n={last + 1} sections={RIDDLES.map((r, i) => ({ title: `עמוד ${i + 3} — ${r.emoji} ${r.answer}`, answers: [...r.qs.map(([, opts, a]) => opts[a]), r.answer] }))} />
    <Certificate booklet="חוברת החידות ״מה זה?״" done="קראתי עשר חידות, עניתי על השאלות וציירתי את כל התשובות." cheer="בלש/ית קריאה מצוין/ת!" />
  </>
}
