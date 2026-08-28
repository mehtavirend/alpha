import assert from "node:assert/strict";
import test from "node:test";
import { validateCurriculum } from "../../validate";
import { accounting } from ".";

test("Accounting is a complete progressive interview curriculum", () => {
  assert.equal(accounting.levels.length, 10);
  assert.equal(
    accounting.levels.reduce((total, level) => total + level.questions.length, 0),
    100,
  );
  assert.deepEqual(validateCurriculum({ modules: [accounting] }, { expectedModules: 1 }), []);

  for (const level of accounting.levels) {
    assert.equal(level.questions.length, 10, level.id);
    assert.ok(
      level.questions.slice(6).filter((question) => question.kind !== "choice").length >= 2,
      `${level.id} needs at least two applied questions in its final four`,
    );
    assert.ok(
      level.questions.slice(8).every((question) =>
        question.difficulty === "advanced" || question.difficulty === "interview"),
      `${level.id} must finish at advanced or interview difficulty`,
    );
  }

  assert.ok(
    accounting.levels[9].questions.filter((question) => question.kind === "model").length >= 4,
  );
});
