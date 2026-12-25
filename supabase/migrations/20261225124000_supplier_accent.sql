-- Optional safe accent colour on premium pages. Existing templates and manual grants remain unchanged.
alter table public.suppliers add column if not exists page_accent text check(page_accent is null or page_accent ~ '^#[0-9a-f]{6}$');

create or replace function public.sup_public(s public.suppliers) returns jsonb language sql stable
set search_path = public as $$
  select jsonb_build_object('id', s.id, 'slug', s.slug, 'plan', s.plan, 'template', s.template, 'page_accent', s.page_accent,
    'name', s.name, 'tagline', s.tagline, 'about', s.about, 'category', s.category, 'area', s.area, 'tags', to_jsonb(s.tags),
    'logo_url', s.logo_url, 'cover_url', s.cover_url, 'whatsapp', s.whatsapp, 'phone', s.phone,
    'instagram', s.instagram, 'facebook', s.facebook, 'tiktok', s.tiktok, 'youtube', s.youtube, 'website', s.website,
    'gallery', s.gallery, 'videos', s.videos, 'services', s.services, 'founder', s.founder);
$$;

create or replace function public.sup_trial_public(s public.suppliers, p_at timestamptz)
returns jsonb language sql stable set search_path = '' as $$
  select case when public.sup_effective_plan(s,p_at) = 'page'
    then public.sup_public(s) || jsonb_build_object('plan','page')
    else (public.sup_public(s) - 'gallery' - 'videos' - 'services' - 'page_accent') || jsonb_build_object('plan','card') end;
$$;

create or replace function public.supplier_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare owner boolean := sup_is_owner(); uid uuid := auth.uid(); cur public.suppliers; sid uuid; slug_in text;
begin
  if uid is null and not owner then raise exception 'not_signed_in'; end if;
  if nullif(p->>'id', '') is not null then
    select * into cur from public.suppliers where id = (p->>'id')::uuid for update;
    if cur.id is null then raise exception 'not_found'; end if;
    if not owner and cur.user_id is distinct from uid then raise exception 'not_allowed'; end if;
  else
    if not owner then
      perform pg_advisory_xact_lock(hashtextextended(uid::text,926));
      if exists (select 1 from public.suppliers where user_id = uid) then raise exception 'already_has_card'; end if;
    end if;
  end if;
  if char_length(trim(coalesce(p->>'name', ''))) < 2 then raise exception 'name_required'; end if;
  slug_in := lower(coalesce(nullif(p->>'slug', ''), ''));
  if slug_in <> '' and slug_in !~ '^[a-z0-9-]{3,40}$' then raise exception 'bad_slug'; end if;
  if slug_in <> '' and exists (select 1 from public.suppliers where slug = slug_in and id is distinct from cur.id) then raise exception 'slug_taken'; end if;

  if cur.id is null then
    insert into public.suppliers(slug, user_id, status, plan, name)
    values (case when slug_in <> '' then slug_in else 's-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8) end,
            case when owner then null else uid end,
            case when owner then coalesce(nullif(p->>'status', ''), 'approved') else 'pending' end,
            case when owner then coalesce(nullif(p->>'plan', ''), 'card') else 'card' end,
            left(trim(p->>'name'), 60))
    returning * into cur;
  end if;
  sid := cur.id;

  update public.suppliers set
    name = left(trim(p->>'name'), 60),
    tagline = sup_txt(p->>'tagline', 90),
    about = sup_txt(p->>'about', 1200),
    category = sup_txt(p->>'category', 40),
    area = sup_txt(p->>'area', 40),
    tags = coalesce((select array_agg(left(trim(t), 30)) from (select jsonb_array_elements_text(case when jsonb_typeof(p->'tags') = 'array' then p->'tags' else '[]'::jsonb end) t limit 6) x where trim(t) <> ''), '{}'),
    logo_url = sup_url(p->>'logo_url'), cover_url = sup_url(p->>'cover_url'),
    whatsapp = sup_phone(p->>'whatsapp'), phone = sup_phone(p->>'phone'),
    instagram = sup_url(p->>'instagram'), facebook = sup_url(p->>'facebook'), tiktok = sup_url(p->>'tiktok'),
    youtube = sup_url(p->>'youtube'), website = sup_url(p->>'website'),
    gallery = sup_list(p->'gallery', array['url'], 30),
    videos = sup_list(p->'videos', array['url'], 12),
    services = sup_list(p->'services', array['title'], 12),
    page_accent = case when (owner or public.sup_effective_plan(cur,now())='page') and p ? 'page_accent' then
      case when p->>'page_accent' ~ '^#[0-9A-Fa-f]{6}$' then lower(p->>'page_accent') when coalesce(p->>'page_accent','')='' then null else page_accent end
      else page_accent end,
    template = case when (p->>'template') ~ '^[1-5]$' then (p->>'template')::int else template end,
    slug = case when owner and slug_in <> '' then slug_in else slug end,
    -- A supplier's own edit to a live card goes back to review: nothing new reaches the public page unchecked.
    status = case when owner and p->>'status' in ('pending','approved','hidden') then p->>'status'
                  when not owner and status = 'approved' then 'pending' else status end,
    plan = case when owner and p->>'plan' in ('card','page') then p->>'plan' else plan end,
    page_request = case when owner and p->>'plan' = 'page' then false else page_request end,
    updated_at = now()
  where id = sid returning * into cur;
  return sup_public(cur) || jsonb_build_object('status', cur.status, 'page_request', cur.page_request);
end; $$;

revoke all on function public.sup_public(public.suppliers),public.sup_trial_public(public.suppliers,timestamptz) from public,anon,authenticated;
revoke all on function public.supplier_save(jsonb) from public,anon;
grant execute on function public.supplier_save(jsonb) to authenticated;
