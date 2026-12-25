-- Premium landing page: original supplier posts and adult reviews/comments, all queued for moderation.
create table if not exists public.supplier_page_content (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  author_id uuid not null,
  kind text not null check(kind in ('post','review','comment')),
  parent_id uuid references public.supplier_page_content(id) on delete cascade,
  body text not null check(char_length(body) between 10 and 1200),
  rating int check(rating between 1 and 5),
  status text not null default 'pending' check(status in ('pending','approved','rejected','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check((kind='comment' and parent_id is not null) or (kind<>'comment' and parent_id is null)),
  check((kind='review' and rating is not null) or (kind<>'review' and rating is null))
);
alter table public.supplier_page_content enable row level security;
revoke all on public.supplier_page_content from public,anon,authenticated;
create index if not exists supplier_page_contents_by on public.supplier_page_content(supplier_id,status,created_at desc);
create index if not exists supplier_page_contents_author on public.supplier_page_content(author_id,created_at desc);
create unique index if not exists supplier_page_review_once on public.supplier_page_content(supplier_id,author_id) where kind='review' and status in ('pending','approved');

create or replace function public.supplier_content_offer() returns boolean language sql stable set search_path='' as $$ select true $$;
create or replace function public.sup_content_display(c public.supplier_page_content) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('id',c.id,'kind',c.kind,'parent_id',c.parent_id,'body',c.body,'rating',c.rating,'created_at',c.created_at);
$$;
create or replace function public.supplier_content_public(p_supplier uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(public.sup_content_display(c) order by c.created_at desc),'[]'::jsonb)
  from (select t.* from public.supplier_page_content t where t.supplier_id=p_supplier and t.status='approved'
    and exists(select 1 from public.suppliers s where s.id=p_supplier and public.sup_can_publish(s,now()) and public.sup_effective_plan(s,now())='page')
    and (t.kind<>'comment' or exists(select 1 from public.supplier_page_content p where p.id=t.parent_id and p.supplier_id=p_supplier and p.kind='post' and p.status='approved'))
    order by t.created_at desc limit 100) c;
$$;
create or replace function public.supplier_content_mine(p_supplier uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(public.sup_content_display(c)||jsonb_build_object('status',c.status) order by c.created_at desc),'[]'::jsonb)
  from (select * from public.supplier_page_content where supplier_id=p_supplier and author_id=auth.uid() order by created_at desc limit 100) c;
$$;
create or replace function public.supplier_content_submit(p_supplier uuid,p_kind text,p_body text,p_rating int,p_parent uuid,p_adult boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); s public.suppliers; c public.supplier_page_content; clean text:=trim(coalesce(p_body,''));
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if p_adult is distinct from true then raise exception 'content_adult_required'; end if;
  if p_kind is null or p_kind not in ('post','review','comment') then raise exception 'not_allowed'; end if;
  if char_length(clean) not between 10 and 1200 or clean ~ '[<>]' then raise exception 'content_invalid'; end if;
  -- Never collect phone, email, links or child identifiers from public comments/reviews; human moderation also required.
  if p_kind<>'post' and (clean ~* '(https?://|www\.|[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}|[0-9][0-9 +().-]{7,}[0-9])') then raise exception 'content_private_info'; end if;
  select * into s from public.suppliers where id=p_supplier and public.sup_can_publish(suppliers,now()) for update;
  if not found or public.sup_effective_plan(s,now())<>'page' then raise exception 'content_premium_required'; end if;
  if p_kind='post' then
    if s.user_id is distinct from uid or p_parent is not null or p_rating is not null then raise exception 'not_allowed'; end if;
  elsif p_kind='review' then
    if s.user_id is not distinct from uid or p_parent is not null or p_rating is null or p_rating not between 1 and 5 then raise exception 'not_allowed'; end if;
    if exists(select 1 from public.supplier_page_content where supplier_id=s.id and author_id=uid and kind='review' and status in ('pending','approved')) then raise exception 'content_review_exists'; end if;
  else
    if p_rating is not null or p_parent is null or not exists(select 1 from public.supplier_page_content where id=p_parent and supplier_id=s.id and kind='post' and status='approved') then raise exception 'not_allowed'; end if;
  end if;
  -- Serialise the per-account quota across different suppliers as well.
  perform pg_advisory_xact_lock(hashtextextended(uid::text,724));
  if (select count(*) from public.supplier_page_content where author_id=uid and created_at>now()-interval '24 hours')>=5 then raise exception 'content_rate_limit'; end if;
  insert into public.supplier_page_content(supplier_id,author_id,kind,parent_id,body,rating) values(s.id,uid,p_kind,p_parent,clean,p_rating) returning * into c;
  return public.sup_content_display(c)||jsonb_build_object('status',c.status);
end $$;
create or replace function public.supplier_content_withdraw(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.supplier_page_content; begin
  update public.supplier_page_content set status='hidden',updated_at=now() where id=p_id and author_id=auth.uid() and status in ('pending','approved') returning * into c;
  if not found then raise exception 'not_allowed'; end if;return public.sup_content_display(c)||jsonb_build_object('status',c.status);
end $$;
create or replace function public.supplier_content_admin_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
  return coalesce((select jsonb_agg(public.sup_content_display(c)||jsonb_build_object('status',c.status,'supplier_name',s.name,'supplier_slug',s.slug) order by (c.status='pending') desc,c.created_at desc) from (select * from public.supplier_page_content order by (status='pending') desc,created_at desc limit 200) c join public.suppliers s on s.id=c.supplier_id),'[]'::jsonb);
end $$;
create or replace function public.supplier_content_admin_decide(p_id uuid,p_status text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.supplier_page_content; begin
  if not public.sup_is_owner() then raise exception 'not_allowed'; end if;
  if p_status is null or p_status not in ('approved','rejected','hidden') then raise exception 'not_allowed'; end if;
  update public.supplier_page_content t set status=p_status,updated_at=now() where t.id=p_id
    and ((t.status='pending' and p_status in ('approved','rejected','hidden')) or(t.status='approved' and p_status='hidden'))
    and (p_status<>'approved' or (exists(select 1 from public.suppliers s where s.id=t.supplier_id and public.sup_can_publish(s,now()) and public.sup_effective_plan(s,now())='page')
    and (t.kind<>'comment' or exists(select 1 from public.supplier_page_content p where p.id=t.parent_id and p.supplier_id=t.supplier_id and p.kind='post' and p.status='approved')))) returning * into c;
  if not found then raise exception 'not_allowed'; end if;return public.sup_content_display(c)||jsonb_build_object('status',c.status);
end $$;
revoke all on function public.sup_content_display(public.supplier_page_content) from public,anon,authenticated;
revoke all on function public.supplier_content_offer(),public.supplier_content_public(uuid) from public;
grant execute on function public.supplier_content_offer(),public.supplier_content_public(uuid) to anon,authenticated;
revoke all on function public.supplier_content_mine(uuid),public.supplier_content_submit(uuid,text,text,int,uuid,boolean),public.supplier_content_withdraw(uuid),public.supplier_content_admin_list(),public.supplier_content_admin_decide(uuid,text) from public,anon;
grant execute on function public.supplier_content_mine(uuid),public.supplier_content_submit(uuid,text,text,int,uuid,boolean),public.supplier_content_withdraw(uuid),public.supplier_content_admin_list(),public.supplier_content_admin_decide(uuid,text) to authenticated;
