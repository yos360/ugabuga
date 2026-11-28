-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'פיוניות: החלונות הזעירים של העלה', result_path = '/learn/botany/stomata', done_at = coalesce(done_at, now()) where id = 49 and status in ('new', 'planned');
