import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {getTheoryVisual,signFallback,scenes,signalScenes,markingScenes,junctionScenes,getJunctionLayout,passingScenes,getPassingLayout,turnScenes,getTurnLayout,vehicleScenes,supplementalScenes} from '../src/teoria/theory-visuals.mjs';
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

test('five junction diagrams show only the traffic stated in each question',()=>{
 assert.deepEqual(Object.keys(junctionScenes),['il-b-001','il-b-002','il-b-003','il-b-018','il-b-022']);
 for(const [id, config] of Object.entries(junctionScenes)){
  const q=questions.find(q=>q.id===id);
  assert.deepEqual(getTheoryVisual(q),{junction:config});
  assert.equal(Boolean(config.right),q.q.includes('מימינך') && !q.q.includes('אין תנועה מימין'));
  assert.equal(Boolean(config.opposite),q.q.includes('ממול'));
  assert.equal(Boolean(config.narrow),q.q.includes('צר משלך'));
 }
});

test('every junction car, including the narrow-side approach, fits inside its own lane',()=>{
 for(const visual of Object.values(junctionScenes)){
  const {cars,scale}=getJunctionLayout(visual);
  for(const {x,y,angle,lane:[l,t,r,b]} of cars){
   const rad=angle*Math.PI/180;
   // Car's SVG geometry, including shadow and wheels.
   for(const u of [1,53]) for(const v of [1,97]){
    const px=x+scale*(u*Math.cos(rad)-v*Math.sin(rad));
    const py=y+scale*(u*Math.sin(rad)+v*Math.cos(rad));
    assert.ok(l<=px && px<=r && t<=py && py<=b, `vehicle at ${angle}° leaves its lane`);
   }
  }
 }
});

test('passing diagrams stay inside the marked lanes and do not encode the answer',()=>{
 assert.deepEqual(Object.keys(passingScenes),['il-b-047','il-b-052','il-b-053','il-b-054','il-b-055']);
 for(const [id,{setup,label}] of Object.entries(passingScenes)){
  const q=questions.find(q=>q.id===id);
  assert.deepEqual(getTheoryVisual(q),{passing:{setup,label}});
  assert.ok(!label.includes(q.options[q.answer]));
  const {cars,scale}=getPassingLayout(setup);
  for(const {x,y,angle,lane:[l,t,r,b]} of cars){
   const direction=angle===180?-1:1;
   for(const u of [1,53]) for(const v of [1,97]){
    const px=x+direction*scale*u, py=y+direction*scale*v;
    assert.ok(l<=px && px<=r && t<=py && py<=b,id);
   }
  }
 }
 assert.equal(getPassingLayout('oncoming').cars.filter(c=>c.angle===180).length,1);
 assert.equal(getPassingLayout('queues').cars.every(c=>c.angle===0),true);
});

test('turn diagrams match the stated lane geometry without choosing a lane',()=>{
 assert.equal(Object.keys(turnScenes).length,5);
 for(const [id,config] of Object.entries(turnScenes)){
  const q=questions.find(q=>q.id===id);
  assert.deepEqual(getTheoryVisual(q),{turn:config});
  assert.ok(!config.label.includes(q.options[q.answer]));
 }
 const entry=getTurnLayout('two-entry-lanes');
 assert.deepEqual([entry.entryCenter,...entry.entryDividers],[186,233]);
 const narrow=getTurnLayout('one-exit-lane');
 assert.equal(narrow.crossCenter,86);
 assert.deepEqual(narrow.crossDividers,[]);
 const wide=getTurnLayout('two-exit-lanes');
 assert.deepEqual([...wide.crossDividers,wide.crossCenter],[66,106]);
 assert.equal(getTurnLayout('one-way-entry').entryCenter,null);
 assert.equal(getTurnLayout('parallel-right').crossCenter,null);
 assert.equal(getTurnLayout('parallel-right').rightLaneArrows,true);
});

test('vehicle diagrams are limited to neutral setups, not the missing concept in a question',()=>{
  assert.deepEqual(Object.keys(vehicleScenes),['il-c-034','il-c-035','il-c-039','il-c-041','il-c-042']);
  for(const [id,vehicle] of Object.entries(vehicleScenes)){
    const q=questions.find(q=>q.id===id);
    assert.deepEqual(getTheoryVisual(q),{vehicle});
    assert.ok(!vehicle.label.includes(q.options[q.answer]));
  }
  for(const id of ['il-c-040','il-c-043','il-c-046']){
    assert.equal(getTheoryVisual(questions.find(q=>q.id===id))?.vehicle,undefined);
  }
});

test('supplemental diagrams depict six explicit question setups without a solution overlay',()=>{
  const expected = {
    'il-moto-a2-a1':['il-a-moto-003','il-a-moto-025','il-a-moto-016'],
    'il-heavy-c':['il-heavy-c-054','il-heavy-c-057'],
    'il-d-pro':['il-d-pro-011'],
  };
  const all=[];
  for(const [bank,ids] of Object.entries(expected)){
    const items=JSON.parse(readFileSync(fromRoot('src/teoria/data/'+bank+'.json'),'utf8'));
    for(const id of ids){
      const q=items.find(item=>item.id===id);
      assert.ok(q?.source?.url,id);
      assert.deepEqual(getTheoryVisual(q),{supplemental:supplementalScenes[id]});
      assert.ok(!supplementalScenes[id].label.includes(q.options[q.answer]));
      all.push(id);
    }
  }
  assert.deepEqual(Object.keys(supplementalScenes),all);
  const visuals=readFileSync(fromRoot('src/teoria/TheoryVisual.jsx'),'utf8');
  assert.match(visuals,/<SupplementalScene kind=\{visual\.supplemental\.kind\}\/>/);
});
