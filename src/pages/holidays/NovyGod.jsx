import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { Choice, Field } from '../../components/printables/PrintableShell'
import { SHEETS, sheetNodes } from '../../components/printables/NovyGodSheets'
import { NovyGodMore } from './NovyGodTopic'
import {
  PATH, GREETINGS_PATH, RU_PATH, NEXT, QUICK, FACTS, TIMELINE, SYMBOLS, TABLE_FOOD, HOW_NIGHT, COMPARE,
  GREETINGS, WORDS, KIDS_ACTIVITIES, CLASS_TIPS, FAQ,
} from '../../data/novyGod'

// /holidays/novy-god: the Hebrew hub for Novy God, the secular New Year of families from the former
// Soviet Union. One page answers the questions people actually ask (what, when, how to greet, how it
// differs from Sylvester and Christmas) and gives eight A4 printables. The Russian page is /ru/novyj-god.

export const HREFLANG = [{ lang: 'he', path: PATH }, { lang: 'ru', path: RU_PATH }, { lang: 'x-default', path: PATH }]

// Days left until midnight of 1 January (worked out in the browser, so the saved page never shows a stale number).
export function useDaysLeft() {
  const [days, setDays] = useState(null)
  useEffect(() => { setDays(Math.ceil((new Date(NEXT.midnight) - Date.now()) / 86400000)) }, [])
  return days
}

const H2 = ({ id, children }) => <h2 id={id} className="mb-3 text-2xl font-bold sm:text-3xl">{children}</h2>
const card = 'rounded-2xl border-2 border-[var(--border)] bg-white p-4'

export default function NovyGod() {
  const [sheet, setSheet] = useState('yolka'), [name, setName] = useState(''), [to, setTo] = useState(''), [from, setFrom] = useState('')
  const [print, setPrint] = useState(null) // null | 'one' | 'all'
  const days = useDaysLeft()
  const nodes = sheetNodes({ lang: 'he', name: name.trim(), to: to.trim(), from: from.trim(), words: WORDS, year: NEXT.year })
  const toPrint = print === 'all' ? SHEETS : SHEETS.filter(s => s.id === sheet)
  const article = {
    '@context': 'https://schema.org', '@type': 'Article', headline: 'נובי גוד: מה זה, מתי חוגגים, מנהגים וברכות', inLanguage: 'he',
    about: [{ '@type': 'Thing', name: 'נובי גוד', alternateName: ['Novy God', 'Новый год', 'נוביי גוד', 'נובי-גוד'], sameAs: 'https://he.wikipedia.org/wiki/נובי_גוד' }],
    datePublished: '2026-12-03', dateModified: '2026-12-03', mainEntityOfPage: 'https://ugabuga.co.il' + PATH,
    author: { '@type': 'Organization', name: 'עוגה בוגה', url: 'https://ugabuga.co.il' },
  }
  return <div className="mx-auto max-w-5xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="נובי גוד 2027: מה זה, מתי חוגגים, ברכות ודפים להדפסה" description="נובי גוד (Новый год) הוא חג השנה האזרחית החדשה של יוצאי ברית המועצות, בליל 31 בדצמבר. הסבר פשוט, מנהגים, ברכות ברוסית ובעברית, ו־9 דפים להדפסה לילדים. בחינם." path={PATH} hreflang={HREFLANG} type="article" structuredData={[article, faqSchema(FAQ)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חגים', href: '/holidays' }, { label: 'נובי גוד' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🎄 נובי גוד: מה זה, מתי חוגגים ואיך מברכים</h1>
    <p className="mx-auto mb-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">כל מה שרציתם לדעת על החג של השנה החדשה, ודפים להדפסה לילדים בעברית וברוסית.</p>
    <p className="mb-4 text-center text-sm text-[var(--muted-foreground)]">נכתב על ידי צוות עוגה בוגה · עודכן ב־3 בדצמבר 2026</p>

    <p className="mx-auto mb-4 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-sky-50 p-4 text-lg leading-relaxed" data-quick-answer><b>בקצרה: </b>{QUICK}</p>
    <p className="mx-auto mb-8 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-amber-50 p-3 text-center text-lg">
      <b>📅 נובי גוד {NEXT.year}:</b> ערב החג ב{NEXT.eveLabel}. השנה החדשה נכנסת בחצות, אל תוך {NEXT.dayLabel}.
      {days > 0 && <span className="mt-1 block font-bold">⏳ עוד {days} ימים</span>}
    </p>

    <nav aria-label="בעמוד הזה" className="mb-8 flex flex-wrap justify-center gap-2 text-base">
      {[['#what', 'מה זה'], ['#history', 'איך התחיל'], ['#symbols', 'סמלים'], ['#night', 'איך חוגגים'], ['#food', 'מה אוכלים'], ['#greet', 'ברכות'], ['#compare', 'מול סילבסטר וחג המולד'], ['#print', 'דפים להדפסה'], ['#kids', 'פעילויות'], ['#faq', 'שאלות נפוצות']].map(([h, l]) =>
        <a key={h} href={h} className="rounded-full border-2 border-[var(--border)] bg-white px-3 py-1 font-bold">{l}</a>)}
    </nav>

    <section className="mb-10" aria-labelledby="what">
      <H2 id="what">❓ מה זה נובי גוד</H2>
      <p className="mb-4 text-lg leading-relaxed">נובי גוד הוא החג הגדול של השנה אצל משפחות שהגיעו מרוסיה, מאוקראינה, מבלארוס, ממולדובה, מהקווקז וממרכז אסיה. השם פשוט מאוד: ברוסית "נובי" הוא חדש ו"גוד" הוא שנה. זה לא חג דתי ואין בו תפילה. זה ערב שבו כל המשפחה מתאספת סביב שולחן עמוס, נפרדת מהשנה שעברה ומאחלת זה לזה שנה טובה יותר.</p>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{FACTS.map(f => <div key={f.k} className={card}>
        <dt className="text-base font-bold text-[var(--muted-foreground)]">{f.k}</dt>
        <dd className="text-2xl font-black" dir="auto">{f.v}</dd>
        <dd className="text-base">{f.note}</dd>
      </div>)}</dl>
    </section>

    <section className="mb-10" aria-labelledby="history">
      <H2 id="history">📜 איך התחיל נובי גוד</H2>
      <ol className="space-y-3">{TIMELINE.map(t => <li key={t.year} className="grid gap-1 rounded-2xl border-2 border-[var(--border)] bg-white p-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
        <b className="text-xl">{t.year}</b><span className="text-lg leading-relaxed">{t.text}</span>
      </li>)}</ol>
    </section>

    <section className="mb-10" aria-labelledby="symbols">
      <H2 id="symbols">🎅 הסמלים של נובי גוד</H2>
      <ul className="grid gap-3 sm:grid-cols-2">{SYMBOLS.map(s => <li key={s.id} className={card}>
        <h3 className="mb-1 text-xl font-bold"><span aria-hidden="true">{s.emoji} </span>{s.title}</h3>
        <p className="text-base leading-relaxed">{s.text}</p>
      </li>)}</ul>
    </section>

    <section className="mb-10" aria-labelledby="night">
      <H2 id="night">🕛 איך חוגגים: מהקישוט ועד הבוקר שאחרי</H2>
      <ol className="space-y-2">{HOW_NIGHT.map(h => <li key={h.time} className="rounded-2xl bg-[var(--postit)] p-3 text-lg leading-relaxed"><b>{h.time}: </b>{h.text}</li>)}</ol>
    </section>

    <section className="mb-10" aria-labelledby="food">
      <H2 id="food">🥗 מה אוכלים בנובי גוד</H2>
      <ul className="grid gap-3 sm:grid-cols-2">{TABLE_FOOD.map(f => <li key={f.name} className={card}>
        <h3 className="text-xl font-bold">{f.name} <span className="text-base font-normal text-[var(--muted-foreground)]" lang="ru" dir="ltr">({f.ru})</span></h3>
        <p className="text-base leading-relaxed">{f.text}</p>
      </li>)}</ul>
    </section>

    <section className="mb-10" aria-labelledby="greet">
      <H2 id="greet">💬 איך מברכים בנובי גוד</H2>
      <p className="mb-4 text-lg leading-relaxed">הברכה שכדאי לזכור היא <b lang="ru" dir="ltr">С Новым годом!</b> (ס נוֹבִים גוֹדוֹם). בעברית אומרים פשוט "נובי גוד שמח".</p>
      <div className="overflow-x-auto rounded-2xl border-2 border-[var(--border)] bg-white">
        <table className="w-full text-right text-base sm:text-lg">
          <thead className="bg-amber-100"><tr><th className="p-3">ברוסית</th><th className="p-3">איך אומרים</th><th className="p-3">מה זה אומר</th></tr></thead>
          <tbody>{GREETINGS.filter(g => g.when !== 'kids').slice(0, 6).map(g => <tr key={g.ru} className="border-t border-[var(--border)]">
            <td className="p-3 font-bold" lang="ru" dir="ltr">{g.ru}</td><td className="p-3">{g.say}</td><td className="p-3">{g.he}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="mt-3 text-lg"><Link className="font-bold underline" to={GREETINGS_PATH}>כל הברכות לנובי גוד: ברוסית עם תעתיק, ובעברית להעתקה ←</Link></p>
    </section>

    <section className="mb-10" aria-labelledby="compare">
      <H2 id="compare">⚖️ נובי גוד, סילבסטר וחג המולד: מה ההבדל</H2>
      <div className="overflow-x-auto rounded-2xl border-2 border-[var(--border)] bg-white">
        <table className="w-full text-right text-base">
          <thead className="bg-amber-100"><tr>{COMPARE.head.map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{COMPARE.rows.map(r => <tr key={r[0]} className="border-t border-[var(--border)]">{r.map((c, i) => i ? <td key={i} className="p-3">{c}</td> : <th key={i} scope="row" className="p-3">{c}</th>)}</tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5" aria-labelledby="print">
      <H2 id="print">🖨️ דפים להדפסה לנובי גוד</H2>
      <p className="mb-4 text-lg">תשעה דפים בגודל A4: דפי צביעה, כרטיס ברכה, מכתב לדד מורוז, קישוטים לגזירה, שעון משאלות כרטיסיות מילים וכרטיסיות להרצאה בכיתה. בוחרים דף ומדפיסים, או שומרים כ־PDF. <Link className="font-bold underline" to={RU_PATH}>אותם דפים ברוסית (на русском)</Link>.</p>
      <div className="mb-4"><Choice label="בחירת דף" value={sheet} onChange={setSheet} options={SHEETS.map(s => [s.id, `${s.emoji} ${s.he}`])} /></div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-4">
          {['yolka', 'ded', 'sneg', 'letter', 'clock'].includes(sheet) && <Field label="שם הילד או הילדה (לא חובה)" value={name} onChange={setName} maxLength={24} placeholder="אפשר להשאיר ריק" />}
          {sheet === 'card' && <><Field label="בשביל (לא חובה)" value={to} onChange={setTo} maxLength={22} placeholder="למי הכרטיס" /><Field label="מאת (לא חובה)" value={from} onChange={setFrom} maxLength={22} placeholder="שם הילד" /></>}
          <div className="flex flex-wrap justify-center gap-3">
            <button data-print-main type="button" onClick={() => setPrint('one')} className="min-h-[52px] rounded-2xl bg-amber-600 px-6 text-xl font-bold text-white">🖨️ הדפסת הדף הזה</button>
            <button type="button" onClick={() => setPrint('all')} className="min-h-[52px] rounded-2xl border-2 border-[var(--border)] bg-white px-6 text-lg font-bold">כל שמונת הדפים</button>
          </div>
        </div>
        <button type="button" onClick={() => setPrint('one')} aria-label="הדפסת הדף שנבחר" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{nodes[sheet]}</button>
      </div>
    </section>

    <section className="mb-10" aria-labelledby="kids">
      <H2 id="kids">🎨 פעילויות לנובי גוד עם ילדים</H2>
      <ul className="grid gap-3 sm:grid-cols-2">{KIDS_ACTIVITIES.map(a => <li key={a.title} className={card}>
        <h3 className="mb-1 text-xl font-bold"><span aria-hidden="true">{a.emoji} </span>{a.title}</h3>
        <p className="text-base leading-relaxed">{a.text}</p>
      </li>)}</ul>
    </section>

    <section className="mb-10" aria-labelledby="words">
      <H2 id="words">🔤 מילון קטן: מילים של נובי גוד ברוסית</H2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{WORDS.map(w => <li key={w.ru} className={card + ' text-center'}>
        <span className="block text-3xl" aria-hidden="true">{w.emoji}</span>
        <b className="block text-xl" lang="ru" dir="ltr">{w.ru}</b><span className="block text-base">{w.say}</span><span className="block text-lg font-bold text-blue-800">{w.he}</span>
      </li>)}</ul>
    </section>

    <section className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-[#f4f1ff] p-5" aria-labelledby="class">
      <H2 id="class">🏫 נובי גוד בגן ובכיתה</H2>
      <p className="mb-3 text-lg">כמעט בכל כיתה בישראל יש ילדים שחוגגים נובי גוד בבית. כמה כללים פשוטים לגננות ולמורים:</p>
      <ul className="list-disc space-y-2 pr-6 text-lg leading-relaxed">{CLASS_TIPS.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    {print && <PrintPreview title={print === 'all' ? 'נובי גוד: תשעה דפים' : 'נובי גוד: ' + toPrint[0].he} onClose={() => setPrint(null)}>
      {toPrint.map(s => <article key={s.id} className="buga-a4"><div className="print-art">{nodes[s.id]}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>)}
    </PrintPreview>}

    <NovyGodMore skip={PATH} />
    <p className="mt-8 text-center text-lg">עוד בנושא: <Link className="font-bold underline" to={GREETINGS_PATH}>ברכות לנובי גוד</Link> · <Link className="font-bold underline" to={RU_PATH}>Новый год на русском</Link> · <Link className="font-bold underline" to="/winter">משחקי חורף</Link> · <Link className="font-bold underline" to="/holidays">כל החגים</Link></p>
    <div id="faq" className="mt-10"><SeoBody paragraphs={[
      'העמוד הזה נכתב בשביל כל מי ששואל "מה זה נובי גוד": הורים שהילד שלהם הוזמן לחגוג אצל חבר, גננות ומורים שרוצים להזכיר את החג בכיתה, וגם משפחות שחוגגות ומחפשות דפים להדפסה לילדים. המידע כאן עובדתי ופשוט: נובי גוד הוא חג חילוני של שנה אזרחית חדשה, שנחגג בליל 31 בדצמבר.',
      'כל הדפים בעמוד מצוירים כך שיודפסו חד על כל מדפסת ביתית, בשחור־לבן, בגודל A4. אפשר לכתוב עליהם את שם הילד, להדפיס כמה עותקים שרוצים ולהשתמש בהם בבית, בגן ובכיתה. לכל דף יש גם גרסה ברוסית, בשביל סבא וסבתא ובשביל ילדים שלומדים לקרוא בשתי השפות.',
    ]} faq={FAQ} related={[{ label: 'ברכות לנובי גוד', href: GREETINGS_PATH }, { label: 'חגים', href: '/holidays' }, { label: 'דפי צביעה', href: '/printables/coloring' }, { label: 'מורים וגננות', href: '/classroom' }]} /></div>
  </div>
}
