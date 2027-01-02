# The clock film (2.1.2027)

Animated lettering, drawn in Python with skia-python (free). The owner approved this style after refusing text cards,
a hand-drawn room and a pixel street. His words: interactive and beautiful, still gentle, music from his own song software.

- `kt.py` lettering toolkit: glyph outlines as points, so letters can morph, bend, blink and be bitten.
- `film.py` the scenes, timed to the beat (112 BPM). `python3 film.py sheet`, `python3 film.py part a b out.mp4`.
- `music.py` cuts the track to the film: `python3 music.py <track.mp3> 112 .42 8 8`. The track is one of the owner's
  ACE-Step songs (`dod-comic-a-1.mp3` in his `songs_out` folder), not in this repo.
- Fonts: Rubik 700 and 900 (OFL), Hebrew and Latin subsets, saved as `r700h.ttf`, `r700l.ttf`, `r900h.ttf`, `r900l.ttf`.
- Never mention the situation, safety or the news. The film is about a long day at home with children.
