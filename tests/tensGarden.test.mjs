import {test} from 'node:test'
import assert from 'node:assert/strict'
import {boards} from '../src/arcade/games/pairBoards.mjs'
import {prepare,play,clearPair,empty,won,restore,hintFor,solve} from '../src/arcade/games/tensGardenLogic.mjs'
test('30 boards and 2 expert samples can be cleared within budget',()=>{
  assert.equal(new Set(boards.map(d=>d[1])).size,32)
  for(const data of boards){
    const l=prepare(data)
    let s=empty(l)
    for(const move of l.witness){
      assert.deepEqual(hintFor(l,s),move)
      const next=play(l,s,move)
      assert.notEqual(next,s)
      assert.deepEqual(restore(l,next),next)
      s=next
    }
    assert.ok(won(l,s))
    if(l.max!=null){
      assert.equal(s.moves.length,l.max)
      assert.equal(solve(l.grid,l.w,l.allowance-1),null)
    }
  }
})
test('diagonal pairs work; blocked and wrapped pairs do not',()=>{
  assert.ok(clearPair([4,2,3,6],2,0,3))
  assert.equal(clearPair([1,2,9],3,0,2),false)
  assert.equal(clearPair([1,5,8,2,6,4],3,2,3),false)
  const l=prepare(boards[30])
  const s=play(l,play(l,empty(l),[0]),[1])
  if(s.shifts===2)assert.equal(play(l,s,[2]),s)
})
import {loadExpertPack} from '../lib/tensGardenEntitlement.mjs'
test('expert content requires a verified server purchase for the same account and game', async()=>{
  const request={unlocked:true}
  assert.equal(await loadExpertPack(request),null)
  let reads=0
  const services={
    verifiedSession:async()=>({id:'reader'}),
    readVerifiedPurchase:async()=>({status:'settled',accountId:'other',sku:'pairs-to-ten-expert-v1',transactionId:'test'}),
    readPrivatePack:async()=>++reads,
  }
  assert.equal(await loadExpertPack(request,services),null)
  services.readVerifiedPurchase=async()=>({status:'settled',accountId:'reader',sku:'pairs-to-ten-expert-v1',transactionId:'test',revokedAt:1})
  assert.equal(await loadExpertPack(request,services),null)
  assert.equal(reads,0)
  services.readVerifiedPurchase=async()=>({status:'settled',accountId:'reader',sku:'pairs-to-ten-expert-v1',transactionId:'test'})
  assert.equal(await loadExpertPack(request,services),1)
})
