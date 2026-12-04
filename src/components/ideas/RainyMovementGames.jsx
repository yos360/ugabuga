import { useState } from 'react'
import PrintExisting from '../ui/PrintExisting'
import { RAINY_AGES, RAINY_MOVEMENT_GAMES } from '../../data/rainyMovementGames'

const btn = 'wobbly-sm min-h-[44px] border-2 border-[var(--border)] px-4 py-2 font-display text-lg font-bold'

export default function RainyMovementGames({ className = '' }) {
  const [age, setAge] = useState('all')
  const games = age === 'all' ? RAINY_MOVEMENT_GAMES : RAINY_MOVEMENT_GAMES.filter(g => g.age === age)
  const ageLabel = id => RAINY_AGES.find(a => a.id === id).label
  return (
    <section className={className} aria-labelledby="rainy-moves">
      <h2 id="rainy-moves" className="text-3xl mb-2">15 משחקי תנועה בבית ליום גשם</h2>
      <p className="mb-4 text-lg text-[var(--foreground)]/80">משחקים בלי ריצה ובלי ציוד מיוחד, שמתאימים לסלון ולא מעירים את השכנים. בחרו גיל, ואפשר להדפיס את הכרטיסים ולשלוף אחד כשמישהו אומר "משעמם לי".</p>
      <div className="no-print mb-5 flex flex-wrap gap-2" role="group" aria-label="סינון לפי גיל">
        {[{ id: 'all', label: 'כל הגילים' }, ...RAINY_AGES].map(a => (
          <button key={a.id} type="button" aria-pressed={age === a.id} onClick={() => setAge(a.id)}
            className={`${btn} ${age === a.id ? 'bg-[var(--accent)] text-[var(--accent-foreground)]' : 'bg-[var(--card)]'}`}>{a.label}</button>
        ))}
        <PrintExisting selector="main .rainy-cards" title="כרטיסי משחקי תנועה ליום גשם" className={`${btn} bg-[var(--postit)]`}>🖨️ הדפסת הכרטיסים</PrintExisting>
      </div>
      <div className="rainy-cards grid gap-4 sm:grid-cols-2">
        {games.map(g => (
          <article key={g.id} className="wobbly break-inside-avoid border-2 border-dashed border-[var(--border)] bg-[var(--card)] p-5">
            <h3 className="flex items-center gap-2 font-display text-2xl font-bold"><span aria-hidden="true">{g.emoji}</span>{g.title}</h3>
            <p className="mt-1 text-sm font-bold text-[var(--muted-foreground)]">{ageLabel(g.age)} · {g.time} · משתתפים: {g.players} · צריך: {g.needs}</p>
            <p className="mt-2 text-lg leading-relaxed">{g.how}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
