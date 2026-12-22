import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import WobblyCard from '../../components/ui/WobblyCard'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { BLOG_BY_SLUG, BLOG_POSTS } from '../../data/blogPosts'
import NotFound from '../NotFound'
import RichText from '../../components/ui/RichText'
import ExpertsInvite from './ExpertsInvite'

const fmt = d => d.split('-').reverse().join('.')

export default function BlogPost() {
  const { slug } = useParams()
  const post = BLOG_BY_SLUG[slug]
  if (!post) return <NotFound />
  const more = BLOG_POSTS.filter(p => p.slug !== slug).slice(0, 3)
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: post.title, description: post.description, datePublished: post.date, dateModified: post.updated || post.date,
    inLanguage: 'he', mainEntityOfPage: 'https://ugabuga.co.il/blog/' + slug,
    author: post.guest
      ? { '@type': 'Person', name: post.guest.name, description: post.guest.role, url: (post.guest.roleLink || post.guest.links[post.guest.links.length - 1])[1] }
      : { '@type': 'Organization', '@id': 'https://ugabuga.co.il/#organization', name: 'עוגה בוגה', url: 'https://ugabuga.co.il/about' },
    publisher: { '@type': 'Organization', '@id': 'https://ugabuga.co.il/#organization', name: 'עוגה בוגה', url: 'https://ugabuga.co.il' },
  }
  return (
    <article className="max-w-4xl mx-auto px-4 py-8">
      <SEO title={post.title} description={post.description} path={'/blog/' + slug} type="article" structuredData={schema} />
      <Breadcrumbs items={post.guest
        ? [{ label: 'ראשי', href: '/' }, { label: 'המומחים של עוגה בוגה', href: '/experts' }, { label: post.title }]
        : [{ label: 'ראשי', href: '/' }, { label: 'בלוג', href: '/blog' }, { label: post.title }]}
        back={post.guest && { href: '/experts', label: 'חזרה למומחים של עוגה בוגה' }} />
      <header className="text-center mb-8">
        <div className="text-6xl mb-4">{post.emoji}</div>
        <h1 className="text-4xl md:text-5xl font-hand font-bold mb-4">{post.title}</h1>
        <p className="text-lg text-[var(--muted-foreground)] leading-relaxed max-w-2xl mx-auto">{post.description}</p>
        {post.guest
          ? <p className="mt-4 text-sm text-[var(--muted-foreground)]">{fmt(post.date)} · {post.minutes} דקות קריאה · מאמר אורח מאת {post.guest.byline
            // byline: [href of the name, text after it]
            ? <><a href={post.guest.byline[0]} target="_blank" rel="nofollow noopener noreferrer" className="underline">{post.guest.name}</a>{post.guest.byline[1]}</>
            : post.guest.name} · <Link to="/experts" className="underline">המומחים של עוגה בוגה</Link></p>
          : <p className="mt-4 text-sm text-[var(--muted-foreground)]">{fmt(post.date)} · {post.minutes} דקות קריאה · צוות עוגה בוגה · <Link to="/editorial-policy" className="underline">איך אנחנו בודקים</Link></p>}
      </header>
      <WobblyCard hover={false} padding="p-6 md:p-8">
        <div className="space-y-8 leading-relaxed text-lg">
          {post.sections.map(section => (
            <section key={section.title}>
              <h2 className="text-2xl md:text-3xl font-hand font-bold mb-3">{section.title}</h2>
              {section.body?.map(t => <p key={t} className="mb-3"><RichText text={t} /></p>)}
              {section.list && <ul className="space-y-2 list-none pr-0">{section.list.map(i => <li key={i} className="flex gap-3"><span className="mt-1">⭐</span><span><RichText text={i} /></span></li>)}</ul>}
              {section.cta && <Link to={section.cta.href} className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-violet-600 px-5 py-2 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-700">{section.cta.label} ←</Link>}
            </section>
          ))}
        </div>
      </WobblyCard>
      {post.guest && <>
        <aside className="mt-8 rounded-3xl border-2 border-amber-200 bg-amber-50 p-6" aria-label={post.guest.about || 'על הכותב'}>
          <p className="text-sm font-bold text-amber-800">{post.guest.about || 'על הכותב'}</p>
          <h2 className="mt-1 text-2xl font-hand font-bold">{post.guest.name} · {post.guest.roleLink
            // roleLink: [the last word of role, href]
            ? <>{post.guest.role.slice(0, -post.guest.roleLink[0].length)}<a href={post.guest.roleLink[1]} target="_blank" rel="nofollow noopener noreferrer" className="underline">{post.guest.roleLink[0]}</a></>
            : post.guest.role}</h2>
          <p className="mt-2 leading-relaxed">{post.guest.bio}</p>
          <div className="mt-3 flex flex-wrap gap-3">{post.guest.links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="nofollow noopener noreferrer" className="btn-secondary">{label} ↗</a>)}</div>
        </aside>
        <ExpertsInvite />
      </>}
      {post.relatedLinks?.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-hand font-bold mb-4">קישורים שימושיים</h2>
          <div className="flex flex-wrap gap-3">{post.relatedLinks.map(l => <Link key={l.href} to={l.href} className="btn-secondary">{l.label}</Link>)}</div>
        </section>
      )}
      <section className="mt-10 border-t border-[var(--border)] pt-8">
        <h2 className="text-2xl font-hand font-bold mb-4">עוד מהבלוג</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {more.map(p => (
            <Link key={p.slug} to={'/blog/' + p.slug} className="block">
              <WobblyCard hover padding="p-4" className="h-full">
                <div className="text-3xl mb-2">{p.emoji}</div>
                <h3 className="font-hand font-bold text-xl mb-1">{p.title}</h3>
              </WobblyCard>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}
