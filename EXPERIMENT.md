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
   and YouTube and Instagram by the next section. Skip every network that already has ✓ in today's line of TOPICS.md. Then mark
   ✓ or ✗ and the links there and add the usual `video` entry to docs/iq-promo-log.json with `"experiment": "<format>"`.
   No folder for today: publish no video and say so. Never publish an older folder.
3. **08:00 run on the owner's computer**: no supplier recruitment in these two weeks. It may upload today's folder by the same rules.
4. **בוגה לייב video**: no separate daily video in these two weeks.

## YouTube and Instagram, from 28.12.2026 (owner, 27.12.2026, 22:42 to 22:44; beats the lines above)
He said: our Instagram always looks the same, make one of suppliers and one of the new riddles, matchsticks, try the letters, see what works; and nothing works on our YouTube, so try matchsticks there.
**From 3.1.2027 (the check of the channel week, 2.1.2027): no matchstick film on YouTube any more.** Seven of them got 1 to 15 views. What got views there: the at-home film of 2.1 (150 in seven hours),
parents against kids (82), and films whose title is the question itself (74 to 124). So until 6.1 YouTube gets **the day's video from the table, one a day**, with the question itself as the title. The matchstick film of the date still goes to Instagram on its days.
The rest of this section about YouTube is history.
**YouTube (until 2.1): only the matchstick film of the date** from `scripts/matchsticks/` (README there; the 08:00 run renders it, about 1 minute). The day's video from the table goes to TikTok and Facebook, not to YouTube.
Title with the sum itself ("חידת גפרורים: 6 - 3 = 5? הזיזו גפרור אחד בלבד"), first line of the description https://ugabuga.co.il/online-games/matchsticks,
(the same puzzle opens by itself with ?p=: m635 is 6 - 3 = 5, p324 is 3 + 2 = 4; use https://ugabuga.co.il/online-games/matchsticks?p=m635 only after checking on the live page that it opens), not made for kids, tags up to 490 characters.
**Two on YouTube every day (owner, 28.12.2026: "more"):** the 08:00 run renders two different matchstick films, uploads the film of the date, and schedules the second one in YouTube for 8 hours later. Never two at the same hour, nothing old. No Saturday films; the last one on Friday before 14:00.
**Instagram: one reel a day, a different kind each time:**
| date | reel |
|---|---|
| 27.12 | matchsticks and suppliers (done) |
| 28.12, 1.1, 5.1 | letters: the day's video from the table |
| 29.12, 6.1 | matchsticks: the film of the date |
| 3.1 | the day's video (parents against kids, a scene and not a card) |
| 30.12 | suppliers: `suppliers-2` |
| 4.1 | the day's video (the number that is different). The supplier reel made room: 9 to 12 views each, and the supplier films have their own daily task |
| 31.12 | the day's video (who am I) |
No more "בוגה לייב" cards and no supplier cards on a plain background there. Chrome is usually on the thinkabara account. **Switch without a password:** instagram.com home page > "החלפה" beside the name >
wait up to 10 s > ugabuga.co.il. (Not through "עוד" on a profile page, that one asks for a password.) Turn off sharing to the personal Facebook profile in each reel. At the end switch back to thinkabara.
**Also a supplier film every day on TikTok and Instagram (owner, 28.12.2026 18:57 and 19:24):** from 30.12 at 8 in the morning and also on Facebook and YouTube (owner, 29.12.2026 09:06), its own task, `scripts/supplier-films/README.md`. It comes in addition to the table, and replaces `suppliers-2` on 30.12 and the supplier reel on 4.1. The 08:00 run does not make supplier films.
The check on 7.1: views per kind on Instagram, and the YouTube films against the median of 5 to 8.

## The table (Israel date; no video on Saturday)
| date | format | what it is | page to start from |
|---|---|---|---|
| 2026-12-24 | riddle | חידה על שולחן הילדים בחתונה (מוכן: uploads/2026-12-24) | /wedding/kids-booklet |
| 2026-12-25 | family-duel | שלוש שאלות מהירות להורים נגד ילדים, לשולחן שישי. התשובה לשאלה השלישית באתר | /time-tunnel |
| 2026-12-27 | picture-sums | חידת חשבון עם ציורים קטנים (חיות או פירות), פרט אחד משתנה בשורה האחרונה, ארבע תשובות א, ב, ג, ד. לא החידה שכבר עלתה | /riddles |
| 2026-12-28 | letter-sequence | חידה מספר 4 מ-src/data/boardPuzzles.js, מילה במילה: סדרת אותיות חדשה עם ארבע תשובות א, ב, ג, ד ושעון של 5 שניות (מה שהביא הכי הרבה תגובות) | /board?z=4 |
| 2026-12-29 | picture-puzzle | חידה שרואים במבט אחד: מספר מוסתר, גפרורים או "כמה יש בציור", ארבע תשובות ושעון. לא חידת החניה, היא כבר עלתה | /riddles |
| 2026-12-30 | proverb | משלימים פתגם ממילה אחת, שלושה פתגמים שמתקשים, השלישי בלי תשובה בסרטון | /riddles |
| 2026-12-31 | who-am-i | חידת "מי אני" מקורית בחרוזים, שלושה רמזים בזה אחר זה בתוך נוף מצויר, ואז שעון. לא מראים את הדבר עצמו | /riddles |
| 2027-01-01 | letter-sequence | חידה מספר 7 מ-src/data/boardPuzzles.js, מילה במילה: סדרת אותיות או מילים אחרת, במראה אחר לגמרי, ארבע תשובות א, ב, ג, ד | /board?z=7 |
| 2027-01-03 | family-duel | הורים נגד ילדים, סיבוב שני: שלוש שאלות מהירות חדשות, התשובה לשלישית באתר. הראשון הביא 407 בטיקטוק ו-82 ביוטיוב | /time-tunnel |
| 2027-01-04 | picture-puzzle | מסתכלים טוב: מספר אחד שונה מכל השאר (החידה one-number-is-different מ-src/data/dailyRiddles.js, ציור משלנו בתוך נוף, שעון). חידה כזאת הובילה השבוע באתר האח | /riddles/one-number-is-different |
| 2027-01-05 | letter-sequence | חידה מספר 10 מ-src/data/boardPuzzles.js, מילה במילה: סדרה שלישית, קשה יותר, ארבע תשובות א, ב, ג, ד | /board?z=10 |
| 2027-01-06 | silent-comedy | בדיחה של 15 שניות בלי מילים עם דמות שלנו בכיתה, עם טוויסט | /live |

**The channel week, 25.12.2026 to 1.1.2027** (owner, 25.12.2026: check which videos work best in each channel and make videos accordingly). The rows above up to 1.1 are already changed.
What the numbers said (views, small numbers, a direction and not a proof):
- YouTube Shorts: a "who am I" riddle 763, sums with animals 431, a hidden parking number 389, proverbs 232, cats and mice 221. The median of 94 videos is 8.
- TikTok: a pixel scene with a challenge 326 to 426; plain cards 68 to 93; letter sequences get the comments.
- Facebook page: counting the Hanukkah candles 157; "בוגה לייב" cards 0 to 4. The first clock puzzle 49 in eleven hours, the best since the beginning of December.
- Instagram (no access without the owner): 16 to 151, hard questions lead, supplier cards are weakest.
So every video this week is a riddle seen in one look, in a rich moving scene, never a card on a plain background. The four moved formats (teacher-pain, bagrut-trick, find-the-mistake,
who-is-hiding) wait for the check on 2.1.2027. The answer must be on a live page or on the board: look for a riddle that is already on the site, and check it there.

**The strong videos, checked 27.12.2026 (and every Sunday and Wednesday, owner's request):** TikTok: wedding riddle 471, number series with the caveman 394 (6 comments), IQ puzzles with a
5 second clock 250 to 426, parents against kids 262; "בוגה לייב" cards 68 to 96. YouTube is the opposite: hard math questions 74 to 122, parents against kids 79, IQ puzzles 0 to 8.
So a puzzle with a clock stays the main kind for TikTok. On YouTube use a title with the question itself ("כמה זה 7 × x + 3 = 122?"), and for picture-puzzle on 29.12 prefer matchsticks if a
matchstick puzzle with its answer is on a live page of this site: that kind got 856 views in 18 hours on a sister channel.

Pick the most exact page for the video, and check that it answers 200 on the live site.

**The check of the channel week, done 2.1.2027** (views; small numbers, a direction and not a proof):
| network | leads | weak |
|---|---|---|
| Instagram | letter-sequence no. 7: **1,830**, the best there so far. Two other letter films got 127 and 134, so the kind is good and the jump may be luck | supplier films 9 to 12, the tea riddle 35 |
| TikTok | parents against kids 407, scales 393, letters no. 4 372 (4 comments), matchsticks 356 | everything since 30.12: 118 to 152, we do not know why |
| YouTube | at home, only 8:04: 150 in seven hours | matchsticks, seven films: 1 to 15 |
| Facebook page | letters no. 1 70, proverb 64 | all small |
Visitors from Facebook: 27.12 to 1.1 eight in six days; 2.1 twenty-two in one day. In the whole week 15 of them landed on the page-requests page, which no film names, and 5 on the front page, which the at-home film does name.
So 3.1 is parents against kids again, 4.1 a look-closely picture, 5.1 stays letters, 6.1 stays the one new kind to try. The lock film (2.1, 20:00) had 14 views on Instagram after 45 minutes and none yet on YouTube and Facebook: read it on 4.1.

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
