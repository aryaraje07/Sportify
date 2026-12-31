# PROGRESS

2026-12-28. Phase 0 complete. Phase 1 active. Lesson 02 Football assertion reviewed and syntax corrected. All five tests passed. Lesson 03 implemented GET /api/v1/sports/{slug} with 404 handling. Seven tests passed. Mixed-case test, availability filtering, upcoming count and minimum balls ranking filter implemented. Ten tests passed and frontend built. PostgreSQL Compose config validated. Docker engine offline. Next integrate persistence and verify imports. No learner checkpoints.

- Temurin java and javac 17.0.11, cached Maven 3.9.6, Spring Boot 3.3.5 with Web and Test starters. No project wrapper or mvn on PATH. AllSigned blocks unsigned run.ps1. Use [direct Maven commands](Lesson-02.md#vs-code-terminal-fallback). Git found no repository here.
- Four original tests passed. Added CatalogueStartupTest and reran all five successfully including real HTTP on a temporary port. Existing server on 18080 returned six sports, formats, IPL history and IPL batting with 200 and unknown group with 404. Port 8080 was idle.
- Node 23.8.0, npm 10.9.2, React 19.3.1, Vite 6.4.6, TypeScript 5.9.3 and Tailwind 4.3.5 installed. Existing home, historical comparison and practice are prototypes. UI and scorecard accuracy were outside this backend check.
- No database changes. Reconcile IPL scorecards, review rights and resolve identities before publishing. See [roadmap](ROADMAP.md).



2026-12-29. Cricket overview now groups six international formats into two illustrated panels and adds IPL shortcuts. Format headers use fictional AI-generated cricket imagery for decoration only. Frontend production build passed.

2026-12-29. Replaced fictional photos with CC BY-SA 3.0 photos by YellowMonkey. See in-app credits. Games and Stats sections, nine solo modes and IPL 2024 batting query filters. Chrome mobile smoke tests covered all modes and query presets. Games are local practice simulations without accounts or network opponents. Data usage rights still need review before public deployment.
2026-12-29. Sport-specific colours and hover motion, shared SportRange for auction and bounded query overs. Football thumb available for future controls. Checked Chrome desktop and mobile, keyboard and reduced motion.
Landing page now uses equal sports cards in a curved auto-rotating carousel. Hover and focus freeze rotation. Touch pauses until play. Includes direct navigation and reduced-motion support. Default dark theme, stored preferences preserved.
Six original SVG match highlights on sport cards. Hover, focus or select the sport marker to preview. Motion disabled with prefers-reduced-motion. Chrome checks covered all six scenes.
Carousel now plays four-second muted local MP4 excerpts on hover, keyboard focus or sport marker selection. Artwork remains for reduced motion and video failures. Per-file author, source and license links in frontend/src/Highlight.tsx. Chrome playback verified for all six.
Cricket Arcade now has 12 solo games, draft/trivia/challenge filters, Daily Pursuit shortcut, and local personal bests for Mystery Batter, Odd One Out and Over or Under. Chrome tested all game launches and completed all three quizzes. Uses the IPL 2024 archive only.
Replaced the screenshot-inspired arcade with a Sportify featured panel and game library. Category-specific picks, original icons, in-game rules and score layouts, and consistent cricket navigation across Stats and Games. Removed Anton. Production build, 12 game launches, three quiz completions and category navigation checked in Chrome.
Restored the earlier purple Cricket Arcade grid and Anton headings by request. Retained custom icons, game-specific accents, draft totals and quiz progress. All 12 launches and three quiz completions checked in Chrome.
Quiz timers added to Mystery Batter, Odd One Out, Over or Under, Big Hitter and archive Higher or Lower (20 seconds), plus Who Fits (30 seconds). Timeout counts as a miss. Untimed preference persists locally. Chrome clock checks passed for all six.
Hidden Order and Boundary Board now allow 20 seconds per move. Timeout closes the challenge. Eight timed modes support local Web Audio ticks, selection, miss and timeout cues with persistent mute. Chrome verified timer reset, expiry, oscillator triggering and mute persistence.
Sportify header and favicon use original lime S artwork. Standalone vector logos available in frontend/public for dark and light backgrounds.
All 12 arcade games support 17 IPL seasons and mixed play. 1,095 matches, 2,616 batter-season entries. Chrome verified 216 launches, daily restarts and saved season selection. Data after 2024 remains unavailable.
Bright result banners, mode-specific breakdowns, reduced-motion-aware celebration and replay actions added across the 12 arcade games and archive Higher or Lower. Mobile Chrome smoke tests covered results and replay.
Seven seconds per decision across all 12 arcade games plus Higher or Lower. Draft timeouts close incomplete squads, auction timeouts pass without spending. Untimed practice remains available.
2026-12-30. Question-first IPL search now covers 2008–2024, 1,095 matches. Runs, balls, fours and sixes reconciled to game cards and wickets to season aggregates from the same source. Added search regression checks. Chrome verified queries, errors, manual filtering and mobile width.
2026-12-30. IPL query builder omits inline credits. Credit information retained in project documentation and media views. Initialized local Git main branch. Configured origin at https://github.com/aryaraje07/Sportify.git for main.

## Football
Games and Stats cover the 2014, 2018 and 2022 men's World Cups. The frontend snapshot uses public domain [OpenFootball](https://github.com/openfootball/worldcup.json) match data from each year's worldcup.json. Each edition has 64 matches. Goals include extra time and exclude shootouts (171, 169 and 172 respectively). Match call uses shootout winners. Team records count level scores as draws.
