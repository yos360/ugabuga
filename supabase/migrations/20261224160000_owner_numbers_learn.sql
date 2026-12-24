-- Numbers page: classroom shares in today's tiles, and what people used in the last days, page by page, so the owner's two
-- sites can learn from each other. Totals per page only; personal links (invitations, private codes) are left out. Safe to run twice.
create or replace function public.dash_today(p_from timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  with a as (select id, visitor, action, seconds, pages, source, channel from public.owner_site_activity where created_at >= p_from)
  select jsonb_build_object(
    'visitors', count(distinct visitor) filter (where action <> 'time'),
    'pageviews', count(*) filter (where action = 'open'),
    'time_total', coalesce(sum(seconds) filter (where action = 'time'), 0),
    'time_visitors', count(distinct visitor) filter (where action = 'time'),
    'print', count(*) filter (where action = 'print'),
    'download', count(*) filter (where action = 'download'),
    'pages', coalesce(sum(coalesce(pages, 1)) filter (where action in ('print', 'download')), 0),
    'qr', count(distinct coalesce(visitor::text, id::text)) filter (where action <> 'time' and source = 'qr'),
    'share', count(*) filter (where action = 'share'),
    'classroom', count(*) filter (where action = 'share' and channel = 'classroom')) from a;
$$;
create or replace function public.dash_records(p_before timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.owner_daily_records(p_before) || coalesce((select jsonb_build_object('classroom', jsonb_build_object('value', n, 'day', d)) from (
    select (created_at at time zone 'Asia/Jerusalem')::date d, count(*) n from public.owner_site_activity
    where action = 'share' and channel = 'classroom' and created_at < p_before group by 1 order by 2 desc, 1 limit 1) x), '{}'::jsonb);
$$;
create or replace function public.dash_top(p_days int)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(path, v, p, s) order by v + 3 * p + 3 * s desc), '[]'::jsonb) from (
    select path, count(distinct visitor) v, count(*) filter (where action in ('print', 'download')) p, count(*) filter (where action = 'share') s
    from public.owner_site_activity
    where created_at >= now() - make_interval(days => least(greatest(p_days, 1), 30)) and action <> 'time' and path is not null
      and path !~ '^/(r|q|admin|account|auth|login|party|rsvp|api)/' and path !~ '[0-9a-f]{8}-[0-9a-f]{4}-'
    group by path having count(distinct visitor) >= 3
    order by count(distinct visitor) + 3 * count(*) filter (where action in ('print', 'download', 'share')) desc limit 400) x;
$$;
revoke all on function public.dash_today(timestamptz), public.dash_records(timestamptz), public.dash_top(int) from public, anon, authenticated;
grant execute on function public.dash_today(timestamptz), public.dash_records(timestamptz), public.dash_top(int) to service_role;
-- Yesterday's visitors: the whole day, and up to the same time as now.
create or replace function public.dash_yesterday(p_from timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('all', count(distinct visitor), 'same', count(distinct visitor) filter (where created_at < now() - interval '1 day'))
  from public.owner_site_activity where action <> 'time' and visitor is not null and created_at >= p_from - interval '1 day' and created_at < p_from;
$$;
revoke all on function public.dash_yesterday(timestamptz) from public, anon, authenticated;
grant execute on function public.dash_yesterday(timestamptz) to service_role;
-- One finished day, for the daily report: the owner's own summary, once a day.
create or replace function public.dash_day(p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.owner_activity_summary(p_from, p_to) - 'recent' - 'by_hour' - 'by_day' - 'print_funnel' - 'qr_landing';
$$;
revoke all on function public.dash_day(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.dash_day(timestamptz, timestamptz) to service_role;
