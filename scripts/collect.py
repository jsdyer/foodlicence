"""Refresh the public provincial permit list without collapsing repeated rows."""
import csv
import datetime
import hashlib
import io
import json

from source import fetch, options, save, status

BASE = "https://data.novascotia.ca/api/views/2shh-dv8p"
RESOURCE = "https://data.novascotia.ca/resource/2shh-dv8p"
LIMIT = 50_000
CSV_URL = f"{RESOURCE}.csv?$limit={LIMIT}"
COUNT_URL = RESOURCE + ".json?$select=count(*)"
FIELDS = ("facility", "permit_type", "permit_status", "facility_address", "facility_town")


def rows(raw):
    reader = csv.reader(io.StringIO(raw.decode("utf-8-sig"), newline=""), strict=True)
    headings = [h.strip().lower().replace(" ", "_") for h in next(reader, [])]
    if any(headings.count(k) != 1 for k in FIELDS):
        raise ValueError("Missing or ambiguous provincial columns")
    indices = [headings.index(k) for k in FIELDS]
    out = []
    for row in reader:
        if len(row) != len(headings):
            raise ValueError("Incomplete provincial permit row")
        record = [row[i].strip() for i in indices]
        if not record[0]:
            record[0] = "Facility name unavailable"
        out.append(record)
    return out


def collect(seed=None):
    meta = json.loads(fetch(BASE + ".json", "nsmeta", seed))
    if meta["license"]["name"] != "Nova Scotia Open Government Licence":
        raise ValueError("Review provincial licence")
    count, = json.loads(fetch(COUNT_URL, "nscount", seed))
    expected = int(count["count"])
    if not 2_000 <= expected <= LIMIT:
        raise ValueError("Review provincial permit count")
    raw = fetch(CSV_URL, "nsfood", seed)
    records = rows(raw)
    if len(records) != expected:
        raise ValueError("Incomplete provincial permit file")
    latest = json.loads(fetch(BASE + ".json", "nsmeta", seed))
    if (meta["rowsUpdatedAt"], meta["license"]) != (latest["rowsUpdatedAt"], latest["license"]):
        raise ValueError("Provincial release changed during collection")
    updated = datetime.datetime.fromtimestamp(
        meta["rowsUpdatedAt"], datetime.timezone.utc
    ).date().isoformat()
    save("premises.json", records)
    status(seed, source=CSV_URL, count=len(records), updated=updated,
           sha256=hashlib.sha256(raw).hexdigest())


if __name__ == "__main__":
    collect(options())
