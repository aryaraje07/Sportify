# API DOCUMENTATION

Public GET requests on http://127.0.0.1:18080 return JSON arrays.

| Path | Contents |
| --- | --- |
| /api/v1/sports | slug, displayName and status. Cricket and football are ACTIVE. Four are COMING_SOON. |
| /api/v1/cricket/editions/ipl-2024/batting | name, team, runs, balls and innings for 170 snapshot entries |
| /api/v1/cricket/history/formats | Seven groups with case-sensitive group keys |
| /api/v1/cricket/history/{group} | Yearly records for IPL or Men/Women followed by -Test, -ODI or -T20I. Unknown keys return 404. |

See [coverage limits](../README.md#cricket-overview).

## Lesson 03

GET /api/v1/sports/{slug} accepts an exact, case-sensitive slug. Known sports return 200 and one JSON object, including COMING_SOON sports. Unknown slugs return 404 with no body. The updated instance uses port 8080. Restart older instances to load this route.
GET /api/v1/sports on port 8080 accepts optional status=ACTIVE or status=COMING_SOON. Omit to list all. Unsupported enum values return HTTP 400.
