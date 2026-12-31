# Sportify

[Lesson 02 — REST APIs, controllers and dependency injection](docs/Lesson-02.md) includes a VS Code terminal fallback for unsigned scripts or a busy port.

Start with [context](docs/PROJECT_CONTEXT.md) and [audit results](docs/PROGRESS.md). On this laptop use the [direct Maven commands](docs/Lesson-02.md#vs-code-terminal-fallback) because PowerShell requires signed scripts. The running API and Vite use 18080. The default instructions below use 8080.

## Lesson 01

Open this folder in VS Code. From its PowerShell terminal run .\run.ps1 to start the local API, or .\run.ps1 -Test for the offline test. The script uses the existing Maven cache on this laptop. On a fresh machine with JDK 17 and Maven installed, open backend and run mvn test then mvn spring-boot:run with internet access. Stop the running server with Ctrl+C before restarting.

Open http://127.0.0.1:8080/api/v1/sports to see JSON. The root path has no page yet.

1. SportifyApplication starts Spring and discovers the classes under com.sportify.
2. SportController maps the GET request to sports(). Spring supplies the SportService instance through the constructor.
3. SportService decides which cards are active. The list lives in memory for this lesson.
4. SportSummary defines the three fields that Spring writes as JSON. The React UI will later use status to enable each card.

Try changing Formula 1 to Formula One in the display name only. Restart and look for the new label alongside the unchanged slug. The slug is the stable identifier.

The framework versions match the local offline cache. Review and update dependencies before public deployment.

## Frontend lesson 01

In a second VS Code PowerShell terminal from the folder containing run.ps1, run `cd frontend`, then `npm.cmd ci` on a fresh checkout and `npm.cmd run dev`. Open the printed URL. Vite serves the frontend and forwards /api requests to port 18080. If Spring runs on 8080, set `$env:SPORTIFY_API = "http://127.0.0.1:8080"` before starting Vite. Run `npm.cmd run build` to check types and build for production. Deployment needs its own /api routing.

In frontend/src/main.tsx, App is a React component, a function describing the screen. JSX mixes markup with JavaScript expressions in braces. The Sport type describes one API item for TypeScript. useState stores values between renders. useEffect runs work after rendering, such as fetching the catalogue. Its cleanup cancels unfinished requests. filter selects sports by availability and map turns each item into an element. The stable slug is React's key for tracking each card. Tailwind classes like grid-cols-2 control layout. localStorage remembers the theme across reloads.

Exercise � Show the number of upcoming sports beside Coming soon using the length of the filtered array. Check that the heading displays 5 without hardcoding the number.


## IPL 2024 batting

The original single-season API remains available at GET /api/v1/cricket/editions/ipl-2024/batting. This historical snapshot covers 71 matches with deliveries and 170 batters. The practice game runs in the browser. Competitive scoring and PostgreSQL ingestion remain planned.

Spring injects ObjectMapper (a JSON reader and writer) into BattingController. ClassPathResource locates the packaged season file. Java's try-with-resources closes the stream after reading. The controller returns an immutable list of Batter records. React reads that list once per Cricket visit and passes it to each view as a prop.

### Rebuild the snapshot

On 2026-12-28 we downloaded matches_2008-2024.csv and deliveries_2008-2024.csv from https://github.com/avinashyadav16/ipl-analytics/tree/main as data/matches.csv and data/deliveries.csv. Use Python 3.10+ to run python data/ipl2024.py from this folder and restart Spring Boot. The script checks source hashes before writing backend/src/main/resources/ipl-2024.json. Review source rights before redistributing or publishing.

Count both striker and non-striker appearances once per match. Exclude super overs and wides from balls faced, count only batter runs, and compute strike rate as 100 times runs divided by balls. Compare the leaders against https://www.ipl.com/series/indian-premier-league-2024-128471/stats. The two LSG Arshad Khan labels are combined (83 runs in four innings). Some source names retain initials. Names are unique within this snapshot only. Use registry IDs before joining seasons. Individual scorecards have not all been audited.




## Cricket overview

Open http://127.0.0.1:5173/#/cricket. Select a format, year and ranking metric. Select a player for yearly records. Compare and practice use the selected scope. International figures are historical country-specific aggregates, with incomplete coverage through 2019 or early 2020. IPL covers 2008–2024. These are not current career records. Historical names may collide or vary. Teams outside the source country lists, including representative XIs, can be absent. Missing ball counts make strike rate unavailable.

GET /api/v1/cricket/history/formats lists the groups. In HistoryController, @PathVariable binds the group segment of /api/v1/cricket/history/{group} to the Java argument. The controller checks it against known files and returns 404 for unknown groups. React's useArchive hook shares loading, error handling and retry logic. summarize adds yearly totals and recomputes strike rate from total runs and balls.

To rebuild, use the two IPL files above and the 11 player innings CSVs from https://github.com/walsri24/Cricket-Dataset/tree/main/cclayford-cricinfo-statsguru-data (retrieved 2026-12-28). Save each under data/history as Gender-Format-Century.csv, for example Men-ODI-21.csv. See data/history.sha256 for filenames and checksums. Run python data/history.py and restart Spring Boot. Identical international rows are deduplicated before aggregation. Review data rights before public deployment.

Exercise — Add a filter for at least 100 balls faced and check that players with unknown counts are excluded.


## Cricket workspace

Open #/cricket?section=games for solo games or #/cricket?query=ipl for the batting query builder. Run python data/query_index.py to rebuild frontend/public/ipl-query.json from the two archived CSVs. This also regenerates the existing IPL snapshot. The index groups by batter, team, opponent, innings, over, venue, date and bowler. Runs and balls are checked per batter against the season aggregation. Both use the same source. Sixes and fours are proxies based on batter runs per delivery. The source lacks non-boundary flags. No arbitrary SQL runs. Local practice scores use 2024 only. Daily deals use the UTC date. Five-choice draft targets use 85% of the best possible total rounded down. Simulations are game rules, not forecasts.

Photos by YellowMonkey via Wikimedia Commons, CC BY-SA 3.0, cropped in CSS. See https://commons.wikimedia.org/wiki/File:Phil_Hughes_batting_2.jpg and https://commons.wikimedia.org/wiki/File:Ellyse_Perry_bowling_4.jpg and https://creativecommons.org/licenses/by-sa/3.0/ .

## IPL arcade seasons

Run python data/game_seasons.py after preparing the pinned CSVs and history snapshot. It writes frontend/public/ipl-games.json and checks season runs and balls against the IPL archive. These checks use the same source. The games use 2008–2024 records from matches with deliveries. All seasons treats each player-year as a distinct card. For 60-card games, single seasons use the top 60 by sixes. Mixed decks distribute slots across years and sample the top 30 per season. Daily draws are seeded by UTC day. Auction targets are 60% of the best eleven six totals in the deck, rounded down. All other query builder coverage is unchanged.

## Multi-season IPL search

The #/cricket?query=ipl screen accepts typed questions or manual filters. This supersedes the original 2024-only query index. With the pinned CSV files and history/IPL.json in place, run python data/game_seasons.py then python data/query_index.py with the Cricsheet IPL JSON download (https://cricsheet.org/downloads/ipl_json.zip) saved as data/ipl.zip. The query builder adds 74 matches each for 2025 and 2026 from that archive (SHA256 46ff2f5e41147510a55502e52ea8761b216a319974cad907d6ff2d8c2d4be495). The second command writes a dictionary-encoded index of batter/bowler/over records. Run node --experimental-strip-types tests/ipl-query.mjs from frontend with Node 23.8.

The parser accepts a limited English vocabulary, no SQL. It combines selected seasons. Last over means scheduled over 20. Death overs mean 16–20. Names are source labels with selected aliases, not verified unique identities. RCB covers Bangalore and Bengaluru. Stats are computed from available deliveries, with the same source limitations as the game archive. No rights review for public redistribution has been completed.

### IPL scorecard queries
The query index includes whole-innings and match records generated by data/scorecards.py from the same Cricsheet IPL JSON archive. These records support batting averages, bowling figures, named fielding involvements, awards, team outcomes and partnerships. Delivery filters remain available for the over-level metrics. Stage filters use Cricsheet event stages, with playoffs including all postseason matches. Ties count level regulation scores even when the match had a super-over winner. Rebuild with python data/query_index.py and the archive at data/ipl.zip. Run node --experimental-strip-types tests/ipl-query.mjs from frontend.
