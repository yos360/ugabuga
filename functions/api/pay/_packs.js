// UGABUGA paid products (owner 16.12.2026): Tranzila terminal "alufugabuga", shekels, one-time payments.
export const TERMINAL = 'alufugabuga'
export const PACKS = {
  iq: { sum: '9.99', name: 'ציון IQ מדויק ותעודה', page: '/iq-test', meta: s => s.length <= 2400 },
  ocean: { sum: '9.99', name: 'דוח האישיות המלא', page: '/personality-test', meta: s => s.length <= 400 },
  collage: { sum: '9.99', name: 'הורדת הקולאז׳ באיכות גבוהה', page: '/tools/collage', meta: s => /^[\w-]{0,40}$/.test(s) },
  test: { sum: '1', name: 'תשלום בדיקה', page: '/', meta: () => true },
}
export const tokenOk = t => /^[a-f0-9]{24}$/.test(String(t || ''))
