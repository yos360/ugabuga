// Tutorial: the free library (/books). Labels are the real ones from src/pages/books/Books.jsx and Sheet.jsx.
import { clickOn, ring, scrollTo, installOverlay } from '../overlay.mjs'
const N = n => `⁦${n}⁩`

export default {
  slug: 'books',
  path: '/books',
  fullUrl: 'ugabuga.co.il/books',
  card: { title: 'איך קוראים ספרים חינם<br>ומדפיסים דפי עבודה בעוגה בוגה', sub: 'ספרים קלאסיים בלי זכויות יוצרים, עם דף עבודה לכל סיפור' },
  endLine: 'קוראים, מקשיבים ומדפיסים — ספר שלם או דף עבודה אחד',
  endWhere: 'באתר: ספרייה ← ספרים לקריאה חינם',
  zoom: 1.5,
  async steps(page, h) {
    const wait = ms => page.waitForTimeout(ms)
    const dbg = async n => { if (process.env.DEBUG) await page.screenshot({ path: `/tmp/books-${n}.png` }) }
    const goTo = async (sel, off = 120, ms = 900) => scrollTo(page, await page.locator(sel).first().evaluate((el, off) => scrollY + el.getBoundingClientRect().top - off, off), ms)
    await page.evaluate(() => localStorage.clear())
    const quiet = () => page.addStyleTag({ content: '.buga-ad,rate-us{display:none!important}' })
    await quiet()

    h.mark(); await h.caption(page, 1, 'פותחים את הספרייה — ספרים קלאסיים לקריאה, בלי הרשמה'); await wait(3800); await dbg(1)

    h.mark(); await h.caption(page, 2, 'מסננים לפי גיל, ומחפשים סופר או שם של ספר')
    await clickOn(page, page.getByRole('button', { name: 'יסודי', exact: true })); await wait(1500)
    const q = page.getByRole('searchbox')
    await clickOn(page, q); await q.pressSequentially('אנדרסן', { delay: 190 }); await wait(900); await scrollTo(page, 260, 900); await wait(2600); await dbg(2)

    h.mark(); await h.caption(page, 3, 'לוחצים על הספר שבחרתם')
    await clickOn(page, page.getByRole('link', { name: /אגדות אנדרסן/ }).first(), { pad: 12 })
    await page.waitForSelector('.bk-text')
    if (!(await page.locator('#tut-cap').count())) { // the site does a full page load here: put the zoom and the overlay back
      await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}#root{zoom:1.5}' }); await installOverlay(page); await quiet()
    }
    await page.mouse.move(700, 500); await wait(2800); await dbg(3)

    h.mark(); await h.caption(page, 4, 'בוחרים סיפור מהרשימה וקוראים אותו ישר בדף')
    const sel = page.locator('select').first()
    await goTo('select', 200, 700); await ring(page, sel, 12); await wait(900)
    await sel.selectOption({ label: 'הזמיר' }); await page.evaluate(() => document.getElementById('tut-ring').classList.remove('on'))
    await wait(1200); await goTo('.bk-text > p', 300, 1100); await wait(3200); await dbg(4)

    h.mark(); await h.caption(page, 5, 'צריך אותיות גדולות? לוחצים, והטקסט גדל')
    const big = page.getByRole('button', { name: /אותיות גדולות/ })
    await goTo('.bk-text', 330, 600); await clickOn(page, big); await wait(1200); await goTo('.bk-text > p', 300, 900); await wait(3200); await dbg(5)

    h.mark(); await h.caption(page, 6, 'מתחת לכל סיפור יש דף עבודה, עם שאלות ותשובות')
    const det = page.locator('details.bk-sheet').first()
    await goTo('details.bk-sheet', 200, 1100); await clickOn(page, det.locator('summary'), { pad: 12 }); await wait(1200)
    await goTo('details.bk-sheet', 150, 900); await wait(3200); await dbg(6)
    await goTo('details.bk-sheet', -250, 1400); await wait(2600)

    h.mark(); await h.caption(page, 7, 'ומדפיסים: סיפור אחד, כל הספר או דף עבודה — עם דף תשובות למורה')
    await goTo('.bk-print', 100, 1000); await wait(600)
    await clickOn(page, page.getByRole('checkbox', { name: /דף תשובות/ }), { pad: 12 }); await wait(1400)
    const pr = page.getByRole('button', { name: /דף עבודה: הסיפור הזה/ })
    const bx = await ring(page, pr, 12); await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2, { steps: 28 }); await wait(4200); await dbg(7)
  },
}
