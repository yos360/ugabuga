-- The owner's private numbers page shows today's tiles live. One light read of today's rows instead of the full
-- owner_activity_summary; server only (service role), same definitions as the mini report. Safe to run twice.
create or replace function public.dash_today(p_from timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  with a as (select id, visitor, action, seconds, pages, source from public.owner_site_activity where created_at >= p_from)
  select jsonb_build_object(
    'visitors', count(distinct visitor) filter (where action <> 'time'),
    'pageviews', count(*) filter (where action = 'open'),
    'time_total', coalesce(sum(seconds) filter (where action = 'time'), 0),
    'time_visitors', count(distinct visitor) filter (where action = 'time'),
    'preview', count(*) filter (where action = 'preview'),
    'print', count(*) filter (where action = 'print'),
    'download', count(*) filter (where action = 'download'),
    'pages', coalesce(sum(coalesce(pages, 1)) filter (where action in ('print', 'download')), 0),
    'qr', count(distinct coalesce(visitor::text, id::text)) filter (where action <> 'time' and source = 'qr'),
    'share', count(*) filter (where action = 'share')) from a;
$$;
create or replace function public.dash_live()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'now', (select count(distinct visitor) from public.owner_site_activity where created_at >= now() - interval '5 minutes'),
    'recent', coalesce((select jsonb_agg(jsonb_build_object('at', created_at, 'path', path, 'category', category, 'action', action, 'source', source) order by created_at desc)
      from (select * from public.owner_site_activity where action <> 'time' and created_at >= now() - interval '1 day' order by created_at desc limit 6) x), '[]'::jsonb));
$$;
create or replace function public.dash_records(p_before timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$ select public.owner_daily_records(p_before); $$;
revoke all on function public.dash_today(timestamptz), public.dash_live(), public.dash_records(timestamptz) from public, anon, authenticated;
grant execute on function public.dash_today(timestamptz), public.dash_live(), public.dash_records(timestamptz) to service_role;
