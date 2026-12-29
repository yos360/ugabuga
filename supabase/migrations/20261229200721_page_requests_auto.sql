-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'חוברת עבודה לחנוכה', result_path = '/booklets/hanukkah', done_at = coalesce(done_at, now()) where id = 82 and status in ('new', 'planned');
update public.page_requests set status = 'done', public_title = 'דפי עבודה בעברית ובשפה לכיתות ב׳–ג׳', result_path = '/printables/hebrew-worksheets-grades-2-3', done_at = coalesce(done_at, now()) where id = 83 and status in ('new', 'planned');
update public.page_requests set status = 'done', public_title = 'חוברת עבודה בעברית לכיתה ג׳ — הבנת הנקרא ולשון', result_path = '/booklets/hebrew-grade-3', done_at = coalesce(done_at, now()) where id = 84 and status in ('new', 'planned');
