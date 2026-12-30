// Curated evergreen issues. At most three links; no advertising by default.
// Offers must be reviewed here before publishing. Never generate or send a campaign from visitor text.
export const WEEKLY_MAIL = [
  [{ title: 'משחקים לזמן משפחתי', path: '/games' }, { title: 'דפי צביעה לבחירה', path: '/printables/coloring' }, { title: 'פעילויות לשבת', path: '/shabbat-activities' }],
  [{ title: 'רעיונות למסיבת יום הולדת', path: '/birthday' }, { title: 'מתכונים לשבת', path: '/recipes/shabbat' }, { title: 'משחקים לכל המשפחה', path: '/games' }],
  [{ title: 'חידות לחשיבה משותפת', path: '/riddles/topics' }, { title: 'דפים להדפסה', path: '/printables' }, { title: 'פרשת השבוע לילדים', path: '/parasha' }],
  [{ title: 'משחקי קופסה להדפסה', path: '/board-games' }, { title: 'רעיונות ופעילויות לחגים', path: '/holidays' }, { title: 'זמן יצירה וצביעה', path: '/printables/coloring' }],
]
export const MAIL_OFFERS = [] // { title, path }; only sent to marketing opt-ins, within the same weekly email.

// The weekly mail to the consented teachers' list (teacher_signups, /teachers/join): the newest things on the site.
// On since 30.12.2026 19:11 (owner: "שהמייל יצא ביום חמישי"). Before that day nothing was ever sent to this list.
export const TEACHER_WEEKLY_ON = true
