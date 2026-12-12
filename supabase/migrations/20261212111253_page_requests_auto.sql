-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'סיפור חורף לכיתה א׳ בשש אותיות (א, ב, מ, ק, ר, ת) — חינוך מיוחד', result_path = '/letters/winter-story-few-letters', done_at = coalesce(done_at, now()) where id = 61 and status in ('new', 'planned');
