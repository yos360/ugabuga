-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'פונקציה קווית — חוברת לימוד לכיתה ח׳', result_path = '/booklets/linear-function-grade-8', done_at = coalesce(done_at, now()) where id = 58 and status in ('new', 'planned');
