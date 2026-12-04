import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../../components/ui/SEO'
import Breadcrumbs from '../../../components/ui/Breadcrumbs'
import { faqSchema } from '../../../components/ui/SeoBody'
import ToolGuide from '../ToolGuide'
import { MINI_TOOLS } from './index'

// Each family file default-exports { [slug]: { Component, h1, title, description, lead, guide } }.
const FAMILIES = {
  games: () => import('./games.jsx'),
  generators: () => import('./generators.jsx'),
  text: () => import('./text.jsx'),
  classroom: () => import('./classroom.jsx'),
  device: () => import('./device.jsx'),
  sensors: () => import('./sensors.jsx'),
  play: () => import('./play.jsx'),
  extra: () => import('./extra.jsx'),
  arcade: () => import('./arcade.jsx'),
  classgames: () => import('./classgames.jsx'),
  utils: () => import('./utils.jsx'),
}


function Shell({ slug, tool, family }) {
  const { Component, h1, title, description, lead, guide } = tool
  const siblings = MINI_TOOLS.filter(([s, f]) => f === family && s !== slug)
  const app = { '@context': 'https://schema.org', '@type': 'WebApplication', name: h1.replace(/^\S+\s/, ''), url: `https://ugabuga.co.il/tools/${slug}`, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', inLanguage: 'he', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' }, description }
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 buga-fade-in">
      <SEO title={title} description={description} path={`/tools/${slug}`} structuredData={[app, faqSchema(guide.faq)]} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: h1.replace(/^\S+\s/, '') }]} />
      <h1 className="text-4xl text-center mb-3">{h1}</h1>
      <p className="text-center text-lg leading-relaxed mb-8 text-[var(--foreground)]/85">{lead}</p>
      <Component />
      <ToolGuide {...guide} related={[...(guide.related || []), ...siblings.slice(0, 4).map(([s, , e, name]) => [`${e} ${name}`, `/tools/${s}`])]} />
      <p className="mt-8 text-center"><Link to="/tools" className="underline">כל הכלים החינמיים של עוגה בוגה</Link></p>
    </div>
  )
}

export default function MiniToolPage({ slug }) {
  const family = MINI_TOOLS.find(([s]) => s === slug)[1]
  const [loaded, setLoaded] = useState(null)
  useEffect(() => {
    let live = true
    FAMILIES[family]().then(m => { if (live) setLoaded({ slug, tool: m.default[slug] }) })
    return () => { live = false }
  }, [slug, family])
  if (loaded?.slug !== slug) return <div className="min-h-[60vh]" />
  return <Shell key={slug} slug={slug} tool={loaded.tool} family={family} />
}
