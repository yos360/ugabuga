-- The owner's numbers page compares every number with yesterday (27.12.2026): QR visits and Google Classroom shares were missing
-- from the day summary. Same definitions as dash_today. Safe to run again.
create or replace function public.dash_day(p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public.owner_activity_summary(p_from, p_to) - 'recent' - 'by_hour' - 'by_day' - 'print_funnel' - 'qr_landing' as j),
  x as (select jsonb_build_object(
      'qr', count(distinct coalesce(visitor::text, id::text)) filter (where action <> 'time' and source = 'qr'),
      'classroom', count(*) filter (where action = 'share' and channel = 'classroom')) as j
    from public.owner_site_activity where created_at >= p_from and created_at < p_to)
  select s.j || jsonb_build_object('by_action', coalesce(s.j -> 'by_action', '{}'::jsonb) || x.j) from s, x;
$$;
revoke all on function public.dash_day(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.dash_day(timestamptz, timestamptz) to service_role;
