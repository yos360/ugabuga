-- Owner report section "המומחים של עוגה בוגה": how many opened the experts hub and each guest article
-- in the chosen period. The page list comes from the site (src/data/blogPosts.js), so a new article
-- shows up without another migration. Owner only. Safe to run twice.
create or replace function public.owner_expert_views(p_from timestamptz, p_to timestamptz, p_paths text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'yos300@gmail.com' then raise exception 'not_owner'; end if;
  return jsonb_build_object(
    'visitors', (select count(distinct visitor) from public.owner_site_activity
      where created_at >= p_from and created_at < p_to and action = 'open' and path = any(p_paths)),
    'views', (select count(*) from public.owner_site_activity
      where created_at >= p_from and created_at < p_to and action = 'open' and path = any(p_paths)),
    'pages', (select coalesce(jsonb_agg(x order by x.views desc), '[]'::jsonb) from (
      select path, count(*) views, count(distinct visitor) visitors from public.owner_site_activity
      where created_at >= p_from and created_at < p_to and action = 'open' and path = any(p_paths)
      group by path) x));
end;
$$;
revoke all on function public.owner_expert_views(timestamptz, timestamptz, text[]) from public, anon, authenticated;
grant execute on function public.owner_expert_views(timestamptz, timestamptz, text[]) to authenticated;
