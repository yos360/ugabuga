-- Anonymous activity rows also keep the visitor's country (two letters, from the network header; never the IP address),
-- like Thinkabara's own report. A column default, so the recording functions stay as they are. Safe to run twice.
create or replace function public.req_country() returns text language plpgsql stable set search_path = '' as $$
declare c text;
begin
  begin c := upper(nullif(current_setting('request.headers', true), '')::json ->> 'cf-ipcountry'); exception when others then c := null; end;
  return case when c ~ '^[A-Z]{2}$' and c not in ('XX', 'T1') then c end;
end; $$;
alter table public.owner_site_activity add column if not exists country text;
alter table public.owner_site_activity alter column country set default public.req_country();

create or replace function public.dash_live()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'now', (select count(distinct visitor) from public.owner_site_activity where created_at >= now() - interval '5 minutes'),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('at', created_at, 'v', left(visitor::text, 6), 'path', path, 'category', category, 'action', action,
        'source', source, 'device', device, 'country', country) order by created_at desc, id desc)
      from (select * from public.owner_site_activity where action <> 'time' and visitor is not null and created_at >= now() - interval '1 day'
        order by created_at desc limit 300) x), '[]'::jsonb));
$$;
revoke all on function public.dash_live() from public, anon, authenticated;
grant execute on function public.dash_live() to service_role;
