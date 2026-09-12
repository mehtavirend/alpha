import assert from "node:assert/strict";
import test from "node:test";
import { annotateFirstTerms } from "./lessonTerms";

const terms = [
  { term: "Enterprise Value", definition: "Definition." },
  { term: "Value", definition: "Definition." },
];

test("only the first occurrence of a term is annotated", () => {
  const blocks = annotateFirstTerms(
    ["Enterprise Value measures operations.", "Enterprise value appears again."],
    terms,
  );
  assert.equal(blocks.flat().filter((token) => token.term?.term === "Enterprise Value").length, 1);
  assert.equal(blocks.flat().map((token) => token.text).join(""), "Enterprise Value measures operations.Enterprise value appears again.");
});

test("matching is case-insensitive and prefers longer terms", () => {
  const [tokens] = annotateFirstTerms(["enterprise value is not the same as value."], terms);
  assert.equal(tokens[0].text, "enterprise value");
  assert.equal(tokens[0].term?.term, "Enterprise Value");
  assert.equal(tokens.find((token) => token.text === "value")?.term?.term, "Value");
});

test("each annotation call starts a new chapter", () => {
  const first = annotateFirstTerms(["Enterprise Value."], terms);
  const second = annotateFirstTerms(["Enterprise Value."], terms);
  assert.equal(first[0][0].term?.term, "Enterprise Value");
  assert.equal(second[0][0].term?.term, "Enterprise Value");
});
