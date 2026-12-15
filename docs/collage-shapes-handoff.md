# Hebrew collage shape pages — review handoff

Based on Uga Buga main `f3c078ed`; review branch `john/collage-pages` only. No production deployment.

- 142 canonical pages under `/tools/collage/`: numbers 1–100, 22 Hebrew letters and 20 Hebrew phrases. Open the existing Studio with the literal number, letter or phrase selected, rather than a link to a generic designer. The presets use per-page draft keys and leave the legacy `/tools/collage/number?n=13` workflow unchanged.
- Every page has specific Hebrew guidance, two FAQs, neighbours, contextual ideas and distinct metadata. The generic collage hub links to all pages, and each page is listed in local search and the static sitemap. The same URLs feed offline route/sitemap generation and the closed-route 404 check. Generated XML snapshots were not included in the feature commit; the production build recreates them from the static source.
- Local Chrome at 390 px: verified number 1 and 100, letters א and ת, and הבית שלנו, checking that the live editor contained the exact shape. Checked the old number query, an invalid number, no horizontal overflow at each sample, and actual JPG and PNG downloads. No changes to export code, photo processing, payments or legal pages.
- Verification: Vite production build passed (9,706 files before snapshots); oxlint exited 0. The offline production prerender passed all 147 collage pages (142 new + 5 existing); all 142 new paths were present in both the generated sitemap and edge route manifest.
- Exact main baseline f3c078ed has an existing Windows-only audio manifest failure at tests/audio-r2.test.mjs:9: the CRLF manifest is split on bare LF, making 4,450 keys appear missing. No audio code, manifest or cloud storage was changed.
- Full serial suite: 2,161 passed, 1 unchanged baseline failure; all three new collage regression tests passed. Scoped browser runs did not send live events.
