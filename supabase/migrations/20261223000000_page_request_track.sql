-- A private tracking link for a page request (owner, 23.12.2026: "ביקשתם והכנו"). The visitor gets a random code when the
-- request is saved; /request/status?c=<code> shows only the state and, once the page is live, its public title and link.
-- Never the request text, the audience or the email. Safe to run again.
alter table public.page_requests add column if not exists track text;
create unique index if not exists page_requests_track_idx on public.page_requests(track) where track is not null;

create or replace function public.record_page_request_track(p_request text, p_audience text default null, p_email text default null,
  p_from_path text default null, p_source text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_code text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 20);
  v_id bigint;
  v_before bigint;
begin
  select coalesce(max(id), 0) into v_before from public.page_requests;
  if not public.record_page_request(p_request, p_audience, p_email, p_from_path, p_source) then return null; end if;
  select id into v_id from public.page_requests
    where id > v_before and track is null and request = btrim(regexp_replace(coalesce(p_request, ''), '\s+', ' ', 'g'))
    order by id desc limit 1;
  -- The same text was already asked for today: it is being made, but there is no new row to follow.
  if v_id is null then return ''; end if;
  update public.page_requests set track = v_code where id = v_id;
  return v_code;
end;
$$;
revoke all on function public.record_page_request_track(text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.record_page_request_track(text,text,text,text,text) to anon, authenticated;

create or replace function public.page_request_track(p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('at', r.created_at::date,
    'state', case when r.status = 'done' and r.live_at is not null then 'live' when r.status = 'done' then 'soon'
      when r.status = 'declined' then 'declined' when r.status = 'planned' then 'planned' else 'new' end,
    'title', case when r.status = 'done' and r.live_at is not null then r.public_title end,
    'path', case when r.status = 'done' and r.live_at is not null then r.result_path end)
  from public.page_requests r where p_code ~ '^[a-f0-9]{20}$' and r.track = p_code;
$$;
revoke all on function public.page_request_track(text) from public, anon, authenticated;
grant execute on function public.page_request_track(text) to anon, authenticated;
