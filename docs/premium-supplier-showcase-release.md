# Premium supplier examples — manual release checklist

This is an operational note, not a migration and not executed automatically. The two existing founding profiles are public since before this change. Their additional showcase appears only when the existing approved profile is on the manual `page` entitlement. Enabling it is not a purchase and does not create a subscription, payment, or recurring charge. No checkout is wired.

1. Deploy and verify the exact approved frontend commit by the usual site release process.
2. Confirm the two approved existing supplier records still match: `s-7ee7cbae` (אלוף המצגות), `profeta-photography` (פרופטה צילום). In the existing authenticated owner supplier admin, edit each approved supplier record without changing its slug, contacts, or approval; grant the existing page entitlement. Do not add another record. Alternatively authorized operators may apply the one narrowly scoped SQL statement below against project `efhgyispuwxcplvzipcy` only. Confirm two affected rows if enabling both from their original state.
3. As an anonymous visitor open both canonical links and `/suppliers`. Confirm that both showcase headings, service galleries/link cards, FAQ, contact CTAs, and sample links render; verify at 390px and desktop. Verify that the catalog shows prices with no charge action. Known original sample assets and testimonials remain on the suppliers’ sites; only existing supplier-uploaded logos and original generic illustrations are shown locally.
4. If rolling back only this premium grant, revoke the page entitlement in owner admin for these same unchanged records, preserving the free cards. If they have since acquired an unrelated entitlement, do not blindly revoke it.

```sql
update public.suppliers
set plan = 'page', updated_at = now()
where status = 'approved' and founder and plan = 'card'
  and ((slug = 's-7ee7cbae' and category = 'video')
    or (slug = 'profeta-photography' and category = 'photo'))
returning slug, name, plan, status;
```
