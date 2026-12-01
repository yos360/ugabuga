-- Leaderboard of the hard IQ test (/iq-test, src/pages/tools/IqTest.jsx).
-- One row per anonymous browser id (a random uuid kept in that browser), holding its best result.
-- Nothing personal: the nickname is drawn from two fixed word lists (animal + trait + two digits),
-- never typed, so no names and no free text reach the board. Safe to run twice.
-- Applied automatically by .github/workflows/apply-migrations.yml.

create table if not exists public.iq_scores (
  visitor uuid primary key,
  nick text not null check (char_length(nick) between 5 and 30),
  score smallint not null check (score between 60 and 160),
  correct smallint not null check (correct between 0 and 30),
  seconds int not null check (seconds between 1 and 1300),
  created_at timestamptz not null default now()
);
alter table public.iq_scores enable row level security;
create index if not exists iq_scores_rank on public.iq_scores(score desc, seconds asc, created_at asc);
create index if not exists iq_scores_time on public.iq_scores(created_at desc);

-- The nickname lists; the same order as NICK_ANIMALS / NICK_TRAITS in src/utils/iqTest.js.
create or replace function public.iq_nick(p_a int, p_b int, p_n int)
returns text language sql immutable set search_path = '' as $$
  select (array['ינשוף','שועל','דולפין','נמר','אריה','דוב','זאב','צבי','נשר','עורב','תמנון','קיפוד','סנאי','לוויתן','פיל','קוף','תוכי','צב','ברדלס','פנדה','קואלה','בז','חתול','גמל'])[p_a + 1]
    || ' ' || (array['חכם','נועז','זריז','שקט','חד','מהיר','אמיץ','ערמומי','סקרן','נבון','שנון','רגוע','עקשן','זוהר','נחוש','קליל','מסתורי','ממוקד','חרוץ','מבריק','ערני','יצירתי','צנוע','שובב'])[p_b + 1]
    || ' ' || p_n::text;
$$;
revoke all on function public.iq_nick(int, int, int) from public, anon, authenticated;

-- The board: top 20 of the last p_days days (0 = all time), how many took part, and where p_visitor stands.
create or replace function public.iq_board(p_days int default 0, p_visitor uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (
    select * from public.iq_scores
    where coalesce(p_days, 0) <= 0 or created_at > now() - make_interval(days => least(p_days, 3660))
  ), r as (
    select nick, score, correct, seconds, visitor,
           row_number() over (order by score desc, seconds asc, created_at asc) pos
    from s
  )
  select jsonb_build_object(
    'total', (select count(*) from s),
    'top', coalesce((select jsonb_agg(jsonb_build_object('pos', pos, 'nick', nick, 'score', score, 'correct', correct,
              'seconds', seconds, 'me', p_visitor is not null and visitor = p_visitor) order by pos) from r where pos <= 20), '[]'::jsonb),
    'me', (select jsonb_build_object('pos', pos, 'nick', nick, 'score', score, 'correct', correct, 'seconds', seconds)
           from r where p_visitor is not null and visitor = p_visitor),
    'next', (select jsonb_build_object('nick', a.nick, 'score', a.score, 'seconds', a.seconds)
             from r a join r m on a.pos = m.pos - 1 where p_visitor is not null and m.visitor = p_visitor)
  );
$$;
revoke all on function public.iq_board(int, uuid) from public;
grant execute on function public.iq_board(int, uuid) to anon, authenticated;

-- Saves a result (only if it beats this browser's best) and returns the all-time board.
-- p_points is the weighted share of right answers, 0–100; the score shown is 60 + points.
create or replace function public.iq_submit(p_a int, p_b int, p_n int, p_points int, p_correct int, p_seconds int, p_visitor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor is null or p_a is null or p_b is null or p_n is null
     or p_a not between 0 and 23 or p_b not between 0 and 23 or p_n not between 10 and 99
     or p_points is null or p_points not between 0 and 100
     or p_correct is null or p_correct not between 0 and 30
     or p_seconds is null or p_seconds not between 1 and 1300
     or p_seconds < p_correct * 4               -- nobody solves a question in under four seconds
     or (p_correct = 0) <> (p_points = 0) or (p_correct = 30) <> (p_points = 100) then
    return public.iq_board(0, p_visitor);
  end if;
  -- Flood guard: at most 120 saved results a minute across the whole site.
  if (select count(*) from (select 1 from public.iq_scores where created_at > now() - interval '1 minute' limit 120) x) < 120 then
    insert into public.iq_scores(visitor, nick, score, correct, seconds)
    values (p_visitor, public.iq_nick(p_a, p_b, p_n), 60 + p_points, p_correct, p_seconds)
    on conflict (visitor) do update
      set nick = excluded.nick, score = excluded.score, correct = excluded.correct, seconds = excluded.seconds, created_at = now()
      where excluded.score > public.iq_scores.score
         or (excluded.score = public.iq_scores.score and excluded.seconds < public.iq_scores.seconds);
  end if;
  return public.iq_board(0, p_visitor);
end;
$$;
revoke all on function public.iq_submit(int, int, int, int, int, int, uuid) from public;
grant execute on function public.iq_submit(int, int, int, int, int, int, uuid) to anon, authenticated;
