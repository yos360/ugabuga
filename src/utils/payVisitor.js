// The visitor code the owner report uses (first 6 chars of the browser's daily id), sent with a payment so the
// owner sees the same made-up name ("🐒 קוף מוזיקלי") on the payment row.
export function payVisitor() {
  try { const v = JSON.parse(localStorage.getItem('buga-live-browser') || 'null'); return typeof v?.id === 'string' ? v.id.slice(0, 6) : '' } catch { return '' }
}
