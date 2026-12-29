import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hateIn } from '../src/utils/cleanText.js'
test('the designer blocks hate, threats and curses, also when they are disguised', () => {
  for (const s of ['מוות לערבים', 'מ.ו.ו.ת', 'מ ו ו ת', 'הבוגדים', 'בוגדיםםםם', 'נָאצִים', 'לִרְצוֹחַ', 'Death to them', 'N-a-z-i', 'ולהרוג']) assert.ok(hateIn(s), s)
})
test('good and ordinary words stay possible', () => {
  for (const s of ['עם ישראל חי', 'ביחד', 'בלי שנאה', 'שלום לכולם', 'פלוגה ב׳', 'צוות טנק 3', 'נועה כהן\nאיתי לוי\nיעל מזרחי', 'חזק ואמץ', 'חוזרים הביתה בשלום', 'ימות המשיח', 'הכומתה על הראש, הגאווה בלב', 'שבט הרימון', 'תודה לחיילים שלנו', 'מתחברים, לא מתווכחים', 'Skill and love']) assert.ok(!hateIn(s), s)
})
