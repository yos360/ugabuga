-- The class a subscriber chose for the weekly email (owner's plan, 22.12.2026). It is part of the saved preferences, so the
-- newest consent event already holds it; this only reads it back. Safe to re-run.
begin;
create or replace function public.mail_grade(p_action text, p jsonb default '{}') returns jsonb
language sql stable security invoker set search_path=public as $$
 select coalesce((select to_jsonb(e.preferences->>'grade') from mail_consent_events e join mail_subscriptions s on s.id=e.subscriber_id
  where s.confirmed_at is not null and (case when p ? 'id' then s.id=(p->>'id')::uuid else s.manage_hash=p->>'hash' end)
  order by e.happened_at desc limit 1), 'null'::jsonb)
$$;
revoke all on function public.mail_grade(text,jsonb) from public,anon,authenticated;
grant execute on function public.mail_grade(text,jsonb) to service_role;
commit;
