// כל דף כהטמעה (בעל האתר, 30.12.2026: "כל מה שאפשר, שיהיה לו אמבד, בשני האתרים"). /embed/<כתובת הדף> מחזיר את הדף עצמו, מוכן למסגרת
// באתר אחר: בלי תפריטים, הצעות וחלונות, רק הדבר עצמו ושורה אחת שמקשרת אלינו. הכתובת בתוך המסגרת הופכת לכתובת האמיתית של הדף
// (history.replaceState), והאתר מציג רק את התוכן (window.__EMBED__ ב-Layout.jsx). אותו רעיון ב-Thinkabara (lib/embed-any.js), עם טקסטים ורשימות משלו.
// לא מטמיעים: דברים בתשלום, דפים אישיים, קודים פרטיים וקישורי שותפים.
export const SITE = 'https://ugabuga.co.il'
export const DENY = /^\/(?:en\/)?(?:admin|account|auth|login|api|embed|pro|iq-test|personality-test|brain|brain-training|courses|q|l|r|t|g|w|hw|hr|play|live|duel|rsvp|rare-answer|suppliers|advertise|contact|privacy|terms|accessibility|about|editorial-policy|experts|favorites|search|request|board|mail-preferences|meet|parent-meetings|family-help|party-album|secret-friend|thank-you-wall|recommended|gifts|whatsapp|new|news|blog|kids|birthday-invitation|invitation|start|create|one-on-one|teachers\/(?:homework|join|unsubscribe)|classroom\/(?:quiz|roster|report-card)|tools\/(?:memory-movie|photo-video|video-maker|collage|sign-up|shopping-list|bring-list)|bring-list)(?:\/|$)/
const OWN = /^\/(?:timer|dice|countdown\/[a-z-]+)$/ // הכלים הקטנים ב-src/pages/embed/Embeds.jsx
export const pathOf = p => ('/' + String(p || '').replace(/^\/+/, '')).replace(/\/+$/, '') || '/'
export const canEmbed = p => { const x = pathOf(p); return x !== '/' && x !== '/en' && !/\.[a-z0-9]{1,8}$/i.test(x) && !DENY.test(x) }
// הנתיב של הדף האמיתי, או null כשזו לא הטמעה כזאת.
export const embeddedPath = pathname => { const m = pathname.match(/^\/embed(\/.+)$/); if (!m) return null; const p = pathOf(m[1]); return OWN.test(p) ? null : p }

const CSS = 'html.uga-frame #root>*:not(#site-content):not(:has(#site-content)){display:none!important}html.uga-frame .site-crumbs,html.uga-frame .buga-ad,html.uga-frame .page-favorite{display:none!important}html.uga-frame body{padding-bottom:44px!important}.em-bar{position:fixed;inset:auto 0 0;z-index:2147483000;display:flex;gap:10px;justify-content:space-between;align-items:center;padding:7px 12px;background:#fff;color:#222;border-top:1px solid #ddd;font:600 13px/1.3 Heebo,system-ui,sans-serif}.em-bar a{color:inherit;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.em-bar a:hover{text-decoration:underline}.em-bar a+a{flex:none;color:#1d5fbf}@media(max-width:480px){.em-bar a+a{display:none}}@media print{.em-bar{display:none}}'
const js = path => `(function(){var h=document.documentElement;h.classList.add('uga-frame');window.__EMBED__=1;try{history.replaceState(null,'',${JSON.stringify(path)}+location.hash)}catch(e){}
addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href]');if(!a||a.hasAttribute('download'))return;var u;try{u=new URL(a.href,location.href)}catch(e){return}if(!/^https?:/.test(u.protocol)||(u.origin===location.origin&&u.pathname===location.pathname))return;ev.preventDefault();ev.stopPropagation();window.open(u.href,'_blank','noopener')},true);
var n=0,t=setInterval(function(){var a=document.querySelector('.em-bar a'),x=document.querySelector('#site-content h1');if(a&&x&&x.textContent.trim()){a.textContent=x.textContent.replace(/\\s+/g,' ').trim()+${JSON.stringify(/^\/en\//.test(path) ? ' – free on UGABUGA' : ' – בחינם בעוגה בוגה')};clearInterval(t)}if(++n>40)clearInterval(t)},300)})()`
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export function frameHtml(html, path) {
  const head = html.match(/<head[^>]*>/i)
  if (!head) return null
  const en = /^\/en\//.test(path), title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || ''
  const name = title.split(/\s*[|—–]\s*/)[0].trim() || (en ? 'UGABUGA' : 'עוגה בוגה')
  const own = name === 'עוגה בוגה' ? '🧩 עוגה בוגה' : en ? `🧩 ${name} – free on UGABUGA` : `🧩 ${name} – בחינם בעוגה בוגה`
  const bar = `<footer class="em-bar" dir="${en ? 'ltr' : 'rtl'}"><a href="${SITE}${esc(path)}" target="_blank" rel="noopener">${own}</a><a href="${SITE}${en ? '/en' : '/'}" target="_blank" rel="noopener">${en ? 'More free games' : 'עוד משחקים ודפי הדפסה בחינם'}</a></footer>`
  const at = head.index + head[0].length
  const out = html.slice(0, at) + `<script>${js(path)}</script><style>${CSS}</style><meta name="robots" content="noindex, follow">` + html.slice(at)
  const end = out.lastIndexOf('</body>')
  return end < 0 ? out + bar : out.slice(0, end) + bar + out.slice(end)
}

export const NO_EMBED = () => new Response('<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="robots" content="noindex"><p style="font:18px system-ui;padding:24px;text-align:center">את הדף הזה אי אפשר להטמיע. <a href="https://ugabuga.co.il/embed" target="_blank" rel="noopener">מה כן אפשר</a></p></html>', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } })

// page(path) מחזיר את התשובה הרגילה של האתר לכתובת הזאת.
export async function embedResponse(path, page) {
  if (!canEmbed(path)) return NO_EMBED()
  const res = await page(path)
  if (res.status >= 300 && res.status < 400) {
    const to = new URL(res.headers.get('location') || '/', SITE).pathname
    return canEmbed(to) && pathOf(to) !== path ? new Response(null, { status: 302, headers: { Location: '/embed' + pathOf(to) } }) : NO_EMBED()
  }
  if (res.status !== 200 || !/text\/html/.test(res.headers.get('content-type') || '')) return NO_EMBED()
  const html = frameHtml(await res.text(), path)
  return html ? new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=600', 'X-Robots-Tag': 'noindex, follow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "object-src 'none'; base-uri 'self'; frame-ancestors *; form-action 'self'; upgrade-insecure-requests" } }) : NO_EMBED()
}
