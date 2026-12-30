"""Build a dictionary-encoded IPL index. Each row represents one batter and bowler in one over."""
import json
from collections import Counter, defaultdict
from ipl_source import rows, labels, names, root

matches = {m["id"]:m for m in rows("matches.csv","161188bddca2018c5a87c5ea303884de67dd6c86746b699f8be72fd456d09418")}
groups = defaultdict(lambda: [0,0,0,0,0])
seen=set()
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
         int(b["over"])+1,m["venue"],int(m["season"]),label(b["bowler"]),mid)
    values=groups[key]
    runs=int(b["batsman_runs"])
    values[0]+=runs
    values[1]+=b["extras_type"]!="wides"
    values[2]+=runs==4
    values[3]+=runs==6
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
columns={i:sorted({k[i] for k in groups}) for i in (0,1,2,5,7)}
lookup={i:{s:j for j,s in enumerate(col)} for i,col in columns.items()}
encoded=[[lookup[i][x] if i in lookup else int(x) for i,x in enumerate(k)]+v for k,v in groups.items()]
counts=Counter(m["season"] for m in matches.values())
(public/"ipl-query.json").write_text(json.dumps(dict(columns=columns,counts=counts,rows=encoded),separators=(",",":")),encoding="utf8")
print(len(groups),len(totals),len(seen),len(counts))
