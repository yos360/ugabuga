// Local browser QA only, no printing, external requests, or production writes.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base=process.env.BOOKLET_TEST_URL||'http://127.0.0.1:4396'
const browser=await chromium.launch({executablePath:process.env.BOOKLET_TEST_BROWSER||undefined,headless:true,args:['--no-sandbox']})
try {
 for(const width of [390,1280]){
   const context=await browser.newContext({viewport:{width,height:900}})
   await context.route(url=>/^https?:/.test(url.protocol)&&url.origin!==new URL(base).origin,r=>r.abort())
   const page=await context.newPage(),grade2='/booklets/tu-bishvat-grade-2'
   await page.goto(base+grade2,{waitUntil:'domcontentloaded'})
   await page.getByRole('heading',{level:1,name:'חוברת עבודה לט״ו בשבט לכיתה ב׳'}).waitFor()
   const nav=page.getByRole('navigation',{name:'חוברות באותו נושא לפי כיתה'});await nav.waitFor()
   assert.equal(await nav.getByRole('link').count(),7);assert.equal(await nav.getByRole('link',{name:'כיתה ב׳',exact:true}).getAttribute('aria-current'),'page')
   const cards=page.getByRole('heading',{name:'חוברות נוספות',exact:true}).locator('..').getByRole('link');assert.equal(await cards.count(),6)
   for(const href of await cards.evaluateAll(els=>els.map(el=>el.getAttribute('href'))))assert.match(href,/^\/booklets\/tu-bishvat-/)
   for(const [label,slug] of [['כיתה א׳','tu-bishvat-grade-1'],['כיתה ג׳','tu-bishvat-grade-3']]){
     await nav.getByRole('link',{name:label,exact:true}).click();await page.waitForURL('**/booklets/'+slug);await page.getByRole('heading',{level:1,name:new RegExp(label+'$')}).waitFor();await nav.getByRole('link',{name:'כיתה ב׳',exact:true}).click();await page.waitForURL('**'+grade2)
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile overflow')
   await page.getByRole('button',{name:'📘 לחוברת המלאה — הדפסה או PDF'}).click();const dialog=page.getByRole('dialog',{name:/תצוגה לפני הדפסה/});await dialog.waitFor();await page.waitForFunction(()=>document.querySelectorAll('.buga-print-dialog .buga-a4').length===16)
   const mode=dialog.locator('[data-booklet-mode]');assert.equal(await dialog.locator('.buga-a4:not(.buga-skip)').count(),16)
   await mode.selectOption('student');await page.waitForFunction(()=>document.querySelectorAll('.buga-print-dialog .buga-a4:not(.buga-skip)').length===15);assert.equal(await dialog.getByText('מדפיסים 15 מתוך 16 העמודים.').count(),1)
   await mode.selectOption('teacher');await page.waitForFunction(()=>document.querySelectorAll('.buga-print-dialog .buga-a4:not(.buga-skip)').length===1);assert.equal(await dialog.getByText('מדפיסים 1 מתוך 16 העמודים.').count(),1);assert.match(await dialog.locator('.buga-a4:not(.buga-skip)').innerText(),/דף תשובות/)
   await dialog.getByRole('button',{name:'סגירת תצוגת ההדפסה'}).click();await page.getByText('האם יש דף תשובות?',{exact:true}).click();assert.ok(await page.getByText(/לתפזורת ולכתיבה הפתוחה אין פתרון/).isVisible());console.log(`${width}px: six same-holiday links, seven grade choices, grade 1/3 return, print 16/15/1 and honest key FAQ`);await context.close()
 }
}finally{await browser.close()}
