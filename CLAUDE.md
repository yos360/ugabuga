# הנחיות לעבודה על האתר

- תמיד לענות בעברית — כולל עדכוני ביניים קצרים בזמן העבודה. הודעות commit ותגובות בקוד יכולות להישאר באנגלית.
- שינויים נדחפים ישירות ל-`main` (לפי בקשת בעל האתר).
- **פרסום (16.12.2026):** הבנייה האוטומטית של Cloudflare כבויה. דחיפה עולה לאתר מיד רק אם בהודעת ה-commit האחרון יש `[deploy]` (GitHub webhook → thinkabara.com/api/push-hook-ugabuga → deploy hook). כל השאר עולה בבנייה הלילית (04:30 UTC). להשתמש ב-`[deploy]` רק כשבאמת צריך עכשיו: כל בנייה חוסמת את Thinkabara 20–35 דקות.
- לפני דחיפה: `npx vite build` עובר, `npx oxlint` בלי שגיאות, והבדיקות ב-`tests/` עוברות (`node --test tests/*.mjs`).
- קבצי SQL חדשים ב-`supabase/migrations/` רצים אוטומטית בעת דחיפה ל-`main` דרך `.github/workflows/apply-migrations.yml`; אין צורך שבעל האתר יריץ אותם ידנית. כל קובץ צריך להיות בטוח להרצה חוזרת.
- סרטונים (בעל האתר, 13.12.2026): כל סרטון חדש של עוגה בוגה נבנה עם הסקיל pixelcore (`.claude/skills/pixelcore/`) — ראו docs/VIDEOS-PIXELCORE.md.
