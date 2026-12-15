# תאוריה עם קפי — Israeli driving-theory practice (brief for John)

Owner decision, 15.12.2026: build the **best Hebrew theory-test practice in the world for Israel**, inside
ugabuga.co.il, the same way Capy2Go was built for thinkabara.com (see `tools/capy2go/BRIEF.md` in yos360/thinkabara:
same five modes, same accuracy and copyright rules). Claude directs and reviews. John builds it continuously.
All text in Hebrew, right-to-left, mobile first.

## 0. Research first (write it in `docs/teoria-il-sources.md`)
- **Exam format** from the official source (רשות הרישוי / משרד התחבורה, gov.il): number of questions per licence type,
  pass mark, time limit, topics, retake rules, the age and licence types (B private car first; then A motorcycle,
  C1 etc. only if the format is confirmed). Common sources say B = 30 questions, 26 correct to pass (4 mistakes
  allowed): **confirm it on gov.il**, store the URL and check date, and do not invent anything that is not stated.
- **Rights check (owner's rule: only where it is allowed).** Check and write down:
  1. Is the official question bank (רשות הרישוי / the Ministry of Education traffic-education bank) published under
     an open licence (e.g. data.gov.il terms) that allows commercial reuse, or are its rights reserved?
     Some government PDFs in this area say commercial use needs written permission.
  2. Is there any rule that forbids or licenses unofficial practice tests?
  3. Traffic law and the signs table are part of תקנות התעבורה (laws and regulations have no copyright in Israel,
     Copyright Act 2007 s.6): confirm.
  **Unless the official bank is clearly open for commercial reuse, write only original questions** from the
  regulations and the official learning material, in our own words. Never copy official question wording.
- Every question stores: `id`, `topic`, `q`, `options` (4, like the real test), `answer`, `explain` (plain
  Hebrew, 1–3 sentences), `source` (which regulation / official chapter + URL), `checked` (date). Exact numbers only
  (speeds, distances, alcohol limits, points, ages, new-driver/מלווה rules). A second verification pass on every
  answer; delete anything uncertain.

## 0a. All licence types (owner, 15.12.2026)
Not only B: every Israeli licence that has a theory test — A2/A1/A (motorcycle), B, C1, C, D (bus/public transport),
D1, E (trailers), and any other category with its own theory exam (e.g. tractor) — each with its own confirmed format
and its own question set. Build B first, then the rest. A licence picker on `/teoria`, one page per licence is fine
(ugabuga has no file limit). Same accuracy, sources and rights rules.

## 1. Road signs (must be exactly right)
- ugabuga already has 76 sign SVGs in `public/signs/` with sources in `docs/traffic-signs-sources.md`. Reuse them,
  check each against the official signs table, and add every sign the theory test uses that is missing — drawn by us
  as SVG from the official shape, colours and number, or from a file whose licence allows reuse (record it).
- Sign numbers and meanings exactly as in the official table. No sign without a confirmed meaning.

## 2. The product (same as Capy2Go)
1. **מסע (Road Trip game):** Capy drives across a map of Israel; each stop is a topic level (תמרורים, זכות קדימה,
   מהירות, חניה ועצירה, אלכוהול וסמים, הולכי רגל ורוכבים, נהג חדש ומלווה, בטיחות ותחזוקת הרכב, עזרה ראשונה if in
   the official material). Explanation after every answer, stars, streaks.
2. **מבחן כמו אמיתי:** exactly the confirmed official format (count, pass mark, timer), full review at the end.
3. **ספרינט תמרורים**, 4. **הטעויות שלי** (localStorage only), 5. **מד מוכנות**.
- Always-visible ✕ יציאה (owner's rule for all games). No sign-up, nothing personal sent anywhere.
- Everything free for now (ugabuga payments are not live yet). Leave a `PAYWALL` comment where a paid
  "unlimited exams" option could go later; do not add any checkout.
- Every page says: "תרגול בלבד. לא אתר רשמי של משרד התחבורה. נבדק מול <source>, <date>."

## 3. Pages and SEO
- Hub `/teoria` (+ category pages only if useful), the game/exam inside the hub. Hebrew SEO titles like
  "מבחן תאוריה 2026 – תרגול חינם כמו המבחן האמיתי | עוגה בוגה", FAQ with the confirmed format, add to the sitemap,
  `CLOSED_FAMILIES`, `src/data/searchStatic.js`, and link from the signs hub. Follow `CLAUDE.md` and
  `docs/codex-brief-more-pages.md` for routes and pages.

## 4. How to work
- Branch `john/teoria-il` in yos360/ugabuga. No push to `main`. One commit per stage (sources + format, signs,
  questions by topic, engine, pages).
- `npx vite build`, `npx oxlint` (0 errors) and `node --test tests/*.mjs` must pass. Add
  `tests/teoria-data.test.mjs` (unique ids, 4 unique options, valid answer, explain/source/checked present, every
  sign referenced exists).
- Target: at least 400 verified questions for licence B, and a full verified set for every other licence type, all signs the test uses.
- Write progress in `tools/HANDOFF.md` of thinkabara (same log) with counts written / verified / deleted and the
  rights-check result. Claude reviews, merges and deploys.
- Free tools only.
