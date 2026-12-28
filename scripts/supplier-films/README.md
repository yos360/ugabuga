# Supplier films for Instagram and TikTok (owner, 28.12.2026)
He said: every day a film that invites businesses to join as suppliers, "real, high-quality, beautiful": a cake, a play room and so on, made with Unlimited; the first 50 join
free and are the founders, after that it costs money. Free from start to end.
1. **No number of places left (owner, 28.12.2026 19:24): write "מהרו להירשם לפני שנגמר".** The music starts on the first frame (render.mjs cuts the silence at the start of the record). Do not claim that few places are left while many are. Visits: the number on the supplier page.
2. Magnific website, project "Personal project" (never a client's project), Video, Kling 2.5, 720, 5 s, 9:16, "∞ ON", the button must say credit-free. Three clips per film, no faces, no text, no logo.
3. The shell cannot reach Magnific's files. In the tab: fetch the clip (address from `creations_get`), re-encode to AV1 1.2 Mbit in an IVF file with VideoEncoder, and read the base64 in pieces of 48,000 characters
   (`<main>` + get_page_text, 20 pairs in one browser_batch; the result is saved to a file). Join in Python, then ffmpeg to `$CLIPS/<name>.mp4`.
4. `node render.mjs <film> stills`, look, then `MUSIC=<mp3> node render.mjs <film>` → /tmp/<film>.mp4, under 3.8 MB for the upload tool. Music: our own records (Thinkabara, public/audio/good-life).
5. Label it as AI-generated on each site. Link: /suppliers/join.
Order: cakes, play room (clip p8zffWaehw is ready), balloons, inflatables, magician's table, sweet table, photographer's camera, face paint, DJ, crafts table, petting corner.
