import assert from "node:assert/strict";
import test from "node:test";
import { MODULES } from "./index";
import { CONCEPT_TEACHING } from "./teaching";

const sentenceEnd = /[.!?](?:\s|$)/g;

test("every production concept has substantive teaching content", () => {
  for (const mod of MODULES) {
    for (const concept of mod.concepts) {
      const teaching = CONCEPT_TEACHING[concept.id];
      assert.ok(teaching, concept.id);
      assert.ok((teaching.definition.match(sentenceEnd) ?? []).length >= 2, `${concept.id} definition`);
      assert.ok(teaching.definition.trim().split(/\s+/).length >= 24, `${concept.id} definition length`);
      for (const [field, value] of Object.entries(teaching)) {
        assert.ok(value.trim().length >= 45, `${concept.id}.${field}`);
        assert.match(value.trim(), /[.!?]$/, `${concept.id}.${field} is a complete sentence`);
      }
    }
  }
});

test("teaching copy contains no em dashes", () => {
  assert.equal(JSON.stringify(CONCEPT_TEACHING).includes("\u2014"), false);
});
