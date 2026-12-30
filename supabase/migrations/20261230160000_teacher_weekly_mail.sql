-- The weekly mail for the consented teachers' list (teacher_signups). Until 30.12.2026 nothing was ever sent to this list:
-- the weekly mail went to mail_subscriptions only. Server only (service role), one mail per address and week.
-- Safe to run again: create if not exists / create or replace.

create table if not exists public.teacher_deliveries (
  signup_id bigint not null references public.teacher_signups(id) on delete cascade,
  campaign text not null check (char_length(campaign) <= 40),
  status text not null default 'sending', locked_at timestamptz not null default now(), sent_at timestamptz,
  primary key (signup_id, campaign)
);
alter table public.teacher_deliveries enable row level security;
revoke all on table public.teacher_deliveries from public, anon, authenticated;
grant all on table public.teacher_deliveries to service_role;

create or replace function public.teacher_mail(p_action text, p jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id bigint := (p->>'id')::bigint; v_campaign text := left(p->>'campaign', 40); d public.teacher_deliveries;
begin
  if p_action = 'recipients' then
    -- Not yet sent this week, still subscribed, and not already getting the weekly mail through mail_subscriptions.
    return coalesce((select jsonb_agg(to_jsonb(x)) from (
      select t.id, t.email, t.role, t.unsubscribe_token as token from public.teacher_signups t
      where t.unsubscribed_at is null
        and not exists (select 1 from public.teacher_deliveries d where d.signup_id = t.id and d.campaign = v_campaign and (d.status = 'sent' or d.locked_at > now() - interval '15 minutes'))
        and not exists (select 1 from public.mail_subscriptions s where s.email = t.email and s.confirmed_at is not null and s.weekly)
      order by t.id limit 5) x), '[]'::jsonb);
  elsif p_action = 'claim' then
    if not exists (select 1 from public.teacher_signups t where t.id = v_id and t.unsubscribed_at is null) then return 'false'::jsonb; end if;
    insert into public.teacher_deliveries(signup_id, campaign) values (v_id, v_campaign) on conflict do nothing;
    if found then return 'true'::jsonb; end if;
    select * into d from public.teacher_deliveries where signup_id = v_id and campaign = v_campaign for update;
    if d.status = 'sent' or d.locked_at > now() - interval '15 minutes' then return 'false'::jsonb; end if;
    update public.teacher_deliveries set locked_at = now() where signup_id = v_id and campaign = v_campaign;
    return 'true'::jsonb;
  elsif p_action = 'sent' then
    update public.teacher_deliveries set status = 'sent', sent_at = now() where signup_id = v_id and campaign = v_campaign;
    delete from public.teacher_deliveries where locked_at < now() - interval '90 days';
    return 'true'::jsonb;
  end if;
  return 'null'::jsonb;
end;
$$;
revoke all on function public.teacher_mail(text, jsonb) from public, anon, authenticated;
grant execute on function public.teacher_mail(text, jsonb) to service_role;
