-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'שיעורי בית לחופש: עבר והווה, זכר ונקבה — כיתות ב׳–ג׳', result_path = '/booklets/vacation-tenses-gender-grade-2-3', done_at = coalesce(done_at, now()) where id = 70 and status in ('new', 'planned');
