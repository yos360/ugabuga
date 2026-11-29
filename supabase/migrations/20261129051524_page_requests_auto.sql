-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חנוכה בלשון — חוברת לכיתה ג׳', result_path = '/booklets/hanukkah-lashon-grade-3', done_at = coalesce(done_at, now()) where id = 50 and status in ('new', 'planned');
