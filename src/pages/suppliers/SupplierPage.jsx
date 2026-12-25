import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { Logo, SocialLinks, ContactButtons } from '../../components/suppliers/SupplierBits'
import CoverImage from '../../components/suppliers/CoverImage'
import { coverSrc } from '../../utils/coverImage'
import SupplierLanding from '../../components/suppliers/SupplierLanding'
import { PublicSupplierContent } from '../../components/suppliers/SupplierPageContent'
import PremiumShowcase from '../../components/suppliers/PremiumShowcase'
import ProfetaShowcase from '../../components/suppliers/ProfetaShowcase'
import { getPremiumExample } from '../../data/premiumSupplierExamples'
import { suppliersDb } from '../../utils/suppliersDb'
import { categoryLabel } from '../../data/supplierOptions'
import { categoryPageById, categoryPagePath, supplierPageTitle, supplierSchema } from '../../data/supplierCategoryPages'

// Free card: a simple profile page.
function Profile({ s }) {
  const chips = [categoryLabel(s.category), s.area && `📍 ${s.area}`, ...(s.tags || [])].filter(Boolean)
  return <article className="mx-auto max-w-2xl overflow-hidden rounded-[32px] border-2 border-[var(--border)] bg-white shadow-[0_5px_22px_rgb(37_46_88/6%)]">
    {s.cover_url ? <CoverImage url={s.cover_url} className="aspect-[16/9] w-full bg-[var(--postit)]" /> : <div className="h-44 bg-[var(--postit)] sm:h-56" />}
    <div className="relative -mt-12 px-5 pb-6 sm:px-8">
      <Logo s={s} size="h-24 w-24" />
      <h1 className="mt-3 text-4xl font-black">{s.name}</h1>
      {s.founder && <p className="mt-1 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">🏅 ספק מייסד של עוגה בוגה</p>}
      {s.tagline && <p className="mt-1 text-lg text-[var(--muted-foreground)]">{s.tagline}</p>}
      {chips.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{chips.map(c => <span key={c} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">{c}</span>)}</div>}
      <ContactButtons s={s} big className="mt-5" />
      {s.about && <><h2 className="mt-7 text-xl font-black">💬 קצת עליי</h2><p className="mt-2 whitespace-pre-line text-lg leading-relaxed">{s.about}</p></>}
      <SocialLinks s={s} className="mt-6" size="h-11 w-11" />
    </div>
  </article>
}

export default function SupplierPage() {
  const { slug } = useParams()
  const [s, setS] = useState(undefined)
  useEffect(() => {
    setS(undefined)
    suppliersDb.get(slug).then(row => { setS(row || null); if (row) suppliersDb.track(row.id, 'view') }).catch(() => setS(null))
  }, [slug])

  if (s === undefined) return <p className="py-20 text-center text-lg">טוענים…</p>
  if (!s) return <div className="mx-auto max-w-md px-4 py-20 text-center">
    <SEO title="הספק לא נמצא" path={`/suppliers/${slug}`} noindex />
    <h1 className="text-2xl font-bold">הספק לא נמצא</h1>
    <p className="mt-2 text-lg">הדף הזה לא קיים או עוד לא פורסם.</p>
    <Link to="/suppliers" className="mt-6 inline-block rounded-xl border-2 border-slate-800 bg-white px-5 py-3 font-bold">לכל הספקים</Link>
  </div>

  const premiumExample = getPremiumExample(s)
  const profeta = premiumExample?.tone === 'photo'
  const hasContact = !profeta && (s.whatsapp || s.phone)
  const cat = categoryPageById(s.category)
  const crumbs = [{ label: 'ראשי', href: '/' }, { label: 'ספקים', href: '/suppliers' }, ...(cat ? [{ label: cat.h1, href: categoryPagePath(cat.slug) }] : []), { label: s.name }]
  return <div className={profeta ? 'mx-auto max-w-[1440px] px-2 py-3 sm:px-6' : 'mx-auto max-w-5xl px-4 py-6 pb-28 sm:pb-10'}>
    <SEO title={supplierPageTitle(s)} description={(premiumExample?.about || s.about || s.tagline || `${s.name} — ${cat?.short || 'ספק לימי הולדת ואירועי ילדים'}`).slice(0, 155)} path={`/suppliers/${s.slug}`} image={coverSrc(s.cover_url) || s.logo_url || undefined} structuredData={supplierSchema(s)} />
    <Breadcrumbs items={crumbs} />
    {profeta ? <ProfetaShowcase /> : premiumExample ? <PremiumShowcase s={s} example={premiumExample} /> : s.plan === 'page' ? <SupplierLanding s={s} /> : <Profile s={s} />}
    {s.plan === 'page' && <PublicSupplierContent key={s.id} card={s} />}
    <nav className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-2 text-center" aria-label="עוד ספקים">
      {cat && <Link to={categoryPagePath(cat.slug)} className="rounded-2xl border-2 border-[var(--ink)] bg-white px-5 py-3 font-bold">{cat.emoji} עוד {cat.more} ←</Link>}
      <Link to="/suppliers" className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 font-bold">לכל הספקים</Link>
    </nav>
    {hasContact && createPortal(<div data-bottom-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:hidden" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
      <ContactButtons s={s} className="flex-nowrap" />
    </div>, document.body)}
  </div>
}
