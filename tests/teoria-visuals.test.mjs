import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {getTheoryVisual,signFallback,scenes,signalScenes,markingScenes} from '../src/teoria/theory-visuals.mjs';
const fromRoot = path=>new URL('../'+path,import.meta.url);
const questions=JSON.parse(readFileSync(fromRoot('src/teoria/data/il-b.json'),'utf8')).questions;
test('visuals only use explicit question mappings and valid sign assets',()=>{
 const ids=new Set(questions.map(q=>q.id));
 for(const id of [...Object.keys(signFallback),...Object.keys(scenes)]) assert.ok(ids.has(id),id);
 for(const q of questions){const visual=getTheoryVisual(q); if(visual?.sign) assert.ok(existsSync(fromRoot('public/signs/'+visual.sign+'.svg')),q.id);}
 assert.equal(getTheoryVisual({id:'unknown',topic:'signs'}),null);
 assert.equal(getTheoryVisual({id:'unknown',signId:'../bad'}),null);
});
test('exam selection alone never unlocks the visual answer',()=>{
 const page=readFileSync(fromRoot('src/teoria/TeoriaPage.jsx'),'utf8');
 assert.match(page,/<TheoryVisual question=\{question\} answered=\{locked\}/);
 assert.match(page,/<Question key=\{question.id\} question=\{question\} row=\{examRow\} choice=\{exam.answers\[question.id\]\} onSelect=/);
 assert.match(page,/<TheoryVisual question=\{question\} answered \/>/);
});

test('signal diagrams match the question setup without showing a manoeuvre',()=>{
 assert.equal(Object.keys(signalScenes).length,11);
 for (const [id,config] of Object.entries(signalScenes)) {
  const q=questions.find(q=>q.id===id);
  assert.ok(q,id);
  assert.deepEqual(getTheoryVisual(q),{signal:config});
 }
 assert.equal(signalScenes['il-e-002'].road,'crossing');
 assert.equal(signalScenes['il-e-003'].road,'bare');
 assert.equal(signalScenes['il-e-006'].road,'lane-arrow');
 assert.equal(signalScenes['il-e-007'].lamps,'green-left');
 assert.equal(signalScenes['il-e-009'].road,'inside');
 assert.equal(signalScenes['il-e-010'].road,'pedestrian');
 assert.equal(Object.values(signalScenes).every(s=>!('answer' in s)),true);
});

test('road markings are matched explicitly and keep both 806 orientations distinct',()=>{
 assert.equal(Object.keys(markingScenes).length,8);
 for(const [id, config] of Object.entries(markingScenes)){
  const q=questions.find(q=>q.id===id);
  assert.ok(q,id);
  assert.deepEqual(getTheoryVisual(q),{marking:config});
 }
 assert.equal(markingScenes['il-e-028'].kind,'broken-near');
 assert.equal(markingScenes['il-e-029'].kind,'solid-near');
 assert.equal(markingScenes['il-e-033'].kind,'stop-line');
});
