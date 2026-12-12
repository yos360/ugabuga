-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'דפי צביעה להדפסה — מעל 1,000 ציורים לפי נושא', result_path = '/printables/coloring', done_at = coalesce(done_at, now()) where id = 62 and status in ('new', 'planned');
