-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חוברת עבודה לשבועות', result_path = '/booklets/shavuot', done_at = coalesce(done_at, now()) where id = 65 and status in ('new', 'planned');
