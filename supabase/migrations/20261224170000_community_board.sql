-- The board of UGABUGA (/board and the home page; owner, 24.12.2026): our own daily posts come from src/data/whatsNew.js,
-- and visitors react, comment and send ideas, requests, thank-yous and pictures of things they made.
-- Children read the site: nothing a visitor sends is public before the owner approves it. No account, no email, no visitor id.
-- Safe to run twice. Applied automatically by .github/workflows/apply-migrations.yml.

create table if not exists public.board_posts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('idea', 'request', 'thanks', 'made', 'comment')),
  parent text check (parent is null or parent ~ '^(n:/[A-Za-z0-9_./-]{0,150}|p[0-9]{1,12})$'),
  body text not null check (char_length(body) <= 300),
  name text check (name is null or char_length(name) <= 24),
  photo text check (photo is null or (char_length(photo) <= 420000 and photo ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+=*$')),
  reply text check (reply is null or char_length(reply) <= 400),
  status text not null default 'new' check (status in ('new', 'ok', 'gone'))
);
create table if not exists public.board_likes (
  k text primary key check (k ~ '^(n:/[A-Za-z0-9_./-]{0,150}|p[0-9]{1,12})$'),
  n int not null default 0
);
create index if not exists board_posts_status on public.board_posts(status, id desc);
alter table public.board_posts enable row level security;
alter table public.board_likes enable row level security;
revoke all on public.board_posts, public.board_likes from anon, authenticated;

create or replace function public.board_list()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'posts', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'at', p.created_at, 'kind', p.kind, 'parent', p.parent,
        'body', p.body, 'name', p.name, 'photo', p.photo is not null, 'reply', p.reply) order by p.id desc)
      from (select * from public.board_posts where status = 'ok' order by id desc limit 200) p), '[]'::jsonb),
    'likes', coalesce((select jsonb_object_agg(l.k, l.n) from (select * from public.board_likes where n > 0 order by n desc limit 400) l), '{}'::jsonb));
$$;
create or replace function public.board_photo(p_id bigint)
returns text language sql stable security definer set search_path = '' as $$
  select photo from public.board_posts where id = p_id and status = 'ok';
$$;

create or replace function public.board_send(p_kind text, p_parent text, p_body text, p_name text, p_photo text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_body text := btrim(regexp_replace(coalesce(p_body, ''), '\s+', ' ', 'g'));
  v_name text := nullif(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), '');
begin
  if p_kind is null or p_kind not in ('idea', 'request', 'thanks', 'made', 'comment') or char_length(v_body) > 300 or char_length(coalesce(v_name, '')) > 24 then raise exception 'bad_request'; end if;
  if (p_kind = 'comment') <> (p_parent is not null) or (p_photo is not null and p_kind <> 'made') then raise exception 'bad_request'; end if;
  if char_length(v_body) < 2 and p_photo is null then raise exception 'message_required'; end if;
  perform public.gt_check_text(v_body, true);
  perform public.gt_check_text(v_name, true);
  if coalesce(v_name, '') ~* '(עוגה בוגה|ugabuga)' then raise exception 'inappropriate'; end if; -- only our own posts carry our name
  if (select count(*) from (select 1 from public.board_posts where created_at > now() - interval '10 minutes' limit 40) q) >= 40
    or (p_photo is not null and (select count(*) from (select 1 from public.board_posts where status = 'new' and photo is not null limit 60) q) >= 60) then raise exception 'rate_limited'; end if;
  insert into public.board_posts(kind, parent, body, name, photo) values (p_kind, p_parent, v_body, v_name, p_photo);
  return true;
end;
$$;
create or replace function public.board_like(p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_key is null or p_key !~ '^(n:/[A-Za-z0-9_./-]{0,150}|p[0-9]{1,12})$' then return; end if;
  if (select count(*) from (select 1 from public.board_likes limit 5000) q) >= 5000 and not exists (select 1 from public.board_likes where k = p_key) then return; end if;
  insert into public.board_likes(k, n) values (p_key, 1) on conflict (k) do update set n = public.board_likes.n + 1;
end;
$$;

create or replace function public.owner_board_list()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.status = 'new' desc, x.id desc) from (
    select id, created_at, kind, parent, body, name, case when status = 'new' then photo end photo, photo is not null has_photo, reply, status
    from public.board_posts where status <> 'gone' order by status = 'new' desc, id desc limit 100) x), '[]'::jsonb);
end;
$$;
-- Taking a post down also deletes its text and picture.
create or replace function public.owner_board_set(p_id bigint, p_status text, p_reply text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  if p_status = 'gone' then delete from public.board_posts where id = p_id;
  else update public.board_posts set status = case when p_status = 'ok' then 'ok' else status end, reply = nullif(btrim(coalesce(p_reply, '')), '') where id = p_id; end if;
  return found;
end;
$$;
-- How many posts wait, for the owner's numbers page (server only).
create or replace function public.dash_board_wait()
returns int language sql stable security definer set search_path = '' as $$ select count(*)::int from public.board_posts where status = 'new' $$;

revoke all on function public.board_list(), public.board_photo(bigint), public.board_send(text, text, text, text, text), public.board_like(text),
  public.owner_board_list(), public.owner_board_set(bigint, text, text), public.dash_board_wait() from public, anon, authenticated;
grant execute on function public.board_list(), public.board_photo(bigint), public.board_send(text, text, text, text, text), public.board_like(text) to anon, authenticated;
grant execute on function public.owner_board_list(), public.owner_board_set(bigint, text, text) to authenticated;
grant execute on function public.dash_board_wait() to service_role;
