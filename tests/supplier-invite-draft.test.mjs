import assert from 'node:assert/strict'
import test from 'node:test'
import { INVITE_DRAFT_KEY, INVITE_DRAFT_TTL, supplierDraftFragment, parseSupplierDraft, validatedSupplierDraft, captureSupplierDraft, clearSupplierDraft, readSupplierDraft, canSaveSupplierEditor, stageSupplierDraft, pauseSupplierAnalytics } from '../src/utils/supplierInviteDraft.js'

const sample = { name: 'סטודיו עוגות & קסמים', category: 'cakes', area: 'מרכז' }
function memoryStorage() {
  const data = new Map()
  return { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k, v), removeItem: k => data.delete(k) }
}

test('roundtrip public business basics with Hebrew and ampersand', () => {
  const fragment = supplierDraftFragment(sample)
  assert.match(fragment, /^#supplier-draft=1&/)
  assert.deepEqual(parseSupplierDraft(fragment), sample)
  assert.deepEqual([...new URLSearchParams(fragment.slice(1)).keys()].sort(), ['area','category','name','supplier-draft'])
})
test('only three known fields, allow-lists, and bounded names', () => {
  for (const p of [{...sample, phone:'0501234567'}, {...sample, category:'unknown'}, {...sample, area:'unknown'}, {...sample, name:'<img src=x>'}, {...sample, name:'https://example.com'}, {...sample, name:'test@example.com'}, {...sample, name:'עוגות 050-1234567'}, {...sample,name:'x'.repeat(61)}, {...sample,name:'abc.example.com'}]) {
    assert.equal(supplierDraftFragment(p), '')
  }
  assert.equal(validatedSupplierDraft({...sample, name: 5}), null)
  assert.equal(parseSupplierDraft(supplierDraftFragment(sample)+'&phone=0501234567'), null)
  assert.equal(parseSupplierDraft(supplierDraftFragment(sample)+'&name=other'), null)
  assert.equal(parseSupplierDraft(supplierDraftFragment(sample).replace('supplier-draft=1','supplier-draft=2')), null)
  assert.equal(parseSupplierDraft('#supplier-draft=1&name=%E0%A4%A&category=cakes&area=%D7%9E%D7%A8%D7%9B%D7%96'), null)
})
test('invitation survives a same-origin auth return/new tab but auth fragment stays untouched', () => {
  const storage = memoryStorage(); let cleaned = 0
  assert.deepEqual(captureSupplierDraft({ hash: supplierDraftFragment(sample), storage, cleanFragment: () => cleaned++, now:10 }), sample)
  assert.equal(cleaned,1)
  const stored = JSON.parse(storage.getItem(INVITE_DRAFT_KEY))
  assert.deepEqual(Object.keys(stored).sort(), ['draft','storedAt'])
  assert.equal(Object.hasOwn(stored,'consent'),false)
  assert.deepEqual(captureSupplierDraft({hash:'#access_token=simulated-auth-return&token_type=bearer',storage,cleanFragment: () => cleaned++,now:20}),sample)
  assert.equal(cleaned,1)
  assert.deepEqual(captureSupplierDraft({hash:'',storage,now:30}),sample)
  assert.equal(captureSupplierDraft({hash:'',storage:memoryStorage(),now:30}),null)
})
test('expiry, invalid new draft, dismissal and malformed storage', () => {
  const storage = memoryStorage()
  captureSupplierDraft({hash:supplierDraftFragment(sample),storage,now:10})
  assert.equal(readSupplierDraft(storage,10+INVITE_DRAFT_TTL),null)
  assert.equal(storage.getItem(INVITE_DRAFT_KEY),null)
  captureSupplierDraft({hash:supplierDraftFragment(sample),storage,now:20})
  assert.equal(captureSupplierDraft({hash:'#supplier-draft=1&bad=1',storage,now:21}),null)
  assert.equal(readSupplierDraft(storage,22),null)
  captureSupplierDraft({hash:supplierDraftFragment(sample),storage,now:30})
  clearSupplierDraft(storage)
  assert.equal(readSupplierDraft(storage,31),null)
  storage.setItem(INVITE_DRAFT_KEY,'broken')
  assert.equal(readSupplierDraft(storage,40),null)
})
test('blocked storage does not cause submit or throw', () => {
  const denied = {getItem(){throw Error('denied')},setItem(){throw Error('denied')},removeItem(){throw Error('denied')}}
  let clean = 0
  assert.deepEqual(captureSupplierDraft({hash:supplierDraftFragment(sample),storage:denied,cleanFragment:()=>clean++}),sample)
  assert.equal(clean,1)
  assert.equal(readSupplierDraft(denied),null)
})
test('saving invited card requires new explicit consent, readiness, and no in-flight save', () => {
  assert.equal(canSaveSupplierEditor({canSave:true,busy:false,requiresDraftConsent:true,consentAccepted:false}),false)
  assert.equal(canSaveSupplierEditor({canSave:true,busy:false,requiresDraftConsent:true,consentAccepted:true}),true)
  assert.equal(canSaveSupplierEditor({canSave:false,busy:false,requiresDraftConsent:true,consentAccepted:true}),false)
  assert.equal(canSaveSupplierEditor({canSave:true,busy:true,requiresDraftConsent:true,consentAccepted:true}),false)
  assert.equal(canSaveSupplierEditor({canSave:true,busy:false,requiresDraftConsent:false,consentAccepted:false}),true)
})

test('a same-document invitation is staged without replacing the existing cached draft', () => {
  const storage = memoryStorage(), now=Date.now()
  const original = captureSupplierDraft({hash:supplierDraftFragment(sample), storage, now})
  const next = {...sample,name:'טיוטת עסק חדשה'}
  let cleaned=0
  assert.deepEqual(stageSupplierDraft({hash:supplierDraftFragment(next), cleanFragment:()=>cleaned++}),next)
  assert.equal(cleaned,1)
  assert.deepEqual(readSupplierDraft(storage,now),original)
  assert.equal(stageSupplierDraft({hash:'#access_token=SYNTHETIC',cleanFragment:()=>cleaned++}),null)
  assert.equal(cleaned,1,'auth fragment is never scrubbed by invitation handler')
  assert.equal(stageSupplierDraft({hash:'#supplier-draft=1&name=nope',cleanFragment:()=>cleaned++}),null)
  assert.equal(cleaned,2)
  assert.deepEqual(readSupplierDraft(storage,now),original,'invalid invitation cannot silently replace saved data')
})

test('SPA supplier account pauses GA and restores the original opt-out state on exit', () => {
  const flag='ga-disable-G-5XK1W5R504'
  for(const previous of [undefined,false,true]) {
    const browser=previous===undefined?{}:{[flag]:previous}
    const resume=pauseSupplierAnalytics(browser)
    assert.equal(browser[flag],true)
    resume()
    assert.equal(browser[flag],previous)
    if(previous===undefined)assert.equal(Object.hasOwn(browser,flag),false)
  }
})
