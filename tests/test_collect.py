import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from collect import collect, rows

HEADER = b"facility,permit_type,permit_status,facility_address,facility_town\n"
ROW = b'"Cafe, Kitchen",Food,Active,"1 Road\nUnit 2",Sydney\n'
META = dict(license={"name":"Nova Scotia Open Government Licence"}, rowsUpdatedAt=1760000000)


class ProvincialTest(unittest.TestCase):
    def test_api_columns_preserve_repeats_and_quoted_lines(self):
        row = ["Cafe, Kitchen", "Food", "Active", "1 Road\nUnit 2", "Sydney"]
        self.assertEqual(rows(HEADER + ROW * 2), [row, row])
        self.assertEqual(rows(HEADER.replace(b"_", b" ").title() + ROW), [row])

    def test_reject_malformed_export(self):
        for raw in (HEADER + b"missing,values", HEADER.replace(b"facility_town", b"facility")):
            with self.assertRaises(ValueError):
                rows(raw)

    def test_partial_or_changing_file_cannot_replace_last_snapshot(self):
        for expected, stamp in [(2100, 1760000000), (2000, 1760000001), (50001, 1760000000)]:
            replies = [json.dumps(META), json.dumps([{"count": str(expected)}]),
                       HEADER + ROW * 2000, json.dumps(dict(META, rowsUpdatedAt=stamp))]
            with patch("collect.fetch", side_effect=replies), patch("collect.save") as save, \
                    patch("collect.status") as status, self.assertRaises(ValueError):
                collect()
            save.assert_not_called()
            status.assert_not_called()
