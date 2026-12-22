import "./setup.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { joinReference } from "../scripts/reference-picker.js";

test("references are joined to a formula", () => {
  const cases = [
    // formula, cursor (end by default), result
    ["", undefined, "@prof"],
    ["1d4", undefined, "1d4 + @prof"],
    ["1d4 ", undefined, "1d4 + @prof"],
    ["1d4 +", undefined, "1d4 + @prof"],
    ["-", undefined, "-@prof"],
    ["1d4", 0, "@prof + 1d4"],
    ["1d4 + 2", 3, "1d4 + @prof + 2"],
    ["1d4 + 2", 6, "1d4 + @prof + 2"],
    ["@abilities.str.mod", 5, "@abilities.str.mod + @prof"],
    ["max()", 4, "max(@prof)"],
    ["max(1, )", 7, "max(1, @prof)"],
    ["(1d4) * 2", 5, "(1d4) + @prof * 2"]
  ];
  for ( const [value, start, expected] of cases ) assert.equal(joinReference(value, "@prof", start).value, expected);
});

test("a selection is replaced", () => {
  assert.deepEqual(joinReference("1d4 + 2", "@prof", 6, 7), { value: "1d4 + @prof", position: 11 });
});
