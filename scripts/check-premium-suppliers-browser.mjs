// Run against a local Vite instance; HTTP responses are synthetic and no live writes occur.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base = process.env.SUPPLIER_TEST_URL || 'http://127.0.0.1:4394'
const browser = await chromium.launch({executablePath: process.env.SUPPLIER_TEST_BROWSER || undefined, headless:true})
const suppliers = [
  {id:'1', name:'אלוף המצגות', slug:'s-7ee7cbae', category:'video',area:'כל הארץ',plan:'page', whatsapp:'0507772930', phone:'0507772930', website:'https://alufamazagot.com/', founder:true},
  {id:'2', name:'פרופטה צילום', slug:'profeta-photography',category:'photo',area:'שרון',plan:'page',whatsapp:'0502151011',website:'https://profetaphotographer.com/',founder:true},
]
try {
  for (const width of [320,390,1280]) {
    const context = await browser.newContext({ viewport:{width,height:850}})
    await context.route('**/rest/v1/rpc/**', async (route) => {
      const req = route.request()
      const name = new URL(req.url()).pathname.split('/').pop()
      const slug = req.method() === 'POST' ? req.postDataJSON()?.p_slug : null
      const t = suppliers.find(s=>s.slug===slug)
      const result = name === 'supplier_public_get' ? t || null : name === 'suppliers_public_list' ? suppliers : name==='supplier_trial_offer'?{version:'premium-trial-v2',days:30,monthly_price_ils:'50.00',basic_version:'supplier-launch-v2',basic_monthly_ils:'10.00',basic_trial_days:30,basic_limit:50,basic_remaining:2,billing:false}:null
      await route.fulfill({ json:result, headers:{'access-control-allow-origin':'*'} })
    })
    await context.route(url => /^https?:/.test(url.protocol) && url.origin !== new URL(base).origin, async r => {
      if(r.request().url().includes('/rest/v1/rpc/')) return r.fallback()
      return r.abort()
    })
    const page=await context.newPage()
    for (const s of suppliers) {
      await page.goto(base+'/suppliers/'+s.slug)
      const title = page.getByRole('heading',{name:s.name,exact:true})
      await title.waitFor()
      assert.equal(await page.getByRole('heading',{level:1}).count(),1)
      await page.locator(s.category === 'photo' ? '.profeta-hero a[href="#portfolio"]' : 'article header a[href="#portfolio"]').click()
      assert.equal(new URL(page.url()).hash,'#portfolio')
      assert.equal(await page.locator('#portfolio a[href^="https:"]').count(), s.category === 'photo' ? 7 : 3)
      const q=page.locator('#faq summary').first()
      await q.click()
      assert.equal(await page.locator('#faq details[open]').count(),1)
      assert.ok(await page.locator('#contact a[href^="https://wa.me/"]').count())
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth+1),'horizontal overflow '+width+' '+s.slug)
    }
    await page.goto(base+'/suppliers')
    for (const s of suppliers) await page.locator('#premium-examples a[href="/suppliers/'+s.slug+'"]').waitFor()
    await page.getByText('חודש ניסיון חינם (30 יום)',{exact:true}).waitFor(); assert.match(await page.locator('#premium-examples').locator('..').innerText(),/50 ₪/)
    assert.match(await page.locator('#premium-examples').locator('..').innerText(),/10 ₪/)
    assert.match(await page.locator('#premium-examples').locator('..').innerText(),/חיוב אוטומטי/)
    const a=suppliers[0]; a.plan='card'
    await page.goto(base+'/suppliers/'+a.slug)
    await page.getByRole('heading',{name:a.name,exact:true}).waitFor()
    assert.equal(await page.locator('#portfolio').count(),0)
    a.plan='page'
    await page.goto(base+'/suppliers/this-is-not-a-real-profile')
    await page.getByRole('heading',{name:'הספק לא נמצא',exact:true}).waitFor()
    console.log(width+'px: two showcases, nav, FAQ, contact, prices, free fallback, not-found')
    await context.close()
  }
} finally { await browser.close() }
