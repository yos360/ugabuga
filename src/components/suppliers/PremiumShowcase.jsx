import { Camera, Clapperboard, Frame, Play, Sparkles } from 'lucide-react'
import { ContactButtons, Logo, OWNER_SLUG, SocialLinks } from './SupplierBits'

const ICON = { frame: Frame, spark: Sparkles, play: Play }
const style = {
  film: { hero: 'bg-[#241734]', glow: 'from-fuchsia-500/40 via-violet-600/10 to-transparent', art: 'from-[#351f54] via-[#733f81] to-[#f18089]', ring: 'border-fuchsia-100' },
  photo: { hero: 'bg-[#122e2a]', glow: 'from-teal-400/40 via-emerald-600/10 to-transparent', art: 'from-[#173d38] via-[#387760] to-[#e1a969]', ring: 'border-emerald-100' },
}
const links = [['שירותים','services'], ['תיק עבודות','portfolio'], ['המלצות','reviews'], ['שאלות','faq'], ['יצירת קשר','contact']]
const Heading = ({ id, kicker, children }) => <><p className="mb-1 text-sm font-extrabold text-violet-700">{kicker}</p><h2 id={id} className="mb-4 text-2xl font-black sm:text-3xl">{children}</h2></>

export default function PremiumShowcase({ s, example }) {
  const t = style[example.tone]
  const HeroIcon = example.tone === 'film' ? Clapperboard : Camera
  return <article dir="rtl" className="mx-auto max-w-5xl text-slate-900">
    <header className={`relative isolate grid overflow-hidden rounded-[28px] px-5 py-8 text-white sm:grid-cols-[3fr_2fr] sm:items-center sm:px-10 sm:py-12 ${t.hero}`}>
      <div className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br ${t.glow}`} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3"><Logo s={s} size="h-16 w-16" className="bg-white" /><span className="rounded-full border border-white/35 px-3 py-1 text-sm font-bold">בוגה פרימיום</span>{s.slug === OWNER_SLUG && <span className="rounded-full border border-white/35 px-3 py-1 text-sm font-bold">העסק של בעל האתר</span>}</div>
        <p className="mt-4 text-sm font-bold text-white/85">{example.eyebrow}</p>
        <h1 className="mt-1 text-4xl font-black leading-tight sm:text-6xl">{s.name}</h1>
        <p className="mt-3 max-w-lg text-lg leading-relaxed text-white/95 sm:text-xl">{example.tagline}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a className="inline-flex min-h-11 items-center rounded-2xl bg-white px-4 font-extrabold text-slate-900 focus-visible:outline-2 focus-visible:outline-white" href="#contact">לתיאום ולקבלת הצעה ←</a>
          <a className="inline-flex min-h-11 items-center rounded-2xl border border-white/55 px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-white" href="#portfolio">לתיק העבודות</a>
        </div>
      </div>
      <div className={`relative mt-6 flex min-h-28 items-center justify-center overflow-hidden rounded-[26px] bg-gradient-to-bl sm:ms-7 sm:mt-0 sm:min-h-60 ${t.art}`} aria-hidden="true">
        <div className="absolute h-56 w-56 -rotate-12 rounded-[34%] border border-white/25 sm:h-72 sm:w-72" />
        <div className="absolute h-36 w-36 rotate-12 rounded-[26%] border border-white/45 sm:h-48 sm:w-48" />
        <HeroIcon className="h-16 w-16 text-white sm:h-24 sm:w-24" strokeWidth={1.4} />
      </div>
    </header>
    <nav aria-label="ניווט בעמוד העסק" className="mt-4 flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2">
      {links.map(([text, id]) => <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-violet-700">{text}</a>)}
    </nav>
    <section aria-labelledby="about-title" className="rounded-3xl bg-white p-5 sm:p-8">
      <Heading id="about-title" kicker="נעים להכיר">על העסק</Heading><p className="max-w-3xl text-lg leading-relaxed">{example.about}</p>
    </section>
    <section id="services" aria-labelledby="services-title" className="scroll-mt-24 rounded-3xl bg-white p-5 sm:p-8">
      <Heading id="services-title" kicker="מה אפשר להזמין">שירותים</Heading>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {example.services.map(([title, text]) => <li key={title} className={`min-w-0 rounded-2xl border bg-slate-50 p-4 ${t.ring}`}><h3 className="text-lg font-black">{title}</h3><p className="mt-1 leading-relaxed text-slate-700">{text}</p></li>)}
      </ul>
    </section>
    <section id="portfolio" aria-labelledby="portfolio-title" className="mt-3 scroll-mt-24 rounded-3xl bg-white p-5 sm:p-8">
      <Heading id="portfolio-title" kicker="גלריה ותיק עבודות">דוגמאות מהעסק</Heading>
      <p className="mb-4 text-slate-700">בחרו קטגוריה כדי לצפות בצילומים ובדוגמאות באתר המקורי של העסק.</p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {example.portfolio.map(([name, caption, url, icon]) => {
          const Art = ICON[icon]
          return <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="group block h-full overflow-hidden rounded-2xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-violet-700">
            <span aria-hidden="true" className={`flex aspect-[2.4] items-center justify-center bg-gradient-to-bl ${t.art}`}><Art className="h-11 w-11 text-white transition-transform motion-safe:group-hover:scale-110" strokeWidth={1.5} /></span>
            <span className="block p-4"><span className="block font-black">{name} ↗</span><span className="mt-1 block text-sm text-slate-700">{caption}</span></span>
          </a></li>
        })}
      </ul>
    </section>
    <section id="reviews" aria-labelledby="reviews-title" className="mt-3 scroll-mt-24 rounded-3xl border border-violet-100 bg-violet-50 p-5 sm:p-8">
      <Heading id="reviews-title" kicker="חוות דעת">לקוחות מספרים</Heading>
      <p className="leading-relaxed">{example.reviews.text}</p>
      <a className="mt-1 inline-flex min-h-11 items-center font-extrabold text-violet-800 underline underline-offset-4" href={example.reviews.url} target="_blank" rel="noopener noreferrer">לקריאת ההמלצות במקור ↗</a>
    </section>
    <section id="faq" aria-labelledby="faq-title" className="mt-3 scroll-mt-24 rounded-3xl bg-white p-5 sm:p-8">
      <Heading id="faq-title" kicker="לפני שמתאמים">שאלות נפוצות</Heading>
      <div className="space-y-2">{example.faq.map(([q, a]) => <details key={q} className="rounded-xl border border-slate-200 px-4">
        <summary className="min-h-11 cursor-pointer py-3 font-bold">{q}</summary><p className="pb-4 leading-relaxed text-slate-700">{a}</p>
      </details>)}</div>
    </section>
    <section id="contact" aria-labelledby="contact-title" className="mt-3 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
      <Heading id="contact-title" kicker="פנייה ישירה לעסק">בואו נדבר על האירוע</Heading>
      <p className="mb-4 leading-relaxed">כדאי לציין תאריך, סוג אירוע ומקום כדי שהעסק יוכל לבדוק התאמה וזמינות.</p>
      <ContactButtons s={s} big /><SocialLinks s={s} className="mt-4" size="h-11 w-11" />
    </section>
  </article>
}
