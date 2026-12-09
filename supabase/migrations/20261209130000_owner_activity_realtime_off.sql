-- The owner report no longer listens to every new activity row (it refreshes every 5 minutes),
-- so stop publishing owner_site_activity to Realtime: each insert was decoded and RLS-checked
-- for the listening report, part of what exhausted the Disk IO budget on 9.12.2026. Safe to run again.
do $$
begin
  if exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'owner_site_activity'
  ) then
    alter publication supabase_realtime drop table public.owner_site_activity;
  end if;
end $$;
