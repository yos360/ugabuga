-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חוברת חנוכה קצרה לכיתות ג׳–ה׳ — 7 דפי אתגר', result_path = '/booklets/hanukkah-short-grades-3-5', done_at = coalesce(done_at, now()) where id = 56 and status in ('new', 'planned');
