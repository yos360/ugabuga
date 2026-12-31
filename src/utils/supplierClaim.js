// Keep the bearer secret out of query parameters, analytics, persistent storage and redirectTo.
// Same-tab auth retains the invitation; a different browser/tab must reopen the original link.
export const CLAIM_KEY = 'ugabuga-supplier-claim-v1'
export const CLAIM_CONSENT = 'supplier-claim-v1'
export const claimTokenValid = token => typeof token === 'string' && /^[0-9a-f]{64}$/.test(token)
export const claimFragment = token => claimTokenValid(token) ? '#supplier-claim=' + token : ''
export function claimStorage() {
  try { return window.sessionStorage } catch { return null }
}
export function clearClaim(storage = claimStorage()) {
  try { storage?.removeItem(CLAIM_KEY) } catch { /* ephemeral only */ }
}
export function captureClaim({ hash, storage = claimStorage(), cleanFragment }) {
  if (typeof hash === 'string' && /^#supplier-claim(?:=|$)/.test(hash)) {
    clearClaim(storage)
    const token = hash.slice('#supplier-claim='.length)
    const valid = hash === claimFragment(token) && claimTokenValid(token)
    if (valid) try { storage?.setItem(CLAIM_KEY, token) } catch { /* in-memory only */ }
    try { cleanFragment?.() } catch { /* will remain in address bar */ }
    return valid ? token : false
  }
  try { const token = storage?.getItem(CLAIM_KEY); return claimTokenValid(token) ? token : null } catch { return null }
}
