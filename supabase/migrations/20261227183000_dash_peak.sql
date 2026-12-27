-- The owner's numbers page (27.12.2026): the most people on the site at once, for today and of all time.
-- Counted like "on the site now" in dash_live: different visitors within the same five minutes. Safe to run again.
create or replace function public.dash_peak(p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', x.n, 't', x.b * 300) from (
    select floor(extract(epoch from created_at) / 300)::bigint as b, count(distinct visitor) as n
    from public.owner_site_activity where created_at >= p_from and created_at < p_to
    group by 1 order by 2 desc, 1 limit 1) x;
$$;
revoke all on function public.dash_peak(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.dash_peak(timestamptz, timestamptz) to service_role;
