// Accepts "1,080", " 26 ", "26.0" and "25%" as the same number.
export function parseAnswer(text) {
  const clean = String(text).replace(/[,\s%₪]/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(clean)) return null
  return Number(clean)
}
