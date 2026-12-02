-- "אף אחד לא חשב על זה" (/rare-answer): how many players picked each answer, per day.
-- Only counters: which question (its place in the pool) and which answer (its place in the list).
-- No text typed by players and no visitor id is stored. The game does not read these numbers yet;
-- they are here so the popularity estimates can be replaced by measured ones.

create table if not exists public.rare_answer_counts (
  day date not null,
  q smallint not null check (q between 0 and 999),
  a smallint not null check (a between 0 and 99),
  n integer not null default 0,
  primary key (day, q, a)
);
alter table public.rare_answer_counts enable row level security;
revoke all on public.rare_answer_counts from anon, authenticated;
grant select on public.rare_answer_counts to authenticated;
drop policy if exists owner_reads_rare_answers on public.rare_answer_counts;
create policy owner_reads_rare_answers on public.rare_answer_counts
  for select to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'yos300@gmail.com');

create or replace function public.rare_answer_pick(p_q integer, p_a integer)
returns void language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Jerusalem')::date;
begin
  if p_q is null or p_a is null or p_q not between 0 and 999 or p_a not between 0 and 99 then return; end if;
  -- flood guard: the whole site adds at most 20,000 picks a day
  if (select coalesce(sum(n), 0) from public.rare_answer_counts where day = d) >= 20000 then return; end if;
  insert into public.rare_answer_counts(day, q, a, n) values (d, p_q, p_a, 1)
    on conflict (day, q, a) do update set n = public.rare_answer_counts.n + 1;
end;
$$;
revoke all on function public.rare_answer_pick(integer, integer) from public;
grant execute on function public.rare_answer_pick(integer, integer) to anon, authenticated;
