-- Thank-you gifts and "the creation of the month" of the board (owner, 24.12.2026). Everyone whose post is approved gets a small gift;
-- each month the owner chooses one creation by the published criteria (/board/rules). No draw, and never for sharing or liking.
-- The browser that sent the post keeps a secret token; only that token opens the gift. An email is optional (creations only), is seen only
-- by the owner, and is deleted after 100 days. Safe to run twice. Applied automatically by .github/workflows/apply-migrations.yml.
alter table public.board_posts add column if not exists win text check (win is null or win ~ '^20[0-9]{2}-[0-9]{2}$');
create unique index if not exists board_posts_win on public.board_posts(win) where win is not null;
create table if not exists public.board_gifts (
  token text primary key check (token ~ '^[a-f0-9]{24}$'),
  post_id bigint not null references public.board_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  mail text check (mail is null or (char_length(mail) <= 120 and mail ~ '^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]{2,}$')),
  small_at timestamptz,
  big_at timestamptz
);
create index if not exists board_gifts_post on public.board_gifts(post_id);
alter table public.board_gifts enable row level security;
revoke all on public.board_gifts from anon, authenticated;

create or replace function public.board_send(p_kind text, p_parent text, p_body text, p_name text, p_photo text, p_gift text, p_mail text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_mail text := lower(nullif(btrim(coalesce(p_mail, '')), ''));
begin
  if p_gift is null or p_gift !~ '^[a-f0-9]{24}$' then raise exception 'bad_request'; end if;
  if v_mail is not null and (p_kind <> 'made' or char_length(v_mail) > 120 or v_mail !~ '^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]{2,}$') then raise exception 'bad_mail'; end if;
  perform public.board_send(p_kind, p_parent, p_body, p_name, p_photo);
  insert into public.board_gifts(token, post_id, mail) values (p_gift, currval(pg_get_serial_sequence('public.board_posts', 'id')), v_mail) on conflict do nothing;
  return true;
end;
$$;
-- What the visitor's own approved posts brought: only for the tokens the browser sends.
create or replace function public.board_gift_status(p_tokens text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('t', g.token, 'small', g.small_at is null, 'win', case when g.big_at is null then p.win end)), '[]'::jsonb)
  from public.board_gifts g join public.board_posts p on p.id = g.post_id
  where g.token = any(p_tokens[1:20]) and p.status = 'ok';
$$;
-- Server only (functions/api/board-gift.js): marks a gift as collected, once. p_undo gives it back when the order could not be written.
create or replace function public.board_gift_take(p_token text, p_big boolean, p_undo boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_undo then
    update public.board_gifts set small_at = case when p_big then small_at end, big_at = case when p_big then null else big_at end where token = p_token;
  elsif p_big then
    update public.board_gifts g set big_at = now() from public.board_posts p where g.token = p_token and p.id = g.post_id and p.status = 'ok' and p.win is not null and g.big_at is null;
  else
    update public.board_gifts g set small_at = now() from public.board_posts p where g.token = p_token and p.id = g.post_id and p.status = 'ok' and g.small_at is null;
  end if;
  return found;
end;
$$;

create or replace function public.board_list()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'posts', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'at', p.created_at, 'kind', p.kind, 'parent', p.parent,
        'body', p.body, 'name', p.name, 'photo', p.photo is not null, 'reply', p.reply, 'win', p.win) order by p.id desc)
      from (select * from public.board_posts where status = 'ok' order by id desc limit 200) p), '[]'::jsonb),
    'likes', coalesce((select jsonb_object_agg(l.k, l.n) from (select * from public.board_likes where n > 0 order by n desc limit 400) l), '{}'::jsonb));
$$;
-- The month a creation competes in (Israel time); posts from December 2026 join the first round.
create or replace function public.board_month(p_at timestamptz)
returns text language sql stable set search_path = '' as $$ select greatest(to_char(p_at at time zone 'Asia/Jerusalem', 'YYYY-MM'), '2027-01') $$;
-- Owner: choose this creation for its month, or take that back. One a month; a prize that was collected stays.
create or replace function public.owner_board_win(p_id bigint)
returns text language plpgsql security definer set search_path = '' as $$
declare v_month text; v_other bigint;
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  select public.board_month(created_at) into v_month from public.board_posts where id = p_id and status = 'ok' and kind = 'made';
  if v_month is null then raise exception 'bad_request'; end if;
  select id into v_other from public.board_posts where win = v_month;
  if exists (select 1 from public.board_gifts where post_id = v_other and big_at is not null) then raise exception 'collected'; end if;
  update public.board_posts set win = null where id = v_other;
  if v_other is not distinct from p_id then return null; end if;
  update public.board_posts set win = v_month where id = p_id;
  return v_month;
end;
$$;
-- Owner: who left an email, and the winner's private token. Old addresses are deleted on the way.
create or replace function public.owner_board_gifts()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  update public.board_gifts set mail = null where mail is not null and created_at < now() - interval '100 days';
  return coalesce((select jsonb_object_agg(p.id, jsonb_build_object('win', p.win, 'mail', g.mail, 'big', g.big_at is not null, 'token', case when p.win is not null then g.token end))
    from public.board_posts p join public.board_gifts g on g.post_id = p.id where p.kind = 'made'), '{}'::jsonb);
end;
$$;
revoke all on function public.board_send(text, text, text, text, text, text, text), public.board_gift_status(text[]), public.board_gift_take(text, boolean, boolean),
  public.owner_board_win(bigint), public.owner_board_gifts(), public.board_month(timestamptz) from public, anon, authenticated;
grant execute on function public.board_send(text, text, text, text, text, text, text), public.board_gift_status(text[]) to anon, authenticated;
grant execute on function public.board_gift_take(text, boolean, boolean) to service_role;
grant execute on function public.owner_board_win(bigint), public.owner_board_gifts() to authenticated;
