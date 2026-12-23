-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חיפוש אוצר לחורף לכיתה ז׳ — צפנים, משוואות והיגיון', result_path = '/treasure-hunt/winter-grade-7', done_at = coalesce(done_at, now()) where id = 73 and status in ('new', 'planned');
