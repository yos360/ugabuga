// Tutorial: certificate maker (/tools/certificates). Labels are the real ones from src/certs/Award.jsx and src/certs/text.js.
import { clickOn, ring, scrollTo } from '../overlay.mjs'
const N = n => `⁦${n}⁩`

export default {
  slug: 'certificates',
  path: '/tools/certificates',
  fullUrl: 'ugabuga.co.il/tools/certificates',
  card: { title: 'איך מכינים תעודות<br>לכל הכיתה בעוגה בוגה', sub: `בוחרים תעודה, מדביקים שמות ומדפיסים — ${N(37)} תעודות מוכנות` },
  endLine: 'תעודות סיום, הצטיינות והוקרה — תעודה נפרדת לכל שם',
  endWhere: 'באתר: כלים ← מחולל תעודות',
  zoom: 1.5,
  async steps(page, h) {
    const wait = ms => page.waitForTimeout(ms)
    const show = async () => { await goTo('.ct-maker', 80, 900); await wait(2800) }
    const dbg = async n => { if (process.env.DEBUG) await page.screenshot({ path: `/tmp/cert-${n}.png` }) }
    const goTo = async (sel, off = 120, ms = 900) => scrollTo(page, await page.locator(sel).first().evaluate((el, off) => scrollY + el.getBoundingClientRect().top - off, off), ms)
    await page.evaluate(() => localStorage.clear())

    await goTo('.ct-maker', 90, 600); h.mark(); await h.caption(page, 1, 'פותחים את מחולל התעודות — בלי הרשמה'); await wait(3500); await dbg(1)
    h.mark(); await h.caption(page, 2, `בוחרים סוג תעודה: סיום, קורסים, הצטיינות, הוקרה, ספורט ועוד`)
    await clickOn(page, page.getByRole('tab', { name: 'הצטיינות' })); await wait(1500)
    await clickOn(page, page.getByRole('button', { name: 'אלופי הקריאה' })); await wait(2500); await dbg(2)

    h.mark(); await h.caption(page, 3, 'כותבים שמות — שם בכל שורה, ותעודה נפרדת לכל אחד')
    const names = page.locator('.ct-form textarea').first()
    await clickOn(page, names); await names.pressSequentially('נועה\nיונתן\nתמר', { delay: 170 }); await show(); await dbg(3)

    h.mark(); await h.caption(page, 4, `ממלאים את מה שבסוגריים — למשל ${N(12)} ספרים`)
    const gap = page.locator('.ct-gaps input').first()
    await clickOn(page, gap); await gap.pressSequentially('12', { delay: 200 }); await wait(900)
    await clickOn(page, page.locator('.ct-gaps button')); await show(); await dbg(4)

    h.mark(); await h.caption(page, 5, 'מוסיפים שם בית ספר וחותם — והתעודה מתעדכנת מיד')
    await goTo('.ct-two', 160, 700)
    const org = page.locator('.ct-two input').first()
    await clickOn(page, org); await org.pressSequentially('בית ספר לדוגמה', { delay: 110 }); await wait(900)
    const sign = page.getByPlaceholder('שם ותפקיד').first()
    await clickOn(page, sign); await sign.pressSequentially('מיכל, מחנכת', { delay: 110 }); await wait(600); await show(); await dbg(5)

    h.mark(); await h.caption(page, 6, 'בוחרים עיצוב וצבע, ואפשר גם לשנות כל מילה בתעודה')
    await clickOn(page, page.getByRole('button', { name: 'כוכבים', exact: true })); await wait(1500)
    await clickOn(page, page.getByRole('button', { name: 'סגול' })); await wait(800); await show(); await dbg(6)

    h.mark(); await h.caption(page, 7, `בסוף לוחצים "הדפסה או PDF" — יוצאות ${N(3)} תעודות, אחת לכל שם`)
    await goTo('.ct-maker', 80, 700); await wait(500)
    const pr = page.locator('.ct-go'); await pr.scrollIntoViewIfNeeded()
    const bx = await ring(page, pr, 14); await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2, { steps: 28 }); await wait(4500); await dbg(7)
  },
}
