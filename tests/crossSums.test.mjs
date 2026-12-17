import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeLevel,empty,restore,won,update,explain,verify} from '../src/arcade/games/crossSumsLogic.mjs'
test('all 30 puzzles and both expert samples have exactly one solution',()=>{
  const seen=new Set()
  for(let i=0;i<32;i++){
    const level=makeLevel(i)
    assert.equal(verify(level).count,1)
    const key=JSON.stringify(level.runs.map(r=>[r.group,r.sum]))
    assert.ok(!seen.has(key))
    seen.add(key)
    assert.ok(level.runs.every(r=>r.group.length>=2))
    let state=empty(level)
    for(let j=0;j<level.cells.length;j++){
      assert.equal(won(level,state),false)
      const h=explain(level,state)
      const next=update(level,state,h.i,h.value)
      assert.equal(state[h.i],0)
      state=restore(level,next)
    }
    assert.equal(won(level,state),true)
  }
})
test('avoid corrupt progress and offer a correction',()=>{
  const level=makeLevel(0)
  const i=level.cells[0]
  const start=restore(level,['x',11])
  assert.deepEqual(start,empty(level))
  const wrong=update(level,start,i,level.answer[i]%9+1)
  assert.equal(explain(level,wrong).reason,'correction')
  assert.deepEqual(update(level,wrong,i,0),start)
})

import {loadExpertPack} from '../lib/crossSumsEntitlement.mjs'
test('expert content requires a verified server purchase for the same account and game', async()=>{
  const request={unlocked:true}
  assert.equal(await loadExpertPack(request),null)
  let reads=0
  const services={
    verifiedSession:async()=>({id:'reader'}),
    readVerifiedPurchase:async()=>({status:'settled',accountId:'other',sku:'kakuro-expert-v1',transactionId:'test'}),
    readPrivatePack:async()=>++reads,
  }
  assert.equal(await loadExpertPack(request,services),null)
  services.readVerifiedPurchase=async()=>({status:'settled',accountId:'reader',sku:'kakuro-expert-v1',transactionId:'test',revokedAt:1})
  assert.equal(await loadExpertPack(request,services),null)
  assert.equal(reads,0)
  services.readVerifiedPurchase=async()=>({status:'settled',accountId:'reader',sku:'kakuro-expert-v1',transactionId:'test'})
  assert.equal(await loadExpertPack(request,services),1)
})
