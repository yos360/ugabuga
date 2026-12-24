// What an IQ score means on the usual scale (normal curve, mean 100, standard deviation 15).
const erf = x => {
  const t = 1 / (1 + 0.3275911 * Math.abs(x))
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return x < 0 ? -y : y
}
export const percentBelow = iq => 50 * (1 + erf((iq - 100) / 15 / Math.SQRT2))
export const oneIn = iq => Math.round(100 / (100 - percentBelow(iq)))
export const percentText = p => `${p < 10 || p > 90 ? p.toFixed(1) : Math.round(p)}%`
export const SCORE_ROWS = [
  ['130 ומעלה', 'גבוה מאוד', 130, 400], ['120–129', 'גבוה', 120, 130], ['110–119', 'מעל הממוצע', 110, 120], ['90–109', 'ממוצע', 90, 110],
  ['80–89', 'מתחת לממוצע', 80, 90], ['70–79', 'נמוך', 70, 80], ['פחות מ־70', 'נמוך מאוד', -200, 70],
].map(([range, label, from, to]) => ({ range, label, share: percentBelow(to) - percentBelow(from) }))
