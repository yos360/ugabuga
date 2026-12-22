// Is this a Google review link (or a link to a place on Google)? Returns { url, google } or null when it is no web link at all.
export function readLink(s) {
  let u
  try { u = new URL(/^https?:\/\//i.test(String(s).trim()) ? String(s).trim() : 'https://' + String(s).trim()) } catch { return null }
  if (!/^https?:$/.test(u.protocol) || !/\.[a-z]{2,}$/i.test(u.hostname) || u.username || /\s/.test(String(s).trim())) return null
  u.protocol = 'https:'
  const h = u.hostname.toLowerCase(), g = /^(www\.|search\.|maps\.)?google\.(com|co\.[a-z]{2}|com\.[a-z]{2}|[a-z]{2})$/.test(h)
  return { url: u.href, google: h === 'g.page' || h === 'maps.app.goo.gl' || h === 'share.google' || h === 'goo.gl' || (g && /^\/(maps|local|search|share)/.test(u.pathname)) }
}
