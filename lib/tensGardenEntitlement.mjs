// Server-only adapter. No public route or checkout is registered.
// The host must supply its authenticated session and authoritative transaction lookup.
// Client storage, URL flags and receipt text never confer access.
export async function loadExpertPack(request, services) {
  const sku='pairs-to-ten-expert-v1'
  try {
    const account=await services?.verifiedSession(request)
    if(!account?.id)return null
    const grant=await services.readVerifiedPurchase(account.id,sku)
    if(grant?.accountId!==account.id || grant?.sku!==sku || grant?.status!=='settled' ||
      grant?.revokedAt || !grant?.transactionId)return null
    return await services.readPrivatePack(sku)
  } catch { return null }
}
