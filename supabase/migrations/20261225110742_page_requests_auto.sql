-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'סדר ט״ו בשבט למשפחה — הגדה להדפסה', result_path = '/holidays/tu-bishvat/seder', done_at = coalesce(done_at, now()) where id = 75 and status in ('new', 'planned');
