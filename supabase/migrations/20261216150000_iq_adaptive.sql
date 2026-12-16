-- The IQ test is adaptive since 16.12.2026: the score comes from the difficulty of what was solved, not the count,
-- so a few right answers can still score 60 and a perfect score needs no fixed count. Only all-wrong must be 60.
create or replace function public.iq_submit(p_a int, p_b int, p_n int, p_points int, p_correct int, p_seconds int, p_visitor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor is null or p_a is null or p_b is null or p_n is null
     or p_a not between 0 and 23 or p_b not between 0 and 23 or p_n not between 10 and 99
     or p_points is null or p_points not between 0 and 100
     or p_correct is null or p_correct not between 0 and 30
     or p_seconds is null or p_seconds not between 1 and 1300
     or p_seconds < p_correct * 4               -- nobody solves a question in under four seconds
     or (p_correct = 0 and p_points > 0) then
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
