-- Secure handoff of an owner-created, never-public or explicitly hidden card.
-- Existing pricing, founder, review and publication rules are unchanged.
create schema if not exists supplier_claim_private;
revoke all on schema supplier_claim_private from public, anon, authenticated;
grant usage on schema supplier_claim_private to authenticated;

create table if not exists supplier_claim_private.invites (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  intended_email text not null check (length(intended_email) between 3 and 254),
  token_digest bytea not null unique check (octet_length(token_digest)=32),
  created_by uuid not null,
  created_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  claimed_at timestamptz,
  claimed_by uuid,
  consent_version text,
  check(expires_at > created_at),
  check((claimed_at is null and claimed_by is null and consent_version is null)
     or (claimed_at is not null and claimed_by is not null and consent_version='supplier-claim-v1')),
  check(revoked_at is null or claimed_at is null)
);
alter table supplier_claim_private.invites enable row level security;
revoke all on supplier_claim_private.invites from public, anon, authenticated;
create unique index if not exists supplier_claim_one_open on supplier_claim_private.invites(supplier_id)
 where claimed_at is null and revoked_at is null;

-- Only current, verified auth.users email is authoritative, never user_metadata.
-- Require a live session as these operations change ownership.
create or replace function supplier_claim_private.verified_email() returns text
language plpgsql security definer set search_path='' as $$
declare e text; sid text := auth.jwt()->>'session_id';
begin
  if auth.uid() is null or sid is null or sid !~ '^[0-9a-fA-F-]{36}$' then
    raise exception 'claim_not_authenticated';
  end if;
  select lower(btrim(u.email)) into e from auth.users u
    where u.id=auth.uid() and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous,false) and u.email is not null
      and (u.banned_until is null or u.banned_until <= clock_timestamp())
      and exists(select 1 from auth.sessions x where x.id=sid::uuid and x.user_id=u.id
        and (x.not_after is null or x.not_after > clock_timestamp()))
    for share of u;
  if e is null then raise exception 'claim_not_authenticated'; end if;
  return e;
end $$;
create or replace function supplier_claim_private.require_owner() returns void
language plpgsql security definer set search_path='' as $$
begin
  if not public.sup_is_owner() or supplier_claim_private.verified_email() is distinct from lower(btrim(auth.jwt()->>'email')) then
    raise exception 'claim_not_allowed';
  end if;
end $$;
create or replace function supplier_claim_private.eligible(s public.suppliers) returns boolean
language sql stable set search_path='' as $$
  select s.id is not null and s.user_id is null and s.status='hidden' and s.approved_snapshot is null
    and not public.sup_can_publish(s,now());
$$;
create or replace function supplier_claim_private.create_invite(p_supplier uuid, p_email text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s public.suppliers; e text:=lower(btrim(p_email)); t text; i supplier_claim_private.invites;
begin
  perform supplier_claim_private.require_owner();
  if e is null or length(e)>254 or e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'claim_bad_email'; end if;
  select * into s from public.suppliers where id=p_supplier for update;
  if not supplier_claim_private.eligible(s) then raise exception 'claim_unavailable'; end if;
  -- Reissuing revokes previous bearer secret, even if it has expired.
  update supplier_claim_private.invites set revoked_at=clock_timestamp()
    where supplier_id=s.id and claimed_at is null and revoked_at is null;
  -- Two cryptographic random UUIDs (244 unpredictable bits), no plaintext at rest.
  t:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into supplier_claim_private.invites(supplier_id,intended_email,token_digest,created_by,expires_at)
    values(s.id,e,sha256(convert_to(t,'UTF8')),auth.uid(),clock_timestamp()+interval '7 days')
    returning * into i;
  return jsonb_build_object('id',i.id,'token',t,'expires_at',i.expires_at);
end $$;
create or replace function supplier_claim_private.admin_status(p_supplier uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare i supplier_claim_private.invites;
begin
  perform supplier_claim_private.require_owner();
  select * into i from supplier_claim_private.invites where supplier_id=p_supplier order by created_at desc limit 1;
  if not found then return null; end if;
  return jsonb_build_object('id',i.id,'email',i.intended_email,'expires_at',i.expires_at,
    'state',case when i.claimed_at is not null then 'claimed' when i.revoked_at is not null then 'revoked'
      when i.expires_at<=clock_timestamp() then 'expired' else 'open' end);
end $$;
create or replace function supplier_claim_private.revoke_invite(p_supplier uuid,p_invite uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform supplier_claim_private.require_owner();
  perform 1 from public.suppliers where id=p_supplier for update;
  update supplier_claim_private.invites set revoked_at=clock_timestamp()
    where supplier_id=p_supplier and id=p_invite and claimed_at is null and revoked_at is null;
  if not found then raise exception 'claim_unavailable'; end if;
end $$;
create or replace function supplier_claim_private.preview(p_token text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare e text; i supplier_claim_private.invites; s public.suppliers;
begin
  e:=supplier_claim_private.verified_email();
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'claim_unavailable'; end if;
  select * into i from supplier_claim_private.invites where token_digest=sha256(convert_to(p_token,'UTF8'));
  if not found or i.intended_email is distinct from e or i.expires_at<=clock_timestamp()
    or i.revoked_at is not null or i.claimed_at is not null then raise exception 'claim_unavailable'; end if;
  select * into s from public.suppliers where id=i.supplier_id;
  if not supplier_claim_private.eligible(s) or exists(select 1 from public.suppliers where user_id=auth.uid())
    then raise exception 'claim_unavailable'; end if;
  -- No private admin flags, contact email, token or other user IDs in this response.
  return public.sup_public(s)||jsonb_build_object('review_revision',s.review_revision,'expires_at',i.expires_at);
end $$;
create or replace function supplier_claim_private.redeem(p_token text,p_revision uuid,p_accept text) returns uuid
language plpgsql security definer set search_path='' as $$
declare e text; i supplier_claim_private.invites; s public.suppliers; uid uuid:=auth.uid();
begin
  e:=supplier_claim_private.verified_email();
  if p_accept is distinct from 'supplier-claim-v1' then raise exception 'claim_consent_required'; end if;
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'claim_unavailable'; end if;
  -- Same per-user lock as supplier_save: a concurrent card creation cannot race the claim.
  perform pg_advisory_xact_lock(hashtextextended(uid::text,926));
  select * into i from supplier_claim_private.invites where token_digest=sha256(convert_to(p_token,'UTF8'));
  if not found or i.intended_email is distinct from e then raise exception 'claim_unavailable'; end if;
  -- Consistent lock order with create/revoke: supplier then invitation, then revalidate all.
  select * into s from public.suppliers where id=i.supplier_id for update;
  select * into i from supplier_claim_private.invites where id=i.id for update;
  if not found or i.intended_email is distinct from e or i.expires_at<=clock_timestamp()
    or i.revoked_at is not null or i.claimed_at is not null or not supplier_claim_private.eligible(s)
    or exists(select 1 from public.suppliers where user_id=uid) then raise exception 'claim_unavailable'; end if;
  if s.review_revision is distinct from p_revision then raise exception 'claim_review_stale'; end if;
  -- Transfer ONLY the existing hidden row; no publish, duplicate, plan or founder mutation.
  update public.suppliers set user_id=uid,updated_at=clock_timestamp() where id=s.id and user_id is null;
  if not found then raise exception 'claim_unavailable'; end if;
  update supplier_claim_private.invites set claimed_at=clock_timestamp(),claimed_by=uid,consent_version=p_accept where id=i.id;
  return s.id;
end $$;
-- Private schema is not an exposed API schema. The narrowly scoped invoker RPCs
-- route authenticated callers to guarded functions; no direct table permissions.
revoke all on all functions in schema supplier_claim_private from public,anon,authenticated;
grant execute on function supplier_claim_private.create_invite(uuid,text),supplier_claim_private.admin_status(uuid),
 supplier_claim_private.revoke_invite(uuid,uuid),supplier_claim_private.preview(text),supplier_claim_private.redeem(text,uuid,text) to authenticated;
create or replace function public.supplier_claim_create(p_supplier uuid,p_email text) returns jsonb language sql set search_path='' as
 $$ select supplier_claim_private.create_invite(p_supplier,p_email); $$;
create or replace function public.supplier_claim_status(p_supplier uuid) returns jsonb language sql set search_path='' as
 $$ select supplier_claim_private.admin_status(p_supplier); $$;
create or replace function public.supplier_claim_revoke(p_supplier uuid,p_invite uuid) returns void language sql set search_path='' as
 $$ select supplier_claim_private.revoke_invite(p_supplier,p_invite); $$;
create or replace function public.supplier_claim_preview(p_token text) returns jsonb language sql set search_path='' as
 $$ select supplier_claim_private.preview(p_token); $$;
create or replace function public.supplier_claim_redeem(p_token text,p_revision uuid,p_accept text) returns uuid language sql set search_path='' as
 $$ select supplier_claim_private.redeem(p_token,p_revision,p_accept); $$;
revoke all on function public.supplier_claim_create(uuid,text),public.supplier_claim_status(uuid),public.supplier_claim_revoke(uuid,uuid),
public.supplier_claim_preview(text),public.supplier_claim_redeem(text,uuid,text) from public,anon,authenticated;
grant execute on function public.supplier_claim_create(uuid,text),public.supplier_claim_status(uuid),public.supplier_claim_revoke(uuid,uuid),
public.supplier_claim_preview(text),public.supplier_claim_redeem(text,uuid,text) to authenticated;
notify pgrst,'reload schema';
