// What is UGABUGA's own about אחד על אחד, for the server: name, price and links (functions/api/tutor.js and the payment notice).
import { T } from './text.js'
export const TUTOR_PRICE = '39' // owner, 30.12.2026: 39 shekels for 30 days, no limit of students; one student is free
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const button = (href, label, main) => `<p style="margin:18px 0"><a href="${esc(href)}" style="display:inline-block;padding:13px 24px;border-radius:8px;font-weight:bold;text-decoration:none;${main ? 'background:#1f4bd8;color:#ffffff' : 'border:2px solid #1f4bd8;color:#1f4bd8'}">${esc(label)}</a></p>`
export const tutorSite = env => ({
  id: 'ug', T, name: 'עוגה בוגה', domain: 'ugabuga.co.il', app: 'https://ugabuga.co.il/one-on-one/desk', tz: 'Asia/Jerusalem', price: Number(TUTOR_PRICE), money: T.money,
  from: String(env.MAIL_FROM || '').match(/<([^>]+)>/)?.[1] || String(env.MAIL_FROM || ''),
  canMail: e => Boolean(e.RESEND_API_KEY && e.MAIL_FROM),
  async send(e, { to, subject, lines, button: b, more, foot, stop, replyTo, attach }) {
    const text = [...lines, b && `${b[1]}:\n${b[0]}`, more && `${more[1]}:\n${more[0]}`, foot].filter(Boolean).join('\n\n')
    const html = `<div dir="rtl" lang="he" style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#1d2a44;font-size:17px;line-height:1.6">${lines.map(l => `<p style="margin:0 0 12px;white-space:pre-line">${esc(l)}</p>`).join('')}${b ? button(b[0], b[1], true) : ''}${more ? button(more[0], more[1]) : ''}<p style="margin-top:28px;font-size:14px;color:#55607a;white-space:pre-line">${esc(foot)}</p></div>`
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ from: e.MAIL_FROM, to: [to], subject, text, html, ...(replyTo ? { reply_to: replyTo } : {}), ...(attach ? { attachments: [{ filename: attach.filename, content: attach.content, content_type: attach.type }] } : {}), ...(stop ? { headers: { 'List-Unsubscribe': `<${stop}>` } } : {}) }) })
    return r.ok
  },
})
