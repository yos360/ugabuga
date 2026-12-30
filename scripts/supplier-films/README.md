# Supplier films for Instagram and TikTok (owner, 28.12.2026)
He said: every day a film that invites businesses to join as suppliers, "real, high-quality, beautiful": a cake, a play room and so on, made with Unlimited; the first 50 join
free and are the founders, after that it costs money. Free from start to end.
1. **No number of places left (owner, 28.12.2026 19:24): write "מהרו להירשם לפני שנגמר".** The music starts on the first frame (render.mjs cuts the silence at the start of the record). Do not claim that few places are left while many are. Visits: the number on the supplier page.
2. Magnific website, project "Personal project" (never a client's project), Video, Kling 2.5, 720, 5 s, 9:16, "∞ ON", the button must say credit-free. Three clips per film, no faces, no text, no logo.
3. The shell cannot reach Magnific's files. In the tab: fetch the clip (address from `creations_get`), re-encode to AV1 1.2 Mbit in an IVF file with VideoEncoder, and read the base64 in pieces of 48,000 characters
   (`<main>` + get_page_text, 20 pairs in one browser_batch; the result is saved to a file). Join in Python, then ffmpeg to `$CLIPS/<name>.mp4`.
4. `node render.mjs <film> stills`, look, then `MUSIC=<mp3> node render.mjs <film>` → /tmp/<film>.mp4, under 3.8 MB for the upload tool. Music: our own records (Thinkabara, public/audio/good-life).
   Dull, gray clips: add `"look": "eq=gamma=1.22:contrast=1.06:saturation=1.38"` to the film in films.json.
   **End card (owner, 28.12.2026 20:22): in Hebrew, `"search": "עוגה בוגה ספקים"` ("חפשו בגוגל: עוגה בוגה ספקים"), no English address.** Checked 28.12: our site is the first result. Write the same line in the captions too; the address may stay there after it.
5. Label it as AI-generated on each site. Link: /suppliers/join.
Order: cakes, play room (clip p8zffWaehw is ready), balloons, inflatables, magician's table, sweet table, photographer's camera, face paint, DJ, crafts table, petting corner.

## Publishing (owner approved, 28.12.2026 19:24: "upload it"; every day, 18:57)
**From 30.12.2026 at 8 in the morning, on all our networks except the WhatsApp channel (owner, 29.12.2026 09:06): TikTok, Instagram, Facebook, YouTube.** Sunday to Friday, nothing on Saturday.
One film a day. Never a film that already ran.
- Mute the tab first (script in CLAUDE.md, "העלאות בשקט"). Chrome: MONTAGEMASTER only, own new tabs, closed at the end.
- **TikTok:** https://publish.buffer.com/channels/6af4399162b70b94b0f2bea1/schedule (channel hellorwsvm8) > New Post > file > caption, up to 5 hashtags > AI-Generated ON, Your brand ON > "Next Available" menu > Now > button. Check in the Sent tab.
- **Instagram:** account ugabuga.co.il (home page > "החלפה" when another account is open) > create > file > crop "מקור" > next > next > caption > AI label ON > "שיתוף ב" the personal Facebook profile OFF (a box opens: "לא לשתף את סרטון Reels הזה"). Take a screenshot before sharing: a white switch is ON, a dark one is OFF. At the end switch back to thinkabara.
- **Facebook:** https://www.facebook.com/reels/create as עוגה בוגה (the box says "…עוגה?") > file, text with the link /suppliers/join?utm_source=facebook&utm_medium=video&utm_campaign=suppliers > הבא > AI label ON, "קידום פוסט" (paid) OFF > פרסום.
- **YouTube:** https://studio.youtube.com/channel/UCFXZd5zbGFzkMgMHoMdKkwQ/videos/upload?d=ud > file > title, description, about 24 tags, not made for kids, no paid promotion, AI: yes > next x3 > public.
- Clips: three per film. The clips are not in the repo; make them new, only when the button in Magnific says it costs no credits. If it asks for credits, stop and write it in the report.

| date | film | where |
|---|---|---|
| 28.12 | cakes | TikTok 19:31, Instagram 19:33 |
| 29.12 | gymboree | TikTok, Instagram, Facebook, YouTube, 09:08 to 09:16 |
| 30.12 | none | Not published: the scheduled run had no Claude in Chrome (it ran in the cloud without the owner's computer) |
| next | balloons | texts are ready in films.json; clips balloons-1, -2, -3 are still to be made |
