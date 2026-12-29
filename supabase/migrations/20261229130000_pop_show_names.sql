-- A pop-up that was seen is now logged with its card: 'sponsor:pop-show-<card>' (owner, 29.12.2026: the report did not say which one it was).
-- The three reports count it like the old 'sponsor:pop-show'. Safe to run twice.
create or replace function public.dash_ads(p_from timestamptz, p_to timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, n, u)), '[]'::jsonb) from (
    select case when category like 'sponsor:pop-show%' then 'pop-show' else substr(category, 9) end id, count(*) n, count(distinct visitor) u from public.owner_site_activity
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
        and action = 'use' and category like 'sponsor:%' and category not like 'sponsor:pop-show%'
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


create or replace function public.owner_stay_report(p_from timestamptz, p_to timestamptz, p_days int default 14)
returns jsonb language plpgsql stable security definer set search_path = '' set enable_nestloop = off as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  return (
    with w as (
      select k, ((p_from at time zone 'Asia/Jerusalem') - make_interval(days => k)) at time zone 'Asia/Jerusalem' a,
                ((p_to at time zone 'Asia/Jerusalem') - make_interval(days => k)) at time zone 'Asia/Jerusalem' b
      from generate_series(0, least(greatest(p_days, 1), 21) - 1) k
    ), e as (
      select w.k, w.a, w.b, s.visitor, s.action, s.category, s.path, s.source, s.seconds, s.created_at at
      from w join public.owner_site_activity s
        on s.created_at >= (date_trunc('day', w.a at time zone 'Asia/Jerusalem') at time zone 'Asia/Jerusalem')
       and s.created_at < w.b + interval '30 minutes'
      where s.visitor is not null
    ), f as (
      select k, visitor, min(at) t0, (array_agg(source order by at))[1] src from e where action <> 'time' group by k, visitor
    ), x as (
      select e.*, f.t0, f.src from e join f using (k, visitor)
      where f.t0 >= e.a and f.t0 < e.b and e.at >= f.t0 and e.at < f.t0 + interval '30 minutes'
    ), v as (
      select k, visitor, min(src) src,
        count(distinct path) filter (where action = 'open') pages,
        coalesce(sum(seconds) filter (where action = 'time'), 0) secs,
        (array_agg(seconds order by at) filter (where action = 'time'))[1] first_secs,
        bool_or(action in ('print', 'download')) printed,
        min(at) filter (where category like 'sponsor:pop-show%') pop,
        bool_or(category like 'sponsor:pop-%' and category not like 'sponsor:pop-show%') pressed
      from x group by k, visitor
    ), p as (
      select v.k, v.visitor, bool_or(v.pressed) pressed,
        coalesce(bool_or(x.action <> 'time' and x.category not like 'sponsor:%'), false) went_on,
        coalesce(bool_or(x.action = 'time' and x.at < v.pop + interval '10 seconds'), false)
          and not coalesce(bool_or(x.at >= v.pop + interval '10 seconds'), false) left_now
      from v left join x on x.k = v.k and x.visitor = v.visitor and x.at > v.pop
      where v.pop is not null group by v.k, v.visitor
    )
    select jsonb_agg(jsonb_build_object('day', (w.a at time zone 'Asia/Jerusalem')::date, 'n', s.n, 'one', s.one, 'pages', s.pages, 'median', s.med,
      'none', s.none, 'printed', s.printed, 'over15', s.over15, 'left15', s.left15, 'google', s.google, 'google_one', s.google_one, 'google_median', s.google_med,
      'pop', q.n, 'pop_on', q.went_on, 'pop_left', q.left_now, 'pop_press', q.pressed) order by w.k)
    from w
    left join lateral (select count(*) n, count(*) filter (where pages <= 1) one, round(avg(pages), 2) pages,
        percentile_cont(0.5) within group (order by secs) med, count(*) filter (where secs = 0) none, count(*) filter (where printed) printed,
        count(*) filter (where first_secs >= 15) over15, count(*) filter (where first_secs between 15 and 25) left15,
        count(*) filter (where src = 'google') google, count(*) filter (where src = 'google' and pages <= 1) google_one,
        percentile_cont(0.5) within group (order by secs) filter (where src = 'google') google_med
      from v where v.k = w.k) s on true
    left join lateral (select count(*) n, count(*) filter (where went_on) went_on, count(*) filter (where left_now) left_now, count(*) filter (where pressed) pressed
      from p where p.k = w.k) q on true
  );
end;
$$;
revoke all on function public.owner_stay_report(timestamptz, timestamptz, int) from public, anon, authenticated;
grant execute on function public.owner_stay_report(timestamptz, timestamptz, int) to authenticated;

notify pgrst, 'reload schema';
