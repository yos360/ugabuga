-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'מספרים עד 1000 לכיתה ב׳ — תרגול ודפי עבודה', result_path = '/math/grade-2/numbers-1000', done_at = coalesce(done_at, now()) where id = 80 and status in ('new', 'planned');
