-- The corner pop-up (28.12.2026): how many people saw one and which one they pressed, for the owner's numbers page.
-- 'sponsor:pop-show' = a pop-up was on the screen; it is not a click, so the click report leaves it out. Safe to run twice.
create or replace function public.dash_ads(p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, n, u)), '[]'::jsonb) from (
    select substr(category, 9) id, count(*) n, count(distinct visitor) u from public.owner_site_activity
    where created_at >= p_from and created_at < p_to and category like 'sponsor:%' group by 1 order by 2 desc limit 60) x;
$$;
revoke all on function public.dash_ads(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.dash_ads(timestamptz, timestamptz) to service_role;

-- Owner only. Days are Israel calendar days.
create or replace function public.owner_sponsor_clicks(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  return (
    with c as (
      select substr(category, 9) sponsor, coalesce(path, '') path, visitor,
             (created_at at time zone 'Asia/Jerusalem')::date d
      from public.owner_site_activity
      where created_at >= p_from and created_at < p_to
        and action = 'use' and category like 'sponsor:%' and category <> 'sponsor:pop-show'
    )
    select coalesce(jsonb_agg(x order by x.clicks desc, x.sponsor), '[]'::jsonb) from (
      select s.sponsor,
             count(*) clicks,
             count(distinct c.visitor) visitors,
             (select coalesce(jsonb_agg(p order by p.n desc, p.path), '[]'::jsonb) from (
                select c2.path, count(*) n from c c2 where c2.sponsor = s.sponsor group by 1 order by 2 desc, 1 limit 15) p) pages,
             (select coalesce(jsonb_agg(dd order by dd.d), '[]'::jsonb) from (
                select c3.d, count(*) n from c c3 where c3.sponsor = s.sponsor group by 1) dd) by_day
      from (select distinct sponsor from c) s join c on c.sponsor = s.sponsor
      group by s.sponsor
    ) x
  );
end;
$$;
revoke all on function public.owner_sponsor_clicks(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.owner_sponsor_clicks(timestamptz, timestamptz) to authenticated;

notify pgrst, 'reload schema';
