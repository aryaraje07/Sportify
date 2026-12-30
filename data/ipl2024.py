"""Run with Python 3 from the two archived CSVs documented in README.md."""
import csv
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent


def read(name, checksum):
    path = root / name
    if hashlib.sha256(path.read_bytes()).hexdigest() != checksum:
        raise ValueError(f"Review changed input: {name}")
    with path.open(encoding="utf8", newline="") as stream:
        rows = csv.reader(stream)
        header = [s.strip() for s in next(rows)]
        for row in rows:
            yield dict(zip(header, map(str.strip, row), strict=True))


matches = {m["id"]: m for m in read("matches.csv", "161188bddca2018c5a87c5ea303884de67dd6c86746b699f8be72fd456d09418")
           if m["season"] == "2024"}
from ipl_names import names
players = {}
seen = set()
for ball in read("deliveries.csv", "183d4860c0a99dd215492fdcba2cc2ead35a05ee4ba6a5e2771f5876a41b1684"):
    match = ball["match_id"]
    if match not in matches or int(ball["inning"]) > 2:
        continue
    seen.add(match)
    team = ball["batting_team"]
    assert team in (matches[match]["team1"], matches[match]["team2"])
    for role in ("batter", "non_striker"):
        name = names.get(ball[role], ball[role])
        p = players.setdefault(name, dict(name=name, team=team, runs=0, balls=0, innings=set()))
        assert p["team"] == team
        p["innings"].add(match)
        if role == "batter":
            p["runs"] += int(ball["batsman_runs"])
            p["balls"] += ball["extras_type"] != "wides"

assert seen == matches.keys() and len(seen) == 71
for p in players.values():
    p["innings"] = len(p["innings"])
    assert p["balls"] > 0, p
rows = sorted(players.values(), key=lambda p: (-p["runs"], p["name"]))
print(rows[:10], len(rows), players["Arshad Khan"])
output = root.parent / "backend/src/main/resources/ipl-2024.json"
output.write_text(json.dumps(rows, indent=2) + "\n", encoding="utf8")


