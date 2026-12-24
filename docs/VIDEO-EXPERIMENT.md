# Two-week video experiment, 24.12.2026 to 6.1.2027 (owner's request, 24.12.2026)

Owner, 24.12.2026: the videos get no views because the same video goes to the same networks all the time. "From now on we do an experiment.
Every day we put up something different, to see what catches. And we check it in two weeks."

**While these dates run, this file beats every older rule about WHAT the daily short video shows** (the fixed seven-section template, the IQ
puzzle video, supplier recruitment, the daily live-quiz video). Everything else stays: one video a day, no catching up, free tools
only, original Hebrew written for this site, no copyright, facts from the site's code, upload steps. From 7.1.2027 the older rules are back
unless this file says otherwise. Tutorials and unseen videos on YouTube are not part of this and go on as usual.

## Who does what
1. **07:05 cloud run** makes the day's video from the table and saves `uploads/<date>/` (reel-upload.mp4, cover.jpg, captions.md) in the
   `reels-daily` branch, with a line in TOPICS.md, as always.
2. **16:23 run (IQ promotion)**: part A (Facebook groups) stays as it is. In part B do NOT build an IQ puzzle video. Take today's
   `uploads/<date>/` from the `reels-daily` branch, watch a few frames, and publish it on YouTube, on TikTok through Buffer and on the Facebook page,
   and on Instagram only if the account is already open. Skip every network that already has ✓ in today's line of TOPICS.md. Then mark
   ✓ or ✗ and the links there and add the usual `video` entry to docs/iq-promo-log.json with `"experiment": "<format>"`.
   No folder for today: publish no video and say so. Never publish an older folder.
3. **08:00 run on the owner's computer**: no supplier recruitment in these two weeks. It may upload today's folder by the same rules.
4. **בוגה לייב video**: no separate daily video in these two weeks.

## The table (Israel date; no video on Saturday)
| date | format | what it is | page to start from |
|---|---|---|---|
| 2026-12-24 | riddle | חידה על שולחן הילדים בחתונה (מוכן: uploads/2026-12-24) | /wedding/kids-booklet |
| 2026-12-25 | family-duel | שלוש שאלות מהירות להורים נגד ילדים, לשולחן שישי. התשובה לשאלה השלישית באתר | /time-tunnel |
| 2026-12-27 | teacher-pain | כאב אמיתי ומצחיק של מורה בשנייה הראשונה, והדף פותר אותו במהלך אחד | /classroom/by-grade |
| 2026-12-28 | letter-sequence | חידה מספר 4 מ-src/data/boardPuzzles.js, מילה במילה: סדרת אותיות חדשה עם ארבע תשובות א, ב, ג, ד ושעון של 5 שניות (מה שהביא הכי הרבה תגובות) | /board?z=4 |
| 2026-12-29 | bagrut-trick | טיפ אחד שעובד לבגרות, לתלמידי תיכון, קצבי ובלי דמויות לילדים | /bagrut |
| 2026-12-30 | find-the-mistake | משפט אחד עם טעות שגם מבוגרים עושים. חמש שניות. הפתרון באתר | /learn/dictation |
| 2026-12-31 | who-is-hiding | ציור שנחשף פס אחרי פס, עוצרים לפני הפנים: א, ב, ג או ד? | /printables/coloring |
| 2027-01-01 | letter-sequence | חידה מספר 7 מ-src/data/boardPuzzles.js, מילה במילה: סדרת אותיות או מילים אחרת, במראה אחר לגמרי, ארבע תשובות א, ב, ג, ד | /board?z=7 |
| 2027-01-03 | true-story | הסיפור האמיתי מחדשות לילדים של היום, בתור שאלה | /news |
| 2027-01-04 | story-cliffhanger | סיפור מונפש קצר ומקורי שנעצר ברגע הכי מותח | /learn/reading |
| 2027-01-05 | letter-sequence | חידה מספר 10 מ-src/data/boardPuzzles.js, מילה במילה: סדרה שלישית, קשה יותר, ארבע תשובות א, ב, ג, ד | /board?z=10 |
| 2027-01-06 | silent-comedy | בדיחה של 15 שניות בלי מילים עם דמות שלנו בכיתה, עם טוויסט | /live |

Pick the most exact page for the video, and check that it answers 200 on the live site.

## Rules of the experiment
1. **It must look different**: another opening, colours, rhythm and music than the last three videos. Do not start from the seven-section
   template with numbered steps and the same end card. 12 to 25 seconds.
2. **The first second is the video**: movement or a question at once, no logo and no title card.
3. **One reason to visit**: the answer, the ending or the sheet itself is on the site. Show one short address. Never give the answer of a
   riddle in the video, a caption or a comment. The page must really have it; if it does not, choose another riddle.
4. No invented numbers, quotes, reviews or people.
5. **Everyone can answer with one letter** (owner, 24.12.2026, after a letter sequence got 6 comments from 221 views). Wherever the format allows,
   show one question with four big answers marked א, ב, ג, ד, a five-second clock, and the line "כתבו את האות בתגובות". TikTok numbers of
   58 videos, 24.12.2026: 14 riddles brought 15 comments, 44 other videos brought 6. Comments ask for a letter only, never for a name, age
   or school. Check the puzzle twice: exactly one of the four answers may be right.
   The answer page is the board: end with "התשובה: ugabuga.co.il/board, חידה מספר N", and check that https://ugabuga.co.il/board?z=N shows the same puzzle.
6. **Scene and cover** (owner's screenshot of TikTok, 24.12.2026): pixel scenes got 326, 330, 383 and 426 views; the plain "בוגה לייב רמה מאתגרת" cards #15 to #19 got 68 to 93.
   So no more cards on a plain background. The best one had the challenge in big letters on its cover; three others had an empty dark cover. The challenge
   text is on screen from the first frame, and the cover is that frame, never an empty background.
   An extra video in this style (puzzle no. 2, the caveman) went out on 24.12 at 23:00. Its source is the starting point for the letter-sequence days:
   `scripts/clock-puzzle/`, with another place, music and colours each time.
7. On Facebook the link gets `?utm_source=facebook&utm_medium=video&utm_campaign=<format>`. Write a different caption for each network.

## The check on 7.1.2027
Views, likes, comments and shares of each video after at least 24 hours, and visitors of its page on its day and the next compared
with the same page before. Each format has one video here, so a good result is a hint to repeat, not a proof.
