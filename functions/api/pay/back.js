// Tranzila sends the buyer back here (GET or POST). The product unlocks only via /api/pay/notify, never this redirect.
import { PACKS, tokenOk } from './_packs.js'
const go = async ({ request, env }) => {
  const u = new URL(request.url), o = tokenOk(u.searchParams.get('o')) ? u.searchParams.get('o') : '', ok = u.searchParams.get('r') === 'ok'
  let page = '/'
  try { if (o) { const r = await env.DB.prepare('SELECT pack, meta FROM ug_orders WHERE token = ?').bind(o).first(); const k = PACKS[r?.pack]; page = (k?.pageFor && r.meta ? k.pageFor(r.meta) : k?.page) || '/' } } catch { /* home */ }
  const to = `${u.origin}${page}?paid=${o}${ok ? '' : '&r=fail'}`
  return new Response(`<!doctype html><meta charset="utf-8"><title>עוגה בוגה</title><script>try{top.location.replace(${JSON.stringify(to)})}catch(e){location.replace(${JSON.stringify(to)})}</script><a target="_top" href="${to}">המשך</a>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}
export const onRequestGet = go
export const onRequestPost = go
