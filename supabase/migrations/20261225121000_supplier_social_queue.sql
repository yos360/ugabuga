-- Voluntary social promotion queue. No networking, posting or paid promotion happens here.
create table if not exists public.supplier_social_queue (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  kind text not null check (kind in ('intro','followup')),
  caption text not null check (char_length(caption) between 10 and 600),
  media_url text,
  instagram boolean not null,
  tiktok boolean not null,
  consent_version text not null check (consent_version='social-2026-12-v1'),
  consent_at timestamptz not null default now(),
  status text not null default 'requested' check(status in ('requested','approved','rejected','withdrawn','published')),
  instagram_url text,
  tiktok_url text,
  updated_at timestamptz not null default now(),
  check(instagram or tiktok)
);
alter table public.supplier_social_queue enable row level security;
revoke all on public.supplier_social_queue from public, anon, authenticated;
create unique index if not exists supplier_social_one_open on public.supplier_social_queue(supplier_id) where status in ('requested','approved');
create index if not exists supplier_social_by_supplier on public.supplier_social_queue(supplier_id,consent_at desc);

create or replace function public.supplier_social_offer() returns boolean language sql stable set search_path='' as $$ select true $$;
create or replace function public.supplier_social_mine(p_supplier uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(q) order by q.consent_at desc),'[]'::jsonb) from public.supplier_social_queue q
  where q.supplier_id=p_supplier and exists (select 1 from public.suppliers s where s.id=p_supplier and s.user_id=auth.uid());
$$;
create or replace function public.supplier_social_submit(p_supplier uuid,p_caption text,p_media text,p_instagram boolean,p_tiktok boolean,p_consent_version text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s public.suppliers; q public.supplier_social_queue; k text; media text; uid uuid:=auth.uid();
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if p_consent_version is distinct from 'social-2026-12-v1' or not (coalesce(p_instagram,false) or coalesce(p_tiktok,false)) then raise exception 'social_consent_required'; end if;
  select * into s from public.suppliers where id=p_supplier and user_id=uid for update;
  if not found then raise exception 'not_allowed'; end if;
  if s.status<>'approved' or not public.sup_can_publish(s,now()) then raise exception 'social_card_not_approved'; end if;
  if exists (select 1 from public.supplier_social_queue where supplier_id=s.id and status in ('requested','approved')) then raise exception 'social_open_request'; end if;
  k := case when exists (select 1 from public.supplier_social_queue where supplier_id=s.id and (instagram_url is not null or tiktok_url is not null)) then 'followup' else 'intro' end;
  if k='followup' and public.sup_effective_plan(s,now())<>'page' then raise exception 'social_premium_required'; end if;
  if char_length(trim(coalesce(p_caption,''))) not between 10 and 600 then raise exception 'social_caption_length'; end if;
  media := nullif(trim(coalesce(p_media,'')),'');
  -- Nonempty source must be an HTTPS asset already listed on the approved card. Owner moderation still required.
  if media is not null and (public.sup_url(media) is null or not (
    media=coalesce(s.logo_url,'') or media=coalesce(s.cover_url,'') or
    exists (select 1 from jsonb_array_elements(s.gallery || s.videos) e where e->>'url'=media))) then raise exception 'social_media_not_on_card'; end if;
  insert into public.supplier_social_queue(supplier_id,kind,caption,media_url,instagram,tiktok,consent_version)
    values(s.id,k,trim(p_caption),media,coalesce(p_instagram,false),coalesce(p_tiktok,false),p_consent_version) returning * into q;
  return to_jsonb(q);
end $$;
create or replace function public.supplier_social_withdraw(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare q public.supplier_social_queue; begin
  update public.supplier_social_queue t set status='withdrawn',updated_at=now() where t.id=p_id and t.status in ('requested','approved','published')
  and exists(select 1 from public.suppliers s where s.id=t.supplier_id and s.user_id=auth.uid()) returning * into q;
  if not found then raise exception 'not_allowed'; end if; return to_jsonb(q);
end $$;
create or replace function public.supplier_social_admin_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
  return coalesce((select jsonb_agg(to_jsonb(q)||jsonb_build_object('supplier_name',s.name,'supplier_slug',s.slug,'supplier_status',s.status) order by (q.status='requested') desc,q.consent_at desc)
  from (select * from public.supplier_social_queue order by (status='requested') desc,consent_at desc limit 200) q join public.suppliers s on s.id=q.supplier_id),'[]'::jsonb);
end $$;
create or replace function public.supplier_social_admin_decide(p_id uuid,p_decision text) returns jsonb language plpgsql security definer set search_path='' as $$
declare q public.supplier_social_queue; begin
  if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
  if p_decision is null or p_decision not in ('approved','rejected') then raise exception 'not_allowed'; end if;
  update public.supplier_social_queue t set status=p_decision,updated_at=now() where t.id=p_id and t.status='requested'
    and (p_decision='rejected' or exists(select 1 from public.suppliers s where s.id=t.supplier_id and public.sup_can_publish(s,now()) and (t.kind='intro' or public.sup_effective_plan(s,now())='page'))) returning * into q;
  if not found then raise exception 'not_allowed'; end if; return to_jsonb(q);
end $$;
-- Record only a link an operator has verified after separate publication. Does not publish anything.
create or replace function public.supplier_social_record_link(p_id uuid,p_platform text,p_url text) returns jsonb language plpgsql security definer set search_path='' as $$
declare q public.supplier_social_queue; begin
  if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
  if p_platform is null or p_platform not in ('instagram','tiktok') or public.sup_url(p_url) is null or not ((p_platform='instagram' and p_url ~ '^https://(www\.)?instagram\.com/(p|reel)/[A-Za-z0-9_-]+/?$') or (p_platform='tiktok' and p_url ~ '^https://(www\.)?tiktok\.com/@[A-Za-z0-9._-]+/video/[0-9]+/?$')) then raise exception 'social_bad_link'; end if;
  select * into q from public.supplier_social_queue t where t.id=p_id and t.status='approved' and exists(select 1 from public.suppliers s where s.id=t.supplier_id and public.sup_can_publish(s,now()) and (t.kind='intro' or public.sup_effective_plan(s,now())='page')) for update;
  if not found or (p_platform='instagram' and (not q.instagram or q.instagram_url is not null)) or (p_platform='tiktok' and (not q.tiktok or q.tiktok_url is not null)) then raise exception 'not_allowed'; end if;
  if p_platform='instagram' then q.instagram_url:=p_url; else q.tiktok_url:=p_url; end if;
  update public.supplier_social_queue set instagram_url=q.instagram_url,tiktok_url=q.tiktok_url,updated_at=now(),status=case when (not q.instagram or q.instagram_url is not null) and (not q.tiktok or q.tiktok_url is not null) then 'published' else 'approved' end where id=q.id returning * into q;
  return to_jsonb(q);
end $$;
revoke all on function public.supplier_social_offer() from public;
grant execute on function public.supplier_social_offer() to anon,authenticated;
revoke all on function public.supplier_social_submit(uuid,text,text,boolean,boolean,text), public.supplier_social_mine(uuid), public.supplier_social_withdraw(uuid), public.supplier_social_admin_list(), public.supplier_social_admin_decide(uuid,text), public.supplier_social_record_link(uuid,text,text) from public,anon;
grant execute on function public.supplier_social_submit(uuid,text,text,boolean,boolean,text), public.supplier_social_mine(uuid), public.supplier_social_withdraw(uuid), public.supplier_social_admin_list(), public.supplier_social_admin_decide(uuid,text), public.supplier_social_record_link(uuid,text,text) to authenticated;
