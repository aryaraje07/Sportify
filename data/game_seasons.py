"""Build per-season game cards from the same pinned inputs as the IPL pilot."""
import json
from collections import Counter, defaultdict
from ipl_source import rows, labels, names, root, archive, resources

matches = {m["id"]: m["season"] for m in rows("matches.csv", "161188bddca2018c5a87c5ea303884de67dd6c86746b699f8be72fd456d09418")}
cards = defaultdict(dict)
seen = set()
for b in rows("deliveries.csv", "183d4860c0a99dd215492fdcba2cc2ead35a05ee4ba6a5e2771f5876a41b1684"):
    if int(b["inning"]) > 2:
        continue
    match = b["match_id"]
    seen.add(match)
    year = matches[match]
    raw = b["batter"]
    name = names.get(raw, labels.get(raw,raw))
    team = b["batting_team"]
    player = cards[year].setdefault(name, dict(name=name,team=team,runs=0,balls=0,fours=0,sixes=0))
    assert team == player["team"], (year,name,team,player)
    runs = int(b["batsman_runs"])
    player["runs"] += runs
    player["balls"] += b["extras_type"] != "wides"
    player["fours"] += runs == 4
    player["sixes"] += runs == 6

counts = Counter(matches[m] for m in seen)
assert seen == matches.keys()
for row in json.loads((resources / "ipl-2024.json").read_text()):
    assert all(cards["2024"][labels.get(row["name"],row["name"])][k] == row[k] for k in ("runs","balls","team"))
result = {}
for year, pool in sorted(cards.items()):
    players = sorted(pool.values(),key=lambda p:(-p["sixes"],p["name"]))
    teams = Counter(p["team"] for p in players if p["runs"] >= 50)
    assert len(players)>=60 and len(teams)>=5 and min(teams.values())>=4
    assert min(Counter(p["team"] for p in players).values())>=5
    for key in ("runs","balls"):
        assert sum(p[key] for p in players)==sum(p[key] for p in archive if str(p["year"])==year), (year,key)
    print(year, counts[year], len(players), sum(p["sixes"] for p in players[:11]))
    result[year] = dict(matches=counts[year], players=players)
(root.parent/"frontend/public/ipl-games.json").write_text(json.dumps(result,separators=(",",":")),encoding="utf8")


