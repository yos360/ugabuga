// Line breaks for Hebrew text drawn in SVG: widths of the Heebo letters in em (vowel points take no room).
const EM = {"א": 0.64, "ב": 0.53, "ג": 0.39, "ד": 0.52, "ה": 0.59, "ו": 0.29, "ז": 0.35, "ח": 0.61, "ט": 0.62, "י": 0.3, "כ": 0.54, "ל": 0.51, "מ": 0.63, "נ": 0.36, "ס": 0.64, "ע": 0.58, "פ": 0.63, "צ": 0.55, "ק": 0.62, "ר": 0.49, "ש": 0.79, "ת": 0.62, "ך": 0.5, "ם": 0.64, "ן": 0.29, "ף": 0.59, "ץ": 0.54, "0": 0.56, "1": 0.56, "2": 0.56, "3": 0.56, "4": 0.56, "5": 0.56, "6": 0.56, "7": 0.56, "8": 0.56, "9": 0.56, " ": 0.25, ".": 0.26, ",": 0.2, ":": 0.24, ";": 0.21, "?": 0.47, "!": 0.26, "-": 0.28, "–": 0.66, "(": 0.34, ")": 0.35, "׳": 0.17, "״": 0.33, "\"": 0.32, "'": 0.17}
export const widthOf = (text, size) => [...text].reduce((n, c) => n + (/[\u0591-\u05c7]/.test(c) ? 0 : EM[c] ?? 0.6), 0) * size
export function wrap(text, max, size) {
  const out = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && widthOf(next, size) > max * 0.97) { out.push(line); line = word } else line = next
  }
  return [...out, line]
}
