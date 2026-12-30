import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import { SHEETS as ALL_SHEETS, sheetNodes } from '../../components/printables/NovyGodSheets'
import { PATH, RU_PATH, NEXT, RU, WORDS } from '../../data/novyGod'
import { HREFLANG, useDaysLeft } from './NovyGod'

const SHEETS = ALL_SHEETS.filter(s => s.ru)

// /ru/novyj-god: the Russian-language page. The same eight A4 sheets as the Hebrew hub, with Russian
// captions, for Russian-speaking parents, grandparents and teachers (in Israel and anywhere else).

const card = 'rounded-2xl border-2 border-[var(--border)] bg-white p-4'

export default function NovyGodRu() {
  const [sheet, setSheet] = useState('yolka'), [name, setName] = useState(''), [to, setTo] = useState(''), [from, setFrom] = useState('')
  const [print, setPrint] = useState(null)
  const days = useDaysLeft()
  const nodes = sheetNodes({ lang: 'ru', name: name.trim(), to: to.trim(), from: from.trim(), words: WORDS, year: NEXT.year })
  const toPrint = print === 'all' ? SHEETS : SHEETS.filter(s => s.id === sheet)
  const input = 'mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 font-normal'
  return <div className="mx-auto max-w-5xl px-4 py-8 buga-fade-in" dir="ltr" lang="ru">
    <SEO lang="ru" title={RU.title} description={RU.description} path={RU_PATH} hreflang={HREFLANG} structuredData={{ ...faqSchema(RU.faq), inLanguage: 'ru' }} />
    <nav aria-label="Навигация" className="mb-4 text-base"><Link className="underline" to="/">Ugabuga</Link> › <Link className="underline" to={PATH} lang="he">נובי גוד (иврит)</Link> › Новый год</nav>
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🎄 {RU.h1}</h1>
    <p className="mx-auto mb-4 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{RU.sub}</p>
    <p className="mx-auto mb-4 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-sky-50 p-4 text-lg leading-relaxed" data-quick-answer>{RU.quick}</p>
    <p className="mx-auto mb-8 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-amber-50 p-3 text-center text-lg">📅 {RU.when}{days > 0 && <b className="mt-1 block">⏳ До Нового года осталось дней: {days}</b>}</p>

    <section className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5" aria-labelledby="print">
      <h2 id="print" className="mb-3 text-2xl font-bold sm:text-3xl">🖨️ Распечатать: 8 листов А4</h2>
      <div className="mb-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Выбор листа">
        {SHEETS.map(s => <button key={s.id} type="button" aria-pressed={sheet === s.id} onClick={() => setSheet(s.id)} className={`min-h-[44px] rounded-full border-2 px-4 font-bold ${sheet === s.id ? 'border-slate-800 bg-amber-200' : 'border-[var(--border)] bg-white'}`}>{s.emoji} {s.ru}</button>)}
      </div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-4">
          {['yolka', 'ded', 'sneg', 'letter', 'clock'].includes(sheet) && <label className="block font-bold">Имя ребёнка (необязательно)<input value={name} maxLength={24} onChange={e => setName(e.target.value)} className={input} /></label>}
          {sheet === 'card' && <><label className="block font-bold">Кому (необязательно)<input value={to} maxLength={22} onChange={e => setTo(e.target.value)} className={input} /></label><label className="block font-bold">От кого (необязательно)<input value={from} maxLength={22} onChange={e => setFrom(e.target.value)} className={input} /></label></>}
          <div className="flex flex-wrap justify-center gap-3">
            <button data-print-main type="button" onClick={() => setPrint('one')} className="min-h-[52px] rounded-2xl bg-amber-600 px-6 text-xl font-bold text-white">🖨️ Распечатать лист</button>
            <button type="button" onClick={() => setPrint('all')} className="min-h-[52px] rounded-2xl border-2 border-[var(--border)] bg-white px-6 text-lg font-bold">Все 8 листов</button>
          </div>
          <ol className="list-decimal space-y-1 pl-6 text-base">{RU.how.map(h => <li key={h}>{h}</li>)}</ol>
        </div>
        <button type="button" onClick={() => setPrint('one')} aria-label="Распечатать выбранный лист" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{nodes[sheet]}</button>
      </div>
    </section>

    <section className="mb-10" aria-labelledby="ideas">
      <h2 id="ideas" className="mb-3 text-2xl font-bold sm:text-3xl">🎨 {RU.ideasTitle}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">{RU.ideas.map(a => <li key={a.title} className={card}>
        <h3 className="mb-1 text-xl font-bold"><span aria-hidden="true">{a.emoji} </span>{a.title}</h3>
        <p className="text-base leading-relaxed">{a.text}</p>
      </li>)}</ul>
    </section>

    <section className="mb-10" aria-labelledby="words">
      <h2 id="words" className="mb-3 text-2xl font-bold sm:text-3xl">🔤 Новогодние слова на иврите</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{WORDS.map(w => <li key={w.ru} className={card + ' text-center'}>
        <span className="block text-3xl" aria-hidden="true">{w.emoji}</span>
        <b className="block text-xl">{w.ru}</b><span className="block text-xl font-bold text-blue-800" lang="he" dir="rtl">{w.he}</span>
      </li>)}</ul>
    </section>

    <section className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-[#f4f1ff] p-5" aria-labelledby="israel">
      <h2 id="israel" className="mb-2 text-2xl font-bold sm:text-3xl">🇮🇱 {RU.israelTitle}</h2>
      <p className="text-lg leading-relaxed">{RU.israel}</p>
    </section>

    <section className="mb-10" aria-labelledby="faq">
      <h2 id="faq" className="mb-3 text-2xl font-bold sm:text-3xl">Частые вопросы</h2>
      <div className="space-y-4">{RU.faq.map(f => <div key={f.q}><p className="font-bold">{f.q}</p><p className="leading-relaxed">{f.a}</p></div>)}</div>
    </section>

    {print && <PrintPreview lang="en" title={print === 'all' ? 'Новый год: 8 листов' : 'Новый год: ' + toPrint[0].ru} onClose={() => setPrint(null)}>
      {toPrint.map(s => <article key={s.id} className="buga-a4"><div className="print-art">{nodes[s.id]}</div><footer>ugabuga.co.il</footer></article>)}
    </PrintPreview>}

    <p className="mt-8 text-center text-lg"><Link className="font-bold underline" to={PATH} lang="he" dir="rtl">נובי גוד בעברית: הסבר מלא</Link> · <Link className="font-bold underline" to="/en">Ugabuga in English</Link></p>
  </div>
}
