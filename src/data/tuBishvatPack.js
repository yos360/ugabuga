// The Tu BiShvat hub's ready pack: pick a class, tick what you want, print it all in one go. And the hub's own song.
// The song's words are ours; the tune is the old French folk round "Frère Jacques", which belongs to everyone.

export const PACK_PARTS = [
  { id: 'cover', emoji: '📗', label: 'שער עם השם', desc: 'ורשימת הדפים' },
  { id: 'grade', emoji: '✏️', label: 'דף עבודה לכיתה', desc: 'לפי השכבה שבחרתם' },
  { id: 'coloring', emoji: '🖍️', label: 'שני דפי צביעה', desc: 'השקדייה והעץ שלי' },
  { id: 'search', emoji: '🔎', label: 'תפזורת', desc: 'ברמה שמתאימה לכיתה' },
  { id: 'song', emoji: '🎵', label: 'שיר עם תנועות', desc: 'שלושה בתים, מנוקד' },
  { id: 'answers', emoji: '✅', label: 'דפי תשובות', desc: 'למורה או להורה' },
]
export const PACK_COLORING = ['almond', 'tree']

// Children in kindergarten do not read yet: they get the match-the-species page instead of a word search.
export const packSearch = slug => slug === 'kindergarten' ? null : slug === 'grade-1' ? 'easy' : slug === 'grade-2' || slug === 'grade-3' ? 'medium' : 'hard'
export const cleanPackName = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30)

export const SONG_TITLE = 'בואו נשתול'
// Each line is sung twice. `n` = how many notes (syllables) the line has in the tune.
export const SONG = [
  { move: 'חופרים בידיים גומה קטנה, משקים, ומנגבים טיפות מהאף.', lines: [{ t: 'בּוֹאוּ נִשְׁתֹּל', n: 4 }, { t: 'עֵץ קָטָן', n: 3 }, { t: 'נַשְׁקֶה אוֹתוֹ מַיִם', n: 6 }, { t: 'טִיף טַף טַף', n: 3 }] },
  { move: 'מתכופפים כמו זרע, קמים לאט, ופותחים ידיים כמו פרח שדבורה באה אליו.', lines: [{ t: 'מָה צוֹמֵחַ', n: 4 }, { t: 'שְׁקֵדִיָּה', n: 3 }, { t: 'לְבָנָה וּוְרֻדָּה', n: 6 }, { t: 'זוּם זוּם זוּם', n: 3 }] },
  { move: 'מרימים יד, קוטפים פרי דמיוני ומלטפים את הבטן.', lines: [{ t: 'מִי רוֹצֶה פְּרִי', n: 4 }, { t: 'גַּם אֲנִי', n: 3 }, { t: 'תָּמָר וְגַם צִמּוּק', n: 6 }, { t: 'נְיָם נְיָם נְיָם', n: 3 }] },
]
// [frequency, beats] for each of the four lines (C major).
const C = 261.63, D = 293.66, E = 329.63, F = 349.23, G = 392, A = 440, LOW_G = 196
export const TUNE = [
  [[C, 1], [D, 1], [E, 1], [C, 1]],
  [[E, 1], [F, 1], [G, 2]],
  [[G, .5], [A, .5], [G, .5], [F, .5], [E, 1], [C, 1]],
  [[C, 1], [LOW_G, 1], [C, 2]],
]
// Every note of the song with its start time in beats, and when each line starts.
export function songSchedule() {
  const notes = [], cues = []
  let at = 0
  SONG.forEach((v, verse) => v.lines.forEach((_, line) => {
    cues.push({ at, verse, line })
    for (let twice = 0; twice < 2; twice++) for (const [f, beats] of TUNE[line]) { notes.push({ f, beats, at }); at += beats }
  }))
  return { notes, cues, beats: at }
}
