// GET /api/pay/go?o=<token> → UGABUGA's checkout page: Tranzila's form in a frame on our own domain
// (Apple Pay checks the domain of the page holding the frame). Same layout as Thinkabara's, in Hebrew and our colours.
import { PACKS, tokenOk } from './_packs.js'
import { payUrl } from './index.js'
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), o = u.searchParams.get('o') || ''
  if (!tokenOk(o)) return new Response('Not found', { status: 404 })
  const r = await env.DB.prepare('SELECT pack, status, sum FROM ug_orders WHERE token = ?').bind(o).first()
  const p0 = r && PACKS[r.pack]
  if (!p0) return new Response('Not found', { status: 404 })
  if (r.status === 'paid') return Response.redirect(`${u.origin}/api/pay/back?o=${o}&r=ok`, 303)
  const p = { ...p0, sum: r.sum }
  const src = esc(payUrl(u.origin, o, p))
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>תשלום מאובטח | עוגה בוגה</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
*{box-sizing:border-box}html,body{margin:0;background:#fffaf0;color:#1f2937;font-family:Heebo,system-ui,-apple-system,Segoe UI,Arial,sans-serif}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;background:#fff;border-bottom:2px solid #fde4c8}
.brand{display:flex;align-items:center;gap:10px;font-weight:900;font-size:20px;color:#1f2937;text-decoration:none}.brand img{width:40px;height:40px;border-radius:50%}
.lock{font-size:14px;color:#15803d;font-weight:700;white-space:nowrap}
main{max-width:560px;margin:22px auto 30px;padding:0 14px}
.order{background:#fff;border:2px solid #fde4c8;border-radius:18px;padding:16px 18px;display:flex;justify-content:space-between;align-items:center;gap:12px;box-shadow:4px 4px 0 #fde4c8}
.order small{display:block;color:#6b7280;font-size:13px;margin-top:3px}.order .name{font-weight:800;font-size:17px}.order .sum{font-size:26px;font-weight:900;color:#ea580c;white-space:nowrap}
.pay{margin-top:14px;background:#fffaf0;border:2px solid #fde4c8;border-radius:18px;overflow:hidden}
.pay h1{margin:0;padding:14px 18px 4px;font-size:15px;color:#6b7280;font-weight:600}
iframe{display:block;width:100%;height:400px;border:0;background:#fffaf0}
.trust{list-style:none;margin:16px 4px 0;padding:0;display:grid;gap:8px;font-size:14px;color:#374151}
.trust li{display:flex;gap:8px;align-items:flex-start}.trust a{color:#ea580c;font-weight:700}
.payhd{display:flex;align-items:center;justify-content:space-between;gap:8px}.payhd h1{flex:1}.brands{display:flex;gap:6px;flex:none;padding:10px 0 0 18px;direction:ltr}.brands b{display:inline-flex;align-items:center;justify-content:center;height:22px;min-width:36px;border:1px solid #fde4c8;border-radius:4px;background:#fff}.bv{font:italic 900 12px/1 Arial,sans-serif;color:#1a1f71;letter-spacing:.5px}.bm i{width:12px;height:12px;border-radius:50%;background:#eb001b;display:block}.bm i+i{background:#f79e1b;margin-left:-5px;opacity:.9}
.foot{margin:18px 4px 0;font-size:12px;color:#6b7280;text-align:center}.foot a{color:#6b7280}
</style>
<script src="https://code.jquery.com/jquery-3.6.0.js"></script>
<script>var $n = jQuery;</script>
<script>document.write('<script src="https://directng.tranzila.com/js/tranzilanapple_v3.js?v=' + Date.now() + '"><\\/script>');</script>
</head><body>
<div class="top"><a class="brand" href="/"><img src="/images/site-logo-mascot-2.webp" alt="">עוגה בוגה</a><span class="lock">🔒 תשלום מאובטח</span></div>
<main>
<div class="order"><div><div class="name">${esc(p.name)}</div><small>תשלום חד־פעמי. בלי מנוי.</small></div><div class="sum">₪${esc(p.sum)}</div></div>
<div class="pay"><div class="payhd"><h1>תשלום בכרטיס אשראי, Google Pay או Apple Pay</h1><span class="brands" aria-label="Visa, Mastercard"><b class="bv">VISA</b><b class="bm"><i></i><i></i></b></span></div>
<iframe id="tranzila-frame" name="tranzila" src="${src}" allowpaymentrequest="true" allow="payment" title="תשלום מאובטח"></iframe></div>
<ul class="trust">
<li>🔒<span>פרטי הכרטיס עוברים ישירות ל<b>טרנזילה</b>, חברת סליקה מורשית. עוגה בוגה לא רואה ולא שומרת את מספר הכרטיס.</span></li>
<li>🧾<span>חשבונית נשלחת אוטומטית אחרי התשלום.</span></li>
<li>💬<span>שאלות? <a href="/contact" target="_blank">צרו קשר</a>, ואדם אמיתי עונה.</span></li>
</ul>
<p class="foot">עוגה בוגה · <a href="/contact" target="_blank">צור קשר</a> · <a href="/terms" target="_blank">תנאי שימוש</a> · <a href="/privacy" target="_blank">פרטיות</a> · <a href="/accessibility" target="_blank">נגישות</a></p>
</main></body></html>`
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } })
}
