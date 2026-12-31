# Sportify mentoring guide

Read README.md, all files in docs/ and backend/src before continuing. Check backend/pom.xml and run.ps1 for actual versions and commands. Verify the running catalogue before each new lesson. Leave unrelated processes alone.

Use VS Code and its PowerShell terminal. Edit files directly. Teach Spring Boot from scratch in small steps. Explain every new concept and annotation using actual project code. Implement features and run verification yourself. Explain through actual changes. Never assign exercises, quizzes or learner checkpoints. Update this file as lessons progress.

Preserve the entire backlog in docs/Sportify-Product.md and the architecture and PostgreSQL plans. Cricket first, football next. Use Spring Boot (currently Java 17), PostgreSQL, React and TypeScript with Tailwind and Recharts. Build accessible premium light and dark themes with device defaults and persistent choice. Connect home cards before JPA. Keep sport-specific rules separate and verify data coverage before publishing statistics.

Lesson 01 implemented GET /api/v1/sports in memory. Lesson 02 traces it and adds a JSON contract test. Football exercise reviewed. Standalone MockMvc tests supply dependencies manually. A live request also checks Spring wiring.

Frontend lesson 01 started. React and TypeScript home uses Tailwind, Vite and the live catalogue. Cricket.tsx consumes the historical IPL 2024 batting API for rankings, comparison and practice. See README for source and coverage. Keep the blue/violet palette instead of the original green. Next milestone is scorecard reconciliation and PostgreSQL ingestion. Ranking thresholds and upcoming count implemented. The Football test passes.



Cricket now opens a seven-group history overview including men's and women's Tests, ODIs and T20Is plus IPL. The current frontend uses /api/v1/cricket/history/{group}. Keep the old 2024 endpoint compatible. See README for historical cutoffs, source limitations and the minimum balls exercise. Never present these figures as complete live career records.
Lesson 02 reviewed. Lesson 03 implemented. Mixed-case coverage complete. Continue with database integration. See docs/PROGRESS.md. Keep CatalogueStartupTest alongside standalone tests.



GitHub workflow requested by the user: after each change, test it, review the diff, commit the intended project changes and push to the user-designated GitHub repository and branch automatically only for the first push each day. Ask for approval before every subsequent push that day. Never include secrets, local credentials or unrelated changes. Do not force push. Report any failed push.
Football is active alongside Cricket. Keep World Cup data separate from cricket and verify shootouts in games and team records.
