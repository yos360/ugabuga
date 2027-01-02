// "פתוח לכולם" (owner, 2.1.2027 11:18, families at home: "תעשה את 1.2.3"): until the end of January 2027 three paid
// things are free for everyone: the five computer courses, "שכל חד" and the one-on-one lesson desk without a limit of students.
// A free pass is a "paid" order of 0 shekels (functions/api/open-pass.js), the same way as a gift of the board, so every
// page that opens for a buyer opens for it too, and it stays open after the date for whoever took it in time.
// The lesson desk has no order: functions/api/tutor.js keeps every teacher's pass open until the date.
// To end it early: move OPEN_UNTIL back. To go on: move it forward (and OPEN_DAY with it). Buyers are never touched.
export const OPEN_UNTIL = Date.UTC(2027, 0, 31, 22, 0) // the end of 31.1.2027, Israel time
export const OPEN_DAY = '31.1'
export const OPEN_PACKS = ['course_word', 'course_slides', 'course_canva', 'course_excel', 'course_python', 'brain']
export const OPEN_IDS = ['courses', 'brain', 'tutor']
export const openNow = (t = Date.now()) => t < OPEN_UNTIL
export const openPack = (pack, t) => openNow(t) && OPEN_PACKS.includes(pack)
