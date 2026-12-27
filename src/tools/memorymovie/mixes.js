// The easy maker (owner and four AI reviews, 26.12.2026): one choice, and everything fits together. Each mix is three to five
// templates that look good in one movie, with an opening, an ending, letters, a pace, a song and a style for the words of the song.
export const MIXES = [
  { id: 'warm', name: 'חמים', line: 'נורות בגינה ותמונות על השולחן', img: 'd-garden', design: 'gala', mix: ['rope', 'table', 'wall'], opening: 'memories', ending: 'heart', font: 'KtavYad', pace: 'normal', song: 'il-moving', words: 'gold' },
  { id: 'party', name: 'מסיבה', line: 'ניאון, צבע וקצב מהיר', img: 'd-carousel', design: 'gala', mix: ['carousel', 'film', 'rope'], opening: 'tunnel', ending: 'heart', font: 'Karantina', pace: 'quick', song: 'il-dance', words: 'jump' },
  { id: 'elegant', name: 'אלגנטי', line: 'מסגרות זהב, איטי וקלאסי', img: 'd-hall', design: 'gala', mix: ['hall', 'black', 'cinema'], opening: 'planet', ending: 'heart', font: 'Frank Ruhl Libre', pace: 'normal', song: 'il-ballad', words: 'gold' },
  { id: 'memory', name: 'לזכר', line: 'אור נרות, שקט ורך', img: 'd-memory', design: 'memory', mix: ['rope', 'wall', 'cinema'], opening: 'candle', ending: 'candle', font: 'Bellefair', pace: 'slow', song: 'il-sad', words: 'calm' },
  { id: 'album', name: 'אלבום', line: 'נקי ובהיר, כמו ספר מודפס', img: 'd-white', design: 'gala', mix: ['white', 'table'], opening: 'book', ending: 'heart', font: 'KtavYad', pace: 'normal', song: 'il-moving', words: 'letter' },
  { id: 'class', name: 'בית ספר', line: 'לוח וגירים, צבעים ונייר דבק', img: 'd-chalk', design: 'chalk', mix: ['chalk', 'crayon'], opening: 'simple', ending: 'heart', font: 'Amatic SC', pace: 'normal', song: 'il-deephouse', words: 'chalk' },
]
export const mixById = id => MIXES.find(x => x.id === id) || MIXES[0]
// For "Mix my own": every template, one to five of them.
export const PARTS = [['rope', 'נורות בגינה', 'd-garden'], ['table', 'שולחן זיכרונות', 'd-table'], ['wall', 'גלריה משפחתית', 'd-wall'], ['hall', 'אולם הזהב', 'd-hall'], ['carousel', 'קרוסלת ניאון', 'd-carousel'], ['film', 'קולנוע ישן', 'd-film'], ['white', 'לבן קלאסי', 'd-white'], ['black', 'שחור וזהב', 'd-black'], ['cinema', 'גדול ואיטי', 'd-cinema'], ['chalk', 'לוח וגיר', 'd-chalk'], ['crayon', 'צבעי פנדה', 'd-crayon']]
export const MOST = 5
// What people tell us at the start: the look, the first words of the movie, and the song.
export const OCCASIONS = [
  ['birthday', 'יום הולדת', 'warm', 'יום הולדת שמח', 'אוהבים אותך', 'il-dance'], ['mitzvah', 'בר ובת מצווה', 'party', 'מזל טוב!', 'אוהבים ומתרגשים איתך', 'il-hasidic'], ['wedding', 'חתונה', 'elegant', 'החתונה שלנו', 'באהבה גדולה', 'il-ballad'], ['anniversary', 'יום נישואים', 'elegant', 'יום נישואים שמח', 'ועוד הרבה שנים יחד', 'il-ballad'],
  ['memory', 'לזכר', 'memory', 'לזכר מי שאהבנו', 'לנצח בלב שלנו', 'il-sad'], ['family', 'משפחה', 'warm', 'הזיכרונות שלנו', 'באהבה', 'il-moving'], ['class', 'סוף שנה בכיתה', 'class', 'הכיתה שלנו', 'להתראות בשנה הבאה', 'il-deephouse'], ['party', 'מסיבה', 'party', 'איזה ערב!', 'עד הפעם הבאה', 'il-trance'], ['baby', 'תינוק', 'album', 'הקטנים שלנו', 'בכל האהבה', 'il-ambient'],
]
