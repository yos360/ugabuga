import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import NotFound from '../NotFound'
import {
  BEDTIME_STORIES, STORY_AGES, STORY_THEMES, MAX_NAME, cleanName, renderStory, storyWords, readingMinutes,
  ageLabel, themeOf, relatedStories, fillText,
} from '../../data/bedtimeStories'
import { storyQuestions } from '../../data/bedtimeStoryQuestions'
import '../../learn/learn.css'
import './stories.css'
import StoryReader from './StoryReader'
import RecordedReader from './RecordedReader'
import NightListen from './NightListen'
import StoryBooklet from './StoryBooklet'
import { STORY_SECONDS } from '../../data/storyAudio'
import { splitSentences, loadRecordedIndex, recordedPlaylist } from './storyReading'
import { useToday, useFavorites, storyOfDay, dailyOrder } from './storyDaily'

// Keep the meta description near 160 characters: long summaries get the short suffix.
const storyDescription = (summary, minutes) => {
  const full = `${summary} סיפור קצר לפני השינה (${minutes} דק׳), עם מסר קטן, הדפסה — ואפשר גם עם שם הילד.`
  return full.length <= 165 ? full : `${summary} סיפור לפני השינה, ${minutes} דק׳ קריאה.`
}
const HUB = { label: 'סיפורים לפני השינה', href: '/stories' }
const SAVED_KEY = 'ugabuga-story-hero' // per-viewer convenience only: the child's name + gender
const SITE = 'https://ugabuga.co.il'

function loadSavedHero() {
  try { const v = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null'); return v && typeof v === 'object' ? { name: cleanName(v.name), g: v.g === 'f' ? 'f' : v.g === 'm' ? 'm' : '' } : null } catch { return null }
}
function saveHero(hero) {
  try { if (hero?.name || hero?.g) localStorage.setItem(SAVED_KEY, JSON.stringify({ name: cleanName(hero.name), g: hero.g })); else localStorage.removeItem(SAVED_KEY) } catch { /* storage blocked */ }
}

const Chip = ({ on, onClick, children, ...rest }) => <button type="button" className="ln-chip" aria-pressed={on} onClick={onClick} {...rest}>{children}</button>

function Badges({ s, minutes }) {
  const t = themeOf(s.theme)
  return <div className="st-badges">
    <span className="st-badge age">👶 {ageLabel(s.age)}</span>
    <span className="st-badge time">⏱️ {minutes} דק׳ קריאה</span>
    {STORY_SECONDS[s.slug] && <span className="st-badge listen">🎧 אפשר להאזין</span>}
    <span className="st-badge theme">{t.emoji} {t.label}</span>
  </div>
}

function FavButton({ on, onClick, big }) {
  return <button type="button" className={`st-fav${on ? ' is-on' : ''}${big ? ' is-big' : ''}`} aria-pressed={on} aria-label={on ? 'הסרה מהמועדפים' : 'הוספה למועדפים'} title={on ? 'במועדפים' : 'הוספה למועדפים'} onClick={onClick}>
    <span aria-hidden="true">{on ? '⭐' : '☆'}</span>{big && (on ? ' במועדפים' : ' למועדפים')}
  </button>
}

function StoryCard({ s, custom, fav, onFav }) {
  const r = renderStory(s, custom)
  return <div className="st-card-wrap">{onFav && <FavButton on={fav} onClick={() => onFav(s.slug)} />}<Link to={`/stories/${s.slug}`} className="wobbly card-lift block h-full border-2 border-[var(--border)] bg-[var(--card)] sketch-shadow p-4 text-right">
    <div className="st-card">
      <div className="text-4xl" aria-hidden="true">{s.emoji}</div>
      <h3 className="text-xl font-bold leading-snug">{r.title}</h3>
      <p className="m-0 text-[var(--muted-foreground)]">{r.summary}</p>
      <div className="mt-auto pt-2"><Badges s={s} minutes={readingMinutes(storyWords(s, custom))} /></div>
    </div>
  </Link></div>
}

// ── /stories ───────────────────────────────
const HUB_FAQ = [
  { q: 'אילו סיפורים מתאימים לפני השינה?', a: 'סיפורים קצרים, רגועים ועם סוף שקט. כל הסיפורים כאן נכתבו במיוחד לרגע שלפני השינה: בלי מתח גדול ובלי דמויות מפחידות, עם קצב שמאט לקראת הסוף ומשפט אחרון של לילה טוב.' },
  { q: 'אפשר שהילד יהיה הגיבור של הסיפור?', a: 'כן. כותבים את שם הילד או הילדה ובוחרים בן או בת — והסיפור משתנה בהתאם, כולל כל הפעלים וכינויי הגוף. בחלק מהסיפורים אפשר לתת שם גם לחבר, לאח או לחיית המחמד. השם נשמר רק בדפדפן שלכם.' },
  { q: 'כמה זמן לוקח לקרוא סיפור?', a: 'כל סיפור הוא בין 350 ל־600 מילים, כלומר כ־4 דקות של הקראה רגועה. ליד כל סיפור מופיע זמן הקריאה המשוער.' },
  { q: 'אפשר להאזין לסיפורים?', a: 'כן, לכל הסיפורים יש הקלטה בעברית, בחינם ובלי הרשמה. בעמוד הזה בוחרים סיפור אחד, שלושה או חמישה ברצף, וההקראה נעצרת לבד בסוף. בעמוד של כל סיפור הפסקה שנקראת מוארת, ואפשר לעבור פסקה קדימה או אחורה.' },
  { q: 'אפשר להדפיס את הסיפורים?', a: 'כן. בכל סיפור יש כפתור הדפסה שמכין דף נקי ומסודר, בלי פרסומות ובלי תפריטים — כולל השם שבחרתם. אפשר גם להדפיס חוברת עם כמה סיפורים לפי גיל, עם שער ושאלות, או לשמור הכול כ־PDF.' },
  { q: 'יש שאלות הבנה לסיפורים?', a: 'כן. בסוף כל סיפור יש שתי שאלות על מה שקרה בו, עם תשובות שנפתחות בלחיצה, ושאלה אחת לשיחה. בהדפסה אפשר להוסיף דף שאלות עם שורות לכתיבה.' },
  { q: 'לאיזה גיל מתאימים הסיפורים?', a: 'יש סיפורים לגילאי 3–5 (קצרים ופשוטים, עם חזרות), לגילאי 5–7 ולגילאי 7–9 (עלילה קצת יותר עשירה). אפשר לסנן לפי גיל ולפי נושא.' },
]

export function StoriesHub() {
  const [age, setAge] = useState('')
  const [theme, setTheme] = useState('')
  const [hero, setHero] = useState(() => loadSavedHero() || { name: '', g: '' })
  const setHeroSave = h => { setHero(h); saveHero(h) }
  const custom = hero.name || hero.g ? { hero: { name: hero.name, g: hero.g } } : undefined
  const day = useToday()
  const [favs, toggleFav] = useFavorites()
  const [onlyFav, setOnlyFav] = useState(false)
  // Every night a different story on top, and the library itself in a new order each day.
  const tonight = useMemo(() => (day === null ? null : storyOfDay(BEDTIME_STORIES, day)), [day])
  const ordered = useMemo(() => (day === null ? BEDTIME_STORIES : dailyOrder(BEDTIME_STORIES, day)), [day])
  const nightOrder = useMemo(() => (tonight ? [tonight, ...ordered.filter(s => s !== tonight)] : ordered), [tonight, ordered])
  const list = ordered.filter(s => (!age || s.age === age) && (!theme || s.theme === theme) && (!onlyFav || favs.includes(s.slug)))
  return <div className="mx-auto max-w-6xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={`סיפורים לילדים לקריאה אונליין ולפני השינה — ${BEDTIME_STORIES.length} סיפורים בחינם`} description={`${BEDTIME_STORIES.length} סיפורים לילדים לקריאה אונליין בחינם ובלי הרשמה: סיפורים קצרים בעברית לגיל 3–9, לפני השינה או לקריאה עצמית. עם הקלטה להאזנה, שאלות, הדפסה, וגם עם שם הילד.`} path="/stories" structuredData={faqSchema(HUB_FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: HUB.label }]} />
    <header className="text-center">
      <span className="inline-flex rounded-full bg-indigo-100 px-4 py-2 font-bold text-[#1d2233]">{BEDTIME_STORIES.length} סיפורים מקוריים · חינם · בלי הרשמה</span>
      <h1 className="mt-3 text-4xl sm:text-5xl"><span aria-hidden="true">🌙 </span>סיפורים לילדים לקריאה ולפני השינה</h1>
      <p className="mx-auto mt-2 max-w-2xl text-lg text-[var(--muted-foreground)]">סיפורים קצרים ורגועים לגיל 3–9, על חברות, חיות, משפחה ופחדים קטנים. קוראים, מקשיבים להקלטה או מדפיסים, כ־4 דקות לסיפור, ובסוף כל סיפור יש שלוש שאלות לדבר עליהן.</p>
      <nav className="mt-3 flex flex-wrap justify-center gap-2" aria-label="מה עושים כאן">
        <a className="ln-chip" href="#listen">🎧 להקשיב</a><a className="ln-chip" href="#all">📖 לקרוא</a><a className="ln-chip" href="#booklet">🖨️ להדפיס חוברת</a>
      </nav>
    </header>

    <section className="ln-box st-panel mx-auto mt-6 max-w-3xl space-y-3 text-center" aria-labelledby="hub-name">
      <h2 id="hub-name" className="text-2xl font-black">✨ סיפור אישי עם שם הילד</h2>
      <p className="m-0">כתבו את השם ובחרו בן או בת — וכל הסיפורים יסופרו עם הילד שלכם בתפקיד הראשי.</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <input className="st-input" value={hero.name} maxLength={MAX_NAME} placeholder="שם הילד/ה" aria-label="שם הילד/ה" onChange={e => setHeroSave({ ...hero, name: e.target.value })} />
        <Chip on={hero.g === 'm'} onClick={() => setHeroSave({ ...hero, g: 'm' })}>👦 בן</Chip>
        <Chip on={hero.g === 'f'} onClick={() => setHeroSave({ ...hero, g: 'f' })}>👧 בת</Chip>
        {(hero.name || hero.g) && <button type="button" className="ln-chip" onClick={() => setHeroSave({ name: '', g: '' })}>↺ איפוס</button>}
      </div>
      <small className="block text-[var(--muted-foreground)]">השם נשמר רק בדפדפן שלכם ולא נשלח לשום מקום.</small>
    </section>

    {tonight && <section className="st-tonight mx-auto mt-6 max-w-3xl" aria-labelledby="st-tonight-title">
      <h2 id="st-tonight-title" className="text-center text-2xl font-black"><span aria-hidden="true">🌙 </span>הסיפור של הלילה</h2>
      <p className="m-0 mb-3 text-center text-[var(--muted-foreground)]">כל ערב מחכה כאן סיפור אחר. מחר — סיפור חדש.</p>
      <StoryCard s={tonight} custom={custom} fav={favs.includes(tonight.slug)} onFav={toggleFav} />
    </section>}

    <NightListen ordered={nightOrder} />

    <section id="all" className="no-print mt-6 space-y-3" aria-label="סינון סיפורים">
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="גיל">
        <Chip on={!age && !onlyFav} onClick={() => { setAge(''); setOnlyFav(false) }}>כל הגילים</Chip>
        {STORY_AGES.map(a => <Chip key={a.id} on={age === a.id} onClick={() => setAge(a.id)}>{a.label}</Chip>)}
        {favs.length > 0 && <Chip on={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>⭐ המועדפים שלי ({favs.length})</Chip>}
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="נושא">
        <Chip on={!theme} onClick={() => setTheme('')}>כל הנושאים</Chip>
        {STORY_THEMES.map(t => <Chip key={t.id} on={theme === t.id} onClick={() => setTheme(t.id)}><span aria-hidden="true">{t.emoji}</span> {t.label}</Chip>)}
      </div>
      <p className="m-0 text-center">לומדים לקרוא? <Link to="/learn/reading" className="font-bold underline">קטעי קריאה עם שאלות לפי כיתה</Link> · <Link to="/letters/first-reading-stories" className="font-bold underline">סיפורים מנוקדים לפי תנועות</Link></p>
    </section>

    <h2 className="mt-8 mb-4 text-center text-2xl font-black">{list.length === BEDTIME_STORIES.length ? 'כל הסיפורים' : `${list.length} סיפורים`}</h2>
    {list.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map(s => <StoryCard key={s.slug} s={s} custom={custom} fav={favs.includes(s.slug)} onFav={toggleFav} />)}</div>
      : <p className="text-center">אין עדיין סיפור שמתאים לשני הסינונים יחד. <button type="button" className="underline font-bold" onClick={() => { setAge(''); setTheme(''); setOnlyFav(false) }}>הצגת כל הסיפורים</button></p>}

    <StoryBooklet custom={custom} favs={favs} />

    <div className="ln-box mt-10 text-center">
      <h2 className="text-2xl font-black">🪄 רוצים סיפור קצר עם השם ועם חיה שבוחרים?</h2>
      <p className="mt-2">במחולל <Link to="/family/bedtime-story" className="font-bold underline">סיפור לפני השינה עם השם של הילד</Link> בוחרים חבר מחיות — כלבלב, ארנבון או דרקון קטן — ומקבלים סיפור קצר ומרגיע.</p>
    </div>

    <div className="mt-10"><SeoBody paragraphs={[
      `סיפור לפני השינה הוא אחד הרגעים הכי שקטים וקרובים ביום: האור כבר נמוך, השמיכה חמימה, וההורה והילד יחד, בלי מסכים. בספרייה הזאת יש ${BEDTIME_STORIES.length} סיפורים לילדים שנכתבו במיוחד לרגע הזה — קצרים מספיק כדי להיגמר לפני שהעיניים נעצמות, ורגועים מספיק כדי לא להעיר אותן מחדש.`,
      'כל סיפור מתאים לטווח גילים מסוים: לגילאי 3–5 יש סיפורים פשוטים עם חזרות וקצב איטי, לגילאי 5–7 עלילה קצת יותר מפותחת, ולגילאי 7–9 סיפורים עם רגש ומחשבה, שאפשר לדבר עליהם אחרי הקריאה. בסוף כל סיפור יש "מסר" קצר, שתי שאלות על מה שקרה בסיפור ושאלה אחת לשיחה.',
      'הנושאים מגוונים: חברות ושיתוף, חיות וטבע, משפחה, פחד מהחושך ומרעמים, דמיון, וגם חגים ועונות — סוכות, חנוכה והגשם הראשון. וכל סיפור יכול להפוך לסיפור אישי: כותבים את שם הילד, בוחרים בן או בת, והסיפור מתאים את עצמו.',
    ]} faq={HUB_FAQ} related={[{ label: 'סיפור לפני השינה עם השם של הילד', href: '/family/bedtime-story' }, { label: 'בבית עם הילדים', href: '/family' }, { label: 'הבנת הנקרא', href: '/learn/reading' }, { label: 'דפי צביעה', href: '/printables/coloring' }]} /></div>
  </div>
}

// ── /stories/:slug ───────────────────────────────
const PARAM = { hero: ['hero', 'hg'], friend: ['friend', 'fg'], pet: ['pet', 'pg'] }

export function StoryPage() {
  const { slug } = useParams()
  const story = BEDTIME_STORIES.find(s => s.slug === slug)
  const [params] = useSearchParams()
  if (!story) return <NotFound />
  // Remount per story and per share link, so the panel starts fresh from the link or the saved name.
  return <Story key={`${slug}?${params.toString()}`} story={story} params={params} />
}

// Start from the share link (?hero=…&hg=f…) if there is one, otherwise from the child's name saved in this browser.
function initialCast(story, params) {
  const next = {}
  let fromLink = false
  for (const k of Object.keys(story.chars)) {
    const [pn, pg] = PARAM[k] || [k, k + 'g']
    const name = cleanName(params.get(pn)), g = params.get(pg)
    if (name || g) { fromLink = true; next[k] = { name, g: g === 'f' ? 'f' : g === 'm' ? 'm' : '' } }
  }
  if (!fromLink) { const h = loadSavedHero(); if (h) next.hero = h }
  return next
}

function Story({ story, params }) {
  const [favs, toggleFav] = useFavorites()
  const [custom, setCustom] = useState(() => initialCast(story, params))
  const [big, setBig] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [withQuestions, setWithQuestions] = useState(false)
  const [copied, setCopied] = useState('')
  const [reading, setReading] = useState(null) // { p, s } being read aloud; s=-1 → the whole paragraph
  const [recCount, setRecCount] = useState(0) // files in the "Noa" recording (0 = not recorded / not known yet)
  const [deviceVoice, setDeviceVoice] = useState(false)
  const [nameOpen, setNameOpen] = useState(false) // the name form stays folded until asked for
  const panelRef = useRef(null)
  const jump = useRef(null) // set by the recording: play from paragraph p
  // Opening the name form puts the cursor in the first name field.
  useEffect(() => { if (nameOpen) panelRef.current?.querySelector('input')?.focus({ preventScroll: true }) }, [nameOpen])
  const r = useMemo(() => renderStory(story, custom), [story, custom])
  // Decided after hydration (prerendered HTML never shows the player), and never fetched during prerender.
  useEffect(() => {
    let alive = true
    loadRecordedIndex().then(idx => { if (alive) setRecCount(idx[story.slug] || 0) })
    return () => { alive = false }
  }, [story.slug])
  // Keep the sentence/paragraph being read on screen (only scroll when it's out of view).
  useEffect(() => {
    const el = reading && document.querySelector('.st-now, .st-text p.is-now')
    if (!el) return
    const { top, bottom } = el.getBoundingClientRect()
    if (top < 80 || bottom > window.innerHeight - 90) el.scrollIntoView({ block: el.tagName === 'P' ? 'nearest' : 'center', behavior: 'smooth' })
  }, [reading])

  const set = (k, patch) => {
    const next = { ...custom, [k]: { name: '', g: '', ...custom[k], ...patch } }
    setCustom(next)
    if (k === 'hero') saveHero(next.hero)
  }
  const reset = () => { setCustom({}); saveHero(null) }
  const words = storyWords(story)
  const minutes = readingMinutes(words)
  const defaults = renderStory(story)
  const heroName = cleanName(custom.hero?.name)
  const fill = text => fillText(text, story, custom)
  const questions = storyQuestions(story.slug)
  const personalized = Object.values(custom).some(c => c?.name || c?.g)
  const shareUrl = () => {
    const q = new URLSearchParams()
    for (const k of Object.keys(story.chars)) { const [pn, pg] = PARAM[k] || [k, k + 'g']; const c = custom[k]; if (c?.name) q.set(pn, cleanName(c.name)); if (c?.g && story.chars[k].gendered) q.set(pg, c.g) }
    const s = q.toString()
    return `${SITE}/stories/${story.slug}${s ? '?' + s : ''}`
  }
  const copyLink = async () => {
    const url = shareUrl()
    try { await navigator.clipboard.writeText(url); setCopied('הקישור הועתק — אפשר לשלוח לסבא, לסבתא או לגננת.') } catch { setCopied(url) }
  }
  const related = relatedStories(story)
  const t = themeOf(story.theme)
  const faq = [
    { q: `לאיזה גיל מתאים הסיפור "${defaults.title}"?`, a: `הסיפור נכתב ל${ageLabel(story.age)}, אבל ילדים קטנים או גדולים יותר ייהנו ממנו גם. הוא באורך של ${words} מילים — כ־${minutes} דקות של הקראה רגועה.` },
    { q: 'איך הופכים את הסיפור לסיפור אישי עם שם הילד?', a: 'לוחצים על "להכניס את שם הילד לסיפור", כותבים את השם ובוחרים בן או בת. הסיפור מתעדכן מיד — כולל הפעלים וכינויי הגוף — וגם הגרסה המודפסת יוצאת עם השם. השמות לא נשלחים לשום מקום.' },
    { q: 'מה המסר של הסיפור?', a: story.moral },
  ]
  const schema = [faqSchema(faq), {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    'name': defaults.title,
    'headline': defaults.title,
    'description': defaults.summary,
    'genre': 'סיפור לפני השינה',
    'about': t.label,
    'inLanguage': 'he',
    'typicalAgeRange': story.age,
    'wordCount': words,
    'timeRequired': `PT${minutes}M`,
    'isAccessibleForFree': true,
    'url': `${SITE}/stories/${story.slug}`,
    'author': { '@type': 'Organization', 'name': 'עוגה בוגה' },
    'publisher': { '@type': 'Organization', 'name': 'עוגה בוגה', 'logo': { '@type': 'ImageObject', 'url': `${SITE}/og-image.png` } },
    'isPartOf': { '@type': 'CollectionPage', 'name': 'סיפורים לפני השינה לילדים', 'url': `${SITE}/stories` },
  }]
  // The recording matches the default cast only — compare the actual text, not just the inputs.
  const playlist = recCount ? recordedPlaylist(story.slug, recCount, defaults.body.length) : null
  const defaultText = r.title === defaults.title && r.body.length === defaults.body.length && r.body.every((p, i) => p === defaults.body[i])
  const goodnight = `לילה טוב${heroName ? ', ' + heroName : ''}. חלומות פז.`
  const printTitle = heroName ? `סיפור לפני השינה של ${heroName}` : 'סיפור לפני השינה'

  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={`${defaults.title} — סיפור לפני השינה ל${ageLabel(story.age)}`} description={storyDescription(defaults.summary, minutes)} path={`/stories/${story.slug}`} type="article" structuredData={schema} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, HUB, { label: defaults.title }]} />
    <header className="text-center">
      <div className="text-5xl" aria-hidden="true">{story.emoji}</div>
      <h1 className="mt-2 text-4xl sm:text-5xl">{r.title}</h1>
      <p className="mx-auto mt-2 max-w-2xl text-lg text-[var(--muted-foreground)]">{r.summary}</p>
      <div className="mt-3 flex justify-center"><Badges s={story} minutes={minutes} /></div>
    </header>

    {/* Bedtime: the story comes first. Personalizing is one compact button that opens the name form on demand. */}
    <div className="no-print mt-4 flex flex-wrap justify-center gap-2">
      <button type="button" className="ln-chip st-personal-toggle" aria-expanded={nameOpen} aria-controls={nameOpen ? 'your-story-panel' : undefined} onClick={() => setNameOpen(!nameOpen)}>
        {personalized ? `✨ ${heroName ? `הסיפור של ${heroName}` : 'השמות בסיפור'} · שינוי` : '✨ להכניס את שם הילד לסיפור'}
      </button>
      <FavButton on={favs.includes(story.slug)} onClick={() => toggleFav(story.slug)} big />
      <button type="button" className="ln-chip" onClick={() => setPrinting(true)}>🖨️ הדפסה</button>
      <Chip on={big} onClick={() => setBig(!big)}>🔍 אותיות גדולות</Chip>
    </div>

    {nameOpen && <section id="your-story-panel" ref={panelRef} className="ln-box st-panel no-print mt-4 space-y-3" aria-labelledby="your-story">
      <h2 id="your-story" className="text-2xl font-black text-center">✨ הסיפור שלכם</h2>
      <p className="m-0 text-center">כתבו שם ובחרו {Object.values(story.chars).some(c => c.gendered && !c.animal) ? 'בן או בת' : 'זכר או נקבה'} — הסיפור ישתנה מיד.</p>
      {Object.entries(story.chars).map(([k, c]) => {
        const g = custom[k]?.g || c.g
        const [m, f] = c.animal ? ['זכר', 'נקבה'] : ['👦 בן', '👧 בת']
        return <div key={k} className="flex flex-wrap items-center justify-center gap-2">
          <label htmlFor={`name-${k}`}>שם {c.role}:</label>
          <input id={`name-${k}`} className="st-input" value={custom[k]?.name || ''} maxLength={MAX_NAME} placeholder={c.name} onChange={e => set(k, { name: e.target.value })} />
          {c.gendered && <span className="flex gap-2" role="group" aria-label={`מין — ${c.role}`}><Chip on={g === 'm'} onClick={() => set(k, { g: 'm' })}>{m}</Chip><Chip on={g === 'f'} onClick={() => set(k, { g: 'f' })}>{f}</Chip></span>}
        </div>
      })}
      <div className="flex flex-wrap justify-center gap-2">
        {personalized && <button type="button" className="ln-chip" onClick={reset}>↺ חזרה לשמות המקוריים</button>}
        {personalized && <button type="button" className="ln-chip" onClick={copyLink}>🔗 קישור לסיפור עם השמות</button>}
        <button type="button" className="ln-btn" onClick={() => setNameOpen(false)}>✓ לסיפור</button>
      </div>
      {copied && <p className="m-0 text-center text-sm break-all" role="status">{copied}</p>}
      <small className="block text-center text-[var(--muted-foreground)]">השמות נשמרים רק בדפדפן שלכם ולא נשלחים לשום מקום.</small>
    </section>}

    <article className="st-night mt-4" aria-labelledby="story-title">
      <h2 id="story-title" className="mb-4 text-center text-3xl font-black">{story.emoji} {r.title}</h2>
      {playlist && defaultText && <RecordedReader key={story.slug} playlist={playlist} paragraphCount={defaults.body.length} onSentence={setReading} jump={jump} />}
      {playlist && defaultText && reading && <p className="st-reader-note no-print">נוגעים בפסקה, וההקראה ממשיכה ממנה.</p>}
      {playlist && !defaultText && <p className="st-reader-note no-print">🎧 ההקלטה המוקלטת זמינה רק עם השמות המקוריים של הסיפור. <button type="button" className="ln-chip" onClick={reset}>↺ חזרה לשמות המקוריים</button></p>}
      {/* Noa's recording is the only voice for the original text; the device voice is offered only for renamed heroes. */}
      {playlist && !defaultText && <div className="st-device-voice no-print">
        <button type="button" className="ln-chip" aria-expanded={deviceVoice} onClick={() => setDeviceVoice(!deviceVoice)}>🔈 קריאה בקול של המכשיר (עם השמות שבחרתם)</button>
        {deviceVoice && <StoryReader key={r.title + r.body.join('\n')} title={r.title} paragraphs={r.body} goodnight={goodnight} onSentence={setReading} />}
      </div>}
      <div className={`st-text ${big ? 'is-big' : ''}`}>{r.body.map((p, i) => <p key={i} onClick={playlist && defaultText && reading ? () => jump.current?.(i) : undefined} className={reading?.p === i ? (reading.s === -1 ? 'is-reading is-now' : 'is-reading') : undefined}>
        {story.pics?.[i] && <span className={`st-pic ${i % 2 ? 'is-left' : ''}`} aria-hidden="true">{story.pics[i]}</span>}
        {splitSentences(p).map((t, j) => <span key={j} className={reading?.p === i && reading?.s === j ? 'st-now' : undefined}>{j ? ' ' : ''}{t}</span>)}
      </p>)}</div>
      <p className="mt-2 text-center text-2xl" aria-hidden="true">✨ 🌙 ✨</p>
    </article>

    <aside className="st-moral mt-5"><h2 className="text-xl font-black">💡 המסר</h2><p className="m-0 text-lg">{r.moral}</p></aside>

    {questions && <section className="st-ask no-print mt-5" aria-labelledby="st-ask-title">
      <h2 id="st-ask-title" className="text-xl font-black">💬 שאלות על הסיפור</h2>
      <ol>{questions.ask.map(([q, a]) => <li key={q}><b>{fill(q)}</b><details><summary>תשובה</summary><p className="m-0">{fill(a)}</p></details></li>)}
        <li><b>{fill(questions.talk)}</b><p className="m-0 text-sm">לשאלה הזאת אין תשובה אחת נכונה. פשוט מדברים.</p></li></ol>
    </section>}

    {printing && <PrintPreview title={heroName ? `${r.title} — ${printTitle}` : r.title} onClose={() => setPrinting(false)}>
      {questions && <div className="no-print mb-3 text-center"><button type="button" className="ln-chip" aria-pressed={withQuestions} onClick={() => setWithQuestions(!withQuestions)}>💬 עם דף שאלות</button></div>}
      <article className="buga-flow st-print" dir="rtl">
        <p className="st-print-sub">{printTitle} · {ageLabel(story.age)}</p>
        <h2>{r.title}</h2>
        {r.body.map((p, i) => <p key={i}>{p}</p>)}
        <p style={{ textAlign: 'center' }}>~ לילה טוב ~</p>
        <p className="st-print-moral"><b>המסר:</b> {r.moral}</p>
      </article>
      {questions && withQuestions && <article className="buga-flow st-print" dir="rtl">
        <p className="st-print-sub">שם: ________________ · תאריך: ____________</p>
        <h2>שאלות על הסיפור: {r.title}</h2>
        <ol className="st-print-ask">{[...questions.ask.map(([q]) => q), questions.talk].map((q, i) => <li key={q}><b>{i + 1}. {fill(q)}</b><i /><i /><i /></li>)}</ol>
      </article>}
    </PrintPreview>}

    <section className="no-print mt-10">
      <h2 className="mb-4 text-center text-2xl font-black">עוד סיפורים לפני השינה</h2>
      <div className="grid gap-4 sm:grid-cols-3">{related.map(s => <StoryCard key={s.slug} s={s} custom={custom.hero ? { hero: custom.hero } : undefined} />)}</div>
      <p className="mt-4 text-center"><Link to="/stories" className="font-bold underline">לכל {BEDTIME_STORIES.length} הסיפורים ←</Link></p>
    </section>

    <div className="mt-10"><SeoBody paragraphs={[
      `"${defaults.title}" הוא סיפור מקורי לפני השינה ל${ageLabel(story.age)}, בנושא ${t.label}. ${defaults.summary}`,
      'הסיפור כתוב בעברית פשוטה וחמה, בקצב שמאט לקראת הסוף, כך שהוא מתאים להקראה בקול רגוע במיטה. אפשר להפוך אותו לסיפור אישי עם שם הילד, להגדיל את האותיות לקריאה עצמית, או להדפיס דף נקי עם השם שבחרתם.',
    ]} faq={faq} related={[HUB, { label: 'סיפור לפני השינה עם השם של הילד', href: '/family/bedtime-story' }, { label: 'בבית עם הילדים', href: '/family' }]} /></div>
  </div>
}
