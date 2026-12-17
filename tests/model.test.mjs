import test from "node:test";
import assert from "node:assert/strict";
import { csv, filter } from "../web/model.mjs";
test("quoted sites, escaped quotes and accented aliases", () => {
  const rows = csv(
    '\ufeffFood licence number, Legal name, Address, Also doing business as, Included establishments\r\n1,"A, ""B""",Town,Café,"First\nSecond"',
  );
  assert.equal(filter(rows, "cafe second")[0][1], 'A, "B"');
  assert.throws(() => csv("wrong,file"));
});

const headers = "Food licence number, Legal name, Address, Also doing business as, Included establishments";
test("preserves the registry's paired raw quotes alongside escaped quotes", () => {
  const rows = csv([
    headers,
    '"1","Example "One Two" Inc.","Here","","Depot\nBranch"',
    '"2",""First" Inc.","","",""',
    '"3",""Full Name"","There","Example, "Shop"",""',
    '"4","An ""escaped"" word","There","",""',
  ].join("\r\n"));
  assert.deepEqual(rows.map(r => r[1]), ['Example "One Two" Inc.', '"First" Inc.', '"Full Name"', 'An "escaped" word']);
  assert.equal(filter(rows, '"shop"')[0][3], 'Example, "Shop"');
  assert.equal(rows[0][4], "Depot\nBranch");
});
test("refuses malformed or ambiguous CFIA imports instead of shifting records", () => {
  for (const row of [',No number,,,', '123,,,,', '123,"unfinished,,,', '123,Name,,', '123,St"ray,,,'])
    assert.throws(() => csv(headers + "\n" + row), /CFIA/);
  assert.throws(() => csv(headers + ",LEGAL NAME\n123,Example,,,,Other"), /CFIA/);
});
