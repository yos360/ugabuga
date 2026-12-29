-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חשבון לכיתה ב׳ — דפי עבודה להדפסה עם תשובות', result_path = '/math/grade-2', done_at = coalesce(done_at, now()) where id = 81 and status in ('new', 'planned');
