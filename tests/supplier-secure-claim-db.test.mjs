// Run only against a disposable locally started PostgreSQL database.
// npm install --prefix /tmp/claim-deps embedded-postgres@17.12.0-beta.19 pg@8.16.3
// CLAIM_TEST_DEPS=/tmp/claim-deps node --test tests/supplier-secure-claim-db.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
const deps = process.env.CLAIM_TEST_DEPS
test('secure claim RPCs, RLS and real concurrent redemption on disposable PostgreSQL', { skip: !deps, timeout: 120000 }, async t => {
  const require = createRequire(join(deps,'package.json'))
  const EmbeddedPostgres = (await import(require.resolve('embedded-postgres'))).default
  const { Client } = require('pg')
  const dir = mkdtempSync(join(tmpdir(),'supplier-claim-pg-'))
  const password = randomUUID()
  const port = 24000 + Math.floor(Math.random()*10000)
  const server = new EmbeddedPostgres({ databaseDir:dir, user:'postgres', password, port, persistent:false, postgresFlags:['-c','unix_socket_directories=','-h','127.0.0.1'], onLog:msg=>{if(/FATAL|PANIC/.test(msg))console.error(msg)}, onError:e=>console.error(e) })
  let db, a, b, started=false
  try {
    await server.initialise(); await server.start(); started=true
    const connect = async () => { const c = new Client({host:'127.0.0.1',port,user:'postgres',password,database:'postgres'});await c.connect();return c }
    db=await connect(); a=await connect(); b=await connect()
    await db.query(`
      create role anon; create role authenticated;
      create schema auth; grant usage on schema auth to anon,authenticated;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous boolean default false,banned_until timestamptz);
      create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
      create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
      create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
    `)
    for (const name of ['202609240007_suppliers','20261126190000_founding_suppliers','20261126200000_founding_program','20261225120000_supplier_premium_trial','20261225124000_supplier_accent','20261225125000_supplier_basic_launch','20261225190000_supplier_basic_free','20261231113244_supplier_secure_claim']) {
      await db.query(readFileSync(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8'))
    }
    // Production migration runner can retry a file: it must not reset invitations or grants.
    await db.query(readFileSync(new URL('../supabase/migrations/20261231113244_supplier_secure_claim.sql',import.meta.url),'utf8'))
    async function user(email, verified=true, anonymous=false, banned=false, expired=false) {
      const id=randomUUID(), session_id=randomUUID()
      await db.query('insert into auth.users values($1,$2,case when $3 then now() end,$4,case when $5 then now()+interval \'1 day\' end)',[id,email,verified,anonymous,banned])
      await db.query('insert into auth.sessions values($1,$2,case when $3 then now()-interval \'1 day\' end)',[session_id,id,expired])
      return {sub:id,email,session_id}
    }
    const owner=await user('yos300@gmail.com'), intended=await user('supplier@example.test'), wrong=await user('wrong@example.test'), unverified=await user('unverified@example.test',false), anonymous=await user('anonymous@example.test',true,true), banned=await user('banned@example.test',true,false,true), staleSession=await user('expired-session@example.test',true,false,false,true)
    async function as(c, claims, role='authenticated') { await c.query('reset role');await c.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify(claims||{})]);await c.query('set role '+role) }
    const rpc = async (c,name,params=[]) => (await c.query('select public.'+name+'('+params.map((_,i)=>'$'+(i+1)).join(',')+') as r',params)).rows[0].r
    const setupHidden=async (name='Synthetic card')=> (await db.query("insert into public.suppliers(slug,status,plan,name,founder) values($1,'hidden','card',$2,true) returning id,slug,review_revision",[randomUUID().slice(0,12),name])).rows[0]
    const make=async(card,email=intended.email)=>{await as(a,owner);return rpc(a,'supplier_claim_create',[card.id,email])}
    const preview=async(token,who=intended)=>{await as(a,who);return rpc(a,'supplier_claim_preview',[token])}
    const expectUnavailable=e=>/claim_unavailable/.test(e.message)
    const card=await setupHidden()
    await t.test('anonymous, nonowner and forged metadata cannot create/read invites',async()=>{
      await as(a,{},'anon');await assert.rejects(rpc(a,'supplier_claim_create',[card.id,intended.email]),/permission denied/)
      await as(a,{...wrong,email:owner.email,user_metadata:{email:owner.email,email_verified:true}});await assert.rejects(rpc(a,'supplier_claim_create',[card.id,intended.email]),/claim_not_allowed/)
      await as(a,wrong);await assert.rejects(a.query('select * from supplier_claim_private.invites'),/permission denied/)
      await assert.rejects(a.query('select * from public.suppliers'),/permission denied/)
    })
    let invitation=await make(card,' SUPPLIER@example.test ')
    assert.match(invitation.token,/^[0-9a-f]{64}$/)
    await t.test('only hash is stored; correct verified account sees preview; no public disclosure',async()=>{
      const stored=(await db.query('select token_digest,intended_email from supplier_claim_private.invites')).rows[0]
      assert.equal(stored.token_digest.length,32);assert.equal(stored.intended_email,intended.email)
      assert.notEqual(stored.token_digest.toString('hex'),invitation.token)
      await as(a,{},'anon');assert.equal(await rpc(a,'supplier_public_get',[card.slug]),null)
      await assert.rejects(rpc(a,'supplier_claim_preview',[invitation.token]),/permission denied/)
      await assert.rejects(preview(invitation.token,wrong),expectUnavailable)
      await assert.rejects(rpc(a,'supplier_claim_redeem',[invitation.token,card.review_revision,'supplier-claim-v1']),expectUnavailable)
      // Signed JWT email alone is insufficient; actual auth.users email is wrong.
      await assert.rejects(preview(invitation.token,{...wrong,email:intended.email}),expectUnavailable)
      for(const bad of [unverified,anonymous,banned,staleSession,{...intended,session_id:randomUUID()}]) await assert.rejects(preview(invitation.token,bad),/claim_not_authenticated/)
      const p=await preview(invitation.token); assert.equal(p.id,card.id); assert.equal(p.review_revision,card.review_revision);assert.ok(!('user_id' in p))
    })
    await t.test('revocation, replacement, expiry, exact consent and changed revision fail closed',async()=>{
      await as(a,owner);await rpc(a,'supplier_claim_revoke',[card.id,invitation.id])
      await assert.rejects(preview(invitation.token),expectUnavailable)
      const old=await make(card);invitation=await make(card)
      await assert.rejects(preview(old.token),expectUnavailable)
      await db.query("update supplier_claim_private.invites set created_at=now()-interval '8 days',expires_at=now()-interval '1 day' where id=$1",[invitation.id])
      await assert.rejects(preview(invitation.token),expectUnavailable)
      invitation=await make(card); await preview(invitation.token)
      await assert.rejects(rpc(a,'supplier_claim_redeem',[invitation.token,card.review_revision,null]),/claim_consent_required/)
      await db.query("update public.suppliers set name='Edited by owner' where id=$1",[card.id])
      await assert.rejects(rpc(a,'supplier_claim_redeem',[invitation.token,card.review_revision,'supplier-claim-v1']),/claim_review_stale/)
    })
    await t.test('owned and approved cards cannot be invited; existing recipient card prevents claim',async()=>{
      const ownedCard=await setupHidden('Owned card'); await db.query('update public.suppliers set user_id=$1 where id=$2',[wrong.sub,ownedCard.id])
      await assert.rejects(make(ownedCard),expectUnavailable)
      const live=await setupHidden('Live card');await db.query("update public.suppliers set status='approved' where id=$1",[live.id])
      await assert.rejects(make(live),expectUnavailable)
      const toWrong=await make(card,wrong.email);await assert.rejects(preview(toWrong.token,wrong),expectUnavailable)
      invitation=await make(card)
    })
    await t.test('concurrent duplicate redemption one succeeds; ownership, founder, status, plan and no public publish',async()=>{
      const p=await preview(invitation.token);await as(b,intended)
      const results=await Promise.allSettled([rpc(a,'supplier_claim_redeem',[invitation.token,p.review_revision,'supplier-claim-v1']),rpc(b,'supplier_claim_redeem',[invitation.token,p.review_revision,'supplier-claim-v1'])])
      assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.find(r=>r.status==='fulfilled').value,card.id)
      assert.match(results.find(r=>r.status==='rejected').reason.message,/claim_unavailable/)
      const s=(await db.query('select * from public.suppliers where id=$1',[card.id])).rows[0]
      assert.equal(s.user_id,intended.sub);assert.equal(s.status,'hidden');assert.equal(s.plan,'card');assert.equal(s.founder,true);assert.equal(s.approved_snapshot,null);assert.equal(s.basic_legacy,true)
      assert.equal((await rpc(a,'supplier_mine'))[0].id,card.id)
      await assert.rejects(preview(invitation.token),expectUnavailable)
      await as(a,{},'anon');assert.equal(await rpc(a,'supplier_public_get',[card.slug]),null)
      await as(a,intended);await rpc(a,'supplier_save',[JSON.stringify({id:card.id,name:'Owner edited'})])
      assert.equal((await rpc(a,'supplier_mine'))[0].name,'Owner edited')
      await assert.rejects(rpc(a,'supplier_save',[JSON.stringify({name:'Duplicate card'})]),/already_has_card/)
      await as(a,wrong);await assert.rejects(rpc(a,'supplier_save',[JSON.stringify({id:card.id,name:'Hijacked'})]),/not_allowed/)
    })
    await t.test('simultaneous ordinary card creation and invitation redemption cannot create duplicates',async()=>{
      const newUser=await user('race@example.test');const draft=await setupHidden('Race card');const invite=await make(draft,newUser.email)
      const p=await preview(invite.token,newUser);await as(b,newUser)
      const results=await Promise.allSettled([rpc(a,'supplier_claim_redeem',[invite.token,p.review_revision,'supplier-claim-v1']),rpc(b,'supplier_save',[JSON.stringify({name:'Concurrent new card'})])])
      assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
      assert.equal(Number((await db.query('select count(*) from public.suppliers where user_id=$1',[newUser.sub])).rows[0].count),1)
    })
    await t.test('concurrent revocation and redemption are mutually exclusive',async()=>{
      const newUser=await user('revoke-race@example.test');const draft=await setupHidden('Revoke race card');const invite=await make(draft,newUser.email)
      const p=await preview(invite.token,newUser);await as(b,owner)
      const results=await Promise.allSettled([rpc(a,'supplier_claim_redeem',[invite.token,p.review_revision,'supplier-claim-v1']),rpc(b,'supplier_claim_revoke',[draft.id,invite.id])])
      assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
      const row=(await db.query('select revoked_at,claimed_at from supplier_claim_private.invites where id=$1',[invite.id])).rows[0]
      assert.notEqual(Boolean(row.revoked_at),Boolean(row.claimed_at))
    })
  } finally { for(const c of [a,b,db]) if(c) await c.end();if(started)try{await server.stop()}catch{} rmSync(dir,{recursive:true,force:true}) }
})
