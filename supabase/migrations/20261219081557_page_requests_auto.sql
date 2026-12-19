-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'דף צביעה: מכונית משפחתית עם מזוודות על הגג', result_path = '/printables/coloring/vehicles/16', done_at = coalesce(done_at, now()) where id = 68 and status in ('new', 'planned');
update public.page_requests set status = 'done', public_title = 'דף צביעה: מונית ליד מעבר חציה ורמזור', result_path = '/printables/coloring/vehicles/17', done_at = coalesce(done_at, now()) where id = 69 and status in ('new', 'planned');
