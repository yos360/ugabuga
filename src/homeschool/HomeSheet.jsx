import { useEffect, useState } from 'react'
import { itemsFor, LEVELS, SheetPages } from '../pages/planner/LessonSheets'
import { PeriodSheet } from '../pages/planner/PlannerPage'
import { PLANNER_SUBJECTS } from '../data/planner/schema'
import { GRADE_LETTERS } from '../data/planner/engine'
import { sheetLinks } from './day'

// The worksheet of one lesson at home. A lesson without questions of its own borrows them from the nearest lesson of the same unit
// (one the child already had, if there is one) and says so in its title. Only when the whole unit has none, as in art and music, a
// task page with room to write comes out.
export default function HomeSheet({ l, level }) {
  const [found, setFound] = useState(null), { step, unit } = l.lesson
  useEffect(() => {
    let live = true
    ;(async () => { for (const [link, own] of sheetLinks(l.lesson)) { const part = await itemsFor(link, l.grade, level).catch(() => null); if (part?.items?.length) return { part, own } } return {} })().then(f => { if (live) setFound(f) })
    return () => { live = false }
  }, [l.lesson, l.grade, level])
  if (!found) return <p className="p-4 text-center" role="status">מכינים את הדף…</p>
  if (!found.part) return <PeriodSheet p={{ period: 1, cls: { id: 'home', subject: l.subject, grade: l.grade, name: '' }, lesson: l.lesson }} level={level} />
  const name = `${PLANNER_SUBJECTS[l.subject].title}, כיתה ${GRADE_LETTERS[l.grade]} · ${LEVELS.find(x => x[0] === level)[1].replace(/^\S+\s/, '')}`
  return <SheetPages parts={[found.part]} title={found.own ? `דף עבודה: ${step.title}` : `תרגול: ${unit.title}`} sub={found.own ? name : `${name} · היום למדנו: ${step.title}`} />
}
