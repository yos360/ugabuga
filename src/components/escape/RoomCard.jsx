import { Link } from 'react-router-dom'
import Badge from '../ui/Badge'
import { easyKitPages } from '../../utils/escapeKit'

// One room: what it is, for whom, and the two things people come for. Used on the hub and on the topic pages.
export default function RoomCard({ room, text, label, onPrint }) {
  return <article className="flex h-full flex-col rounded-3xl border-2 border-[var(--border)] bg-white p-4 sm:p-5">
    <h3 className="font-hand text-2xl font-bold"><Link to={'/tools/escape-rooms/' + room.id}>{room.emoji} {room.title}</Link></h3>
    <p className="mt-1 text-[var(--muted-foreground)]">{label && <b className="text-[var(--foreground)]">{label}: </b>}{text}</p>
    <div className="my-3 flex flex-wrap gap-2"><Badge>{room.audience}</Badge>{room.difficulty && <Badge color="yellow">{room.difficulty}</Badge>}{room.duration && <Badge color="blue">{room.duration}</Badge>}</div>
    <div className="mt-auto grid grid-cols-2 gap-2">
      <Link to={'/tools/escape-rooms/' + room.id} aria-label={`משחקים: ${room.title}`} className="grid min-h-[48px] place-items-center rounded-xl bg-purple-700 px-2 text-center font-bold text-white">▶️ משחקים</Link>
      <button type="button" onClick={() => onPrint(room)} aria-label={`הדפסת הקיט: ${room.title}`} className="min-h-[48px] rounded-xl bg-slate-900 px-2 font-bold text-white">🖨️ {easyKitPages(room)} עמודים</button>
    </div>
  </article>
}
