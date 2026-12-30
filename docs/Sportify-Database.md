# Sportify | PostgreSQL design
Draft 01 · Logical schema for the cricket pilot

## Relationships

```mermaid
erDiagram
    SPORT ||--o{ COMPETITION : defines
    COMPETITION ||--o{ EDITION : has
    EDITION ||--o{ FIXTURE : includes
    FIXTURE ||--o{ APPEARANCE : lists
    TEAM ||--o{ APPEARANCE : fields
    PLAYER ||--o{ APPEARANCE : makes
    FIXTURE ||--o{ INNINGS : contains
    INNINGS ||--o{ DELIVERY : records
    DELIVERY ||--o{ DISMISSAL : produces
    PLAYER ||--o{ EXTERNAL_ID : maps
```

## Tables and constraints

Use bigint primary keys unless a composite key is shown. Required relationships use foreign keys. Store dates as dates and import times as timestamptz.

| Table | Fields and rules |
| --- | --- |
| sport | id, unique slug, display_name, status |
| competition | id, sport_id, name, level, gender, unique sport-scoped slug |
| edition | id, competition_id, season_label, start_date, end_date, optional tour_id. Unique competition and season slug. |
| tour | id, name, dates. Groups bilateral Test, ODI and T20I series. |
| team, venue | Separate IDs and display names. Preserve historical names through dated aliases. |
| player | id, display_name, optional birth_date, batting_style, bowling_style, role. Names are never unique keys. |
| external_id | provider and provider_key form the primary key. Each pair maps to one player_id. |
| fixture | id, edition_id, format, start_date, end_date, venue_id, status, result, source_record_id. Use a bridge for secondary classifications such as WTC. |
| fixture_team | fixture_id and team_id form the key. Validate two participating teams before publishing. |
| appearance | fixture_id and player_id form the key. Include team_id, captain, keeper and substitute flags. Validate fixture_team membership. |
| innings | id, fixture_id, ordinal, batting_team_id, super_over, declared, forfeited, penalty_runs. Unique fixture and ordinal. |
| delivery | id, innings_id, over_index, event_index, batter_id, non_striker_id, bowler_id, batter_runs, extras, total_runs, extras_detail, non_boundary. Unique innings, over and event index, including illegal balls. |
| dismissal | delivery_id and sequence form the key. Include player_out_id, kind and nullable credited_bowler_id. Link multiple fielders through dismissal_fielder. |
| source_record | id, provider, remote_key, revision, checksum, fetched_at, source_url, licence, raw_reference. Unique provider, remote key and revision. |
| coverage | edition_id, snapshot_id, expected_matches, imported_matches, verified_matches, status and notes. Unknown counts stay null. |
| batting_line | Derived by innings_id and player_id. Include runs, balls_faced, dismissed, fours and sixes. Rebuild after corrections. |

## First Explorer query

Given a published edition, return the highest run scorers. Sum only batter runs. Keep super overs out of regular totals. Parameter names follow Spring named SQL syntax.

```sql
WITH totals AS (
  SELECT d.batter_id AS player_id, SUM(d.batter_runs) AS runs
  FROM fixture f
  JOIN innings i ON i.fixture_id = f.id
  JOIN delivery d ON d.innings_id = i.id
  WHERE f.edition_id = :editionId AND NOT i.super_over
  GROUP BY d.batter_id
  HAVING SUM(d.batter_runs) >= :minRuns
)
SELECT RANK() OVER (ORDER BY t.runs DESC) AS position,
       p.id, p.display_name, t.runs
FROM totals t JOIN player p ON p.id = t.player_id
ORDER BY t.runs DESC, p.id
LIMIT :limit OFFSET :offset;
```

This first query covers batters who faced a delivery event. Use batting_line for full innings counts including non-strikers who never faced. Index fixture by edition and start date, delivery by batter and bowler, and appearance by player and fixture.

## Scoring tests

- One batter run plus two extras yields three team runs and one batter run. See the [Cricsheet example](https://cricsheet.org/format/json/).
- A wide followed by a legal ball preserves two events. A run-out can dismiss the non-striker without crediting the bowler.
- Two innings of 40 not out and 10 out give 50 runs and an average of 50. With zero dismissals display an undefined average. Compute rates from totals before rounding.
- Two players on 80 followed by one on 70 rank 1, 1, 3. Reimporting the same file changes nothing.
- A Test can have multiple innings per team. A match tagged both bilateral and WTC must count once in a combined query.

## Later migrations

Add source-backed profile facts, squads, awards, standings and player aliases. Add account, saved_filter, friendship, game_session, round, answer and xp_event. Enforce one scored answer per participant and round. Store auction bids, purse changes and player ownership in one transaction with a unique room and player constraint.
