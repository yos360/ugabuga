# Booklets backlog — /booklets

A daily scheduled task builds the **next two unchecked booklets** from this list, top to bottom, and ticks them.
Order = Google Keyword Planner (Israel, Hebrew, average monthly searches, pulled 2026-10-27), with seasonal
booklets moved up while their season is close. Volumes are Google's rounded buckets — use them to compare, not as forecasts.

How to add a booklet (see `src/booklets/registry.js` and the two existing booklets):
1. A module `src/booklets/<name>.jsx` built from `src/booklets/kit.jsx` (TracePage, MatchPage, ChoicePage, WritePage,
   FillPage, WordSearchPage, MotorPage, ImagePage, AnswerKey, Cover, Certificate). Reuse the site's own data
   (englishWords, parasha, math generators, reading passages, coloring) — never copy content from other sites.
2. A registry entry: slug, title, seoTitle (main keyword first + "להדפסה" / "PDF"), description (80–220 chars),
   pages (10–16, unique), intro, 3 paragraphs, 3 FAQ, 3 related links to existing pages, `load`.
3. `/booklets/<slug>` in `public/sitemap-static.xml` and in `src/data/searchStatic.js`.
4. Facts checked, Israeli names only, answers in an answer-key page when a page has one right answer.
`tests/booklets.test.mjs` fails if any of these is missing.

## Done
- [x] `english-grade-3` — חוברת אנגלית לכיתה ג׳ (390/mo: "חוברות אנגלית לכיתה ג") — 2026-10-27
- [x] `kindergarten` — חוברת עבודה לגן חובה (140/mo: "חוברות עבודה לגן חובה להדפסה") — 2026-10-27
- [x] `hanukkah` — חוברת עבודה לחנוכה (20/mo, Hanukkah starts 4.12.2026) — 2026-10-28
- [x] `role-models` — חוברת דמויות מופת ישראליות לכיתות א׳–ב׳ (facts checked against two sources; texts unpointed, read together in grade 1) — 2026-10-28
- [x] `yard-animals` — "מי גר בחצר?" מגדיר חיות קטנות, 15 עמודים (12 חיות; facts checked; emoji art where the word bank has no print art) — 2026-10-29
- [x] `age-4` — חוברת עבודה לגיל 4 (110/mo), 15 עמודים — 2026-10-29
- [x] `math-grade-2` — חוברת חשבון לכיתה ב׳ (110/mo), 15 עמודים: חיבור וחיסור עד 100, ערך המקום, כפל 2/5/10, שעון, כסף, בעיות מילוליות — 2026-10-30
- [x] `spelling` — חוברת שגיאות כתיב (90/mo), 14 עמודים: א/ע ט/ת כ/ח ס/ש ק/כ ב/ו, אם/עם, מציאת טעויות, תפזורת — 2026-10-30

- [x] `nikud`, `hygiene-first-sound`, `materials-grade2`, `citrus`, `hanukkah-grade5`, `reading-fluency`, `shemot-special-ed`, `math-special-ed` — on visitors' request — 2026-10-30
- [x] `english-grade-1` … `english-grade-9`, `english-bagrut` — the English expansion — 2026-10-30
- [x] `grade-7-prep` — חוברת הכנה לכיתה ז׳ (70/mo), 16 עמודים: שברים, עשרוניים, אחוזים, סדר פעולות, בעיות מילוליות ושני קטעי הבנת הנקרא מאוסף האתר — 2026-10-31
- [x] `age-3` — חוברת עבודה לגיל 3 (50/mo), 15 עמודים — 2026-10-31
- [x] `add-to-20` — חוברת חיבור עד 20, 16 עמודים — on visitors' request — 2026-10-31
- [x] `transport-kindergarten` — חוברת כלי תחבורה לגן חובה, 16 עמודים — on visitors' request — 2026-10-31
- [x] `word-problems-special-ed` — שאלות מילוליות בעשרת הראשונה, כיתה א׳ חינוך מיוחד, 16 עמודים — on visitors' request — 2026-10-31
- [x] `bereshit` — חוברת עבודה לספר בראשית (50/mo), 16 עמודים: 12 הפרשות, סידור סיפורים (בראשית, נח, יוסף), דמויות ומושגים, נכון/לא נכון, שאלות, השלמת פסוקים, הורים, תפזורת, ציור ודף תשובות (data from src/data/parasha/workbook-genesis.js) — 2026-11-01
- [x] `grade-2-prep` — חוברת הכנה לכיתה ב׳ (50/mo), 16 עמודים: שני קטעי קריאה מאוסף האתר, אות ראשונה, יחיד ורבים, הפכים, פיסוק, סדר האלף־בית, חיבור וחיסור עד 20 ועד 100, השוואה, סדרות, שעון, בעיות מילוליות — 2026-11-01
- [x] `kamatz-accuracy` — דיוק בקריאה, שלב הקמץ ועיצור, כיתה א׳, 13 עמודים — on a parent's request — 2026-11-01
- [x] `nikud-short-texts` — טקסטים קצרים בניקוד (פתח, קמץ, שווא, חיריק) עם שאלות הבנה, כיתות א׳–ב׳, 12 עמודים — on a teacher's request — 2026-11-03
- [x] `age-5` — חוברת עבודה לגיל 5 (30/mo), 16 עמודים: אותיות א–י, מספרים 1–10, ספירה עד 10, אות ותמונה, יותר ופחות, מספרים חסרים, חיבור בתמונות, צורות, מה שונה, עקיבה, דפוס, מבוך, צביעה ודף תשובות — 2026-11-02
- [x] `math-grade-3` — חוברת חשבון לכיתה ג׳ (20/mo), 16 עמודים: לוח הכפל, משלימים בכפל, חילוק, חיבור וחיסור עד 1000, מאות עשרות ויחידות, השוואה, ספירה בקפיצות, שברים, היקף, שעון, בעיות מילוליות ודף תשובות — 2026-11-02
- [x] `first-math-age-4` — חשבון ראשון לגיל 4–5, 14 עמודים — on visitors' request — 2026-11-02
- [x] `math-grade-1-compare` — השוואה, חיבור וחיסור עד 20 לכיתה א׳, 16 עמודים — on visitors' request — 2026-11-02
- [x] `sentence-pyramids` — משפטי פירמידה מנוקדים, 16 פירמידות עם 2 שאלות, כיתות א׳–ב׳, 12 עמודים — on a visitor's request (id 26) — 2026-11-02

- [x] 40 grade-by-grade subject booklets (math 4–9 + high school, Hebrew 2–9, science 1–9, Tanakh 3–8, moledet 2–4, geography 5–8, history 6–9, civics) — data only: `src/booklets/content|meta/<slug>.js` drawn by `subjectKit.jsx`, checked by `tests/subject-booklets.test.mjs` — on the owner's request ("for all ages and all subjects") — 2026-11-03
- [x] `hebrew-grade-1` — חוברת עבודה בעברית לכיתה א׳, 16 עמודים (the owner's subject batch version; same day, with math-grade-1, hebrew-grade-7, science-grade-2, tanakh-grade-2/9 and high school Hebrew, Tanakh, history, literature, biology) — 2026-11-03
- [x] `reading-grade-3` — חוברת הבנת הנקרא לכיתה ג׳ (10/mo), 15 עמודים: שישה קטעים מאוסף האתר (סיפור, מידע, משל, יומן, ראיון, אגדה), סדר אירועים, נכון/לא נכון, סוגי טקסט, פירוש מילים ודף תשובות — 2026-11-03
- [x] `shemot` — חוברת עבודה לספר שמות (10/mo), 16 עמודים: 11 הפרשות, סידור סיפורים (שמות, בשלח, כי תשא), דמויות ומושגים, נכון/לא נכון, שאלות, השלמת פסוקים, עשר המכות לפי הסדר, תפזורת, ציור ודף תשובות (data from src/data/parasha/workbook-exodus.js) — 2026-11-04
- [x] `new-immigrants` — חוברת עבודה לעולים חדשים (10/mo), 16 עמודים: אותיות, מילים מנוקדות עם תמונה (משפחה, אוכל, חיות, בית ספר), מספרים, צבעים, ימי השבוע, מילים נעימות, תפזורת, כתיבה ודף תשובות — 2026-11-04

## Next (top first)
- [x] `math-grade-4` (done in the subject batch) — חוברת עבודה בחשבון לכיתה ד׳ (10/mo).
- [x] `math-grade-5` (done in the subject batch) — חוברת עבודה בחשבון לכיתה ה׳ (10/mo).
- [x] `math-grade-6` (done in the subject batch) — חוברת עבודה בחשבון לכיתה ו׳ (10/mo).
- [x] `hebrew-grade-2` (done in the subject batch) — חוברת עבודה בעברית לכיתה ב׳ (10/mo).
- [x] `oral-motor` — חוברת תרגול לחיזוק שרירי הפה (by request), 14 עמודים: נשיפה, שפתיים, לשון, לחיים, מסלול נשיפה, לוח שבועי — 2026-11-08
- [x] `tu-bishvat` — built by the holiday task as a series: `tu-bishvat-gan`, `-grade-1` … `-grade-4`, `-grade-5-6`, `-middle-school` (src/booklets/meta + content) — 2026-12-17
- [x] `purim` — built by the holiday task as a series: `purim-gan`, `-grade-1` … `-grade-4`, `-grade-5-6` — 2026-12-17
- [x] `pesach` — built by the holiday task as a series: `pesach-gan`, `-grade-1` … `-grade-4`, `-grade-5-6`, `-middle-school` — 2026-12-20
- [ ] `summer-grade-1` … `summer-grade-6` — חוברת קיץ למסיימי כיתה א׳–ו׳ (seasonal, ~10/mo each, peaks June–July — build in May).

When this list runs out, pull fresh ideas from Keyword Planner (Windsor.ai, google_ads, seeds "חוברת עבודה …",
geo 2376, language 1027) and add them here before building.
