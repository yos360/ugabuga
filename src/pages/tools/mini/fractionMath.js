// Exact fraction ↔ decimal helpers for /tools/fraction-to-decimal (BigInt, so long periods stay exact).
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a }

// 1/3 → { int: '0', fixed: '', period: '3' } ; 1/8 → { fixed: '125', period: '' }
export function fractionToDecimal(num, den, maxDigits = 200) {
  let n = BigInt(num), d = BigInt(den)
  if (d === 0n) return null
  const neg = (n < 0n) !== (d < 0n); n = n < 0n ? -n : n; d = d < 0n ? -d : d
  const int = n / d
  let r = n % d, digits = ''
  const seen = new Map()
  while (r && !seen.has(r) && digits.length < maxDigits) { seen.set(r, digits.length); r *= 10n; digits += (r / d).toString(); r %= d }
  const start = r && seen.has(r) ? seen.get(r) : digits.length
  return { neg: neg && (int !== 0n || digits !== ''), int: int.toString(), fixed: digits.slice(0, start), period: digits.slice(start), truncated: !!r && !seen.has(r) }
}

export const formatDecimal = ({ neg, int, fixed, period }) => `${neg ? '-' : ''}${int}${fixed || period ? '.' : ''}${fixed}${period ? `(${period})` : ''}`

// '0.375' → [3, 8] ; '0.(3)' → [1, 3] ; '1.2(36)' → [68, 55]
export function decimalToFraction(text) {
  const m = String(text).trim().replace(',', '.').match(/^(-?)(\d*)(?:\.(\d*))?(?:\((\d+)\))?$/)
  if (!m || (!m[2] && !m[3] && !m[4])) return null
  const [, sign, i = '', f = '', p = ''] = m
  let num, den
  if (p) { const all = BigInt(i + f + p || '0'), head = BigInt(i + f || '0'); num = all - head; den = BigInt('9'.repeat(p.length) + '0'.repeat(f.length)) }
  else { num = BigInt(i + f || '0'); den = 10n ** BigInt(f.length) }
  const g = gcd(num, den) || 1n
  return [(sign ? -1n : 1n) * num / g, den / g]
}
