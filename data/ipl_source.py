import csv
import hashlib
import json

from pathlib import Path
from ipl_names import names

root = Path(__file__).resolve().parent
resources = root.parent / "backend/src/main/resources"
archive = json.loads((resources / "history/IPL.json").read_text(encoding="utf8"))
labels = {p["id"]: p["name"] for p in archive}

def rows(file, digest):
    path = root / file
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError("Review changed source: " + file)
    with path.open(encoding="utf8", newline="") as stream:
        reader = csv.reader(stream)
        keys = [v.strip() for v in next(reader)]
        for row in reader:
            yield dict(zip(keys, map(str.strip, row), strict=True))


