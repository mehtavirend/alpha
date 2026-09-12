import assert from "node:assert/strict";
import test from "node:test";
import { MODULES } from "./index";
import { buildLevelLesson } from "./lessons";
import { JARGON } from "./glossary";
import { CONCEPT_TEACHING } from "./teaching";

test("every level has a complete learning sequence", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      assert.equal(lesson.pages.length, 2, level.id);
      assert.deepEqual(lesson.pages.map((page) => page.id), ["fundamentals", "applications"], level.id);
      assert.equal(lesson.pages[0].label, "Fundamental concepts", level.id);
      assert.equal(lesson.pages[1].label, "Interview applications", level.id);
      assert.ok(lesson.pages.every((page) => page.title), level.id);
      assert.ok(lesson.pages.every((page) => !JSON.stringify(page).includes("\u2014")), level.id);
      const tested = new Set(level.questions.flatMap((question) => question.concepts));
      assert.equal(lesson.pages[0].conceptSections?.length, tested.size, level.id);
      assert.ok(lesson.pages[0].conceptSections?.every((section) => section.explanation.length >= 600), level.id);
      assert.ok(
        lesson.pages[0].conceptSections?.every((section) =>
          section.blocks.map((block) => block.label).join("|") ===
          "What it is|How it works|In an interview|Worked example|Watch for",
        ),
        level.id,
      );
      assert.ok(
        lesson.pages[0].conceptSections?.every((section) =>
          section.blocks.every((block) => block.text.trim().length > 40),
        ),
        level.id,
      );
      assert.equal(lesson.pages[0].lead, undefined, level.id);
      assert.deepEqual(lesson.pages[0].paragraphs, [], level.id);
      assert.equal(lesson.pages[1].examples?.length, 3, level.id);
    }
  }
});

test("marked terms are jargon the page uses, never the level's own concepts", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      const usedConceptIds = new Set(level.questions.flatMap((question) => question.concepts));
      const taught = mod.concepts
        .filter((concept) => usedConceptIds.has(concept.id))
        .map((concept) => concept.name.toLowerCase());

      for (const page of lesson.pages) {
        const body = JSON.stringify(page.conceptSections ?? page.examples ?? []).toLowerCase();
        for (const term of page.terms) {
          assert.ok(JARGON[term.term], `${level.id}: ${term.term} is not glossary jargon`);
          assert.ok(
            body.includes(term.term.toLowerCase()),
            `${level.id}: ${term.term} is marked but never appears`,
          );
          assert.ok(
            !taught.some((name) => name.includes(term.term.toLowerCase())),
            `${level.id}: ${term.term} is already taught by name on this level`,
          );
        }
      }
    }
  }
});

test("every concept carries a worked example with figures in it", () => {
  for (const [id, entry] of Object.entries(CONCEPT_TEACHING)) {
    assert.ok(entry.example.trim().length >= 120, `${id} needs a substantial worked example`);
    assert.match(entry.example, /\d/, `${id} worked example needs concrete figures`);
  }
});

test("applications teach through three substantial interview examples", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      const applications = lesson.pages[1];
      assert.equal(applications.examples?.length, 3, `${level.id} needs three examples`);
      for (const example of applications.examples ?? []) {
        assert.ok(example.question.length >= 40, `${level.id} needs a substantial sample question`);
        assert.ok(example.response.length >= 100, `${level.id} needs a substantial sample response`);
      }
    }
  }
});

test("lessons do not add decorative visual structures", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      assert.equal(JSON.stringify(lesson).includes('"visual"'), false, level.id);
    }
  }
});

test("each level teaches its own material rather than a shared module page", () => {
  const leads = new Map<string, string[]>();
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      const foundation = lesson.pages[1].examples?.[0]?.question ?? "";
      leads.set(mod.id, [...(leads.get(mod.id) ?? []), foundation]);
    }
  }

  // Accounting, valuation, DCF, M&A and LBO are authored level by level, so no
  // two levels in those modules may open with the same foundation paragraph.
  for (const moduleId of ["accounting", "valuation", "dcf", "ma", "lbo"]) {
    const foundations = leads.get(moduleId) ?? [];
    assert.equal(new Set(foundations).size, foundations.length, `${moduleId} repeats a lesson`);
  }
});

test("every level closes on a hinted question", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const closing = level.questions[level.questions.length - 1];
      assert.ok(closing.hint, `${level.id} closing question needs a hint`);
      assert.ok(closing.hint.trim().length >= 40, `${level.id} hint is too thin`);
      assert.ok(
        closing.difficulty === "advanced" || closing.difficulty === "interview",
        `${level.id} should close at advanced or interview difficulty`,
      );
    }
  }
});
