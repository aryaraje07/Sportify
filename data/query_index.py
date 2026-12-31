"""Build a dictionary-encoded IPL index. Each row represents one batter and bowler per over, separating team and batter openers."""
import json
import sys
from scorecards import scorecards
from zipfile import ZipFile
from collections import Counter, defaultdict
from ipl_source import rows, labels, names, root

matches = {m["id"]:m for m in rows("matches.csv","161188bddca2018c5a87c5ea303884de67dd6c86746b699f8be72fd456d09418")}
groups = defaultdict(lambda: [0,0,0,0,0,0])
seen=set()
faced=set()

def first_faced(mid, innings, batter, wide):
    key = (mid, innings, batter)
    if wide or key in faced:
        return 0
    faced.add(key)
    return 1

credited={"bowled","caught","caught and bowled","lbw","stumped","hit wicket"}
def label(raw):
    return names.get(raw,labels.get(raw,raw))

for b in rows("deliveries.csv","183d4860c0a99dd215492fdcba2cc2ead35a05ee4ba6a5e2771f5876a41b1684"):
    if int(b["inning"])>2:
        continue
    mid=b["match_id"]
    seen.add(mid)
    m=matches[mid]
    key=(label(b["batter"]),b["batting_team"],b["bowling_team"],int(b["inning"]),
         int(b["over"])+1,m["venue"],int(m["season"]),label(b["bowler"]),mid,int(b["over"]=="0" and b["ball"]=="1"),
         first_faced(mid,int(b["inning"]),b["batter"],b["extras_type"]=="wides"))
    values=groups[key]
    runs=int(b["batsman_runs"])
    values[0]+=runs
    values[1]+=b["extras_type"]!="wides"
    values[2]+=runs==4
    values[3]+=runs==6
    values[5]+=int(b["total_runs"])==0
    values[4]+=b["dismissal_kind"] in credited

assert seen==matches.keys()
public=root.parent/"frontend/public"
games=json.loads((public/"ipl-games.json").read_text())
totals=defaultdict(Counter)
for k,v in groups.items():
    totals[str(k[6]),k[0]].update(dict(zip(("runs","balls","fours","sixes"),v[:4])))
for y,season in games.items():
    for p in season["players"]:
        assert all(totals[y,p["name"]][f]==p[f] for f in ("runs","balls","fours","sixes"))
from ipl_source import archive
for year in games:
    assert sum(v[4] for k,v in groups.items() if str(k[6])==year)==sum(p["wickets"] for p in archive if str(p["year"])==year)
# Supplement the pinned CSV seasons with Cricsheet IPL JSON.
def add_recent(path):
    with ZipFile(path) as archive_zip:
        for file in sorted(archive_zip.namelist()):
            if not file.endswith(".json"):
                continue
            match = json.loads(archive_zip.read(file))
            info = match["info"]
            season = str(info["season"])
            if season not in ("2025", "2026"):
                continue
            mid = file.removesuffix(".json")
            assert mid.isdigit() and mid not in matches
            assert info["event"]["name"] == "Indian Premier League"
            for number, innings in enumerate(match["innings"], 1):
                if innings.get("super_over"):
                    continue
                assert number <= 2
                team = innings["team"]
                opponent, = set(info["teams"]) - {team}
                for over in innings["overs"]:
                    for position, ball in enumerate(over["deliveries"]):
                        matches[mid] = info
                        key = (label(ball["batter"]), team, opponent, number,
                               over["over"]+1, info["venue"], int(season),
                               label(ball["bowler"]), mid, int(over["over"]==0 and position==0),
                               first_faced(mid, number, ball["batter"], "wides" in ball.get("extras", {})))
                        values = groups[key]
                        runs = ball["runs"]["batter"]
                        boundary = not ball["runs"].get("non_boundary", False)
                        values[0] += runs
                        values[1] += "wides" not in ball.get("extras", {})
                        values[2] += runs == 4 and boundary
                        values[3] += runs == 6 and boundary
                        values[5] += ball["runs"]["total"] == 0
                        values[4] += sum(w["kind"] in credited for w in ball.get("wickets", []))

path = sys.argv[1] if len(sys.argv)>1 else root/"ipl.zip"
add_recent(path)
cards = scorecards(path, matches, label, credited)
columns={i:sorted({k[i] for k in groups}) for i in (0,1,2,5,7)}
lookup={i:{s:j for j,s in enumerate(col)} for i,col in columns.items()}
encoded=[[lookup[i][x] if i in lookup else int(x) for i,x in enumerate(k[:9])]+v+[k[9],k[10]] for k,v in groups.items()]
# Columns 14-16 count dots and flag team openers and first balls faced.
assert sum(r[16] for r in encoded) == len(faced)
assert all(r[10] == 1 for r in encoded if r[16])
openers = Counter()
for row in encoded:
    openers[row[8],row[3]] += row[15]
assert set(openers.values()) == {1}
counts=Counter(str(m["season"]) for m in matches.values())
assert counts["2025"] == counts["2026"] == 74
(public/"ipl-query.json").write_text(json.dumps(dict(columns=columns,counts=counts,rows=encoded,cards=cards),separators=(",",":")),encoding="utf8")
print(len(groups),len(totals),len(matches),len(counts))
