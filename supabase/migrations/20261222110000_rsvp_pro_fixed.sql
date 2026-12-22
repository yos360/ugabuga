-- Second try of 20261216230000_rsvp_pro.sql, which never ran: PL/pgSQL ended the IF condition at the THEN of a CASE that
-- was not in brackets. Until today no event had the 30-answer limit, and a payment could not have opened one.
-- RSVP Pro (owner 16.12.2026): an event takes up to 30 answers for free, also events made before today (their existing
-- answers stay and can still be changed). Events of the English site (/en/rsvp, extras lang 'en') keep 1,000. A paid event (19.99 shekels, paid through the site) takes up to 1,000.
-- rsvp_set_pro is called only by the site's server with the service key, after the payment is confirmed.
-- Same rsvp_answer as 202611050003_rsvp_wedding_capacity.sql otherwise. Safe to run twice.
alter table public.rsvp_events add column if not exists pro boolean not null default false;

create or replace function public.rsvp_answer(p_code text, p_device_token text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.rsvp_events := rsvp_find(p_code); r public.rsvp_responses; v_status text := p->>'status'; v_name text;
        v_kids int; v_adults int;
begin
  if not gt_token_ok(p_device_token) then raise exception 'bad_token'; end if;
  v_name := gt_no_links(gt_txt(p->>'name', 40));
  if v_name is null then raise exception 'name_required'; end if;
  if v_status is null or v_status not in ('yes', 'no', 'maybe') then raise exception 'bad_status'; end if;
  v_kids := case when v_status = 'no' then 0 else greatest(0, least(20, coalesce((p->>'kids')::numeric::int, 0))) end;
  v_adults := case when v_status = 'no' then 0 else greatest(0, least(20, coalesce((p->>'adults')::numeric::int, 0))) end;
  perform gt_rate_check('rsvp_answer', 120, 10000);
  if not exists (select 1 from public.rsvp_responses where event_id = e.id and device_token = p_device_token)
     and (select count(*) from public.rsvp_responses where event_id = e.id) >=
         (case when e.pro or exists (select 1 from public.rsvp_extras x where x.event_id = e.id and x.data->>'lang' = 'en') then 1000 else 30 end) then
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
end; $$;

create or replace function public.rsvp_set_pro(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.rsvp_events set pro = true where id = (rsvp_find(p_code)).id;
  return found;
end; $$;
revoke all on function public.rsvp_set_pro(text) from public, anon, authenticated;
grant execute on function public.rsvp_set_pro(text) to service_role;
notify pgrst, 'reload schema';
