import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BEDTIME_STORIES, STORY_AGES, renderStory } from '../../data/bedtimeStories'
import { listenMinutes } from '../../data/storyAudio'
import RecordedReader from './RecordedReader'
import { loadRecordedIndex, nightPlaylist, playlistLabel } from './storyReading'

// Listening on /stories without opening a story: one, three or five recordings in a row, by age, and it stops
// by itself after the last one. `ordered` starts with the story of the night, so every evening is different.
const HOW_MANY = [[1, 'סיפור אחד'], [3, 'שלושה ברצף'], [5, 'חמישה ברצף']]
const titleOf = slug => renderStory(BEDTIME_STORIES.find(s => s.slug === slug)).title

export default function NightListen({ ordered }) {
  const [age, setAge] = useState('')
  const [many, setMany] = useState(3)
  const [index, setIndex] = useState({})
  const [now, setNow] = useState('')
  useEffect(() => {
    let alive = true
    loadRecordedIndex().then(idx => { if (alive) setIndex(idx) })
    return () => { alive = false }
  }, [])
  const pool = ordered.filter(s => !age || s.age === age)
  const chosen = pool.slice(0, many)
  const key = chosen.map(s => s.slug).join(',')
  const playlist = nightPlaylist(chosen.map(s => ({ slug: s.slug, count: index[s.slug] || 0, paragraphs: s.body.length })))
  const pick = fn => { setNow(''); fn() }
  const chip = (on, onClick, text) => <button key={text} type="button" className="ln-chip" aria-pressed={on} onClick={onClick}>{text}</button>
  return <section id="listen" className="st-night st-listen mx-auto mt-6 max-w-3xl" aria-labelledby="st-listen-title">
    <h2 id="st-listen-title" className="text-center text-2xl font-black">🎧 שוכבים ומקשיבים</h2>
    <p className="m-0 mb-3 text-center">בוחרים כמה סיפורים, לוחצים פעם אחת, וההקראה נעצרת לבד בסוף.</p>
    <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="כמה סיפורים">
      {HOW_MANY.map(([n, text]) => chip(many === n, () => pick(() => setMany(n)), `${text} · ${listenMinutes(pool.slice(0, n).map(s => s.slug))} דק׳`))}
    </div>
    <div className="mt-2 mb-4 flex flex-wrap justify-center gap-2" role="group" aria-label="גיל המאזינים">
      {chip(!age, () => pick(() => setAge('')), 'כל הגילים')}
      {STORY_AGES.map(a => chip(age === a.id, () => pick(() => setAge(a.id)), a.label))}
    </div>
    {playlist.length > 0 && <RecordedReader key={key} playlist={playlist} cta="להתחיל להקשיב" onItem={it => setNow(it?.slug || '')}
      label={it => `${titleOf(it.slug)} · ${playlistLabel(it, it.paragraphs)}`} />}
    <ol className="st-queue">{chosen.map(s => <li key={s.slug} className={now === s.slug ? 'is-now' : undefined}>
      <Link to={`/stories/${s.slug}`}><span aria-hidden="true">{s.emoji}</span> {renderStory(s).title}</Link>
    </li>)}</ol>
    <small className="block text-center">בהקלטה הגיבורים נשארים עם השמות המקוריים. לחיצה על שם של סיפור פותחת אותו לקריאה.</small>
  </section>
}
