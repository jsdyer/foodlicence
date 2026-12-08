import sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts"))
import unittest
from collect import rows


class TestPermit(unittest.TestCase):
    def test_address_only(self):
        r = rows(
            b"Facility,Permit Type,Permit Status,Facility Address,Facility Town\n,Shop,Active,Main,Example"
        )
        self.assertEqual(r[0][0], "Facility name unavailable")
