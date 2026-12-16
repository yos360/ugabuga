import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {getTheoryVisual,signFallback,scenes} from '../src/teoria/theory-visuals.mjs';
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
