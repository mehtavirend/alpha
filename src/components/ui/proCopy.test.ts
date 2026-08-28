import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const PRO_UI_FILES = [
  "src/components/learn/LockedModule.tsx",
  "src/components/session/SessionPlayer.tsx",
  "src/app/pricing/page.tsx",
];

test("visible Pro labels use ProMark or an adjacent Lock", () => {
  for (const file of PRO_UI_FILES) {
    const source = readFileSync(resolve(process.cwd(), file), "utf8");
    assert.doesNotMatch(source, />\s*Pro\s*</);
    assert.doesNotMatch(source, />\s*(?:View|Unlock with) Pro\s*</);
  }
});
