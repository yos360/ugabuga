// Local dist only. Every outside request mocked or blocked; no real authentication/OTP/writes.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve,extname } from 'node:path'
import { chromium } from 'playwright'
const dist=resolve('dist'), token='b'.repeat(64), id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', revision='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
const card={id,review_revision:revision,slug:'synthetic-claim',name:'עסק בדיקה סודי',category:'cakes',area:'מרכז',status:'hidden',plan:'card',founder:true,has_user:false,has_live_snapshot:false,basic_access:{state:'legacy',is_public:false},gallery:[],videos:[],services:[],tags:[],stats:{by_kind:{}},about:'טיוטה פרטית בלבד'}
const originServer=createServer(async(req,res)=>{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 const f=resolve(dist,'.'+(extname(path)?path:'/index.html'))
 if(!f.startsWith(dist+'/')){res.writeHead(403).end();return}
 try{const data=await readFile(f);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'})[extname(f)]||'application/octet-stream');res.end(data)}catch{res.writeHead(404).end()}
})
await new Promise(ok=>originServer.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+originServer.address().port
const browser=await chromium.launch({executablePath:process.env.SUPPLIER_TEST_BROWSER||'/usr/bin/chromium',headless:true,args:['--no-sandbox']})
const signedUser = email=>({id:'cccccccc-cccc-cccc-cccc-cccccccccccc',email,role:'authenticated',aud:'authenticated',app_metadata:{provider:'email'},user_metadata:{},created_at:'2026-01-01T00:00:00Z'})
const fakeSession=user=>{const b=v=>Buffer.from(JSON.stringify(v)).toString('base64url');return {access_token:b({alg:'HS256',typ:'JWT'})+'.'+b({sub:user.id,email:user.email,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated'})+'.synthetic',refresh_token:'synthetic-refresh',token_type:'bearer',expires_at:Math.floor(Date.now()/1000)+3600,expires_in:3600,user}}
async function scenario(kind,width) {
  const ctx=await browser.newContext({viewport:{width,height:900}})
  const requests=[];let claimed=false,created=0,revoked=0,redeems=0,previews=0,inviteStatus=null
  const user=kind==='wrong'?signedUser('wrong@example.test'):signedUser('supplier@example.test')
  const owner=signedUser('yos300@gmail.com')
  await ctx.addInitScript(({kind,session,ownerSession})=>{
    localStorage.setItem('buga-consent','yes')
    if(kind==='owner') localStorage.setItem('ugabuga-owner-auth',JSON.stringify(ownerSession))
    if(kind==='right'||kind==='wrong'||kind==='newtab') localStorage.setItem('ugabuga-supplier-auth',JSON.stringify(session))
  },{kind,session:fakeSession(user),ownerSession:fakeSession(owner)})
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST,GET,OPTIONS'}
  await ctx.route('**/*',async route=>{
    const req=route.request(), url=new URL(req.url())
    if(url.origin===base)return route.continue()
    requests.push(url.hostname+url.pathname)
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
    if(url.pathname.endsWith('/auth/v1/settings'))return route.fulfill({json:{external:{google:true}},headers})
    if(url.pathname.endsWith('/auth/v1/user'))return route.fulfill({json:user,headers})
    if(url.pathname.includes('/rest/v1/rpc/')){
      const fn=url.pathname.split('/').pop(), p=req.postDataJSON()||{}
      let data=null
      if(fn==='supplier_mine') data=claimed?[{...card,has_user:true}]:[]
      if(fn==='supplier_claim_preview'){
        previews++;assert.equal(req.method(),'POST');assert.equal(p.p_token,token);assert.ok(!url.href.includes(token))
        if(kind==='wrong')return route.fulfill({status:400,json:{message:'claim_unavailable'},headers})
        data=card
      }
      if(fn==='supplier_claim_redeem'){redeems++;assert.deepEqual(p,{p_token:token,p_revision:revision,p_accept:'supplier-claim-v1'});claimed=true;data=id}
      if(fn==='supplier_claim_create'){created++;assert.equal(p.p_supplier,id);assert.equal(p.p_email,'supplier@example.test');inviteStatus={id:'invite',email:p.p_email,state:'open',expires_at:new Date(Date.now()+864e5).toISOString()};data={...inviteStatus,token}}
      if(fn==='supplier_claim_status')data=inviteStatus
      if(fn==='supplier_claim_revoke'){revoked++;assert.equal(p.p_supplier,id);assert.equal(p.p_invite,'invite');inviteStatus={...inviteStatus,state:'revoked'}}
      if(fn==='supplier_admin_list')data=[card]
      if(fn==='founding_suppliers_status')data={limit:50,taken:5}
      if(fn==='owner_supplier_searches')data={total:0}
      if(fn==='supplier_content_admin_list'||fn==='supplier_social_admin_list'||fn==='supplier_content_mine'||fn==='supplier_social_mine')data=[]
      if(fn==='supplier_save')throw new Error('unexpected save call')
      return route.fulfill({json:data,headers})
    }
    return route.abort()
  })
  const page=await ctx.newPage()
  await page.goto(base+(kind==='owner'?'/admin/suppliers':kind==='newtab'?'/suppliers/me':'/suppliers/me#supplier-claim='+token),{waitUntil:'domcontentloaded'})
  if(kind==='owner'){
    const box=page.locator('details').filter({hasText:'הזמנת בעלים לכרטיס המוסתר'})
    await box.locator('summary').click()
    const button=box.getByRole('button',{name:'יצירת קישור אישי'})
    assert.equal(await button.isDisabled(),true)
    await box.getByLabel('מייל עסק מאומת לקבלה').fill('supplier@example.test')
    await box.getByLabel('בדקתי שזה כרטיס העסק הנכון').check()
    await button.click();await box.getByLabel('קישור אישי – מופיע רק כעת').waitFor()
    assert.equal(await box.getByLabel('קישור אישי – מופיע רק כעת').inputValue(),'https://ugabuga.co.il/suppliers/me#supplier-claim='+token)
    assert.equal(created,1)
    page.once('dialog',d=>d.accept())
    await box.getByRole('button',{name:'ביטול הקישור'}).click()
    await box.getByText('בוטלה',{exact:false}).waitFor();assert.equal(revoked,1)
  }else{
    if(kind==='newtab'){
      await page.getByRole('heading',{name:'✨ יצירת הכרטיס שלך'}).waitFor()
      await page.evaluate(t=>{location.hash='supplier-claim='+t},token)
    }
    if(kind==='callback'){
      await page.getByRole('button',{name:'שליחת קישור',exact:true}).waitFor()
      const ss=fakeSession(user)
      await page.goto(base+'/suppliers/me?synthetic-callback=1#'+new URLSearchParams({access_token:ss.access_token,refresh_token:ss.refresh_token,token_type:'bearer',expires_in:'3600'}).toString())
      await page.getByText(card.name,{exact:true}).waitFor()
      await page.waitForFunction(()=>location.hash==='')
    }
    await page.getByRole('heading',{name:'🎈 קבלת כרטיס העסק שלך'}).waitFor({timeout:30000})
    assert.equal(new URL(page.url()).hash,'')
    assert.equal(await page.evaluate(()=>localStorage.getItem('ugabuga-supplier-claim-v1')),null)
    if(kind==='unsigned'){await page.getByRole('button',{name:'שליחת קישור',exact:true}).waitFor(); assert.equal(previews,0); assert.equal(await page.getByText(card.name,{exact:true}).count(),0)}
    if(kind==='wrong'){await page.getByRole('alert').filter({hasText:'ההזמנה אינה זמינה'}).waitFor(); assert.equal(await page.getByText(card.name,{exact:true}).count(),0);assert.equal(redeems,0)}
    if(kind==='right'||kind==='callback'||kind==='newtab'){
      await page.getByText(card.name,{exact:true}).waitFor();assert.equal(previews,1)
      const button=page.getByRole('button',{name:'אישור וקבלת הכרטיס'})
      assert.equal(await button.isDisabled(),true)
      await page.getByLabel(/אני בעל\/ת העסק או מוסמך/).check();await button.click()
      await page.getByRole('heading',{name:'✏️ עריכת הכרטיס'}).waitFor();assert.equal(redeems,1)
      assert.equal(await page.getByText('🙈 הכרטיס מוסתר',{exact:true}).count(),1)
      assert.equal(await page.getByRole('heading',{name:'✨ יצירת הכרטיס שלך'}).count(),0)
      assert.equal(await page.evaluate(()=>sessionStorage.getItem('ugabuga-supplier-claim-v1')),null)
    }
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)
  assert.ok(!requests.some(r=>/googletagmanager|google-analytics|record_session_chunk/.test(r)),JSON.stringify(requests))
  assert.ok(!(await page.evaluate(()=>JSON.stringify(window.dataLayer||[]))).includes(token))
  await ctx.close();console.log(kind,width,'passed')
}
try{for(const [kind,width] of [['unsigned',390],['wrong',390],['right',390],['right',1280],['callback',390],['newtab',390],['owner',1280]])await scenario(kind,width)}finally{await browser.close();await new Promise(ok=>originServer.close(ok))}
