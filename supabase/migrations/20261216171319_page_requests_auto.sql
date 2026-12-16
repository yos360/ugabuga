-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חוברת עבודה לספר שמות פרקים א׳–ד׳', result_path = '/booklets/shemot-chapters-1-4', done_at = coalesce(done_at, now()) where id = 66 and status in ('new', 'planned');
