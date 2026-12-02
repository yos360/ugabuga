// Shared by the per-grade reading-comprehension tests (readingTestsGrade4.js, readingTestsGrade5.js).
export const DIMS = ['איתור מידע', 'פרשנות והיסק', 'הערכה וביקורת']

export const testById = (tests, id) => tests.find(t => t.id === id) || tests[0]
export const testQuestions = t => t.texts.flatMap(x => x.q)
export const dimPoints = t => DIMS.map(d => testQuestions(t).filter(q => q.dim === d).reduce((s, q) => s + q.pts, 0))

// Score bands for the teacher's summary (not an official scale).
export const BANDS = [
  { min: 90, label: 'שליטה טובה מאוד', note: 'אפשר לעבור לקטעים ארוכים יותר ולשאלות הערכה מורכבות.' },
  { min: 75, label: 'שליטה טובה', note: 'כדאי לחזק את הממד שבו אבדו הכי הרבה נקודות.' },
  { min: 55, label: 'שליטה חלקית', note: 'מתרגלים תשובה מלאה לשאלה פתוחה: טענה, ראיה מהקטע והסבר.' },
  { min: 0, label: 'נדרש חיזוק', note: 'חוזרים לקטעים קצרים יותר, קוראים יחד ומסמנים בקטע איפה כתובה התשובה.' },
]
