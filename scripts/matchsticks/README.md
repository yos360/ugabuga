# Matchstick videos: one kit, a new place and puzzle every day (27.12.2026, owner)

**No matchstick films on UGABUGA's YouTube since 3.1.2027**: the trial (owner, 27.12.2026: nothing works there, try it) gave seven films with 1 to 15 views. The kit is for Instagram, on the days in docs/VIDEO-EXPERIMENT.md. `suppliers` and `suppliers-2` are the supplier films for Instagram, in the same style.

- `films.json`: one film a date (`YYYY-MM-DD`): the wrong sum, the place, colours, title and music. Every sum was checked by the game's own rules: exactly
  ONE single-match move fixes it, and only one of the three numbers changes (so exactly one letter is right). New sums: check the same way before adding.
- `YYYY-MM-DD-2` is the second film of that date. Also check that adding or removing one match does not solve the sum, and keep the word "הזיזו" in the title.
- Places: beach, space, jungle, desert, sea, city, autumn, snow, party. Never the same place two days running.
- Make one (about 1 minute, free): copy this folder to /home/claude/ms, add `Fredoka.ttf` (Thinkabara: tools/reels/kit/fonts) and `char.png` (`convert public/images/characters/buga-4.png -resize x760 char.png`),
  then `python3 music.py <film>`, `node render.mjs <film> stills` (look at /tmp/<film>-*.jpg), `node render.mjs <film>` -> `<film>.mp4`, 17.6 s, about 4 MB. Chrome uploads
  take at most 3.8 MB: `ffmpeg -i in.mp4 -c:v libx264 -crf 23 -maxrate 1450k -bufsize 2900k -c:a copy -movflags +faststart out.mp4`. The mp4 is not committed.
- The answer is never in the video, the caption or a comment.
