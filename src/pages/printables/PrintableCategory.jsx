import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { CATEGORY_COPY } from '../../data/printableCategoryCopy'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { useEffect, useState } from 'react'
import HebrewTracing from '../../components/ui/HebrewTracing'
import NumberTracing from '../../components/ui/NumberTracing'

const HEBREW_LETTERS = [
  ['alef','א'],['bet','ב'],['gimel','ג'],['dalet','ד'],['he','ה'],['vav','ו'],['zayin','ז'],
  ['chet','ח'],['tet','ט'],['yod','י'],['kaf','כ'],['lamed','ל'],['mem','מ'],['nun','נ'],
  ['samech','ס'],['ayin','ע'],['pe','פ'],['tsadi','צ'],['qof','ק'],['resh','ר'],['shin','ש'],['tav','ת'],
]
const LETTER_ART = ['🦁','🏠','🐫','🚪','⛰️','🌹','🦓','🧵','📱','✋','🐶','❤️','💧','🕯️','🐴','👁️','🦋','🐢','🐒','🚀','☀️','🍊']
function HebrewLetterPreview({letter,index}) { return <div className="hebrew-letter-preview" aria-label={`אות ${letter}`}><div className="hebrew-letter-art">{LETTER_ART[index]}</div><div className="hebrew-letter-glyph">{letter}</div><div className="hebrew-dotted-line">{letter} · {letter} · {letter} · {letter}</div></div> }

const svgMap = {
  'coloring': {
    title: 'דפי צביעה ליום הולדת',
    desc: 'דפי צביעה מצוירים ביד בסגנון UGABUGA — עוגה, מסיבה, בלונים, כתר, גיבור-על, דינוזאור, חלל, חיות.',
    files: [
      { name: 'עוגת יום הולדת', file: 'coloring-01-birthday-cake.svg' },
      { name: 'מסיבה', file: 'coloring-02-party.svg' },
      { name: 'בלונים', file: 'coloring-03-balloons.svg' },
      { name: 'כתר', file: 'coloring-04-crown.svg' },
      { name: 'גיבור-על', file: 'coloring-05-superhero.svg' },
      { name: 'דינוזאור חוגג', file: 'coloring-06-dino.svg' },
      { name: 'חלל', file: 'coloring-07-space.svg' },
      { name: 'חיות חוגגות', file: 'coloring-08-animals.svg' },
    ]
  },
  'birthday-signs': {
    title: 'שלטי יום הולדת',
    desc: 'שלטי יום הולדת להדפסה חינם: שלטים גדולים בעברית על A4 מלא — מזל טוב, ברוכים הבאים, שם ומספר — בצבע או לצביעה.',
    files: Array.from({length:8},(_,i)=>({ name: `שלט ${i+1}`, file: `sign-0${i+1}.svg` }))
  },
  'hebrew-letters': {
    title: 'אותיות עברית בנקודות',
    desc: 'אותיות בעברית להדפסה בחינם, דפוס וכתב יד: כל האותיות א–ת וחמש הסופיות למעבר בעיפרון, עם שורות לתרגול עצמאי. דפי A4 בשחור־לבן, לגן ולכיתה א׳, בלי הרשמה.',
    files: HEBREW_LETTERS.map(([en,he],i) => ({ name: 'אות '+he, file: `letter-he-${String(i+1).padStart(2,'0')}-${en}.svg` }))
  },
  'abc-letters': {
    title: 'אותיות באנגלית למעבר בעיפרון',
    desc: 'אותיות ABC באנגלית להדפסה: A–Z, אות גדולה ואות קטנה בקווים מקווקווים למעבר בעיפרון, על שורות כתיבה באנגלית — לגן ולכיתה א׳, חינם.',
    files: 'abcdefghijklmnopqrstuvwxyz'.split('').map((l,i) => ({ name: 'Letter '+l.toUpperCase(), file: `letter-en-${String(i+1).padStart(2,'0')}-${l}.svg` }))
  },
  'numbers': {
    title: 'מספרים ותרגילים למעבר בעיפרון',
    desc: 'מספרים 0–10 בקווים מקווקווים למעבר בעיפרון, עם ספירה וצביעה — ותרגילי חשבון שכותבים או יוצרים אוטומטית, גם הם בקווים מקווקווים. לגן ולכיתה א׳, חינם.',
    files: Array.from({length:11},(_,i) => ({ name: 'מספר '+i, file: `number-${String(i).padStart(2,'0')}.svg` }))
  },
  'mazes': {
    title: 'מבוכים',
    desc: 'מבוכים להדפסה לילדים ב-3 רמות קושי — קל, בינוני וקשה — עם סיפור קצר לכל מבוך. פעילות שקטה לבית, לכיתה ולמסיבה, חינם.',
    files: [
      { name: 'קל ⭐', file: 'maze-easy.svg' },
      { name: 'בינוני ⭐⭐', file: 'maze-medium.svg' },
      { name: 'קשה ⭐⭐⭐', file: 'maze-hard.svg' },
    ]
  },
  'certificates': {
    title: 'תעודות',
    desc: 'תעודות להדפסה חינם: תעודת הצטיינות, גיבור מסיבה, אלוף משחקים ומשתתף — מעוצבות בעברית עם מקום לשם, למורים, למדריכים ולהורים.',
    files: [
      { name: 'גיבור/ת המסיבה', file: 'certificate-party-hero.svg' },
      { name: 'הצטיינות', file: 'certificate-excellence.svg' },
      { name: 'משתתף/ת', file: 'certificate-participant.svg' },
      { name: 'אלוף/ת המשחקים', file: 'certificate-games-champ.svg' },
      { name: 'יום הולדת', file: 'certificate-birthday.svg' },
      { name: 'הכיתה', file: 'certificate-class.svg' },
    ]
  },
  'symmetry': {
    title: 'ציור סימטרי',
    desc: 'ציור סימטרי להדפסה: 6 תמונות להשלמת החצי החסר — פרפר, בית, עץ, פרח, טיל וסירה. תרגול ריכוז וקואורדינציה לגן ולכיתה, חינם.',
    files: [
      { name: 'פרפר', file: 'symmetry-01-butterfly.svg' },
      { name: 'בית', file: 'symmetry-02-house.svg' },
      { name: 'עץ', file: 'symmetry-03-tree.svg' },
      { name: 'פרח', file: 'symmetry-04-flower.svg' },
      { name: 'טיל', file: 'symmetry-05-rocket.svg' },
      { name: 'סירה', file: 'symmetry-06-boat.svg' },
    ]
  },
  'name-tags': { title: 'תגי שם למסיבה', desc: 'תגי שם למסיבה להדפסה: 8 תגים מעוצבים בדף A4 אחד לגזירה — ליום הולדת, לכיתה, לקייטנה ולאירוע. ממלאים שם ומדביקים.', files: [{ name: 'תגי שם', file: 'name-tags.svg' }] },
  'thank-you': { title: 'כרטיסי תודה', desc: 'כרטיסי תודה להדפסה: 4 כרטיסים מתקפלים בדף — לחלוקה אחרי יום הולדת, למורים ולמדריכים. מעוצבים בעברית עם מקום להקדשה, חינם.', files: [{ name: 'כרטיסי תודה', file: 'thank-you-cards.svg' }] },
  'photo-props': { title: 'אביזרי צילום', desc: 'לגזירה והדבקה על מקלות.', files: [{ name: 'אביזרי צילום', file: 'photo-props.svg' }] },
  'board-game': { title: 'סולמות ונחשים BUGA', desc: 'סולמות ונחשים להדפסה: לוח משחק מלא של 100 משבצות בסגנון UGABUGA — מדפיסים, מוסיפים קובייה ומשחקים. משחק קופסה חינמי למשפחה ולכיתה.', files: [{ name: 'סולמות ונחשים', file: 'snakes-and-ladders.svg' }] },
  'sudoku': {
    title: 'סודוקו לילדים', desc: 'סודוקו לילדים להדפסה: לוחות 4×4 ו-6×6 עם פתרונות — חידות היגיון קלות למתחילים, לגיל הרך ולבית הספר. פעילות שקטה, חינם.',
    files: [{ name: 'סודוקו', file: 'sudoku.svg' }, { name: 'פתרונות', file: 'sudoku-solutions.svg' }]
  },
}

function CategoryCopy({ copy, title }) {
  if (!copy) return null
  const h2 = 'mb-3 mt-8 text-2xl font-bold', li = 'leading-relaxed text-[var(--foreground)]/80'
  return <section className="mx-auto mt-10 max-w-3xl" aria-label={`על ${title}`}>
    <h2 className={h2}>איך משתמשים</h2>
    <ol className="list-decimal space-y-1 pr-6">{copy.howTo.map(x => <li key={x} className={li}>{x}</li>)}</ol>
    <h2 className={h2}>רעיונות וטיפים</h2>
    <ul className="list-disc space-y-1 pr-6 mb-8">{copy.ideas.map(x => <li key={x} className={li}>{x}</li>)}</ul>
    <SeoBody faq={copy.faq} related={copy.related} />
  </section>
}
// Next-step block for the Hebrew tracing page: most visitors print and leave, so offer what comes after the pencil practice.
function HebrewLettersNext() {
  const li = 'leading-relaxed text-[var(--foreground)]/80'
  return <section className="mx-auto mt-10 max-w-3xl" aria-label="מה עושים אחרי שמדפיסים">
    <h2 className="mb-3 text-2xl font-bold">אחרי שהדפסתם — מה הלאה?</h2>
    <ul className="list-disc space-y-2 pr-6">
      <li className={li}>כדי שהאות תיכנס לאצבעות, אפשר לתרגל על דף שורות: <Link to="/printables/lined-paper" className="underline font-bold">דף שורות להדפסה</Link> לכתיבה חופשית של אותיות ומילים.</li>
      <li className={li}>מכירים את הצורה אבל קשה לזכור את השם והצליל? <Link to="/letters/game" className="underline font-bold">משחק האותיות</Link> מתאים לתרגול קצר של דקה-שתיים, גם בנייד.</li>
      <li className={li}>לחיזוק הזיכרון החזותי: <Link to="/printables/letter-flashcards" className="underline font-bold">כרטיסיות אותיות להדפסה</Link> שאפשר לגזור ולשחק בהן.</li>
      <li className={li}>כשהכתב המודפס בטוח, עוברים לכתב רהוט: <Link to="/letters/cursive" className="underline font-bold">אותיות בכתב יד</Link>.</li>
      <li className={li}>מתחילים לקרוא? <Link to="/learn/reading" className="underline font-bold">תרגול קריאה לפי כיתות</Link> עם טקסטים קצרים.</li>
    </ul>
    <p className="mt-4 text-sm text-[var(--muted-foreground)]">טיפ: עדיף שלוש אותיות ביום בהתמדה מכל האלף-בית בישיבה אחת — ילדים מתעייפים מהר ואיכות הכתיבה יורדת.</p>
  </section>
}
function AbcLettersNext() {
  const li = 'leading-relaxed text-[var(--foreground)]/80'
  return <section className="mx-auto mt-10 max-w-3xl" aria-label="מה עושים אחרי שמדפיסים">
    <h2 className="mb-3 text-2xl font-bold">אחרי שהדפסתם — מה הלאה?</h2>
    <ul className="list-disc space-y-2 pr-6">
      <li className={li}>לזכור איך נשמעת כל אות: <Link to="/abc/game" className="underline font-bold">משחק ABC</Link> — מוצאים את האות, מתאימים גדולה לקטנה ושומעים את הצליל. דקה-שתיים בנייד מספיקות.</li>
      <li className={li}>אותיות על כרטיסים שאפשר לגזור ולשחק בהן: <Link to="/printables/letter-flashcards" className="underline font-bold">כרטיסיות ABC להדפסה</Link>.</li>
      <li className={li}>משחק זיכרון עם מילים באנגלית: <Link to="/printables/memory-english" className="underline font-bold">קלפי זיכרון באנגלית</Link>.</li>
      <li className={li}>כשהאותיות יושבות, עוברים לכתיבה חופשית על <Link to="/printables/lined-paper" className="underline font-bold">דף שורות</Link> — קודם שם פרטי, אחר כך מילים קצרות.</li>
      <li className={li}>עוד חומרי לימוד אנגלית בגיל הצעיר: <Link to="/abc" className="underline font-bold">מרכז ה־ABC</Link> ו<Link to="/english" className="underline font-bold">אנגלית לילדים</Link>.</li>
    </ul>
    <p className="mt-4 text-sm text-[var(--muted-foreground)]">טיפ: מתחילים באותיות הגדולות ורק אחר כך בקטנות; ילדים רבים מתבלבלים בין b ל־d ובין p ל־q, אז כדאי להתאמן עליהן בנפרד, בזוגות.</p>
  </section>
}
const Intro = ({ copy }) => copy ? <p className="mx-auto mb-8 max-w-3xl text-center text-lg leading-relaxed">{copy.intro}</p> : null

// Landscape artwork (297×210 certificates, the snakes-and-ladders board) is turned 90° on the portrait
// A4 sheet so it fills the page instead of a thin band across the middle.
const LANDSCAPE_CATEGORIES = ['certificates', 'board-game']

export default function PrintableCategory() {
  const { slug } = useParams()
  const cat = svgMap[slug]
  const [selected, setSelected] = useState(null)
  const copy = CATEGORY_COPY[slug], schema = copy ? faqSchema(copy.faq) : null
  useEffect(() => { const onKey = e => e.key === 'Escape' && setSelected(null); window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [])

  if (!cat) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center buga-fade-in">
        <SEO title="דפים להדפסה" description="בחרו קטגוריית דפים להדפסה פעילה." path="/printables" noindex />
        <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'בחירת קטגוריה' }]} />
        <div className="wobbly border-2 border-[var(--border)] bg-[var(--card)] p-8 sketch-shadow-rich">
          <h1 className="text-4xl mb-3">🖨️ קטגוריית ההדפסה לא נמצאה</h1>
          <p className="mx-auto max-w-xl text-lg text-[var(--foreground)]/75 mb-6">בחרו קטגוריה קיימת ונחזיר אתכם לדפים שעובדים.</p>
          <div className="mb-6 flex justify-center">
            <Link to="/printables" className="wobbly-sm border-2 border-[var(--border)] bg-[var(--accent)] px-5 py-3 font-display text-xl font-bold text-white">כל הדפים להדפסה</Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(svgMap).map(([key, item]) => (
              <Link key={key} to={'/printables/'+key} className="wobbly-sm border-2 border-[var(--border)] bg-white px-3 py-2 font-hand text-lg underline decoration-dashed hover:bg-[var(--postit)]">{item.title}</Link>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (slug === 'hebrew-letters') return <div className="mx-auto max-w-6xl px-4 py-8"><SEO title="אותיות בעברית להדפסה, דפוס וכתב — תרגול כתיבה" description={cat.desc} path="/printables/hebrew-letters"/><Breadcrumbs items={[{label:'ראשי',href:'/'},{label:'דפים להדפסה',href:'/printables'},{label:cat.title}]}/><h1 className="mb-3 text-center text-4xl">אותיות בעברית להדפסה, למעבר בעיפרון</h1><p className="mb-7 text-center">{cat.desc}</p><HebrewTracing/><HebrewLettersNext/></div>
  if (slug === 'abc-letters') return <div className="mx-auto max-w-6xl px-4 py-8"><SEO title="אותיות באנגלית לתרגול כתיבה — ABC למעבר בעיפרון" description={cat.desc} path="/printables/abc-letters"/><Breadcrumbs items={[{label:'ראשי',href:'/'},{label:'דפים להדפסה',href:'/printables'},{label:cat.title}]}/><h1 className="mb-3 text-center text-4xl">אותיות באנגלית למעבר בעיפרון</h1><p className="mb-7 text-center">{cat.desc}</p><HebrewTracing lang="en"/><AbcLettersNext/></div>
  if (slug === 'numbers') return <div className="mx-auto max-w-6xl px-4 py-8"><SEO title="מספרים ותרגילים לתרגול כתיבה — 0 עד 10 למעבר בעיפרון" description={cat.desc} path="/printables/numbers" structuredData={schema}/><Breadcrumbs items={[{label:'ראשי',href:'/'},{label:'דפים להדפסה',href:'/printables'},{label:cat.title}]}/><h1 className="mb-3 text-center text-4xl">מספרים ותרגילים למעבר בעיפרון</h1><p className="mb-4 text-center">{cat.desc}</p><Intro copy={copy}/><NumberTracing/><CategoryCopy copy={copy} title={cat.title}/></div>

  const printAll = () => setSelected(cat.files)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 buga-fade-in">
      <SEO title={cat.title + ' להדפסה'} description={cat.desc} path={'/printables/' + slug} structuredData={schema} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: cat.title }]} />
      <h1 className="text-4xl sm:text-5xl text-center mb-3">{cat.title}</h1>
      <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-4">{cat.desc}</p>
      <Intro copy={copy} />
      {slug === 'certificates' && <p className="mx-auto mb-6 max-w-2xl rounded-2xl bg-amber-100 p-4 text-center text-lg text-slate-900"><b>תעודה לכל ילד בכיתה, עם השם שלו?</b> <Link to="/printables/star-of-the-week" className="font-bold underline">מחולל התעודות</Link> לוקח את <Link to="/classroom/roster" className="font-bold underline">רשימת הכיתה</Link> ומדפיס את כולן בבת אחת.</p>}

      {selected && <PrintPreview title={Array.isArray(selected)?cat.title:selected.name} onClose={()=>setSelected(null)}>{(Array.isArray(selected)?selected:[selected]).map(item=><article className={`buga-a4${LANDSCAPE_CATEGORIES.includes(slug) ? ' buga-landscape' : ''}`} key={item.file}><div className="print-art"><img src={'/svg/'+item.file} alt={item.name}/></div></article>)}</PrintPreview>}

      <div className={`grid gap-5 grid-cols-2 sm:grid-cols-3 ${slug === 'board-game' ? 'lg:grid-cols-2 max-w-5xl mx-auto' : 'lg:grid-cols-4'}`}>
        {cat.files.map((item, i) => (
          <button type="button" aria-label={`פתחו והדפיסו: ${item.name}`} key={item.file}
            className={`wobbly group relative border-2 border-[var(--border)] bg-white p-3 sketch-shadow transition-[transform,box-shadow] duration-150 hover:-translate-y-1 cursor-pointer ${i % 2 ? 'rotate-[0.5deg]' : '-rotate-[0.5deg]'}`}
            onClick={() => setSelected(item)}>
            <div className={`${slug === 'board-game' ? 'aspect-[4/3]' : 'aspect-[3/4]'} bg-[var(--background)] border border-dashed border-[var(--muted)] flex items-center justify-center overflow-hidden mb-2`}>
              {slug === 'hebrew-letters' ? <HebrewLetterPreview letter={HEBREW_LETTERS[i][1]} index={i} /> : <img src={'/svg/' + item.file} alt={item.name} className={`w-full h-full object-contain ${slug === 'board-game' ? 'p-0' : 'p-2'}`} loading="lazy" />}
            </div>
            <p className="text-center font-display text-sm font-bold truncate">{item.name}</p>
          </button>
        ))}
      </div>

      <style>{`.hebrew-letter-preview{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:linear-gradient(145deg,#fff,#fff7fb);color:#172033}.hebrew-letter-art{font-size:48px;line-height:1}.hebrew-letter-glyph{font-size:78px;line-height:1;font-weight:900;color:#ec3d73;text-shadow:2px 2px 0 #ffd5e2}.hebrew-dotted-line{font-size:12px;letter-spacing:3px;color:#8790a3;border-top:2px dotted #cbd2df;padding-top:5px}`}</style>
      <div className="text-center mt-8">
        <button data-print-main onClick={printAll}
          className="wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] bg-[var(--accent)] px-8 py-3 font-display text-lg font-bold text-[var(--accent-foreground)] cursor-pointer">
          🖨️ הדפיסו הכול ({cat.files.length} דפים)
        </button>
      </div>
      <CategoryCopy copy={copy} title={cat.title} />
    </div>
  )
}
