# Sportify | Product requirements
Draft 01 · Cricket first, football next · Branding deferred

## First release candidate

A guest chooses Cricket, opens Stats Explorer and asks “Who scored the most IPL runs in 2024?” They can open any result, compare two batters under the same filters and share the view. IPL 2024 is a proposed pilot. Expand once the totals reconcile.

| Screen | User action | Acceptance check |
| --- | --- | --- |
| Home | Choose Cricket or preview Football, Basketball, F1, Tennis and Kabaddi | Only Cricket opens. Coming Soon cards explain availability. Theme persists across reloads. |
| Cricket | Search for players, teams or a series | Keyboard results show team and season to distinguish names. Recent searches can be cleared. |
| Explorer | Choose competition, season, metric and minimum runs | Results show rank, player, innings, runs, match coverage and source. Equal totals share rank. Changing season resets pagination. |
| Player | Open a row | Innings link back to match scorecards. Missing details say unavailable. Season totals retain the selected scope. |
| Compare | Choose two players | Both columns use identical filters. Show innings alongside rates. A copied URL restores the selection without login. |
| Higher or Lower | Guess which player scored more | Draw distinct totals from one verified season. Reveal both totals and link to Explorer. A tie or data correction never costs a life. |

## Visual and interaction requirements

Use large tabular figures, midnight panels and lavender accents in dark mode, off-white surfaces and blue-violet accents in light mode. Start with the device theme. Support keyboard shortcuts, visible focus, reduced motion and labelled charts with table equivalents. On mobile keep player names visible while scrolling columns. Provide breadcrumbs, autocomplete, skeletons, restrained transitions and counters, retry, empty results and clear filters. Preserve filters on back navigation.

## Full backlog by user goal

- Follow cricket. Cover men's and women's Tests, ODIs, T20Is, first-class, List A and T20. Group bilateral tours into format-specific series. Include the Ashes, Border-Gavaskar Trophy, WTC, World Cups, Champions Trophy, Asia Cup, IPL, WPL, BBL, PSL, CPL, SA20, ILT20, The Hundred, Ranji, Vijay Hazare, Syed Mushtaq Ali, Sheffield Shield, County, Duleep and Irani competitions as coverage permits.
- Explore careers. Show biography, role, styles, debut, jersey history, teams, timeline, awards and trophies. Include innings, not-outs, runs, high score, averages, strike rates, milestones, ducks, boundaries, bowling figures, wickets, economy, maidens, dot rates, five- and ten-wicket hauls, catches, stumpings and run-outs.
- Follow teams and events. Offer fixtures, live scores, results, squads, rankings, scorecards, standings where relevant, leaders, past winners, series awards, venues, ground records and a world map.
- Investigate. Filter by opponent, dates, venue, home/away/neutral, batting order, chase, stage, match phase, bowling type, minimum sample and career window. Compare players, teams and batter vs bowler. Include recent form, partnerships, dismissals, captaincy, consistency, pressure situations, similarity, era comparison, Prime vs Prime, Time Machine, milestones and record timelines. Provide sortable columns, tooltips, bookmarks, CSV and shareable graphics.
- Play solo. Higher or Lower, Guess the Cricketer, Blind Ranking, Cricket Grid, Guess the Scorecard, Career Journey, Missing XI, Stat Detective, Chronological Challenge, Odd One Out, Record Breaker, Guess the Stadium, Cricket Connections, Over or Under and Guess the Year. Add What Happens Next and Career Simulator.
- Compete. Dream XI with budgets and role limits, auctions with AI rivals, retentions, RTM and accelerated rounds, squad analysis and season simulation. Include Battle Royale, ranked duels, team battles, friend challenges, private codes, tournaments, custom quizzes, rematches and prediction leagues for virtual points.
- Return daily. Practice, difficulty, hints, lifelines, explanations, history, personal bests, shareable results, XP, ranks, achievements, streaks, daily rewards, weekly challenges, seasonal, friends and global boards. Add profiles, favourites, trending players, On This Day, Settle the Debate, stat cards and Wrapped.
- Explore AI later. Ask Sportify converts questions to supported filters. Label forecasts and simulations separately. Evaluate win and player predictions, player pricing, emerging talent, XI optimization, What If scenarios and match summaries.
- Operate. Admins review imports, duplicate identities, corrections, quiz disputes, reports, API usage and service health. Record who changed each published result.

## Release gates

Verify competition coverage before publishing full-season claims. Verify source terms and image permissions separately. Test guest access, both themes, keyboard navigation, mobile layouts and shared URLs. Repeat the guest journey for football with sport-specific metrics after cricket stabilizes.

