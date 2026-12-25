-- Only aggregated daily interaction counts for the signed-in supplier, never visitor IDs.
create or replace function public.supplier_premium_stats(p_id uuid,p_days int) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare s public.suppliers; today date := (now() at time zone 'Asia/Jerusalem')::date; start_day date;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if p_days is null or p_days not in (7,30,90) then raise exception 'not_allowed'; end if;
  select * into s from public.suppliers where id=p_id and user_id=auth.uid();
  if not found or public.sup_effective_plan(s,now())<>'page' then raise exception 'not_allowed'; end if;
  start_day:=today-(p_days-1);
  return (with days as (select start_day+i as metric_day from generate_series(0,p_days-1) i), counts as (
    select (created_at at time zone 'Asia/Jerusalem')::date as metric_day,
      count(*) filter(where kind='view') v,count(*) filter(where kind='whatsapp') w,
      count(*) filter(where kind='phone') p,count(*) filter(where kind in ('social','website')) l
    from public.supplier_events where supplier_id=s.id and created_at >= (start_day::timestamp at time zone 'Asia/Jerusalem') and created_at<((today+1)::timestamp at time zone 'Asia/Jerusalem')
    group by 1), result as (select days.metric_day,coalesce(v,0) views,coalesce(w,0) whatsapp,coalesce(p,0) phone,coalesce(l,0) links from days left join counts using(metric_day))
    select jsonb_build_object('days',p_days,'from',start_day,'to',today,'series',jsonb_agg(jsonb_build_object('day',metric_day,'views',views,'whatsapp',whatsapp,'phone',phone,'links',links) order by metric_day),
      'totals',jsonb_build_object('views',sum(views),'whatsapp',sum(whatsapp),'phone',sum(phone),'links',sum(links))) from result);
end $$;
revoke all on function public.supplier_premium_stats(uuid,int) from public,anon;
grant execute on function public.supplier_premium_stats(uuid,int) to authenticated;

-- A trial receipt survives the return to the free card; never paywall the evidence
-- that a supplier needs when deciding whether premium is worthwhile.
create or replace function public.supplier_trial_summary(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare s public.suppliers; cutoff timestamptz;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into s from public.suppliers where id=p_id and user_id=auth.uid();
  if not found then raise exception 'not_allowed'; end if;
  if s.trial_started_at is null or s.trial_ends_at is null then return null; end if;
  cutoff:=least(now(),s.trial_ends_at);
  return (select jsonb_build_object('started_at',s.trial_started_at,'ends_at',s.trial_ends_at,'through',cutoff,
    'expired',now()>=s.trial_ends_at,'totals',jsonb_build_object(
      'views',count(*) filter(where kind='view'),
      'whatsapp',count(*) filter(where kind='whatsapp'),
      'phone',count(*) filter(where kind='phone'),
      'links',count(*) filter(where kind in ('social','website'))))
    from public.supplier_events where supplier_id=s.id and created_at>=s.trial_started_at and created_at<cutoff);
end $$;
revoke all on function public.supplier_trial_summary(uuid) from public,anon;
grant execute on function public.supplier_trial_summary(uuid) to authenticated;
