-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'קורות חיים בעברית — 26 תבניות, עריכה והורדה כ־PDF', result_path = '/tools/resume', done_at = coalesce(done_at, now()) where id = 74 and status in ('new', 'planned');
