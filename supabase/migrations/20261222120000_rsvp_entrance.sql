-- Entrance QR for RSVP events (owner 22.12.2026): guests scan one code at the door, see their table and are marked as
-- arrived; the organizer sees how many are inside. The code carries a key only the organizer has, so the ordinary
-- invitation link cannot mark anyone. Safe to run twice. Applied automatically by .github/workflows/apply-migrations.yml.
alter table public.rsvp_marks add column if not exists arrived_at timestamptz;

create or replace function public.rsvp_door_key(p_host_token text)
returns text language sql immutable set search_path = '' as $$ select substr(md5(p_host_token || ':door'), 1, 10) $$;
revoke all on function public.rsvp_door_key(text) from public, anon, authenticated;

-- Same as 202611050002_rsvp_smart_seating.sql, with arrivals and the door key for the organizer.
create or replace function public.rsvp_extras_get(p_code text, p_device_token text default null, p_host_token text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare e public.rsvp_events := rsvp_find(p_code); x jsonb; host boolean; my_table smallint;
begin
  select data into x from public.rsvp_extras where event_id = e.id;
  x := coalesce(x, '{}'::jsonb);
  host := p_host_token is not null and p_host_token = e.host_token;
  if host then
    return jsonb_build_object('extras', x, 'door', rsvp_door_key(e.host_token), 'marks', coalesce((select jsonb_object_agg(m.response_id, jsonb_build_object('paid', m.paid, 'table', m.table_no, 'group', m.grp, 'arrived', m.arrived_at is not null))
      from public.rsvp_marks m join public.rsvp_responses r on r.id = m.response_id where r.event_id = e.id), '{}'::jsonb));
  end if;
  if (x->>'show_table') = 'true' and p_device_token is not null then
    select m.table_no into my_table from public.rsvp_marks m join public.rsvp_responses r on r.id = m.response_id
      where r.event_id = e.id and r.device_token = p_device_token;
  end if;
  return jsonb_build_object('extras', x, 'my_table', my_table);
end; $$;

create or replace function public.rsvp_mark(p_code text, p_host_token text, p_response_id uuid, p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.rsvp_events := rsvp_host_find(p_code, p_host_token); t int; g text; a boolean := coalesce((p->>'arrived')::boolean, false); m public.rsvp_marks;
begin
  if not exists (select 1 from public.rsvp_responses where id = p_response_id and event_id = e.id) then raise exception 'not_found'; end if;
  t := case when jsonb_typeof(p->'table') = 'number' then (p->>'table')::int end;
  if t is not null and (t < 1 or t > 200) then raise exception 'bad_number'; end if;
  g := left(nullif(btrim(coalesce(p->>'group', '')), ''), 30);
  insert into public.rsvp_marks(response_id, paid, table_no, grp, arrived_at) values (p_response_id, coalesce((p->>'paid')::boolean, false), t, g, case when a then now() end)
  on conflict (response_id) do update set
    paid = case when p ? 'paid' then coalesce((p->>'paid')::boolean, false) else public.rsvp_marks.paid end,
    table_no = case when p ? 'table' then t else public.rsvp_marks.table_no end,
    grp = case when p ? 'group' then g else public.rsvp_marks.grp end,
    arrived_at = case when not (p ? 'arrived') then public.rsvp_marks.arrived_at when a then coalesce(public.rsvp_marks.arrived_at, now()) end,
    updated_at = now()
  returning * into m;
  return jsonb_build_object('paid', m.paid, 'table', m.table_no, 'group', m.grp, 'arrived', m.arrived_at is not null);
end; $$;

-- A guest at the door. Without a name: the reply sent from this phone. With a name: an exact match, or the only reply
-- that starts with it. Returns { found, name, people, table } or { found: false, many }.
create or replace function public.rsvp_door(p_code text, p_key text, p_device_token text default null, p_name text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.rsvp_events := rsvp_find(p_code); r public.rsvp_responses; m public.rsvp_marks; q text; n int;
begin
  if p_key is null or p_key <> rsvp_door_key(e.host_token) then raise exception 'not_owner'; end if;
  perform gt_rate_check('rsvp_door', 1500, 20000);
  q := lower(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g'));
  if q = '' then
    if not gt_token_ok(p_device_token) then return jsonb_build_object('found', false); end if;
    select * into r from public.rsvp_responses where event_id = e.id and device_token = p_device_token and status <> 'no';
  else
    if length(q) < 2 or length(q) > 40 then return jsonb_build_object('found', false); end if;
    select count(*) into n from public.rsvp_responses where event_id = e.id and status <> 'no' and lower(regexp_replace(btrim(name), '\s+', ' ', 'g')) = q;
    if n = 1 then
      select * into r from public.rsvp_responses where event_id = e.id and status <> 'no' and lower(regexp_replace(btrim(name), '\s+', ' ', 'g')) = q;
    elsif n = 0 then
      select count(*) into n from public.rsvp_responses where event_id = e.id and status <> 'no' and starts_with(lower(regexp_replace(btrim(name), '\s+', ' ', 'g')), q);
      if n = 1 then select * into r from public.rsvp_responses where event_id = e.id and status <> 'no' and starts_with(lower(regexp_replace(btrim(name), '\s+', ' ', 'g')), q); end if;
    end if;
    if r.id is null then return jsonb_build_object('found', false, 'many', n > 1); end if;
  end if;
  if r.id is null then return jsonb_build_object('found', false); end if;
  insert into public.rsvp_marks(response_id, arrived_at) values (r.id, now())
  on conflict (response_id) do update set arrived_at = coalesce(public.rsvp_marks.arrived_at, now()), updated_at = now()
  returning * into m;
  return jsonb_build_object('found', true, 'name', r.name, 'people', greatest(1, r.kids + r.adults), 'table', m.table_no);
end; $$;

revoke all on function public.rsvp_extras_get(text, text, text), public.rsvp_mark(text, text, uuid, jsonb), public.rsvp_door(text, text, text, text) from public;
grant execute on function public.rsvp_extras_get(text, text, text), public.rsvp_mark(text, text, uuid, jsonb), public.rsvp_door(text, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
