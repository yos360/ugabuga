# Clock puzzle video with the caveman (24.12.2026, puzzle no. 2)

The owner's favourite format: a pixel scene, the caveman standing big in it, the challenge in white and yellow letters from the first frame,
the puzzle, four answers, a five-second clock, "כתבו את האות בתגובות", and an end card with the board address and the number. The answer is never shown.

Another one (free tools only): copy this folder to /home/claude/clock, add `Fredoka.ttf` (variable font with Hebrew, Google Fonts), and make
`ug-char.png` with `convert public/images/characters/buga-4.png -resize x760 ug-char.png`. Change `films.json` (a puzzle that is already out, by its number in
src/data/boardPuzzles.js) and `ug-bg.png` (one 180x320 pixelcore frame: `refkit.mjs plan --brief`, `shot.mjs --scale 1`; a new place every time).
`node render.mjs ug stills` and look at /tmp/ug-*.jpg, then `python3 music.py`, `ffmpeg -y -i raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 music.wav`, `node render.mjs ug`.
