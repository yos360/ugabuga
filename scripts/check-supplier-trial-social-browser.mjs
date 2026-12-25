// Synthetic API fixtures only. Start Vite with VITE_TEST_SUPPLIER_CLAIMS='{"id":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","email":"test@example.invalid"}'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base=process.env.SUPPLIER_TEST_URL || 'http://127.0.0.1:4395'
const browser=await chromium.launch({executablePath:process.env.SUPPLIER_TEST_BROWSER || undefined,headless:true,args:['--no-sandbox']})
try {
 for(const width of [320,390,1280]){
  const context=await browser.newContext({viewport:{width,height:900}})
  const card={id:'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',slug:'test-vendor',name:'ספק בדיקה',status:'approved',plan:'card',founder:false,page_accent:null,premium_trial:{state:'available'},basic_access:{state:'active',started_at:new Date().toISOString(),ends_at:new Date(Date.now()+30*864e5).toISOString(),is_public:true},gallery:[],videos:[],services:[],tags:[],stats:{by_kind:{view:8,phone:2,whatsapp:3}}}
  let starts=0,subs=0,withdrawals=0,items=[],posts=[],postCount=0,decisions=0,socialDecisions=0,statusUpdates=0,newSignup=false,newSaved=0; const adminSocial={id:'admin-request',kind:'intro',caption:'בקשת ספק לבדיקה',supplier_name:'עסק בדיקה',instagram:true,tiktok:false,status:'requested',consent_at:new Date().toISOString()}
  await context.route('**/rest/v1/rpc/**',async route=>{
   const req=route.request();const fn=new URL(req.url()).pathname.split('/').pop();const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST,OPTIONS'}
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
   let data=null
   if(fn==='supplier_trial_offer')data={version:'premium-trial-v2',days:30,monthly_price_ils:'50.00',basic_version:'supplier-launch-v2',basic_monthly_ils:'10.00',basic_trial_days:30,basic_limit:50,basic_remaining:7,billing:false}
   if(fn==='supplier_social_offer'||fn==='supplier_content_offer')data=true
   if(fn==='supplier_content_mine')data=posts
   if(fn==='supplier_content_public')data=posts.filter(x=>x.status==='approved').map(({status,...rest})=>rest)
   if(fn==='supplier_public_get')data=card
   if(fn==='supplier_admin_list')data=[card]
   if(fn==='supplier_admin_set_status'){const p=req.postDataJSON();assert.equal(p.p_revision,card.review_revision);card.status=p.p_status;statusUpdates++;data={status:card.status,is_public:true,review_revision:card.review_revision}}
   if(fn==='supplier_content_admin_list')data=posts.map(x=>({...x,supplier_name:'ספק בדיקה'}))
   if(fn==='supplier_content_admin_decide'){decisions++;posts[0].status='approved';data=posts[0]}
   if(fn==='supplier_social_admin_list')data=[adminSocial]
   if(fn==='supplier_social_admin_decide'){socialDecisions++;adminSocial.status='approved';data=adminSocial}
   if(fn==='supplier_content_submit'){postCount++;const p=req.postDataJSON();data={id:'test-post',kind:p.p_kind,body:p.p_body,status:'pending',created_at:new Date().toISOString()};posts=[data]}
   if(fn==='supplier_basic_summary')data={started_at:card.basic_access.started_at,ends_at:card.basic_access.ends_at,through:card.basic_access.ends_at,expired:card.basic_access.state==='payment_required',totals:{views:4,whatsapp:1,phone:1,links:0}}
   if(fn==='supplier_trial_summary')data={started_at:card.premium_trial.started_at,ends_at:card.premium_trial.ends_at,through:card.premium_trial.state==='used'?card.premium_trial.ends_at:new Date().toISOString(),expired:card.premium_trial.state==='used',totals:{views:7,whatsapp:2,phone:1,links:0}}
   if(fn==='supplier_premium_stats'){const d=req.postDataJSON().p_days;data={days:d,from:'2026-12-19',to:'2026-12-25',series:Array.from({length:d},(_,i)=>({day:'d'+i,views:i,whatsapp:0,phone:0,links:0})),totals:{views:8,whatsapp:3,phone:2,links:1}}}
   if(fn==='supplier_mine')data=newSignup?[]:[card]
   if(fn==='supplier_save'){const p=req.postDataJSON().p;assert.equal(p.basic_terms_version,'supplier-launch-v2');newSaved++;newSignup=false;card.status='pending';card.basic_access={state:'reserved',is_public:false};card.premium_trial={state:'pending_approval'};data=card}
   if(fn==='supplier_start_trial'){starts++;card.plan='page';card.premium_trial={state:'active',started_at:new Date().toISOString(),ends_at:new Date(Date.now()+30*864e5).toISOString(),billing:false};data=card.premium_trial}
   if(fn==='supplier_social_mine')data=items
   if(fn==='supplier_social_submit'){subs++;const p=req.postDataJSON();assert.equal(p.p_consent_version,'social-2026-12-v1');assert.equal(p.p_instagram,true);assert.equal(p.p_tiktok,false);data={id:'test-request',kind:'intro',caption:p.p_caption,instagram:true,tiktok:false,status:'requested'};items=[data]}
   if(fn==='supplier_social_withdraw'){withdrawals++;items[0].status='withdrawn';data=items[0]}
   await route.fulfill({json:data,headers})
  })
  await context.route(url=>/^https?:/.test(url.protocol)&&url.origin!==new URL(base).origin,async r=>r.request().url().includes('/rest/v1/rpc/')?r.fallback():r.abort())
  const page=await context.newPage();await page.goto(base+'/suppliers/me',{waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:'הפעלת ניסיון חינם'}).waitFor({timeout:30000})
  assert.equal(await page.getByRole('button',{name:'הפעלת ניסיון חינם'}).isDisabled(),true)
  await page.getByLabel('אני בוחר/ת להפעיל 30 ימי ניסיון חינם. אין אמצעי תשלום ואין חיוב בסיום.').check()
  await page.getByRole('button',{name:'הפעלת ניסיון חינם'}).click()
  await page.getByRole('heading',{name:'⭐ ניסיון הפרימיום פעיל'}).waitFor();assert.equal(starts,1)
  await page.getByRole('heading',{name:'📈 ניתוח חשיפה לפרימיום'}).waitFor();await page.getByRole('button',{name:'7 ימים',exact:true}).click();await page.getByText('הנתונים בטבלה',{exact:true}).waitFor()
  const editor=page.getByRole('heading',{name:'✍️ פוסטים ועדכונים לעמוד העסק'}).locator('..');await editor.getByLabel('טקסט').fill('הודעה חדשה ומקורית עבור העסק');await editor.getByLabel(/אני בן\/בת 18 ומעלה/).check();await editor.getByRole('button',{name:'שליחה לבדיקה'}).click();await editor.getByText('נשלח לבדיקה. עדיין לא פורסם.').waitFor();assert.equal(postCount,1)
  await page.getByRole('button',{name:'👀 תצוגה מקדימה של הדף'}).waitFor()
  await page.getByRole('button',{name:'צבע #0f766e'}).click();await page.getByRole('button',{name:'👀 תצוגה מקדימה של הדף'}).click();await page.getByRole('dialog',{name:'תצוגה מקדימה'}).waitFor();assert.equal(await page.locator('[data-page-accent=\"#0f766e\"]').count(),1);await page.getByRole('button',{name:'סגירה',exact:true}).click()
  await page.getByLabel('מה כדאי לספר על העסק?').fill('שירות מקורי לילדים והורים, נוסח בדיקה בלבד')
  await page.getByLabel('Instagram',{exact:true}).check()
  assert.equal(await page.getByRole('button',{name:'שליחה לאישור פרסום'}).isDisabled(),true)
  await page.getByLabel(/אני בעל\/ת הזכויות/).check()
  await page.getByRole('button',{name:'שליחה לאישור פרסום'}).click();await page.getByText('בקשה אחת כבר בטיפול.').waitFor();assert.equal(subs,1)
  await page.getByRole('button',{name:'ביטול הסכמה לפרסום נוסף'}).click();await page.getByText('היכרות · ההסכמה בוטלה').waitFor();assert.equal(withdrawals,1)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,'horizontal overflow at '+width)
  assert.match(await page.getByText('לחיצות לוואטסאפ',{exact:false}).first().innerText(),/לחיצות לוואטסאפ/)
  await page.goto(base+'/suppliers/test-vendor');await page.getByRole('heading',{name:'עדכונים וביקורות'}).waitFor();assert.equal(await page.getByRole('article').getByText('הודעה חדשה ומקורית עבור העסק',{exact:true}).count(),0)
  card.status='pending';card.has_live_snapshot=true;card.review_revision='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';await page.goto(base+'/suppliers/me');await page.getByText('השינויים ממתינים לבדיקה',{exact:true}).waitFor();await page.getByRole('link',{name:'לצפייה בדף שלי ←'}).waitFor();assert.match(await page.getByText('הגרסה המאושרת הקודמת עדיין מוצגת בקישור שלכם כל עוד זכאות המסלול פעילה. השינויים יופיעו רק אחרי אישור.',{exact:true}).innerText(),/הגרסה המאושרת/);await page.goto(base+'/__test/admin-suppliers');await page.getByRole('button',{name:'✅ אישור כרטיס',exact:true}).click();await page.getByRole('button',{name:'🙈 הסתרה',exact:true}).waitFor();assert.equal(statusUpdates,1);await page.getByRole('heading',{name:'תור פרסום ספקים ברשתות'}).waitFor();await page.getByRole('button',{name:'אישור לתור',exact:true}).click();await page.getByText('תיעוד ידני של פרסום שכבר בוצע ואומת, לא כפתור פרסום:').waitFor();assert.equal(socialDecisions,1);await page.getByRole('heading',{name:'בדיקת פוסטים, תגובות וביקורות ספקים'}).waitFor();await page.getByRole('button',{name:'אישור',exact:true}).click();await page.getByRole('button',{name:'הסתרה',exact:true}).waitFor();assert.equal(decisions,1);await page.goto(base+'/suppliers/test-vendor');await page.getByRole('article').getByText('הודעה חדשה ומקורית עבור העסק',{exact:true}).waitFor();
  card.plan='card';card.premium_trial.state='used';card.basic_access.state='payment_required';card.basic_access.is_public=false;await page.goto(base+'/suppliers/me');const receipt=page.getByRole('heading',{name:'סיכום תקופת הניסיון'}).locator('..');await receipt.getByText('סיכום סופי',{exact:false}).waitFor();assert.match(await receipt.innerText(),/לחיצות וואטסאפ/);assert.equal(await page.getByRole('heading',{name:'📈 ניתוח חשיפה לפרימיום'}).count(),0);await page.getByRole('button',{name:'בקשת המשך פרימיום'}).waitFor();await page.getByRole('button',{name:'בקשת הפעלת בסיסי ב־10 ₪'}).waitFor();await page.getByRole('heading',{name:'סיכום ניסיון בסיסי'}).waitFor();assert.equal(await page.getByRole('link',{name:'לצפייה בדף שלי ←'}).count(),0);
  if(width===320){newSignup=true;await page.goto(base+'/suppliers/me');await page.getByRole('heading',{name:'✨ יצירת הכרטיס שלך'}).waitFor();const save=page.getByRole('button',{name:'שמירת כרטיס ספק לבדיקה'});assert.equal(await save.isDisabled(),true);await page.getByLabel('שם העסק *',{exact:true}).fill('ספק חדש לבדיקה');await page.getByLabel(/אני מאשר\/ת: בסיסי 10/).check();await save.click();await page.getByText('שמור לכם מקום בחודש החינם.',{exact:false}).waitFor();assert.equal(newSaved,1)}
  console.log(`${width}px: trial consent, activation, dashboard, moderated post, page preview, social consent and withdrawal, admin moderation, public visibility, pending live snapshot, moderated card approval, expired trial receipt, no account overflow`);await context.close()
 }
} finally {await browser.close()}
