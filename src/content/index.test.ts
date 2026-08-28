import assert from "node:assert/strict";
import test from "node:test";
import { MODULES } from "./index";

test("module public imports preserve ids and level order", () => {
  for (const curriculumModule of MODULES) {
    assert.equal(curriculumModule.levels.every((level, index) => level.index === index + 1), true);
  }
});
