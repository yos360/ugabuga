-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'מספרים 0–10 למעבר בעיפרון', result_path = '/printables/numbers', done_at = coalesce(done_at, now()) where id = 51 and status in ('new', 'planned');
