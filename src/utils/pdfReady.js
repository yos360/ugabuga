// "Your PDF is ready": a sheet with two real buttons, on phones only. (29.12.2026: a visitor from the ChatGPT app tapped Download six times and told
// us that the page did not help; in three days 20 of 43 phone visitors tapped it more than once.) Browsers inside apps ignore a download that a script
// starts, and a file may only be shared right after a tap, so the file waits here for that tap. The same file in Thinkabara (src/tools/utils) and
// UGABUGA (src/utils). pdfReady(blob, name) returns true when the sheet is shown.
const T = {
  en: { h: 'Your PDF is ready', p: 'Choose what to do with it.', save: '⬇️ Save or send the file', open: '👀 Open it here', chrome: '🌐 Open this page in Chrome', copy: '🔗 Copy the link to this page', copied: 'Copied. Paste it in Chrome or Safari.', tip: 'Nothing happens? You’re inside another app. Open this page in Chrome or Safari, and the download will work.', x: 'Close' },
  he: { h: 'ה־PDF מוכן', p: 'מה לעשות איתו?', save: '⬇️ לשמור או לשלוח את הקובץ', open: '👀 לפתוח כאן', chrome: '🌐 לפתוח את הדף בכרום', copy: '🔗 להעתיק את הקישור לדף', copied: 'הועתק. הדביקו אותו בכרום או בספארי.', tip: 'לא קורה כלום? אתם בתוך אפליקציה אחרת. פתחו את הדף בכרום או בספארי, ושם ההורדה תעבוד.', x: 'סגירה' },
}
export const isPhone = (ua = navigator.userAgent, touch = navigator.maxTouchPoints) => /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && touch > 1)
const CSS = '#pdf-ready{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:#0009}#pdf-ready>div{box-sizing:border-box;width:min(520px,100%);max-height:92vh;overflow:auto;padding:20px 18px 26px;border-radius:22px 22px 0 0;background:#fff;color:#1d2233;font-size:17px;line-height:1.4;text-align:center;display:grid;gap:12px}#pdf-ready b{font-size:24px}#pdf-ready p{margin:0}#pdf-ready a,#pdf-ready button{box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;padding:10px 14px;border:2px solid #1d2233;border-radius:14px;background:#fff;color:#1d2233;font:inherit;font-size:19px;font-weight:800;text-decoration:none;cursor:pointer}#pdf-ready .m{background:#1f7a45;border-color:#1f7a45;color:#fff}#pdf-ready .x{min-height:46px;border:0;font-size:17px;text-decoration:underline}#pdf-ready small{font-size:15px}@media print{#pdf-ready{display:none!important}}'
let old = null
export function pdfReady(blob, name) {
  if (typeof document === 'undefined' || !isPhone()) return false
  const lang = document.documentElement.lang?.startsWith('he') ? 'he' : 'en', t = T[lang], ua = navigator.userAgent, url = URL.createObjectURL(blob)
  document.getElementById('pdf-ready')?.remove(); if (old) URL.revokeObjectURL(old); old = url // the last file stays open-able, also after the sheet is closed
  const box = document.createElement('div'), in_ = document.createElement('div'), el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; in_.append(e); return e }
  box.id = 'pdf-ready'; box.className = 'no-print'; box.dir = lang === 'he' ? 'rtl' : 'ltr'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', t.h)
  const st = document.createElement('style'); st.textContent = CSS; box.append(st, in_)
  const note = k => { try { window.tkTrack?.(k) } catch { /* counting never stops anybody */ } }, close = () => box.remove()
  el('b', '✅ ' + t.h); el('p', t.p)
  let file = null; try { file = new File([blob], name, { type: 'application/pdf' }) } catch { /* very old phone */ }
  if (file && navigator.canShare?.({ files: [file] })) el('button', t.save, 'm').onclick = () => { note('pdf-share'); navigator.share({ files: [file], title: name }).catch(() => {}) }
  else { const a = el('a', t.save, 'm'); a.href = url; a.download = name; a.addEventListener('click', () => note('pdf-again')) }
  const o = el('a', t.open); o.href = url; o.target = '_blank'; o.addEventListener('click', () => note('pdf-open'))
  el('small', t.tip)
  const here = location.href.split('#')[0]
  if (/Android/i.test(ua) && location.protocol === 'https:') { const c = el('a', t.chrome); c.href = `intent://${here.slice(8)}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here)};end` }
  else { const c = el('button', t.copy); c.onclick = () => navigator.clipboard?.writeText(here).then(() => { c.textContent = t.copied }, () => {}) }
  el('button', t.x, 'x').onclick = close
  box.addEventListener('click', e => { if (e.target === box) close() }); box.addEventListener('click', e => e.stopPropagation()); (document.querySelector('dialog[open]') || document.body).append(box); note('pdf-sheet'); in_.querySelector('.m').focus({ preventScroll: true })
  return true
}
