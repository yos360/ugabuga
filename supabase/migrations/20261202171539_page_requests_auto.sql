-- Page requests handled by the daily requests task (scripts/requests-inbox.mjs). Safe to run again.
update public.page_requests set status = 'done', public_title = 'דף צביעה: סופגנייה, לביבות ופך שמן חמודים לחנוכה', result_path = '/printables/coloring/food/17', done_at = coalesce(done_at, now()) where id = 53 and status in ('new', 'planned');
update public.page_requests set status = 'done', public_title = 'כרטיסי מילים ראשונות להדפסה — מילה ותמונה, עם ניקוד', result_path = '/printables/word-cards', done_at = coalesce(done_at, now()) where id = 54 and status in ('new', 'planned');
