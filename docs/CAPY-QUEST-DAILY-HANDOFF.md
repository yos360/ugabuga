# Capy Quest Daily – Hebrew review

Reproduced before this change: route registration test failed: `Missing Capy Quest Daily route: /online-games/capy-quest-daily`. The UgaBuga remote repository did not have a previous Capy Quest review branch or a game-specific CI run to verify. The unrelated deployment workflow failures have no job details and were not changed.

The existing English/Hebrew daily game from Thinkabara review afd72875c72854bc47547270f84925b53a0dc600 is added as Hebrew-first RTL (six puzzles, three stages, responsive scene and full-screen route), with a visible Exit. Uses the existing Three.js MIT notice unchanged.

Three focused tests passed in memory against current remote sources: route and hub entry, playable Hebrew asset and exit, and completion of the six puzzles with hint, wrong answer, persistence and reset. No full build, live browser QA or deployment.
