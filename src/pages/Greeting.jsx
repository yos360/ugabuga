import { useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import { greetingPreset } from '../utils/greetingPreset'

const FAQ = [
  { q: 'האם הברכה נשמרת או נשלחת למישהו?', a: 'לא. הברכה נוצרת בדפדפן שלכם בלבד. אתם מעתיקים אותה או שולחים בוואטסאפ בעצמכם, ושום דבר לא נשמר אצלנו.' },
  { q: 'אפשר לקבל ברכה אחרת?', a: 'כן. כל לחיצה על "ברכה אחרת" בוחרת נוסח חדש באותו סגנון, ואפשר גם להחליף סגנון: שמח, מצחיק, חם או בחרוזים.' },
  { q: 'מתאים גם למבוגרים?', a: 'כן. הברכות נכתבו כך שיתאימו לילדים, לבני נוער ולמבוגרים. אפשר להשאיר את הגיל ריק אם לא רוצים לציין אותו.' },
]

const templates = {
  happy: {
    short: [
      'יום הולדת שמח ל{name}! 🎂 {age} — איזה כיף! שיהיה יום מלא אהבה, שמחה, והפתעות. {from}',
      'ל{name} היקר/ה — יום הולדת שמח! 🎉 {age} שנים של אושר, וזה רק ההתחלה. {from}',
      '{name}, יום הולדת שמח! 🌟 גיל {age} הולך להיות מדהים. {from}',
      'מזל טוב ל{name}! 🥳 {age} שנים — ושנים רבות של אושר לפניך. {from}',
      '{name}, חוגג/ת {age}! 🎂 שכל החלומות שלך יתגשמו. {from}',
    ],
    long: [
      'ל{name} האהוב/ה,\n\nיום הולדת שמח! 🎂\n\nהיום את/ה בן/בת {age}, ואנחנו לא מפסיקים להתפלא כמה גדלת. {personal}\n\nשתמשיך/י להיות בדיוק מי שאת/ה — כי זה מושלם.\n\nאוהבים אותך עד הירח וחזרה. {from}',
      '{name} היקר/ה,\n\n{age} שנים! 🎉 איזה מסע מדהים.\n\nאנחנו כל כך גאים בך. {personal}\n\nשנת ה-{age} תהיה הכי טובה שלך — מלאה חברים, הרפתקאות, וצחוקים.\n\nיום הולדת שמח! {from}',
    ],
  },
  funny: {
    short: [
      '{name}, יום הולדת שמח! 🎂 גיל {age} — מעכשיו את/ה רשמית יותר קרוב/ה לקפה שחור מאשר לשוקו. {from}',
      'יום הולדת ל{name}! 🎉 {age} שנים, ועדיין {trait}. גאים בך. {from}',
      '{name} בן/בת {age}! 🥳 זה הגיל שבו מתחילים להבין שההורים צדקו. מזל טוב! {from}',
      'מזל טוב {name}! גיל {age} — שנה אחת יותר קרוב/ה לפנסיה 😂 {from}',
    ],
    long: [
      '{name},\n\nמזל טוב! גיל {age}! 🎂\n\n{age} שנים שאת/ה {trait}. אנחנו ממשיכים לאהוב אותך למרות זה.\n\n{personal}\n\nשיהיה לך יום מטורף, כי את/ה מגיע/ה! {from}',
    ],
  },
  warm: {
    short: [
      'ל{name}, ביום הולדתך ה-{age} — שתדע/י שאת/ה מיוחד/ת. {personal} אוהבים אותך. {from}',
      '{name}, {age} שנים של אושר. שכל יום יביא לך חיוך. ❤️ {from}',
    ],
    long: [
      'ל{name} היקר/ה שלנו,\n\nיום הולדת שמח! ❤️\n\n{age} שנים — ואת/ה עדיין הדבר הכי יפה שקרה לנו.\n\n{personal}\n\nשתמיד תדע/י שאנחנו כאן בשבילך, לא משנה מה.\n\nאוהבים ללא גבול. {from}',
    ],
  },
  rhyme: {
    short: [
      '{name}, היום יום חגיגה,\nגיל {age} — איזו מתנה!\nשיהיו לך שמחה ואהבה,\nוכל משאלה תתגשם בשנה הבאה. 🎂\n{from}',
      '{name} חוגג/ת {age}, היום הכול מותר:\nעוגה, בלונים ושיר מושר.\nשנה של צחוק ושל הפתעות,\nשל חברים טובים ושל הצלחות! 🎈\n{from}',
    ],
    long: [
      '{name} היקר/ה שלנו,\nהיום חוגגים בגדול!\nגיל {age} — איזה עניין,\nמגיע לך הכול, ובכלל!\n\n{personal}\n\nשיהיו לך ימים של שמחה,\nשל חברים ושל הצלחה.\nיום הולדת שמח ומתוק —\nומכל הלב: נשיקה וחיבוק! 🎂\n{from}',
    ],
  },
}

const funnyTraits = ['לא מסדר/ת את החדר', 'חולם/ת על פיצה', 'ישן/ה עם האור דלוק', 'שוכח/ת איפה שם/ה את הטלפון', 'אוכל/ת ממתקים בסתר', 'מדבר/ת עם עצמו/ה']

// Templates are written with slash forms (היקר/ה, את/ה, בן/בת…). Pick the right form once the
// celebrant is chosen as a boy or a girl; 'both' keeps the slashes.
const SPECIAL = { 'את/ה': ['אתה', 'את'], 'בן/בת': ['בן', 'בת'], 'עצמו/ה': ['עצמו', 'עצמה'] }
const unfinal = w => w.replace(/[ךםןףץ]$/, c => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }[c]))
function genderize(text, gender) {
  if (gender === 'both') return text
  const g = gender === 'girl' ? 1 : 0
  return text.replace(/([\u05D0-\u05EA]+)\/([\u05D0-\u05EA]+)/g, (m, a, b) => {
    if (SPECIAL[m]) return SPECIAL[m][g]
    const pre = m.match(/^([ושלבכה])(.+)$/) // prefixed: "שאת/ה", "ואת/ה"
    if (pre && SPECIAL[pre[2]]) return pre[1] + SPECIAL[pre[2]][g]
    return g ? unfinal(a) + b : a
  })
}

export default function Greeting() {
  const [searchParams] = useSearchParams()
  const preset = greetingPreset(searchParams.get('fromGreeting'))
  const [name, setName] = useState('')
  const [age, setAge] = useState(preset.age)
  const [from, setFrom] = useState('')
  const [style, setStyle] = useState(preset.style)
  const [length, setLength] = useState('short')
  const [personal, setPersonal] = useState('')
  const [result, setResult] = useState(null)
  const [gender, setGender] = useState(preset.gender)

  const generate = useCallback(() => {
    const pool = templates[style]?.[length] || templates.happy.short
    const tmpl = pool[Math.floor(Math.random() * pool.length)]
    const fromLine = from ? `באהבה, ${from}` : ''
    const trait = funnyTraits[Math.floor(Math.random() * funnyTraits.length)]
    const personalLine = personal ? `${personal} — וזה מה שעושה אותך מיוחד/ת.` : ''
    const text = tmpl
      .replace(/\{name\}/g, name || '___')
      .replace(/\{age\}/g, age || '___')
      .replace(/\{from\}/g, fromLine)
      .replace(/\{trait\}/g, trait)
      .replace(/\{personal\}/g, personalLine)
    setResult(genderize(text, gender))
  }, [name, age, from, style, length, personal, gender])

  const copy = () => { (navigator.clipboard ? navigator.clipboard.writeText(result) : Promise.reject(new Error('no clipboard'))).then(() => alert('הועתק! 📋')).catch(() => prompt('העתיקו את הברכה:', result)) }
  const share = () => { window.open('https://wa.me/?text=' + encodeURIComponent(result), '_blank') }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 buga-fade-in">
      <SEO structuredData={faqSchema(FAQ)} title="מחולל ברכות ליום הולדת — ברכה אישית בשנייה" description="כותבים שם וגיל, בוחרים סגנון — שמח, מצחיק, חם או בחרוזים — ומקבלים ברכת יום הולדת אישית בעברית. מעתיקים או שולחים בוואטסאפ. חינם, בלי הרשמה." path="/greeting" />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים' }, { label: 'מחולל ברכות' }]} />
      <h1 className="text-4xl sm:text-5xl text-center mb-3">💌 מחולל ברכות</h1>
      <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-8">ברכה אישית ליום הולדת בשנייה</p>

      <div className="wobbly border-2 border-[var(--border)] bg-[var(--card)] p-6 sketch-shadow mb-6">
        <div className="grid gap-4">
          <div>
            <label htmlFor="greeting-name" className="font-bold block mb-1">שם החוגג/ת *</label>
            <input id="greeting-name" value={name} onChange={e => setName(e.target.value)} placeholder="שם…" className="wobbly-sm w-full border-2 border-[var(--border)] bg-white px-4 py-3 text-lg" />
          </div>
          <div>
            <label className="font-bold block mb-2">הברכה ל…</label>
            <div className="flex flex-wrap gap-2">
              {[['boy','👦 בן'],['girl','👧 בת'],['both','✍️ בלי לבחור']].map(([k,l]) => (
                <button key={k} type="button" aria-pressed={gender === k} onClick={() => setGender(k)} className={`wobbly-sm border-2 border-[var(--border)] px-4 py-2 font-bold cursor-pointer ${gender === k ? 'bg-[var(--postit)]' : 'bg-[var(--card)]'}`}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="greeting-age" className="font-bold block mb-1">גיל *</label>
            <input id="greeting-age" type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="גיל" min="1" max="120" className="wobbly-sm w-full border-2 border-[var(--border)] bg-white px-4 py-3 text-lg" />
          </div>
          <div>
            <label htmlFor="greeting-from" className="font-bold block mb-1">מי מברך? (אופציונלי)</label>
            <input id="greeting-from" value={from} onChange={e => setFrom(e.target.value)} placeholder="מאמא ואבא, מהכיתה…" className="wobbly-sm w-full border-2 border-[var(--border)] bg-white px-4 py-3" />
          </div>
          <div>
            <label className="font-bold block mb-2">סגנון</label>
            <div className="flex flex-wrap gap-2">
              {[['happy','🎉 שמח'],['funny','😂 מצחיק'],['warm','❤️ חם'],['rhyme','🎤 חרוזים']].map(([k,l]) => (
                <button key={k} type="button" aria-pressed={style === k} onClick={() => setStyle(k)} className={`wobbly-sm border-2 border-[var(--border)] px-4 py-2 font-bold cursor-pointer ${style === k ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card)]'}`}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="font-bold block mb-2">אורך</label>
            <div className="flex gap-2">
              {[['short','קצר'],['long','ארוך']].map(([k,l]) => (
                <button key={k} onClick={() => setLength(k)} className={`wobbly-sm border-2 border-[var(--border)] px-4 py-2 font-bold cursor-pointer ${length === k ? 'bg-[var(--postit)]' : 'bg-[var(--card)]'}`}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="greeting-personal" className="font-bold block mb-1">פרט אישי (אופציונלי)</label>
            <input id="greeting-personal" value={personal} onChange={e => setPersonal(e.target.value)} placeholder="אוהב כדורגל, הכי חכמה בכיתה…" className="wobbly-sm w-full border-2 border-[var(--border)] bg-white px-4 py-3" />
          </div>
          <button onClick={generate} disabled={!name || !age}
            className="wobbly-md sketch-press w-full min-h-[48px] border-[3px] border-[var(--border)] bg-[var(--accent)] px-5 py-3 font-display text-xl font-bold text-[var(--accent-foreground)] cursor-pointer disabled:opacity-50">
            ✨ צרו ברכה!
          </button>
        </div>
      </div>

      {result && (
        <div className="buga-fade-in">
          <div className="wobbly relative border-2 border-[var(--border)] bg-[var(--postit)] p-8 sketch-shadow tape mb-4">
            <p className="text-xl leading-relaxed whitespace-pre-line font-hand">{result}</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={copy} className="wobbly-md sketch-press border-[3px] border-[var(--border)] bg-[var(--card)] px-5 py-2 font-display font-bold cursor-pointer">📋 העתיקו</button>
            <button onClick={share} className="wobbly-md sketch-press border-[3px] border-[var(--border)] bg-[#25d366] text-white px-5 py-2 font-display font-bold cursor-pointer">📱 שתפו בוואטסאפ</button>
            <button onClick={generate} className="wobbly-md sketch-press border-[3px] border-[var(--border)] bg-[var(--card)] px-5 py-2 font-display font-bold cursor-pointer">🔄 ברכה אחרת</button>
          </div>
        </div>
      )}

      <div className="rounded-3xl border-2 border-dashed border-[var(--border)] bg-white p-5 text-center mt-8">
        <p className="font-display text-xl font-bold mb-2">מחפשים ברכה כתובה ומוכנה?</p>
        <Link to="/birthday-greetings" className="inline-block rounded-xl border-2 border-slate-800 bg-[var(--postit)] px-5 py-2 font-bold">💌 ברכות ליום הולדת לפי החוגג ←</Link>
      </div>
      <div className="mt-12"><SeoBody paragraphs={['מחולל הברכות כותב ברכת יום הולדת אישית בעברית תוך שנייה. כותבים את שם החוגג או החוגגת, מוסיפים גיל אם רוצים, בוחרים מי שולח את הברכה ובוחרים סגנון. הברכה מוכנה להעתקה, לשליחה בוואטסאפ או לכתיבה על כרטיס.', 'יש ארבעה סגנונות: ברכה שמחה וקלילה, ברכה מצחיקה לחברים ולמשפחה, ברכה חמה ומרגשת לסבא, לסבתא או לבן זוג, וברכה בחרוזים שמתאימה לכרטיס ולנאום קצר במסיבה. לא אהבתם? לוחצים שוב ומקבלים נוסח אחר.', 'רוצים לבחור מתוך ברכות כתובות ומסודרות לפי החוגג — לבן, לבת, לאמא, לסבתא או למורה? יש לנו גם מאגר ברכות מוכנות ליום הולדת.']} faq={FAQ} related={[{ label: 'ברכות ליום הולדת לפי החוגג', href: '/birthday-greetings' }, { label: 'מחולל הזמנות ליום הולדת', href: '/invitation' }, { label: 'מחשבון מסיבה', href: '/calculator' }]} /></div>
    </div>
  )
}
