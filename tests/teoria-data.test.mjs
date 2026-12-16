import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { EXAM, makePlan } from '../src/teoria/engine.mjs'

const bank=JSON.parse(readFileSync(new URL('../src/teoria/data/il-b.json',import.meta.url),'utf8'))
const ledger=JSON.parse(readFileSync(new URL('../docs/teoria-il-answer-audit.json',import.meta.url),'utf8'))
const signAudit=JSON.parse(readFileSync(new URL('../docs/teoria-il-sign-audit.json',import.meta.url),'utf8'))
const approved=new Set(signAudit.inventory.filter(s=>s.art==='visually_matches_core_features'||s.art==='verified_original_redraw').map(s=>String(s.sign)))
const normalize=s=>s.normalize('NFKC').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().toLowerCase()

test('class B has 400+ separately checked original four-option Hebrew questions',()=>{
  const questions=Array.isArray(bank)?bank:bank.questions
  assert.ok(questions.length>=400)
  assert.equal(new Set(questions.map(q=>q.id)).size,questions.length)
  assert.equal(new Set(questions.map(q=>normalize(q.q))).size,questions.length)
  assert.deepEqual(ledger.recheckedIds.slice().sort(),questions.map(q=>q.id).sort())
  for(const q of questions){
    assert.match(q.id,/^il-[a-f]-\d{3}$/)
    assert.match(q.q,/[א-ת]/)
    assert.match(q.explain,/[א-ת]/)
    assert.equal(q.options.length,4,q.id)
    assert.equal(new Set(q.options.map(normalize)).size,4,q.id)
    assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id)
    assert.match(q.checked,/^\d{4}-\d{2}-\d{2}$/)
    assert.ok(q.source.name&&q.source.section,q.id)
    assert.match(q.source.url,/^https:\/\//)
    if(q.signId!=null){
      assert.ok(approved.has(String(q.signId)),q.id+' references an unverified sign')
      assert.ok(existsSync(new URL('../public/signs/'+q.signId+'.svg',import.meta.url)),q.id)
    }
  }
  const longest=questions.filter(q=>q.options[q.answer].trim().length>=Math.max(...q.options.map(s=>s.trim().length))).length
  assert.ok(longest/questions.length<=.38,'Correct option is longest too often')
})

test('Israel B uses the official exam settings and no question repeats in one run',()=>{
  assert.equal(EXAM.count,30)
  assert.equal(EXAM.passing,26)
  assert.equal(EXAM.minutes,40)
  const q=Array.isArray(bank)?bank:bank.questions
  const plan=makePlan(q,EXAM.count)
  assert.equal(plan.length,30)
  assert.equal(new Set(plan.map(row=>row.id)).size,30)
})

test('the Hebrew simulator is linked from the router, search, signs hub and sitemap',()=>{
  const get=(p)=>readFileSync(new URL(p,import.meta.url),'utf8')
  assert.match(get('../src/App.jsx'),/path="\/teoria"/)
  assert.match(get('../src/data/searchStatic.js'),/to: '\/teoria'/)
  assert.match(get('../src/signs/SignsPages.jsx'),/to="\/teoria"/)
  assert.match(get('../public/sitemap-static.xml'),/<loc>https:\/\/ugabuga\.co\.il\/teoria<\/loc>/)
})

test('class B limits both answer-length cues in the question bank and exam subset',()=>{
  const rows=Array.isArray(bank)?bank:bank.questions;
  for(const pool of [rows,rows.filter(q=>q.examEligible!==false)]){
    for(const boundary of [Math.min,Math.max]){
      const hits=pool.filter(q=>q.options[q.answer].trim().length===boundary(...q.options.map(s=>s.trim().length))).length;
      assert.ok(hits/pool.length<=.38,hits+'/'+pool.length+' answers signal their position by length');
    }
  }
});
