-- Owner, 25.12.2026 18:39: a basic supplier card is free for now, and whoever joins now keeps a free basic card.
-- The paid terms of 20261225125000_supplier_basic_launch.sql (10 and 50 shekels) are switched off, not deleted:
-- to switch them on again after the owner's yes, run that file again. Safe to run twice. Charges nobody, deletes nothing.
alter table public.suppliers alter column basic_legacy set default true;
update public.suppliers set basic_legacy = true, basic_legacy_reason = coalesce(basic_legacy_reason, 'joined_while_free'), basic_request = false where not basic_legacy;

-- No offer: the pages show "free" and "premium soon".
create or replace function public.supplier_trial_offer() returns jsonb language sql stable security definer set search_path = '' as $$ select null::jsonb; $$;
revoke all on function public.supplier_trial_offer() from public;
grant execute on function public.supplier_trial_offer() to anon, authenticated;

-- Saving a card does not ask for the paid terms, and does not record that they were accepted.
do $$
declare d text := pg_get_functiondef('public.supplier_save(jsonb)'::regprocedure); n text;
begin
  n := replace(d, 'if not owner and p->>''basic_terms_version'' is distinct from ''supplier-launch-v2'' then raise exception ''basic_terms_required''; end if;', '');
  n := replace(n, 'case when owner then null else ''supplier-launch-v2'' end', 'null::text');
  if n <> d then execute n; end if;
  if position('basic_terms_required' in pg_get_functiondef('public.supplier_save(jsonb)'::regprocedure)) > 0 then raise exception 'supplier_save still asks for the paid terms'; end if;
end $$;
notify pgrst, 'reload schema';
