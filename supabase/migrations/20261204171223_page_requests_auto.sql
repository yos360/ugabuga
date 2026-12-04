-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'מה זה? חידות קריאה — קוראים, עונים ומציירים', result_path = '/booklets/what-is-it-riddles', done_at = coalesce(done_at, now()) where id = 55 and status in ('new', 'planned');
