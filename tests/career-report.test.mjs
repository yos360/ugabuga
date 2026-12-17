import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES } from '../src/career/model.mjs';
import { analyzeFocus, getPair, makePlan, pairNotes, resolveFocus, roleNotes, sampleTotals } from '../src/career/report-content.mjs';

test('all 15 unordered pairs have distinct interpretations and specific experiments', () => {
  const ids=THEMES.map(({id})=>id);
  const all=ids.flatMap((id,i)=>ids.slice(i+1).map(other=>[{id},{id:other}]));
  assert.equal(Object.keys(pairNotes).length,15);
  assert.equal(new Set(all.map(selection=>getPair(selection).experiment)).size,15);
  for(const selection of all){
    const pair=getPair(selection);
    assert.equal(getPair([...selection].reverse()),pair);
    assert.ok([pair.title,pair.meaning,pair.experiment].every(value=>/[א-ת]/.test(value)));
  }
});

test('focus treats assistant ordering as display only, with no forced pair at a tie boundary', () => {
  assert.equal(analyzeFocus([1]),null);
  const topTie=analyzeFocus([3,11,11,2,1,0]);
  assert.equal(topTie.mode,'pair');
  assert.deepEqual(resolveFocus(topTie).map(({id})=>id),['investigation','creativity']);
  const boundary=analyzeFocus([20,11,11,7,1,0]);
  assert.equal(boundary.mode,'tie');
  assert.deepEqual(boundary.eligible.map(({id})=>id),['hands-on','investigation','creativity']);
  assert.deepEqual(resolveFocus(boundary),[]);
  const selected=resolveFocus(boundary,['creativity','creativity','investigation','leadership']);
  assert.deepEqual(selected.map(({id})=>id),['creativity','investigation']);
  assert.ok(getPair(selected));
  assert.equal(analyzeFocus(Array(6).fill(12)).mode,'tie');
  assert.equal(analyzeFocus([0,0,0,1,0,0]).mode,'single');
  const none=analyzeFocus(Array(6).fill(0));
  assert.equal(none.mode,'none');
  assert.equal(none.eligible.length,6);
  assert.deepEqual(none.chosen,[]);
});

test('local role examples are sourced and a four-week plan changes with the focus', () => {
  assert.deepEqual(Object.keys(roleNotes),THEMES.map(({id})=>id));
  const roles=Object.values(roleNotes).flat();
  assert.equal(roles.length,12);
  assert.equal(new Set(roles.map(({url})=>url)).size,12);
  for(const {url,title,day,entry,source} of roles){
    assert.match(url,/^https:\/\/(www\.gov\.il|campus\.gov\.il|www\.bezalel\.ac\.il|www\.sapir\.ac\.il)\/.+/);
    assert.ok([title,day,entry,source].every(value=>/[א-ת]/.test(value)));
  }
  const sample=analyzeFocus(sampleTotals).chosen, plan=makePlan(sample), fallback=makePlan([]);
  assert.equal(plan.length,4);
  assert.equal(fallback.length,4);
  assert.ok(plan.every(({title,action,output})=>[title,action,output].every(value=>/[א-ת]/.test(value))));
  assert.ok(plan[0].action.includes(roleNotes.investigation[0].title));
  assert.notEqual(plan[1].action,getPair(sample).experiment);
  for (const theme of sample) assert.ok(plan[1].action.includes(theme.label));
  assert.notEqual(plan[1].action,makePlan(analyzeFocus([20,17,10,8,6,4]).chosen)[1].action);
  assert.notDeepEqual(plan,fallback);
});
