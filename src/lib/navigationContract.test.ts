import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("primary navigation is Learn, Drill, and Pricing without Resume", () => {
  const source = read("components/shell/AppShell.tsx");
  assert.match(source, /href: "\/learn", label: "Learn"/);
  assert.match(source, /href: "\/practice", label: "Drill"/);
  assert.match(source, /href: "\/pricing", label: "Pricing"/);
  assert.doesNotMatch(source, />\s*Resume\s*</);
});

test("authenticated visitors can still open the marketing homepage", () => {
  const source = read("app/page.tsx");
  assert.doesNotMatch(source, /redirect\("\/learn"\)/);
});

test("Learn removes redundant module instructions and decorative grades", () => {
  assert.doesNotMatch(read("app/learn/page.tsx"), /Levels open in sequence/);
  assert.doesNotMatch(read("components/learn/ModuleRow.tsx"), /<Grade\b/);
});
