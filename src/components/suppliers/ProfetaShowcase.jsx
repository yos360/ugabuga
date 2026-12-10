import React from 'react'
import { profetaOfficial as p } from '../../data/profetaOfficial'
import './profetaShowcase.css'

const external = { target: '_blank', rel: 'noopener noreferrer' }
const fromSite = path => p.website + path
const media = name => fromSite('/_astro/' + name)
const ask = plan => 'https://wa.me/972502151011?text=' + encodeURIComponent('היי תמיר, הגעתי דרך עוגה בוגה. אשמח לבדוק זמינות לצילום' + (plan ? ' בחבילת ' + plan : '') + '. תאריך וסוג האירוע: ')
const nav = [['עבודות','portfolio'],['שירותים','services'],['חבילות','packages'],['על תמיר','about'],['שאלות','faq'],['יצירת קשר','contact']]

export default function ProfetaShowcase() {
  return <article className="profeta" dir="rtl">
    <nav className="profeta-nav" aria-label="ניווט פרופטה צילום">
      <a href="#top" className="profeta-brand">PROFETA <small>PHOTOGRAPHY</small></a>
      <div>{nav.map(([label, id]) => <a key={id} href={'#' + id}>{label}</a>)}</div>
    </nav>
    <header id="top" className="profeta-hero">
      <img alt="" src={media(p.hero.image)} srcSet={media(p.hero.small)+' 640w, '+media(p.hero.image)+' 1280w'} sizes="(max-width: 700px) 100vw, 1280px" fetchPriority="high" referrerPolicy="no-referrer" />
      <div>
        <p className="profeta-kicker">צילום אירועים בחדרה ובשרון</p>
        <h1>פרופטה צילום</h1>
        <p className="profeta-lead">אנשים, תנועה ורגעים קטנים. צילום טבעי שמחזיר אתכם לאירוע.</p>
        <div className="profeta-actions"><a className="profeta-btn" href={ask()} {...external}>בדיקת זמינות בוואטסאפ</a><a className="profeta-btn outline" href="#portfolio">לתיק העבודות</a></div>
      </div>
    </header>
    <section id="portfolio" className="profeta-section" aria-labelledby="profeta-gallery-title">
      <p className="profeta-kicker">PORTFOLIO</p><h2 id="profeta-gallery-title">רגעים מהאירועים</h2>
      <div className="profeta-gallery">{p.gallery.map(([src,alt,path]) => <a href={fromSite(path)} {...external} key={src}>
        <img src={media(src)} alt={alt} loading="lazy" width="640" height="480" referrerPolicy="no-referrer" /><span>{alt} ←</span>
      </a>)}</div>
      <p className="profeta-credit">צילום: תמיר פרופטה. התמונות מוצגות מתוך תיק העבודות הרשמי.</p>
      <div className="profeta-actions"><a className="profeta-btn" href={fromSite('/gallery')} {...external}>הגלריה המלאה</a><a className="profeta-btn pale" href={fromSite('/video')} {...external}>סרטי אירועים</a></div>
    </section>
    <section id="services" className="profeta-section cream">
      <p className="profeta-kicker">SERVICES</p><h2>מה תמיר מצלם</h2>
      <div className="profeta-grid">{p.services.map((s,i)=><a className="profeta-panel" key={s.path} href={fromSite(s.path)} {...external}><span className="profeta-number" dir="ltr">{String(i+1).padStart(2,'0')}</span><h3>{s.title}</h3><p>{s.text}</p><span className="profeta-more">לפרטים וצילומים ←</span></a>)}</div>
    </section>
    <section id="packages" className="profeta-section">
      <p className="profeta-kicker">PACKAGES</p><h2>חבילות צילום</h2>
      <p>מחירי התחלה כפי שמופיעים באתר פרופטה צילום. בודקים זמינות ומקבלים הצעה ישירות מתמיר.</p>
      <div className="profeta-grid packages">{p.packages.map(([name,price,description])=><div className="profeta-panel" key={name}><h3 dir="ltr">{name}</h3><p className="profeta-price">מ־<bdi>{price}</bdi> ₪</p><p>{description}</p><a className="profeta-btn pale" href={ask(name)} {...external}>בירור על החבילה</a></div>)}</div>
      <a className="profeta-more" href={fromSite('/#packages')} {...external}>לפרטים העדכניים באתר של תמיר ←</a>
    </section>
    <section id="about" className="profeta-section cream profeta-about">
      <img alt="תמיר פרופטה מצלם באירוע" src={media(p.portrait)} loading="lazy" width="640" height="590" referrerPolicy="no-referrer" />
      <div><p className="profeta-kicker">ABOUT</p><h2>מאחורי המצלמה: תמיר פרופטה</h2><p>תמיר מצלם אירועים משפחתיים בחדרה ובשרון בסגנון טבעי. הוא משלב פורטרטים מתוכננים עם צילום של האורחים והחגיגה כפי שהם קורים.</p>
      <div className="profeta-actions"><a className="profeta-btn" href={fromSite('/about')} {...external}>עוד על תמיר</a><a className="profeta-btn pale" href={fromSite('/testimonials')} {...external}>המלצות מהאתר הרשמי</a></div></div>
    </section>
    <section id="faq" className="profeta-section">
      <p className="profeta-kicker">FAQ</p><h2>שאלות לפני שסוגרים</h2>
      <details><summary>באיזה אזור תמיר מצלם?</summary><p>בעיקר בחדרה ובשרון. לאירוע מחוץ לאזור, כדאי לכלול את העיר בהודעת הזמינות.</p></details>
      <details><summary>אפשר לשלב וידאו ומגנטים?</summary><p>חבילת GOLD משלבת סטילס ווידאו. DIAMOND כוללת גם מגנטים. פרטי החבילות המלאים באתר הרשמי.</p></details>
      <details><summary>מה לשלוח כדי לבדוק זמינות?</summary><p>את התאריך, סוג האירוע ומיקומו. לצורך התאמת החבילה אפשר לציין גם כמה אורחים צפויים.</p></details>
    </section>
    <footer id="contact" className="profeta-footer"><p className="profeta-kicker">CONTACT</p><h2>בואו נדבר על האירוע שלכם</h2>
      <div className="profeta-actions">
        <a className="profeta-btn" href={ask()} {...external}>פנייה בוואטסאפ</a>
        <a className="profeta-btn outline" href={'tel:'+p.phone}>התקשרו לתמיר</a>
        <a className="profeta-btn outline" href={fromSite('/contact')} {...external}>טופס יצירת קשר</a>
      </div>
      <p><a href={p.website} {...external}>האתר הרשמי</a> · <a href={p.instagram} {...external}>אינסטגרם</a> · <a href={fromSite('/blog')} {...external}>בלוג הצילום</a></p>
    </footer>
  </article>
}
