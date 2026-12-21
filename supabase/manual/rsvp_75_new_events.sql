-- Apply only after the matching client and checkout sync are verified.
-- Existing rows retain 1000 permanently. Only events created after this migration inherit 75.
begin;
set local lock_timeout = '5s';
alter table public.rsvp_events
  add column if not exists pro boolean not null default false,
  add column if not exists free_response_cap smallint not null default 1000;
CREATE OR REPLACE FUNCTION public.rsvp_public(e rsvp_events)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object(
    'code', e.code, 'kind', e.kind, 'title', e.title, 'date', e.event_date, 'time', e.event_time,
    'place', e.place, 'deadline', e.deadline, 'note', e.note, 'invitees', e.invitees,
    'expires_at', e.expires_at, 'free_response_cap', e.free_response_cap,
    'yes_count', (select count(*) from public.rsvp_responses r where r.event_id = e.id and r.status = 'yes'));
$function$;
CREATE OR REPLACE FUNCTION public.rsvp_answer(p_code text, p_device_token text, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare e public.rsvp_events := public.rsvp_find(p_code); r public.rsvp_responses; v_status text := p->>'status'; v_name text;
        v_kids int; v_adults int;
begin
  if not gt_token_ok(p_device_token) then raise exception 'bad_token'; end if;
  v_name := gt_no_links(gt_txt(p->>'name', 40));
  if v_name is null then raise exception 'name_required'; end if;
  if v_status is null or v_status not in ('yes', 'no', 'maybe') then raise exception 'bad_status'; end if;
  v_kids := case when v_status = 'no' then 0 else greatest(0, least(20, coalesce((p->>'kids')::numeric::int, 0))) end;
  v_adults := case when v_status = 'no' then 0 else greatest(0, least(20, coalesce((p->>'adults')::numeric::int, 0))) end;
  perform gt_rate_check('rsvp_answer', 120, 10000);
  -- Serialize capacity checks and answer writes for this event only. Re-read any concurrent purchase.
  select * into e from public.rsvp_events v where v.id = e.id and v.expires_at > now() for update;
  if e.id is null then raise exception 'not_found'; end if;
  if not exists (select 1 from public.rsvp_responses where event_id = e.id and device_token = p_device_token)
     and (select count(*) from public.rsvp_responses where event_id = e.id) >= (case
           when e.pro or exists (select 1 from public.rsvp_extras x where x.event_id = e.id and x.data->>'lang' = 'en')
             then 1000
           else e.free_response_cap
         end) then
    raise exception 'event_full';
  end if;
  insert into public.rsvp_responses as x (event_id, device_token, name, status, kids, adults, allergies, pickup, note)
  values (e.id, p_device_token, v_name, v_status, v_kids, v_adults,
          gt_no_links(gt_txt(p->>'allergies', 200)), gt_no_links(gt_txt(p->>'pickup', 60)), gt_no_links(gt_txt(p->>'note', 200)))
  on conflict (event_id, device_token) do update set
    name = excluded.name, status = excluded.status, kids = excluded.kids, adults = excluded.adults,
    allergies = excluded.allergies, pickup = excluded.pickup, note = excluded.note, updated_at = now()
  returning * into r;
  return rsvp_response_json(r);
exception when invalid_text_representation or numeric_value_out_of_range then raise exception 'bad_number';
end; $function$;
create or replace function public.rsvp_set_pro(p_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.rsvp_events set pro = true where id = (public.rsvp_find(p_code)).id;
  return found;
end;
$$;
revoke all on function public.rsvp_set_pro(text) from public, anon, authenticated;
grant execute on function public.rsvp_set_pro(text) to service_role;
alter table public.rsvp_events alter column free_response_cap set default 75;
commit;
