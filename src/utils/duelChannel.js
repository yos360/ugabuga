import { createClient } from '@supabase/supabase-js'

// The duel talks phone to phone over a Realtime broadcast channel: messages are relayed and never
// stored, so a duel writes nothing to the database.
const URL = import.meta.env?.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = import.meta.env?.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
let client

export function openDuel(code, onMessage, onStatus) {
  client ||= createClient(URL, KEY, { auth: { storageKey: 'ugabuga-duel', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  const channel = client.channel(`buga-duel-${code}`, { config: { broadcast: { self: false } } })
  channel.on('broadcast', { event: 'm' }, ({ payload }) => onMessage(payload)).subscribe(status => onStatus?.(status))
  return {
    send: payload => channel.send({ type: 'broadcast', event: 'm', payload }),
    close: () => client.removeChannel(channel),
  }
}
