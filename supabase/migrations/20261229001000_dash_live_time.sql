-- The live window of the owner's numbers page also says how long each visitor has been on the site today (owner, 29.12.2026). Safe to run twice.
create or replace function public.dash_live()
returns jsonb language sql stable security definer set search_path = '' as $$
  with x as materialized (
    select * from public.owner_site_activity where action <> 'time' and visitor is not null and created_at >= now() - interval '1 day'
    order by created_at desc limit 300)
  select jsonb_build_object(
    'now', (select count(distinct visitor) from public.owner_site_activity where created_at >= now() - interval '5 minutes'),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('at', created_at, 'v', left(visitor::text, 6), 'path', path, 'category', category, 'action', action,
        'source', source, 'device', device, 'country', country) order by created_at desc, id desc) from x), '[]'::jsonb),
    'secs', coalesce((select jsonb_object_agg(v, s) from (select left(t.visitor::text, 6) v, sum(t.seconds) s from public.owner_site_activity t
      where t.action = 'time' and t.created_at >= now() - interval '1 day' and t.visitor in (select visitor from x) group by 1) q), '{}'::jsonb));
$$;
revoke all on function public.dash_live() from public, anon, authenticated;
grant execute on function public.dash_live() to service_role;
