-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'דפי צביעה ארמונות וטירות', result_path = '/printables/coloring/castles', done_at = coalesce(done_at, now()) where id = 63 and status in ('new', 'planned');
update public.page_requests set status = 'done', public_title = 'מבחני בגרות לתרגול', result_path = '/bagrut', done_at = coalesce(done_at, now()) where id = 64 and status in ('new', 'planned');
