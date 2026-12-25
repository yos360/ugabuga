-- UgaBuga launch trial: voluntary, once per existing supplier card. No billing.
-- Apply only after review and alongside a compatible frontend. Stored plan='page'
-- remains a manual entitlement; the trial never changes it or renews itself.
alter table public.suppliers
  add column if not exists trial_started_at timestamptz,
  add column if not exists trial_ends_at timestamptz;

do $$ begin
  if not exists (select 1 from pg_constraint where conname='suppliers_trial_window' and conrelid='public.suppliers'::regclass) then
    alter table public.suppliers add constraint suppliers_trial_window check (
      (trial_started_at is null and trial_ends_at is null) or
      (trial_started_at is not null and trial_ends_at is not null and trial_ends_at = trial_started_at + interval '720 hours')
    );
  end if;
end $$;

create or replace function public.sup_effective_plan(s public.suppliers, p_at timestamptz)
returns text language sql stable set search_path = '' as $$
  select case when s.plan = 'page' or (s.trial_started_at <= p_at and s.trial_ends_at > p_at)
    then 'page' else 'card' end;
$$;

create or replace function public.sup_can_publish(s public.suppliers,p_at timestamptz) returns boolean language sql stable set search_path='' as $$ select s.status='approved' $$;
revoke all on function public.sup_can_publish(public.suppliers,timestamptz) from public,anon,authenticated;

create or replace function public.sup_trial_state(s public.suppliers, p_at timestamptz)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('state', case
    when s.plan = 'page' then 'manual'
    when s.trial_started_at <= p_at and s.trial_ends_at > p_at then 'active'
    when s.trial_started_at is not null then 'used'
    when s.status = 'approved' then 'available'
    when s.status = 'pending' then 'pending_approval'
    else 'unavailable' end,
    'started_at', s.trial_started_at, 'ends_at', s.trial_ends_at,
    'billing', false);
$$;

-- Separate public shape: no private times, saved premium sections disappear at expiry.
create or replace function public.sup_trial_public(s public.suppliers, p_at timestamptz)
returns jsonb language sql stable set search_path = '' as $$
  select case when public.sup_effective_plan(s,p_at) = 'page'
    then public.sup_public(s) || jsonb_build_object('plan','page')
    else (public.sup_public(s) - 'gallery' - 'videos' - 'services') || jsonb_build_object('plan','card') end;
$$;

create or replace function public.suppliers_public_list()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.sup_trial_public(s,now()) - 'gallery' - 'videos' - 'services'
    order by (public.sup_effective_plan(s,now()) = 'page') desc, s.created_at desc), '[]'::jsonb)
  from public.suppliers s where s.status = 'approved';
$$;
create or replace function public.supplier_public_get(p_slug text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.sup_trial_public(s,now()) from public.suppliers s where s.slug=p_slug and s.status='approved' limit 1;
$$;
create or replace function public.supplier_mine()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.sup_public(s) || jsonb_build_object(
    'status',s.status,'page_request',s.page_request,'stats',public.sup_stats(s.id,30),
    'plan',public.sup_effective_plan(s,now()),'premium_trial',public.sup_trial_state(s,now()))
    order by s.created_at), '[]'::jsonb)
  from public.suppliers s where auth.uid() is not null and s.user_id=auth.uid();
$$;

-- Capability gate prevents a frontend-only release making unavailable promises.
create or replace function public.supplier_trial_offer()
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('version','premium-trial-v2','days',30,'monthly_price_ils','50.00','billing',false);
$$;

create or replace function public.supplier_start_trial(p_id uuid, p_accept_version text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.suppliers; t timestamptz; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if p_accept_version is distinct from 'premium-trial-v2' then raise exception 'trial_terms_required'; end if;
  -- Serialize per account, including pre-existing duplicate cards.
  perform pg_advisory_xact_lock(hashtextextended(uid::text,925));
  -- Lock and re-check under concurrent requests; inaccessible cards are indistinguishable.
  select * into s from public.suppliers where id=p_id and user_id=uid for update;
  if not found then raise exception 'not_allowed'; end if;
  t := clock_timestamp();
  if public.sup_trial_state(s,t)->>'state' in ('manual','paid') then return public.sup_trial_state(s,t); end if;
  if s.trial_started_at is not null then
    if s.trial_ends_at > t then return public.sup_trial_state(s,t); end if;
    raise exception 'trial_used';
  end if;
  if exists(select 1 from public.suppliers other where other.user_id=uid and other.id<>s.id and other.trial_started_at is not null) then raise exception 'trial_used'; end if;
  if s.status <> 'approved' then raise exception 'trial_wait_approval'; end if;
  update public.suppliers set trial_started_at=t, trial_ends_at=t+interval '720 hours', page_request=false, updated_at=t
    where id=s.id returning * into s;
  return public.sup_trial_state(s,t);
end $$;

revoke all on function public.sup_effective_plan(public.suppliers,timestamptz), public.sup_trial_state(public.suppliers,timestamptz), public.sup_trial_public(public.suppliers,timestamptz) from public, anon, authenticated;
revoke all on function public.supplier_start_trial(uuid,text), public.supplier_mine() from public, anon;
grant execute on function public.supplier_start_trial(uuid,text), public.supplier_mine() to authenticated;
revoke all on function public.supplier_trial_offer(), public.suppliers_public_list(), public.supplier_public_get(text) from public;
grant execute on function public.supplier_trial_offer(), public.suppliers_public_list(), public.supplier_public_get(text) to anon, authenticated;
