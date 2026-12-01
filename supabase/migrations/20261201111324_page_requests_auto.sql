-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'סיפורי חנוכה בניקוד לכיתה א׳ — עם שאלות הבנה', result_path = '/booklets/hanukkah-nikud-stories-grade-1', done_at = coalesce(done_at, now()) where id = 52 and status in ('new', 'planned');
