const groups = [
  [
    "hands-on",
    "עבודה מעשית",
    [
      "להרכיב מדף יציב מחלקים מוכנים.",
      "לתקן ידית רופפת בעזרת כלי עבודה.",
      "להתקין ציוד כדי שיהיה נוח ובטוח לשימוש.",
      "לגדל צמחים ולהתאים את הטיפול בהם לעונה.",
      "לבנות דגם קטן מעץ, מחימר או מחומר אחר.",
      "להפעיל ציוד שהופך חומר גלם למוצר מוגמר."
    ]
  ],
  [
    "investigation",
    "חקירה וניתוח",
    [
      "לברר למה אותו תהליך נותן תוצאות שונות בימים שונים.",
      "להשוות בין שני הסברים ולחפש ראיה שתעזור להכריע ביניהם.",
      "לעבור על אוסף נתונים ולחפש בו דפוס שלא שמו לב אליו.",
      "לתכנן ניסוי קטן כדי לבדוק אם שינוי באמת עוזר.",
      "לגלות מה גרם לתוצאה מפתיעה.",
      "ללמוד נושא לא מוכר עד שאפשר להסביר איך הוא עובד."
    ]
  ],
  [
    "creativity",
    "יצירה",
    [
      "להציע כמה כיוונים חזותיים שונים לפרויקט חדש.",
      "לכתוב סיפור קצר שהופך מקום שגרתי למפתיע.",
      "להמציא שימושים חדשים לחפץ יומיומי.",
      "להפוך רעיון ראשוני למסר חזותי או כתוב שנשאר בזיכרון.",
      "לבחור צלילים ותמונות שיוצרים אווירה מיוחדת בסרטון קצר.",
      "לנסות כמה דרכים לבטא אותו רעיון לפני בחירת הכיוון."
    ]
  ],
  [
    "helping",
    "עזרה והדרכה",
    [
      "להסביר מיומנות מורכבת למי שרק מתחיל ללמוד אותה, בלי לחץ.",
      "להקשיב למי שנתקל בקושי ולעזור לחשוב על אפשרויות.",
      "להתאים פעילות כך שגם מי שזקוק להתאמות יוכל להשתתף.",
      "לתת משוב עם הצעה מעשית שאפשר ליישם מיד.",
      "לעזור למי שחדש במקום להבין איך משתמשים בשירות.",
      "לתרגל משימה עם מי שלומד אותה, עד שאפשר לבצע אותה לבד."
    ]
  ],
  [
    "leadership",
    "הובלה והשפעה",
    [
      "לעזור לצוות לבחור כיוון כשיש כמה תוכניות מתחרות.",
      "להציג הצעה ולהסביר למה כדאי לבחור בה לקהל שעוד מתלבט.",
      "לגבש הסכמה בין קבוצות שיש להן סדרי עדיפויות שונים.",
      "לקבל אחריות להחלטה של צוות כשזמן ההחלטה קצר.",
      "לגייס את הצוות מחדש לפרויקט שנתקע.",
      "להחליט איך צוות יתקדם כשהתוכנית המקורית כבר לא מתאימה."
    ]
  ],
  [
    "organization",
    "סדר וארגון",
    [
      "לסדר מסמכים בשיטה שמקלה על אחרים למצוא אותם.",
      "לעדכן לוח זמנים כשהמועדים משתנים.",
      "לעבור על רשימת הזמנות ולאתר פרטים חסרים או סותרים.",
      "להכין רשימת בדיקה שמקלה להעביר משימה קבועה למישהו אחר.",
      "להשוות בין שני רישומים שאמורים להיות זהים ולברר מה לא תואם.",
      "לעקוב אחר מלאי כדי לדעת מה זמין ומה צריך להזמין."
    ]
  ]
];


export const THEMES = Object.freeze(groups.map(([id, label, questions]) =>
  Object.freeze({ id, label, questions: Object.freeze(questions) })));
export const ITEMS = Object.freeze(Array.from({ length: 6 }, (_, index) =>
  THEMES.map(({ id, questions }) => Object.freeze({ id: id + '-' + (index + 1), theme: id, text: questions[index] }))
).flat());

const isIntegerArray = (value, size, max) => Array.isArray(value) && value.length === size &&
  [...value].every(number => Number.isInteger(number) && number >= 0 && number <= max);

export function scoreResponses(answers) {
  if (!isIntegerArray(answers, ITEMS.length, 4)) return null;
  const totals = Array(THEMES.length).fill(0);
  answers.forEach((answer, index) => { totals[index % THEMES.length] += answer; });
  return totals;
}

// Equal scores are equally strong; the standard theme order breaks display ties only.
export function rankThemes(totals) {
  if (!isIntegerArray(totals, THEMES.length, 24)) return null;
  return THEMES.map((theme, index) => ({ ...theme, score: totals[index] }))
    .sort((a, b) => b.score - a.score);
}
