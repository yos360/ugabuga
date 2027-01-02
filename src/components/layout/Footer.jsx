import { lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SITE_SLOGAN, CHANNEL_GO } from '../../data/brand'
import { SOCIAL_LIVE } from '../../data/social'
import { FREE_PCT } from '../../data/pro'
import '../mail/mail.css'
import './footer.css'
import FooterLetters from './FooterLetters'
import { lookOf } from '../../look/look'

// The signup box sits at the bottom of every page — its code stays out of the entry bundle.
const MailSignup = lazy(() => import('../mail/MailSignup'))

import { FOOTER_COLUMNS, SITE_MAP_LINK } from '../../data/siteMenu'

// The footer is on every page, so it carries only the top links of each domain; the full list is
// one click away on the site map (SITE_MAP_LINK). 260+ footer links outweighed the content of short
// pages and spread internal links thin.
const FOOTER_MAX = 5
const COLUMNS = FOOTER_COLUMNS.map(c => (c.domain ? { ...c, links: c.links.slice(0, FOOTER_MAX) } : c))

function ColumnLinks({ links }) {
  return <ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
}

// "רוצים אתר כזה?" (owner, 28.12.2026): a nice strip at the top of the footer. The message says where it came from. Not in the kids zone.
const BUILT = {
  he: ['עוגה בוגה נבנה באהבה, דף אחרי דף', 'חולמים על אתר משלכם, לעסק או לרעיון? נשמח לבנות גם לכם.', 'בואו נדבר בוואטסאפ', 'היי, הגעתי מהאתר עוגה בוגה ואשמח לשמוע על בניית אתר 🙂'],
  en: ['Uga Buga was built with love, page by page', 'Dreaming of a website for your business or idea? We would love to build it.', 'Chat with us on WhatsApp', 'Hi, I came from the Uga Buga website and would like to hear about building a website 🙂'],
}
function BuiltWithLove({ en }) {
  const [title, text, go, msg] = en ? BUILT.en : BUILT.he
  return (
    <div dir={en ? 'ltr' : 'rtl'} className="buga-ad df-built">
      <p><strong className="df-big">{title}</strong>{text}</p>
      <a href={`https://wa.me/972507772930?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className="df-go">{go}</a>
    </div>
  )
}

// The kids zone promises a child browsing alone no outside links: no WhatsApp,
// no supplier sign-up, no mailto — just a quiet sign-off.
function KidsFooter() {
  return (
    <footer className="site-footer df df-kids no-print" data-keep-colors="">
      <FooterLetters />
      <div className="df-ground"><p className="df-in">משחקים ופעילויות בעברית</p></div>
    </footer>
  )
}

export default function Footer() {
  const { pathname } = useLocation()
  if (/^\/kids\/?$/.test(pathname)) return <KidsFooter />
  return (
    <footer className="site-footer df no-print" data-keep-colors="">
      {/* Days of mourning and prayers: the same letters, without faces. */}
      <FooterLetters eyes={lookOf(pathname) !== 'calm'} />
      <div className="df-ground"><div className="df-in">
        {!/^\/admin(\/|$)/.test(pathname) && <BuiltWithLove en={/^\/en(\/|$)/.test(pathname)} />}
        {!/^\/(admin|en|mail-preferences)(\/|$)/.test(pathname) && !/^\/shabbat-times\/[^/]+\/?$/.test(pathname) && <Suspense fallback={null}><MailSignup key={pathname} allowShabbat={/^\/(holidays|shabbat-times|shabbat-activities|shabbat-parents)(\/|$)/.test(pathname)} /></Suspense>}
        {/* Phones: closed sections keep the footer short. */}
        <div className="df-fold">{COLUMNS.map(col => <details key={col.title}><summary>{col.title}</summary><ColumnLinks links={col.links} /></details>)}</div>
        <div className="df-cols">{COLUMNS.map(col => <div key={col.title}><h2>{col.title}</h2><ColumnLinks links={col.links} /></div>)}</div>
        <Link to={SITE_MAP_LINK.to} className="df-map">{SITE_MAP_LINK.label}</Link>
        <div className="df-end">
          {SOCIAL_LIVE.length > 0 && <div className="df-social"><span>עקבו אחרינו</span>{SOCIAL_LIVE.map(([id, name, href, d]) => <a key={id} href={href} target="_blank" rel="noopener noreferrer" aria-label={`עוגה בוגה ב${name}`} title={name}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={d} /></svg></a>)}</div>}
          <p>דף חדש כל יום: <a href={CHANNEL_GO} target="_blank" rel="noopener noreferrer">הצטרפו לערוץ הוואטסאפ שלנו</a></p>
          <p>רעיון למשחק? תיקון? משוב? כתבו לנו בוואטסאפ: <a href="https://wa.me/972507772930" target="_blank" rel="noopener noreferrer">050-7772930</a></p>
          <p>נותנים שירות לימי הולדת? <Link to="/suppliers/me">הצטרפו למאגר הספקים בחינם</Link></p>
          <p>{FREE_PCT}% מהאתר בחינם, בלי הרשמה ובלי מנוי. <Link to="/pro">מה יש בעוגה בוגה פרו</Link></p>
          <p>רוצים להגיע להורים ולגננות? <Link to="/advertise">פרסום בעוגה בוגה</Link></p>
          <p><Link to="/board">הלוח: מה חדש, בקשות ותודות</Link></p>
          <p><Link to="/about">אודות</Link> · <Link to="/contact">צור קשר</Link> · <Link to="/editorial-policy">מדיניות עריכה</Link></p>
          <p><a href="mailto:hellohugabuga@gmail.com" dir="ltr">hellohugabuga@gmail.com</a></p>
          <p className="df-copy">עוגה בוגה, {SITE_SLOGAN}. כל הזכויות שמורות.</p>
        </div>
      </div></div>
    </footer>
  )
}
