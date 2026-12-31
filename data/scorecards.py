"""Build full-innings and match statistics from Cricsheet IPL JSON."""
import json
from collections import Counter, defaultdict
from zipfile import ZipFile


def scorecards(path, matches, label, credited):
    cards = []
    with ZipFile(path) as source:
        for mid, metadata in matches.items():
            match = json.loads(source.read(mid + ".json"))
            info = match["info"]
            outcome = info["outcome"]
            winner = outcome.get("winner") or outcome.get("eliminator")
            teams = info["teams"]
            home, away = teams
            club = {name: team for team, players in info["players"].items() for name in players}
            venue = metadata.get("venue", info.get("venue", ""))
            card = [int(mid), int(metadata["season"]), venue, [], info["event"].get("stage", "")]
            cards.append(card)

            def emit(role, name, team, number, stats):
                opponent = away if team == home else home
                card[3].append([role, name, team, opponent, number, dict(+stats)])

            for team in teams:
                stats = Counter(played=1, wins=int(team == winner),
                                losses=int(bool(winner) and team != winner),
                                tosses=int(info["toss"]["winner"] == team),
                                ties=int(outcome.get("result") == "tie"),
                                noResult=int(not winner and outcome.get("result") != "tie"))
                emit("Team", team, team, 0, stats)
            for player in info.get("player_of_match", []):
                if player in club:
                    emit("Player", label(player), club[player], 0, Counter(awards=1))
            for name, team in club.items():
                emit("Player", label(name), team, 0, Counter(appearances=1))

            for number, innings in enumerate(match["innings"], 1):
                if innings.get("super_over"):
                    continue
                team = innings["team"]
                field = away if team == home else home
                batting, bowling, fielding = (defaultdict(Counter) for _ in range(3))
                total = sum(innings.get("penalty_runs", {}).values())
                extras = 0
                pair, stand = None, 0
                for over in innings["overs"]:
                    spells = defaultdict(Counter)
                    for ball in over["deliveries"]:
                        bat = batting[ball["batter"]]
                        bowl = bowling[ball["bowler"]]
                        spell = spells[ball["bowler"]]
                        runs = ball["runs"]
                        ex = ball.get("extras", {})
                        legal = int("wides" not in ex and "noballs" not in ex)
                        charged = runs["batter"] + ex.get("wides", 0) + ex.get("noballs", 0)
                        total += runs["total"]
                        extras += runs["extras"]
                        bat["runs"] += runs["batter"]
                        bat["balls"] += "wides" not in ex
                        for threshold, stat in ((50, "fast50"), (100, "fast100")):
                            if bat["runs"] >= threshold and stat not in bat:
                                bat[stat] = bat["balls"]
                        partners = tuple(sorted((label(ball["batter"]), label(ball["non_striker"]))))
                        if partners != pair:
                            if pair:
                                emit("Pair", " & ".join(pair), team, number, Counter(partnership=stand))
                            stand, pair = 0, partners
                        stand += runs["total"]
                        if ball.get("wickets"):
                            emit("Pair", " & ".join(pair), team, number, Counter(partnership=stand))
                            pair = None
                        for n, key in enumerate(("singles","doubles","triples","fours","fiveRuns","sixes"), 1):
                            if runs["batter"] == n and not runs.get("non_boundary"):
                                bat[key] += 1
                        bat["dotsFaced"] += runs["total"] == 0
                        bowl.update(legal=legal, conceded=charged, wides=int("wides" in ex),
                                    noBalls=int("noballs" in ex), dots=int(runs["total"] == 0))
                        spell.update(legal=legal, conceded=charged)
                        for w in ball.get("wickets", []):
                            kind = w["kind"]
                            if kind not in ("retired hurt", "retired not out"):
                                batting[w["player_out"]]["outs"] = 1
                            if kind in credited:
                                bowl["wickets"] += 1
                            if kind in ("bowled", "lbw"):
                                bowl[kind] += 1
                            if kind == "caught and bowled":
                                fielding[ball["bowler"]]["catches"] += 1
                            for f in w.get("fielders", []):
                                key = {"caught":"catches","stumped":"stumpings","run out":"runOuts"}.get(kind)
                                if key and "name" in f:
                                    fielding[f["name"]][key] += 1
                    for name, spell in spells.items():
                        if spell["legal"] >= 6 and not spell["conceded"]:
                            bowling[name]["maidens"] += 1
                if pair:
                    emit("Pair", " & ".join(pair), team, number, Counter(partnership=stand))
                for name, stats in batting.items():
                    runs = stats["runs"]
                    stats.update(innings=1, ducks=int(not runs and stats["outs"]),
                                 golden=int(not runs and stats["outs"] and stats["balls"] == 1),
                                 notOuts=1-stats["outs"], high=runs, fifties=int(50 <= runs < 100),
                                 hundreds=int(runs >= 100), nineties=int(90 <= runs < 100),
                                 boundaries=stats["fours"]+stats["sixes"])
                    emit("Batter", label(name), team, number, stats)
                for name, stats in bowling.items():
                    w = stats["wickets"]
                    stats.update(spells=1, fourFors=int(w == 4), fiveFors=int(w >= 5), bestWickets=w)
                    emit("Bowler", label(name), field, number, stats)
                for name, stats in fielding.items():
                    emit("Fielder", label(name), field, number, stats)
                emit("Team", team, team, number, Counter(teamHigh=total, teamRuns=total,
                    extras=extras, chases=int(number == 2 and winner == team and "winner" in outcome),
                    teamSixes=sum(x["sixes"] for x in batting.values()),
                    teamFours=sum(x["fours"] for x in batting.values())))
    return cards

