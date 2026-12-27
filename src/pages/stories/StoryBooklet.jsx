import { useState } from 'react'
import PrintPreview from '../../components/ui/PrintPreview'
import { BEDTIME_STORIES, STORY_AGES, ageLabel, cleanName, fillText, renderStory } from '../../data/bedtimeStories'
import { storyQuestions } from '../../data/bedtimeStoryQuestions'

// Several stories in one print: a cover with the child's name and a list of the stories, then the stories,
// each on a new page, with or without the questions. The names come from the form at the top of /stories.
const HOW_MANY = [[3, '3 סיפורים'], [5, '5 סיפורים'], [99, 'כל הסיפורים לגיל הזה']]

export default function StoryBooklet({ custom, favs }) {
  const [age, setAge] = useState('3-5')
  const [many, setMany] = useState(3)
  const [ask, setAsk] = useState(true)
  const [open, setOpen] = useState(false)
  const mine = age === 'favs' && favs.length > 0
  const group = mine ? 'favs' : age === 'favs' ? '3-5' : age
  const stories = BEDTIME_STORIES.filter(s => (mine ? favs.includes(s.slug) : s.age === group)).slice(0, many)
  const name = cleanName(custom?.hero?.name)
  const chip = (on, onClick, text) => <button key={text} type="button" className="ln-chip" aria-pressed={on} onClick={onClick}>{text}</button>
  return <section id="booklet" className="ln-box mx-auto mt-10 max-w-3xl text-center" aria-labelledby="st-booklet-title">
    <h2 id="st-booklet-title" className="text-2xl font-black">🖨️ חוברת סיפורים להדפסה</h2>
    <p className="mt-2">כמה סיפורים בהדפסה אחת, עם שער{name ? ` על שם ${name}` : ' ומקום לשם'} ורשימת הסיפורים. נוח לסבא וסבתא, לנסיעה או לתיק של הגן.</p>
    <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="גיל לחוברת">
      {STORY_AGES.map(a => chip(group === a.id, () => setAge(a.id), a.label))}
      {favs.length > 0 && chip(mine, () => setAge('favs'), '⭐ המועדפים שלי')}
    </div>
    <div className="mt-2 flex flex-wrap justify-center gap-2" role="group" aria-label="כמה סיפורים בחוברת">
      {HOW_MANY.map(([n, text]) => chip(many === n, () => setMany(n), mine && n === 99 ? 'כל המועדפים' : text))}
      {chip(ask, () => setAsk(!ask), '💬 עם שאלות')}
    </div>
    <p className="mt-3 mb-3 font-bold">{stories.map(s => renderStory(s, custom).title).join(' · ')}</p>
    <button type="button" className="ln-btn" onClick={() => setOpen(true)}>🖨️ להכין את החוברת</button>
    {open && <PrintPreview title={name ? `הסיפורים של ${name}` : 'חוברת סיפורים לפני השינה'} onClose={() => setOpen(false)}>
      <article className="buga-flow st-print st-cover" dir="rtl">
        <p className="st-cover-pic" aria-hidden="true">🌙</p>
        <h2>{name ? `הסיפורים של ${name}` : 'סיפורים לפני השינה'}</h2>
        <p className="st-print-sub">{mine ? 'הסיפורים שאהבנו' : ageLabel(group)}</p>
        {!name && <p className="st-print-sub">החוברת של: ____________________</p>}
        <ol className="st-cover-list">{stories.map(s => <li key={s.slug}><span aria-hidden="true">{s.emoji}</span> {renderStory(s, custom).title}</li>)}</ol>
      </article>
      {stories.map(s => {
        const r = renderStory(s, custom), q = ask && storyQuestions(s.slug)
        return <article key={s.slug} className="buga-flow st-print st-in-booklet" data-own-qr="1" dir="rtl">
          <h2>{s.emoji} {r.title}</h2>
          {r.body.map((p, i) => <p key={i}>{p}</p>)}
          <p style={{ textAlign: 'center' }}>~ לילה טוב ~</p>
          {q && <div className="st-print-moral"><b>מדברים על הסיפור</b>
            <ol>{[...q.ask.map(([text]) => text), q.talk].map(text => <li key={text}>{fillText(text, s, custom)}</li>)}</ol></div>}
        </article>
      })}
    </PrintPreview>}
  </section>
}
