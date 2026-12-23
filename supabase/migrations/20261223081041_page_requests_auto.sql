-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'דף מקווקו להדפסה — 10 שורות', result_path = '/printables/dashed-lines', done_at = coalesce(done_at, now()) where id = 72 and status in ('new', 'planned');
