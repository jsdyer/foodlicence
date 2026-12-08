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
