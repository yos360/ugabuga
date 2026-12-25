import { gradesOf } from './grades.js'

// Explicit families avoid treating every broad "holidays" booklet as the same topic.
const SEASONS = ['tu-bishvat','hanukkah','purim','pesach','rosh-hashanah','yom-kippur','sukkot','shavuot','lag-baomer','yom-haatzmaut','winter']
export function seasonalFamily(b, subjectOf) {
  if (subjectOf(b) !== 'חגים') return null
  return SEASONS.find(prefix => b.slug === prefix || b.slug.startsWith(prefix + '-')) || null
}
const grade = b => Math.min(...gradesOf(b.audience), /גן/.test(b.audience) ? 0 : 99)
export function seasonalSiblings(b, booklets, subjectOf) {
  const group = seasonalFamily(b, subjectOf)
  if (!group) return []
  return booklets.filter(o => seasonalFamily(o, subjectOf) === group).sort((a,z)=>grade(a)-grade(z))
}
export function relatedBooklets(b, booklets, subjectOf, stageOf, limit=6) {
  const group = seasonalFamily(b,subjectOf)
  const g = grade(b)
  const eligible = booklets.filter(o=>o.slug!==b.slug).map(o=>({
    o, sameSeason: !!group && seasonalFamily(o,subjectOf)===group,
    score:(subjectOf(o)===subjectOf(b)?2:0)+(stageOf(o)===stageOf(b)?1:0),
    distance:Math.abs(grade(o)-g),
  })).filter(x=>x.score>0 || x.sameSeason)
  const seasonal = eligible.filter(x=>x.sameSeason)
  return (seasonal.length ? seasonal : eligible)
    .sort((a,z)=>Number(z.sameSeason)-Number(a.sameSeason) || z.score-a.score || (a.sameSeason&&z.sameSeason?a.distance-z.distance:0))
    .slice(0,limit).map(x=>x.o)
}
