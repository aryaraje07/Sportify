# LEARNING NOTES

Lesson 01 introduced the catalogue. In [Lesson 02](Lesson-02.md), trace the controller constructor once during startup and sports() on each request. Set breakpoints in both and refresh twice in a debug session.

## Interview practice

1. Why can standalone MockMvc pass when Spring cannot create the controller?
2. Which annotation determines the URL if we rename sports()?
3. Why expose a SportSummary record instead of letting clients depend on storage details?

## Lesson 03

SportController binds {slug} using @PathVariable. SportService.findBySlug streams the catalogue, filters by exact slug and stops at the first match. Optional represents one result or none. ResponseEntity.of maps those cases to 200 with a record or 404 with an empty body. CatalogueStartupTest compares each lookup with the corresponding list entry over HTTP.

Try curl.exe -i http://127.0.0.1:8080/api/v1/sports/football and replace football with unknown. Use the Lesson 02 Maven commands for tests.

Exercise in SportControllerTest.java. Add a MockMvc test for /api/v1/sports/Cricket expecting status().isNotFound(). Interview question: Why should a coming-soon sport return 200?
Implementation-led development from here onward. Spring binds the optional status query parameter to the Status enum. The cricket leaderboard applies qualification after aggregating the selected years and before assigning ranks.
