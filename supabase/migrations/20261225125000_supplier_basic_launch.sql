-- Dec 25 revised launch offer: 50 new registrations receive 30 days of basic visibility,
-- then ₪10/month. Premium is a separate 30-day trial and ₪50/month by choice only.
-- All existing cards are grandfathered, even if pending. No charge, payment processor or external posting.
alter table public.suppliers add column if not exists basic_legacy boolean not null default true;
alter table public.suppliers alter column basic_legacy set default false;
alter table public.suppliers add column if not exists basic_terms_version text;
alter table public.suppliers add column if not exists basic_started_at timestamptz;
alter table public.suppliers add column if not exists basic_ends_at timestamptz;
alter table public.suppliers add column if not exists basic_paid_until timestamptz;
alter table public.suppliers add column if not exists premium_paid_until timestamptz;
alter table public.suppliers add column if not exists basic_request boolean not null default false;
alter table public.suppliers add column if not exists basic_legacy_reason text;
-- Store only the already public, reviewed fields, not private account or billing information.
alter table public.suppliers add column if not exists approved_snapshot jsonb;
alter table public.suppliers add column if not exists review_revision uuid not null default gen_random_uuid();
update public.suppliers s set approved_snapshot=public.sup_public(s) where s.status='approved' and s.approved_snapshot is null;

create or replace function public.sup_snapshot_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='INSERT' then
    new.review_revision:=gen_random_uuid();
    new.approved_snapshot:=case when new.status='approved' then public.sup_public(new) else null end;
  else
    if new.status is distinct from old.status or (public.sup_public(new)-'plan'-'founder') is distinct from (public.sup_public(old)-'plan'-'founder') then
      new.review_revision:=gen_random_uuid();
    else new.review_revision:=old.review_revision; end if;
    if new.status='approved' then new.approved_snapshot:=public.sup_public(new);
    elsif new.status='pending' then new.approved_snapshot:=old.approved_snapshot;
    else new.approved_snapshot:=null; end if;
  end if;
  return new;
end $$;
drop trigger if exists suppliers_snapshot_guard on public.suppliers;
create trigger suppliers_snapshot_guard before insert or update on public.suppliers for each row execute function public.sup_snapshot_guard();
revoke all on function public.sup_snapshot_guard() from public,anon,authenticated;

-- New launch terms supersede future automatic founding benefits; old founder flags remain unchanged.
drop trigger if exists suppliers_auto_founder on public.suppliers;

create table if not exists public.supplier_basic_launch_slots(
  slot int primary key check(slot between 1 and 50),
  supplier_id uuid not null unique,
  user_id uuid not null unique,
  reserved_at timestamptz not null default now()
);
-- Do not recycle a slot after owner deletion; this is the first 50 new registrations, not 50 active listings.
alter table public.supplier_basic_launch_slots enable row level security;
revoke all on public.supplier_basic_launch_slots from public,anon,authenticated;
create table if not exists public.supplier_manual_access_receipts(
  reference text primary key check(char_length(reference) between 4 and 80),
  supplier_id uuid not null,
  plan text not null check(plan in ('basic','premium')),
  amount_ils int not null check ((plan='basic' and amount_ils=10) or (plan='premium' and amount_ils=50)),
  access_until timestamptz not null,
  confirmed_at timestamptz not null default now()
);
alter table public.supplier_manual_access_receipts enable row level security;
revoke all on public.supplier_manual_access_receipts from public,anon,authenticated;

do $$ begin
  if not exists(select 1 from pg_constraint where conname='suppliers_basic_window' and conrelid='public.suppliers'::regclass) then
    alter table public.suppliers add constraint suppliers_basic_window check ((basic_started_at is null and basic_ends_at is null) or (basic_started_at is not null and basic_ends_at is not null and basic_ends_at=basic_started_at+interval '720 hours'));
  end if;
end $$;

create or replace function public.sup_basic_reserve() returns trigger language plpgsql security definer set search_path='' as $$
declare n int;
begin
  if new.basic_legacy or new.user_id is null then return new; end if;
  if new.basic_terms_version is distinct from 'supplier-launch-v2' then raise exception 'basic_terms_required'; end if;
  -- Serialize the real quota for all accounts, including simultaneous signups.
  perform pg_advisory_xact_lock(20261225,50);
  if exists(select 1 from public.supplier_basic_launch_slots where user_id=new.user_id) then return new; end if;
  select min(i) into n from generate_series(1,50) i where not exists(select 1 from public.supplier_basic_launch_slots where slot=i);
  if n is not null then insert into public.supplier_basic_launch_slots(slot,supplier_id,user_id) values(n,new.id,new.user_id); end if;
  return new;
end $$;
drop trigger if exists suppliers_basic_reserve on public.suppliers;
create trigger suppliers_basic_reserve after insert on public.suppliers for each row execute function public.sup_basic_reserve();
create or replace function public.sup_basic_approval() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.status='approved' and not new.basic_legacy and new.basic_started_at is null and exists(select 1 from public.supplier_basic_launch_slots where supplier_id=new.id) then
    new.basic_started_at:=clock_timestamp();new.basic_ends_at:=new.basic_started_at+interval '720 hours';
  end if;
  return new;
end $$;
drop trigger if exists suppliers_basic_approval on public.suppliers;
create trigger suppliers_basic_approval before update of status on public.suppliers for each row execute function public.sup_basic_approval();

create or replace function public.sup_effective_plan(s public.suppliers,p_at timestamptz) returns text language sql stable set search_path='' as $$
  select case when s.plan='page' or s.premium_paid_until>p_at or (s.trial_started_at<=p_at and s.trial_ends_at>p_at) then 'page' else 'card' end;
$$;
create or replace function public.sup_can_publish(s public.suppliers,p_at timestamptz) returns boolean language sql stable set search_path='' as $$
  select (s.status='approved' or (s.status='pending' and s.approved_snapshot is not null)) and (s.basic_legacy or coalesce(s.basic_paid_until>p_at,false) or coalesce(s.basic_started_at<=p_at and s.basic_ends_at>p_at,false) or public.sup_effective_plan(s,p_at)='page');
$$;
create or replace function public.sup_basic_state(s public.suppliers,p_at timestamptz) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('state',case when s.basic_legacy then 'legacy' when s.basic_paid_until>p_at then 'paid' when s.basic_started_at<=p_at and s.basic_ends_at>p_at then 'active' when s.basic_started_at is null and exists(select 1 from public.supplier_basic_launch_slots where supplier_id=s.id) then 'reserved' else 'payment_required' end,
  'started_at',s.basic_started_at,'ends_at',s.basic_ends_at,'paid_until',s.basic_paid_until,'requested',s.basic_request,'is_public',public.sup_can_publish(s,p_at));
$$;
create or replace function public.sup_trial_state(s public.suppliers,p_at timestamptz) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('state',case when s.plan='page' then 'manual' when s.premium_paid_until>p_at then 'paid' when s.trial_started_at<=p_at and s.trial_ends_at>p_at then 'active' when s.trial_started_at is not null then 'used' when s.status='approved' then 'available' when s.status='pending' then 'pending_approval' else 'unavailable' end,
    'started_at',s.trial_started_at,'ends_at',s.trial_ends_at,'paid_until',s.premium_paid_until,'billing',false);
$$;
create or replace function public.supplier_trial_offer() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('version','premium-trial-v2','days',30,'monthly_price_ils','50.00','basic_version','supplier-launch-v2','basic_monthly_ils','10.00','basic_trial_days',30,'basic_limit',50,'basic_remaining',50-(select count(*) from public.supplier_basic_launch_slots),'billing',false);
$$;
-- Pending edits never reach the public API. Apply entitlement to the last approved
-- payload at request time; do not let a snapshot prolong an expired or hidden card.
create or replace function public.sup_trial_public(s public.suppliers,p_at timestamptz) returns jsonb language sql stable set search_path='' as $$
  with reviewed as (select case when s.status='pending' then s.approved_snapshot else public.sup_public(s) end as data)
  select case when public.sup_effective_plan(s,p_at)='page' then data||jsonb_build_object('plan','page')
   else (data-'gallery'-'videos'-'services'-'page_accent')||jsonb_build_object('plan','card') end from reviewed;
$$;

create or replace function public.suppliers_public_list() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(public.sup_trial_public(s,now())-'gallery'-'videos'-'services' order by(public.sup_effective_plan(s,now())='page')desc,s.created_at desc),'[]'::jsonb) from public.suppliers s where public.sup_can_publish(s,now());
$$;
create or replace function public.supplier_public_get(p_slug text) returns jsonb language sql stable security definer set search_path='' as $$
  select public.sup_trial_public(s,now()) from public.suppliers s where s.slug=p_slug and public.sup_can_publish(s,now()) limit 1;
$$;
create or replace function public.supplier_mine() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(public.sup_public(s)||jsonb_build_object('status',s.status,'page_request',s.page_request,'stats',public.sup_stats(s.id,30),'plan',public.sup_effective_plan(s,now()),'premium_trial',public.sup_trial_state(s,now()),'basic_access',public.sup_basic_state(s,now()),'review_revision',s.review_revision,'has_live_snapshot',s.approved_snapshot is not null) order by s.created_at),'[]'::jsonb) from public.suppliers s where auth.uid() is not null and s.user_id=auth.uid();
$$;
create or replace function public.supplier_admin_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
 return coalesce((select jsonb_agg(public.sup_public(s)||jsonb_build_object('status',s.status,'page_request',s.page_request,'has_user',s.user_id is not null,'created_at',s.created_at,'stats',public.sup_stats(s.id,30),'basic_access',public.sup_basic_state(s,now()),'premium_trial',public.sup_trial_state(s,now()),'review_revision',s.review_revision,'has_live_snapshot',s.approved_snapshot is not null) order by (s.status='pending') desc,s.page_request desc,s.created_at desc) from public.suppliers s),'[]'::jsonb);
end $$;
create or replace function public.supplier_request_basic(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'not_signed_in'; end if;
 update public.suppliers set basic_request=true where id=p_id and user_id=auth.uid() and not basic_legacy;
 if not found then raise exception 'not_allowed'; end if;
end $$;
-- Staff-only exception to honor a previously promised free card, never a retroactive price rise.
create or replace function public.supplier_admin_preserve_basic(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.suppliers;begin
 if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
 update public.suppliers set basic_legacy=true,basic_legacy_reason='prior_free_card_promise',basic_request=false where id=p_id returning * into s;
 if not found then raise exception 'not_allowed'; end if; return public.sup_basic_state(s,now());
end $$;
-- Internal manual receipt only. Operator confirms an externally completed payment and enters an opaque reference.
-- Does not charge, create a subscription, transmit data, or verify funds itself.
create or replace function public.supplier_admin_grant_access(p_id uuid,p_plan text,p_reference text) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.suppliers;r public.supplier_manual_access_receipts; until_at timestamptz;ref text:=upper(trim(coalesce(p_reference,'')));begin
 if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
 if p_plan is null or p_plan not in ('basic','premium') or ref !~ '^[A-Za-z0-9_-]{4,80}$' then raise exception 'manual_reference_required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(ref,250));
 select * into r from public.supplier_manual_access_receipts where reference=ref;
 if found then if r.supplier_id=p_id and r.plan=p_plan then return jsonb_build_object('access_until',r.access_until,'reused',true);end if;raise exception 'manual_reference_used';end if;
 select * into s from public.suppliers where id=p_id for update;
 if not found or not (s.status='approved' or (s.status='pending' and s.approved_snapshot is not null)) then raise exception 'not_allowed'; end if;
 if p_plan='basic' then
   if s.basic_legacy then raise exception 'not_allowed'; end if;
   until_at:=greatest(now(),s.basic_ends_at,s.basic_paid_until)+interval '720 hours';
   update public.suppliers set basic_paid_until=until_at,basic_request=false where id=s.id;
 else
   if s.plan='page' then raise exception 'not_allowed'; end if;
   until_at:=greatest(now(),s.trial_ends_at,s.premium_paid_until)+interval '720 hours';
   update public.suppliers set premium_paid_until=until_at,page_request=false where id=s.id;
 end if;
 insert into public.supplier_manual_access_receipts(reference,supplier_id,plan,amount_ils,access_until) values(ref,s.id,p_plan,case when p_plan='basic' then 10 else 50 end,until_at);
 return jsonb_build_object('access_until',until_at,'reused',false);
end $$;
create or replace function public.supplier_basic_summary(p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s public.suppliers;cutoff timestamptz;begin
 if auth.uid() is null then raise exception 'not_signed_in'; end if;
 select * into s from public.suppliers where id=p_id and user_id=auth.uid();if not found then raise exception 'not_allowed';end if;
 if s.basic_started_at is null or s.basic_ends_at is null then return null;end if;
 cutoff:=least(now(),s.basic_ends_at);
 return (select jsonb_build_object('started_at',s.basic_started_at,'ends_at',s.basic_ends_at,'through',cutoff,'expired',now()>=s.basic_ends_at,'totals',jsonb_build_object('views',count(*) filter(where kind='view'),'whatsapp',count(*) filter(where kind='whatsapp'),'phone',count(*) filter(where kind='phone'),'links',count(*) filter(where kind in ('social','website')))) from public.supplier_events where supplier_id=s.id and created_at>=s.basic_started_at and created_at<cutoff);
end $$;
revoke all on function public.sup_basic_reserve(),public.sup_basic_approval(),public.sup_can_publish(public.suppliers,timestamptz),public.sup_basic_state(public.suppliers,timestamptz),public.sup_effective_plan(public.suppliers,timestamptz),public.sup_trial_state(public.suppliers,timestamptz) from public,anon,authenticated;
revoke all on function public.supplier_trial_offer(),public.suppliers_public_list(),public.supplier_public_get(text) from public;
grant execute on function public.supplier_trial_offer(),public.suppliers_public_list(),public.supplier_public_get(text) to anon,authenticated;
revoke all on function public.supplier_request_basic(uuid),public.supplier_admin_preserve_basic(uuid),public.supplier_admin_grant_access(uuid,text,text),public.supplier_basic_summary(uuid),public.supplier_mine(),public.supplier_admin_list() from public,anon;
grant execute on function public.supplier_request_basic(uuid),public.supplier_admin_preserve_basic(uuid),public.supplier_admin_grant_access(uuid,text,text),public.supplier_basic_summary(uuid),public.supplier_mine(),public.supplier_admin_list() to authenticated;

create or replace function public.supplier_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare owner boolean := sup_is_owner(); uid uuid := auth.uid(); cur public.suppliers; sid uuid; slug_in text;
begin
  if uid is null and not owner then raise exception 'not_signed_in'; end if;
  if nullif(p->>'id', '') is not null then
    select * into cur from public.suppliers where id = (p->>'id')::uuid for update;
    if cur.id is null then raise exception 'not_found'; end if;
    if not owner and cur.user_id is distinct from uid then raise exception 'not_allowed'; end if;
    if owner and (p ? 'review_revision' or (cur.status<>'approved' and p->>'status'='approved')) and p->>'review_revision' is distinct from cur.review_revision::text then raise exception 'review_stale';end if;
  else
    if not owner then
      perform pg_advisory_xact_lock(hashtextextended(uid::text,926));
      if exists (select 1 from public.suppliers where user_id = uid) then raise exception 'already_has_card'; end if;
    end if;
  end if;
  if char_length(trim(coalesce(p->>'name', ''))) < 2 then raise exception 'name_required'; end if;
  slug_in := lower(coalesce(nullif(p->>'slug', ''), ''));
  if slug_in <> '' and slug_in !~ '^[a-z0-9-]{3,40}$' then raise exception 'bad_slug'; end if;
  if slug_in <> '' and exists (select 1 from public.suppliers where slug = slug_in and id is distinct from cur.id) then raise exception 'slug_taken'; end if;

  if cur.id is null then
    if not owner and p->>'basic_terms_version' is distinct from 'supplier-launch-v2' then raise exception 'basic_terms_required'; end if;
    insert into public.suppliers(slug, user_id, status, plan, name,basic_terms_version)
    values (case when slug_in <> '' then slug_in else 's-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8) end,
            case when owner then null else uid end,
            case when owner then coalesce(nullif(p->>'status', ''), 'approved') else 'pending' end,
            case when owner then coalesce(nullif(p->>'plan', ''), 'card') else 'card' end,
            left(trim(p->>'name'), 60),case when owner then null else 'supplier-launch-v2' end)
    returning * into cur;
  end if;
  sid := cur.id;

  update public.suppliers set
    name = left(trim(p->>'name'), 60),
    tagline = sup_txt(p->>'tagline', 90),
    about = sup_txt(p->>'about', 1200),
    category = sup_txt(p->>'category', 40),
    area = sup_txt(p->>'area', 40),
    tags = coalesce((select array_agg(left(trim(t), 30)) from (select jsonb_array_elements_text(case when jsonb_typeof(p->'tags') = 'array' then p->'tags' else '[]'::jsonb end) t limit 6) x where trim(t) <> ''), '{}'),
    logo_url = sup_url(p->>'logo_url'), cover_url = sup_url(p->>'cover_url'),
    whatsapp = sup_phone(p->>'whatsapp'), phone = sup_phone(p->>'phone'),
    instagram = sup_url(p->>'instagram'), facebook = sup_url(p->>'facebook'), tiktok = sup_url(p->>'tiktok'),
    youtube = sup_url(p->>'youtube'), website = sup_url(p->>'website'),
    gallery = sup_list(p->'gallery', array['url'], 30),
    videos = sup_list(p->'videos', array['url'], 12),
    services = sup_list(p->'services', array['title'], 12),
    page_accent = case when (owner or public.sup_effective_plan(cur,now())='page') and p ? 'page_accent' then
      case when p->>'page_accent' ~ '^#[0-9A-Fa-f]{6}$' then lower(p->>'page_accent') when coalesce(p->>'page_accent','')='' then null else page_accent end
      else page_accent end,
    template = case when (p->>'template') ~ '^[1-5]$' then (p->>'template')::int else template end,
    slug = case when owner and slug_in <> '' and (coalesce(p->>'status',status)<>'pending' or approved_snapshot is null) then slug_in else slug end,
    -- A supplier's own edit to a live card goes back to review: nothing new reaches the public page unchecked.
    status = case when owner and p->>'status' in ('pending','approved','hidden') then p->>'status'
                  when not owner and status = 'approved' then 'pending' else status end,
    plan = case when owner and p->>'plan' in ('card','page') then p->>'plan' else plan end,
    page_request = case when owner and p->>'plan' = 'page' then false else page_request end,
    updated_at = now()
  where id = sid returning * into cur;
  return sup_public(cur) || jsonb_build_object('status', cur.status, 'page_request', cur.page_request,'review_revision',cur.review_revision,'has_live_snapshot',cur.approved_snapshot is not null);
end; $$;


revoke all on function public.supplier_save(jsonb) from public,anon;
grant execute on function public.supplier_save(jsonb) to authenticated;

create or replace function public.supplier_track(p_id uuid,p_kind text,p_visitor uuid default null) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_kind not in ('view','whatsapp','phone','social','website','card') then return;end if;
 if not exists(select 1 from public.suppliers s where s.id=p_id and public.sup_can_publish(s,now())) then return;end if;
 insert into public.supplier_events(supplier_id,kind,visitor) values(p_id,p_kind,p_visitor);
end $$;
revoke all on function public.supplier_track(uuid,text,uuid) from public;
grant execute on function public.supplier_track(uuid,text,uuid) to anon,authenticated;

-- Owner reviews the precise revision shown in their moderation list. Hide is always
-- immediate, even if a draft changed while the admin was looking at it.
create or replace function public.supplier_admin_set_status(p_id uuid,p_status text,p_revision uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.suppliers;begin
 if not public.sup_is_owner() then raise exception 'not_allowed';end if;
 if p_status is null or p_status not in ('approved','hidden') then raise exception 'not_allowed';end if;
 select * into s from public.suppliers where id=p_id for update;if not found then raise exception 'not_allowed';end if;
 if p_status='approved' and s.review_revision is distinct from p_revision then raise exception 'review_stale';end if;
 update public.suppliers set status=p_status,updated_at=now() where id=p_id returning * into s;
 return jsonb_build_object('status',s.status,'review_revision',s.review_revision,'is_public',public.sup_can_publish(s,now()));
end $$;
revoke all on function public.supplier_admin_set_status(uuid,text,uuid) from public,anon;
grant execute on function public.supplier_admin_set_status(uuid,text,uuid) to authenticated;
revoke all on function public.sup_trial_public(public.suppliers,timestamptz) from public,anon,authenticated;
