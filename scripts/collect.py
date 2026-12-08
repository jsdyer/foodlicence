from source import *
import csv, io

BASE = "https://data.novascotia.ca/api/views/2shh-dv8p"


def rows(raw):
    out = []
    for r in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
        record = [
            r[k].strip()
            for k in (
                "Facility",
                "Permit Type",
                "Permit Status",
                "Facility Address",
                "Facility Town",
            )
        ]
        if not record[0]:
            record[0] = "Facility name unavailable"
        out.append(record)
    return out


if __name__ == "__main__":
    seed = options()
    meta = json.loads(fetch(BASE + ".json", "nsmeta", seed))
    if meta["license"]["name"] != "Nova Scotia Open Government Licence":
        raise ValueError("Review provincial licence")
    raw = fetch(BASE + "/rows.csv?accessType=DOWNLOAD", "nsfood", seed)
    records = rows(raw)
    if len(records) < 2000:
        raise ValueError("Review small provincial file")
    save("premises.json", records)
    status(
        seed,
        source=BASE + "/rows.csv?accessType=DOWNLOAD",
        count=len(records),
        updated=datetime.datetime.fromtimestamp(
            meta["rowsUpdatedAt"], datetime.timezone.utc
        )
        .date()
        .isoformat(),
        sha256=hashlib.sha256(raw).hexdigest(),
    )
