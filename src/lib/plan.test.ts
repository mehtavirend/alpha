import assert from "node:assert/strict";
import test from "node:test";
import { isModuleUnlocked } from "./plan";

test("Restructuring is locked on Free and open on Pro", () => {
  assert.equal(isModuleUnlocked("free", "restructuring"), false);
  assert.equal(isModuleUnlocked("pro", "restructuring"), true);
});
