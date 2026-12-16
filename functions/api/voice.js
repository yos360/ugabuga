// POST /api/voice { o: paid order token, text, voice } → MP3 narration from ElevenLabs for the photo video maker
// (owner 16.12.2026: ten voices, Liam among them). Only for a paid video order, up to 6 takes of 600 characters each,
// so the site never pays for narration nobody bought. Needs the secret ELEVENLABS_API_KEY in Cloudflare.
import { tokenOk } from './pay/_packs.js'
import { VOICES } from '../../src/tools/photovideo/voices.js'
const MAX_TAKES = 6, MAX_CHARS = 600
const no = (error, status = 400) => Response.json({ ok: false, error }, { status, headers: { 'cache-control': 'no-store' } })
export async function onRequestGet({ env }) {
  return Response.json({ ok: true, enabled: Boolean(env.ELEVENLABS_API_KEY) }, { headers: { 'cache-control': 'no-store' } })
}
export async function onRequestPost({ request, env }) {
  if (!env.ELEVENLABS_API_KEY) return no('off', 503)
  let b = {}
  try { b = await request.json() } catch { return no('json') }
  const text = String(b.text || '').trim().slice(0, MAX_CHARS), v = VOICES.find(x => x.id === b.voice)
  if (!tokenOk(b.o) || !text || !v) return no('input')
  const order = await env.DB.prepare('SELECT status, pack FROM ug_orders WHERE token = ?').bind(b.o).first()
  if (!order || order.status !== 'paid' || order.pack !== 'video') return no('unpaid', 403)
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS ug_voice_takes (token TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)').run()
  const used = (await env.DB.prepare('SELECT n FROM ug_voice_takes WHERE token = ?').bind(b.o).first())?.n || 0
  if (used >= MAX_TAKES) return no('takes', 429)
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.el}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_v3' }), signal: AbortSignal.timeout(60000),
  }).catch(() => null)
  if (!r?.ok) return no('voice', 502)
  await env.DB.prepare('INSERT INTO ug_voice_takes (token, n) VALUES (?, 1) ON CONFLICT(token) DO UPDATE SET n = n + 1').bind(b.o).run()
  return new Response(r.body, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store', 'x-takes-left': String(MAX_TAKES - used - 1) } })
}
