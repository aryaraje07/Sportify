# Sportify | System design
Draft 01 · One Spring Boot application and PostgreSQL

## Request path

React and TypeScript render the page using Tailwind and Recharts. A controller parses HTTP parameters, a service applies competition and scoring rules, and a repository queries PostgreSQL. Return small response objects so database changes do not change public JSON. Keep cricket scoring inside the cricket module. Football shares the catalogue, accounts and game sessions.

## First Spring Boot exercise

Build GET /api/v1/sports with Spring Web and the Maven wrapper. Start with a SportSummary record containing slug, displayName and status. A catalogue service returns six entries. A controller maps GET requests to the service. Test HTTP 200, unique slugs, cricket ACTIVE and football COMING_SOON using MockMvc. Connect the home cards before introducing JPA.

Java 21 is the preferred target. The workspace exposed Java 17 and no standalone Maven command during planning. Verify the project JDK and wrapper before generating the app.

## Proposed API

| Route under /api/v1 | Contract |
| --- | --- |
| GET /sports | Public catalogue with availability |
| GET /cricket/search?q=... | Grouped typed IDs and context |
| GET /cricket/series/{id} | Matches, participants, standings and coverage |
| GET /cricket/matches/{id} | Scorecard, date, source revision |
| GET /cricket/players/{id}?edition=ipl-2024 | Bio and scoped innings |
| GET /cricket/explorer?edition=ipl-2024&metric=runs&minRuns=0&page=0 | Rows, shared ranks, scope, snapshot, coverage and next page |
| GET /cricket/compare?players=12,34&edition=ipl-2024 | Two columns under one scope |
| POST /games/higher-lower | Issue a round without revealing hidden totals |
| POST /games/rounds/{id}/answer | Score once against the stored snapshot and return evidence |

Reject unknown metrics, negative thresholds and incompatible filters with 400 and field errors. Use 404 for unknown entities. A valid filter with no matches returns 200 and an empty list. Rank before pagination and order ties by player ID. Bind query values and map supported metrics to fixed expressions.

## Data feasibility and import

1. Start with [Cricsheet downloads](https://cricsheet.org/downloads/) and [JSON examples](https://cricsheet.org/format/json/). Record archive checksum, retrieval time, attribution and revision. The local IPL archive download failed DNS resolution. No full season was ingested. Ranji Trophy was absent from the catalogue search. Treat it as an open source gap.
2. Stage one IPL season. Validate JSON version, competition, dates, teams, registry IDs and innings. Quarantine ambiguous identities. Reconcile deliveries to scorecards including extras and separate penalties.
3. Compare match IDs and outcomes against an independent fixture list. Account for abandoned games separately. Compare leading totals and a sample of individual innings against published scorecards. Keep coverage unknown until checked.
4. Import a correction in one transaction, refresh affected aggregates and publish a new snapshot only after checks pass. Keep the previous snapshot available for open games.
5. Evaluate Wikidata for structured identifiers and Wikipedia for attributed biographical context. Review rights per source and image. Keep separately sourced career totals separate from computed totals. Check [Cricsheet licensing](https://cricsheet.org/article/licensing-and-venues-registry/) before release. No paid feed assumed.

## Verification and growth

Unit test scoring, ties, filters and missing values. Test duplicate imports and rollback with PostgreSQL. Run an end-to-end guest journey from home to shared comparison. Monitor import age, quarantined matches, failed requests and query latency. Add indexes before caching. Introduce Spring Security for saved profiles, WebSockets for rooms and transactional locking for bids. Add Redis only when measured demand justifies it. Keep natural-language search on the same validated filter contract.
