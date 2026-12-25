import test from 'node:test'
import assert from 'node:assert/strict'
import { BOOKLETS } from '../src/booklets/registry.js'
import { relatedBooklets, seasonalSiblings } from '../src/booklets/related.js'
const subjectOf = b => /חגים/.test(b.subject) ? 'חגים' : b.subject
const stageOf = b => b.stage || 'יסודי'
const get = slug => BOOKLETS.find(b => b.slug === slug)
test('Tu Bishvat recommendations show all six other grade bands before other holidays', () => {
  const b = get('tu-bishvat-grade-2')
  const rel=relatedBooklets(b,BOOKLETS,subjectOf,stageOf)
  assert.equal(rel.length,6)
  assert.deepEqual(new Set(rel.map(x=>x.slug)), new Set(['gan','grade-1','grade-3','grade-4','grade-5-6','middle-school'].map(x=>'tu-bishvat-'+x)))
  assert.deepEqual(new Set(rel.slice(0,2).map(x=>x.slug)),new Set(['tu-bishvat-grade-1','tu-bishvat-grade-3']))
  assert.equal(seasonalSiblings(b,BOOKLETS,subjectOf).length,7)
  for(const sibling of seasonalSiblings(b,BOOKLETS,subjectOf)) if(sibling!==b) assert.ok(relatedBooklets(sibling,BOOKLETS,subjectOf,stageOf).some(x=>x.slug===b.slug))
})
test('other holiday families retain their own focus and standard nonholiday output stays unchanged',()=>{
  for(const slug of ['purim-grade-2','pesach-grade-2','hanukkah-grade-2']) {
    const b=get(slug), family=slug.split('-')[0]; assert.ok(relatedBooklets(b,BOOKLETS,subjectOf,stageOf).every(x=>x.slug.startsWith(family+'-')||x.slug===family))
  }
  const b=get('nikud');assert.ok(b);assert.equal(seasonalSiblings(b,BOOKLETS,subjectOf).length,0)
  const expected=BOOKLETS.filter(o=>o.slug!==b.slug).map(o=>({o,score:(subjectOf(o)===subjectOf(b)?2:0)+(stageOf(o)===stageOf(b)?1:0)})).filter(x=>x.score>0).sort((a,z)=>z.score-a.score).slice(0,6).map(x=>x.o.slug)
  assert.deepEqual(relatedBooklets(b,BOOKLETS,subjectOf,stageOf).map(x=>x.slug),expected)
})
