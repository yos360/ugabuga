import test from 'node:test'
import assert from 'node:assert/strict'
import { captureClaim,claimFragment,clearClaim,CLAIM_KEY } from '../src/utils/supplierClaim.js'
const storage = ()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}}
const token='1'.repeat(64)
test('claim fragment exact and stripped; returns only same-tab secret and preserves auth callback',()=>{
  const s=storage();let cleaned=0
  assert.equal(captureClaim({hash:claimFragment(token),storage:s,cleanFragment:()=>cleaned++}),token)
  assert.equal(cleaned,1);assert.equal(s.getItem(CLAIM_KEY),token)
  assert.equal(captureClaim({hash:'#access_token=synthetic&refresh_token=test',storage:s,cleanFragment:()=>cleaned++}),token)
  assert.equal(cleaned,1)
  assert.equal(captureClaim({hash:'',storage:storage()}),null)
  assert.equal(captureClaim({hash:claimFragment(token)+'&foo=bar',storage:s,cleanFragment:()=>cleaned++}),false)
  assert.equal(cleaned,2);assert.equal(s.getItem(CLAIM_KEY),null)
  captureClaim({hash:claimFragment(token),storage:s});clearClaim(s);assert.equal(s.getItem(CLAIM_KEY),null)
})
