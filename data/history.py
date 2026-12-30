"""Build format-specific yearly records for the Spring Boot cricket API."""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parent
output = root.parent / "backend/src/main/resources/history"
output.mkdir(exist_ok=True)
groups = defaultdict(dict)
dates = defaultdict(set)


def record(group, date, raw, team):
    dates[group].add(date)
    year = int(date[:4])
    # International initials can refer to different people across countries.
    key = raw if group == "IPL" else raw + "|" + team
    return groups[group].setdefault((key, year), dict(
        id=key, name=raw, team=team, year=year, runs=0, innings=0, balls=0,
        high=0, hundreds=0, fifties=0, wickets=0))


def bat(p, runs, balls):
    p["innings"] += 1
    p["runs"] += runs
    p["high"] = max(p["high"], runs)
    p["hundreds"] += runs >= 100
    p["fifties"] += 50 <= runs < 100
    p["balls"] = None if balls is None or p["balls"] is None else p["balls"] + balls


for line in (root / "history.sha256").read_text().splitlines():
    digest, filename = line.split()
    path = root / "history" / filename
    if hashlib.sha256(path.read_bytes()).hexdigest().upper() != digest:
        raise ValueError(filename)
    group = filename.rsplit("-", 1)[0]
    with path.open(encoding="utf-8-sig", newline="") as stream:
        rows = csv.reader(stream)
        next(rows)
        for r in dict.fromkeys(map(tuple, rows)):
            if r[4] != "1" and r[19] != "1":
                continue
            p = record(group, r[13].replace("/", "-"), r[0], r[14])
            if r[4] == "1":
                bat(p, int(r[2]), int(r[6]) if r[6].isdigit() else None)
            if r[19] == "1":
                p["wickets"] += int(r[22])

with (root / "matches.csv").open(encoding="utf8") as stream:
    matches = {r["id"]: r["date"] for r in csv.DictReader(stream)}
scores = defaultdict(lambda: [0, 0])
with (root / "deliveries.csv").open(encoding="utf8") as stream:
    rows = csv.reader(stream)
    next(rows)
    for row in rows:
        r = [v.strip() for v in row]
        if int(r[1]) > 2:
            continue
        for i in (6, 7, 8):
            if r[i] == "Arshad Khan (2)" and r[2 if i != 7 else 3] == "Lucknow Super Giants":
                r[i] = "Arshad Khan"
        scores[r[0], r[8], r[2]]
        score = scores[r[0], r[6], r[2]]
        score[0] += int(r[9])
        score[1] += r[12] != "wides"
        bowler = record("IPL", matches[r[0]], r[7], r[3])
        bowler["wickets"] += r[15] in {"bowled", "caught", "caught and bowled", "lbw", "stumped", "hit wicket"}
for (match, name, team), (runs, balls) in scores.items():
    bat(record("IPL", matches[match], name, team), runs, balls)

from ipl_names import names
names.update({"SR Tendulkar": "Sachin Tendulkar", "M Raj": "Mithali Raj",
              "SW Bates": "Suzie Bates", "JA Brittin": "Jan Brittin",
              "SK Raina": "Suresh Raina", "CH Gayle": "Chris Gayle",
              "AB de Villiers": "AB de Villiers", "S Dhawan": "Shikhar Dhawan",
              "G Gambhir": "Gautam Gambhir", "R Dravid": "Rahul Dravid",
              "RT Ponting": "Ricky Ponting", "KC Sangakkara": "Kumar Sangakkara",
              "M Muralitharan": "Muttiah Muralitharan", "SK Warne": "Shane Warne"})
summary = []
for group, players in groups.items():
    rows = sorted(players.values(), key=lambda p: (p["year"], p["id"]))
    totals = defaultdict(int)
    for p in rows:
        p["name"] = names.get(p["name"], p["name"])
        totals[p["id"]] += p["runs"]
    leader = max(totals, key=totals.get)
    print(group, len(rows), leader, totals[leader])
    summary.append(dict(group=group, start=min(dates[group]), end=max(dates[group]),
                        leader=next(p["name"] for p in rows if p["id"] == leader), runs=totals[leader]))
    (output / (group + ".json")).write_text(json.dumps(rows, separators=(",", ":")), encoding="utf8")
(output / "formats.json").write_text(json.dumps(summary, indent=2), encoding="utf8")
