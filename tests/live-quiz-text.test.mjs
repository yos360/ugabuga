import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { liveQuestionProblem } from '../src/utils/liveQuizDb.js'
import { MAX_QUESTIONS, missed, packQuiz, readQuestions, unpackQuiz } from '../src/utils/liveQuizText.js'

const right = x => x.options[x.correct]

test('a table from a spreadsheet: question, right answer, wrong answers', () => {
  const got = readQuestions('שאלה\tתשובה נכונה\tשגויה\tשגויה\nמהי בירת צרפת?\tפריז\tליון\tניס\nכמה זה 2+2?\t4\t3\t5\t6\nבלי תשובות')
  assert.equal(got.kind, 'table'); assert.equal(got.skipped, 1)
  assert.deepEqual(got.questions.map(right), ['פריז', '4']); assert.deepEqual(got.questions.map(x => x.options.length), [3, 4])
  assert.equal(liveQuestionProblem(got.questions), '')
  const numbered = readQuestions('שאלה,תשובה 1,תשובה 2,תשובה 3,תשובה 4,זמן,תשובה נכונה\nאיזה צבע?,אדום,כחול,ירוק,,20,2\nמי?,דן,גד,,,20,גד')
  assert.deepEqual(numbered.questions.map(right), ['כחול', 'גד'])
})
test('a cell with quotes, a comma or a line break stays one cell, and a gershayim word is no quote', () => {
  const got = readQuestions('"מי אמר ""שלום"", ומתי?"\tדן\tגד\nמה זה צה"ל?\tצבא\tעיר\n"שתי\nשורות"\tכן\tלא')
  assert.deepEqual(got.questions.map(x => x.q), ['מי אמר "שלום", ומתי?', 'מה זה צה"ל?', 'שתי שורות'])
})
test('two columns become a quiz, with wrong answers from the other lines', () => {
  const got = readQuestions('dog\tכלב\ncat\tחתול\nbird\tציפור\nfish\tדג\ncow\tפרה')
  assert.equal(got.kind, 'pairs'); assert.deepEqual(got.questions.map(right), ['כלב', 'חתול', 'ציפור', 'דג', 'פרה'])
  for (const x of got.questions) assert.equal(new Set(x.options).size, 4)
})
test('text from a document: letters, a star or a line with the answer, with or without empty lines', () => {
  const a = readQuestions('1. ב-1948 קרה דבר חשוב. מה?\n\nא. הקמת המדינה *\n\nב. מבצע סיני\n\n2. מה בירת יוון?\nא. רומא\n*ב. אתונה\nג. סופיה\n3) מה גדול יותר?\nא) 3\nב) 7\nתשובה: ב')
  assert.equal(a.kind, 'text')
  assert.deepEqual(a.questions.map(x => x.q), ['ב-1948 קרה דבר חשוב. מה?', 'מה בירת יוון?', 'מה גדול יותר?'])
  assert.deepEqual(a.questions.map(right), ['הקמת המדינה', 'אתונה', '7'])
  const b = readQuestions('כמה ימים בשבוע?\n7*\n6\n\nכמה חודשים בשנה?\n10\n12')
  assert.deepEqual(b.questions.map(x => x.correct), [0, null])
})
test('the right answer is never lost, and a room never gets more than it holds', () => {
  const got = readQuestions('מה?\nא. 1\nב. 2\nג. 3\nד. 4\n*ה. 5')
  assert.equal(right(got.questions[0]), '5'); assert.equal(got.questions[0].options.length, 4)
  const many = readQuestions(Array.from({ length: 60 }, (_, i) => `שאלה ${i}\tכן\tלא`).join('\n'))
  assert.equal(many.questions.length, MAX_QUESTIONS); assert.equal(many.skipped, 10)
  assert.deepEqual(readQuestions('  ').questions, []); assert.deepEqual(readQuestions('סתם משפט').questions, [])
})
test('a quiz travels inside a link and comes back whole; a broken link opens nothing', async () => {
  const quiz = { title: 'בירות', seconds: 30, questions: [{ q: 'בירת צרפת?', options: ['פריז', 'ניס'], correct: 0 }] }
  const code = await packQuiz(quiz)
  assert.match(code, /^[\w-]+$/); assert.deepEqual(await unpackQuiz(code), quiz)
  assert.equal(await unpackQuiz(code.slice(0, -6)), null); assert.equal(await unpackQuiz('1abc'), null)
})
test('what to go over again: under half, the hardest first', () => {
  const rows = [{ i: 0, answered: 10, right: 9 }, { i: 1, answered: 10, right: 4 }, { i: 2, answered: 10, right: 1 }, { i: 3, answered: 0, right: 0 }, { i: 4, answered: 10, right: 5 }]
  assert.deepEqual(missed(rows).map(r => r.i), [2, 1])
})
test('the page explains the game and its limits in words', () => {
  const guide = readFileSync(new URL('../src/pages/live/LiveGuide.jsx', import.meta.url), 'utf8')
  for (const word of ['עד 100 בחדר אחד', 'נמחק אחרי שבוע', '500 עד 1,000']) assert.ok(guide.includes(word), word)
})
