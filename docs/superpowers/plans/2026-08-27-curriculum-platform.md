# Curriculum Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the validation, grouped workbook question type, alternate weakness review, Pro lock treatment, sixth-module support, and progress-version boundary required by the 600-question curriculum.

**Architecture:** Extend the typed question union with a grouped `model` question while keeping the existing kinds stable. Centralize curriculum validation and Pro labeling, then upgrade review items so a missed source question can be resolved by a different authored question testing the same concept. Finish by moving modules into focused directories without changing their public imports.

**Tech Stack:** Next.js 15.5, React 19, TypeScript 5 strict, Tailwind CSS 4, Zustand 5, Auth.js 5, Node test runner through `tsx`.

**Spec:** `docs/superpowers/specs/2026-08-27-curriculum-rebuild-design.md`

## Global Constraints

- Preserve the existing Pitchbook visual system and local UI primitives.
- Add no component library and no runtime dependency.
- Keep Accounting free. Valuation, DCF, M&A, LBO, and Restructuring require Pro.
- Every visible `Pro` label must have the existing lock glyph directly beside it.
- Detailed explanations, rebuttals, and hints remain unavailable to free accounts.
- User-visible content must contain no em dash character.
- The persisted progress key becomes `alpha-progress-v2` because the rebuilt path is incompatible with previous completions.
- Preserve unrelated worktree changes.
- Use `apply_patch` for source edits.

---

### Task 1: Curriculum validator

**Files:**
- Create: `src/content/validate.ts`
- Create: `src/content/validate.test.ts`
- Create: `src/content/validate.fixture.ts`
- Modify: `src/content/index.ts`

**Interfaces:**
- Consumes: `Curriculum`, `Module`, `Level`, and `Question` from `src/content/types.ts`.
- Produces: `CurriculumIssue`, `validateCurriculum(curriculum, options)`, and `assertValidCurriculum(curriculum, options)`.

- [ ] **Step 1: Write the failing validator tests**

Create fixture builders that produce six modules, ten levels per module, and ten questions per level. Test every required invariant with one focused mutation.

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { validateCurriculum } from "./validate";
import { makeValidCurriculum } from "./validate.fixture";

test("rejects an em dash anywhere in user-visible question content", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions[0].prompt = `Revenue rises ${String.fromCodePoint(0x2014)} what follows?`;
  assert.ok(validateCurriculum(curriculum).some((issue) => issue.code === "em-dash"));
});

test("rejects a level without exactly ten questions", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions.pop();
  assert.ok(validateCurriculum(curriculum).some((issue) => issue.code === "question-count"));
});
```

- [ ] **Step 2: Run the tests and confirm the missing module failure**

Run: `npm test -- src/content/validate.test.ts`

Expected: FAIL because `src/content/validate.ts` does not exist.

- [ ] **Step 3: Implement the validator**

Use explicit issue objects so failures name the source location.

```ts
export interface CurriculumIssue {
  code:
    | "module-count"
    | "level-count"
    | "question-count"
    | "duplicate-id"
    | "missing-concept"
    | "empty-content"
    | "invalid-answer"
    | "missing-rebuttal"
    | "invalid-tolerance"
    | "difficulty-regression"
    | "duplicate-prompt"
    | "em-dash";
  path: string;
  message: string;
}

export function validateCurriculum(
  curriculum: Curriculum,
  options: { expectedModules?: number } = {},
): CurriculumIssue[];

export function assertValidCurriculum(
  curriculum: Curriculum,
  options?: { expectedModules?: number },
): void;
```

The validator must inspect module copy, concept copy, level copy, prompts, contexts, options, rebuttals, explanations, hints, order steps, impact lines, and model sections. Treat `fundamentals`, `core`, `advanced`, and `interview` as ranks 0 through 3. Reject either of the final two questions when its difficulty rank is below the level's first-question rank.

- [ ] **Step 4: Run the focused test suite**

Run: `npm test -- src/content/validate.test.ts`

Expected: PASS with all validator cases green.

- [ ] **Step 5: Export validation without running it during partial authoring**

Export the functions from `src/content/index.ts`. Do not call `assertValidCurriculum` at module import time because the content plan replaces modules one at a time. The full curriculum test will call it after all six modules are complete.

- [ ] **Step 6: Commit**

```bash
git add src/content/validate.ts src/content/validate.test.ts src/content/validate.fixture.ts src/content/index.ts
git commit -m "test: add curriculum integrity validator"
```

---

### Task 2: Shared Pro lock treatment and homepage spacing

**Files:**
- Modify: `src/components/ui/primitives.tsx`
- Modify: `src/components/learn/LockedModule.tsx`
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/app/pricing/page.tsx`
- Modify: `src/app/page.tsx`
- Test: `src/components/ui/proCopy.test.ts`

**Interfaces:**
- Consumes: existing `Lock`, `Tag`, and `cx` primitives.
- Produces: `ProMark({ tone, className })`, a visual lock plus `Pro` label used by every visible Pro surface.

- [ ] **Step 1: Write a source-level regression test for visible Pro labels**

The test scans the known UI files and rejects standalone JSX text nodes or button labels containing `Pro` outside `ProMark`.

```ts
test("visible Pro labels use ProMark or an adjacent Lock", () => {
  for (const file of PRO_UI_FILES) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(source, />\s*Pro\s*</);
    assert.doesNotMatch(source, />\s*(?:View|Unlock with) Pro\s*</);
  }
});
```

- [ ] **Step 2: Run the focused test and confirm it fails**

Run: `npm test -- src/components/ui/proCopy.test.ts`

Expected: FAIL on the current explanation panel and unlock controls.

- [ ] **Step 3: Add `ProMark`**

```tsx
export function ProMark({
  tone = "quiet",
  className,
}: {
  tone?: "quiet" | "navy" | "solid";
  className?: string;
}) {
  const tones = {
    quiet: "text-[var(--ink-3)]",
    navy: "text-[var(--navy)]",
    solid: "text-white",
  } as const;

  return (
    <span className={cx("inline-flex items-center gap-1.5", tones[tone], className)}>
      <Lock className="h-3 w-3" />
      <span>Pro</span>
    </span>
  );
}
```

Use the tone only to select existing semantic text colors. Keep icon and label on one baseline. `Lock` remains `aria-hidden` because the adjacent text conveys the meaning.

- [ ] **Step 4: Replace every visible Pro occurrence**

Use `ProMark` in badges, pricing labels, status messages, and the locked explanation. Buttons that read `Unlock with Pro` or `View Pro` must render `<Lock />` followed by the text. Rewrite prose so the component is not inserted into an unreadable sentence.

- [ ] **Step 5: Correct the homepage left-column rhythm**

Change the weakness-section left `Reveal` from full-height `justify-between` to a normally spaced block centered against the two-card stack.

```tsx
<Reveal className="flex h-full flex-col justify-center">
```

Keep the existing `mt-6` and `mt-5` paragraph spacing. Do not add filler copy. Keep the right cards inside one `Reveal` so both fade in together.

- [ ] **Step 6: Run tests and build**

Run: `npm test -- src/components/ui/proCopy.test.ts`

Run: `npm run build`

Expected: both commands exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/primitives.tsx src/components/learn/LockedModule.tsx src/components/session/SessionPlayer.tsx src/app/pricing/page.tsx src/app/page.tsx src/components/ui/proCopy.test.ts
git commit -m "feat: standardize locked Pro surfaces"
```

---

### Task 3: Grouped model schema and grading

**Files:**
- Modify: `src/content/types.ts`
- Modify: `src/lib/grade.ts`
- Create: `src/lib/modelQuestion.ts`
- Create: `src/lib/modelQuestion.test.ts`

**Interfaces:**
- Produces: `ModelQuestion`, `ModelSection`, `ModelLine`, `flattenModelLines(question)`, and `{ kind: "model"; lines: Record<string, number | null> }` in `AnswerValue`.

- [ ] **Step 1: Write failing grade tests**

```ts
const question: ModelQuestion = {
  id: "acc-10-q10",
  kind: "model",
  concepts: ["acc-linkages"],
  difficulty: "interview",
  prompt: "Complete the three-statement effect.",
  explanation: "The statements reconcile through net income and cash.",
  sections: [
    {
      id: "is",
      title: "Income Statement",
      lines: [{ id: "ni", label: "Net income", response: "delta", answer: -12 }],
    },
    {
      id: "bs",
      title: "Balance Sheet",
      lines: [{ id: "cash", label: "Cash", response: "delta", answer: 8 }],
    },
  ],
};

test("model grading reports correctness by line", () => {
  assert.deepEqual(
    grade(question, { kind: "model", lines: { ni: -12, cash: 7 } }),
    { correct: false, parts: { ni: true, cash: false } },
  );
});
```

- [ ] **Step 2: Run the test and confirm exhaustive-switch failures**

Run: `npm test -- src/lib/modelQuestion.test.ts`

Expected: FAIL because `ModelQuestion` and the `model` answer kind do not exist.

- [ ] **Step 3: Add the schema**

Add `ModelQuestion` exactly as approved in the specification. Add it to `Question`. Put section-flattening and uniqueness helpers in `src/lib/modelQuestion.ts`.

```ts
export function flattenModelLines(question: ModelQuestion): ModelLine[] {
  return question.sections.flatMap((section) => section.lines);
}
```

- [ ] **Step 4: Extend blank, completeness, and grading logic**

`emptyAnswer` returns one null entry per flattened line. `isAnswerComplete` requires every line to contain a finite number. `grade` uses each line's tolerance and returns a `parts` map keyed by line id.

- [ ] **Step 5: Run all grade and model tests**

Run: `npm test -- src/lib/modelQuestion.test.ts`

Run: `npm test`

Expected: PASS with exhaustive TypeScript handling for every question kind.

- [ ] **Step 6: Commit**

```bash
git add src/content/types.ts src/lib/grade.ts src/lib/modelQuestion.ts src/lib/modelQuestion.test.ts
git commit -m "feat: add grouped model question schema"
```

---

### Task 4: Grouped workbook input and responsive session card

**Files:**
- Modify: `src/components/session/inputs.tsx`
- Modify: `src/components/session/QuestionCard.tsx`
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `ModelQuestion`, model `AnswerValue`, and `GradeResult.parts` from Task 3.
- Produces: `ModelInput` and responsive model-card layout.

- [ ] **Step 1: Extract the direction and magnitude row control**

Move the shared direction, delta, and value control behavior out of `ImpactInput` into a local `ModelLineInput` that both flat impact rows and grouped model rows can use. Preserve the explicit direction state so selecting decrease before entering a number never collapses into no change.

- [ ] **Step 2: Implement `ModelInput`**

```tsx
export function ModelInput({ question, onChange, result }: ModelInputProps) {
  return (
    <div className={cx("grid gap-4", question.sections.length >= 3 && "xl:grid-cols-3")}>
      {question.sections.map((section) => (
        <section key={section.id} className="overflow-hidden border border-[var(--rule)] bg-[var(--sheet)]">
          <header className="border-b border-[var(--rule)] bg-[var(--sheet-2)] px-4 py-3">
            <h3 className="text-[14px] font-semibold">{section.title}</h3>
            {section.note ? <p className="mono mt-1 text-[10.5px] text-[var(--ink-3)]">{section.note}</p> : null}
          </header>
          {/* One ModelLineInput per line */}
        </section>
      ))}
    </div>
  );
}
```

Use the existing semantic colors: blue for student input, green for correct, red for wrong. Do not introduce decorative colors.

- [ ] **Step 3: Dispatch model questions from `QuestionCard`**

Add a `model` label such as `Workbook model` and render `ModelInput`. Keep the serif prompt and existing concept and difficulty tags.

- [ ] **Step 4: Widen only model questions**

In `SessionPlayer`, choose `max-w-[980px]` for `session.question.kind === "model"` and retain `max-w-[760px]` for other question kinds. At widths below `xl`, stack model sections. Preserve the roster above `lg` and the bottom action bar.

- [ ] **Step 5: Add reduced-motion and overflow checks**

No new looping animation is added. Use existing transitions only. Confirm no horizontal scrolling at 390, 768, 1024, and 1440 pixels.

- [ ] **Step 6: Run build and browser smoke test**

Run: `npm run build`

Expected: exit 0 with exhaustive handling for `model` questions. The visual browser check occurs after Accounting level 10 supplies the first production model question in the content plan.

- [ ] **Step 7: Commit**

```bash
git add src/components/session/inputs.tsx src/components/session/QuestionCard.tsx src/components/session/SessionPlayer.tsx src/app/globals.css
git commit -m "feat: render grouped workbook questions"
```

---

### Task 5: Alternate-question weakness review

**Files:**
- Modify: `src/lib/reviewQueue.ts`
- Modify: `src/lib/reviewQueue.test.ts`
- Modify: `src/lib/adaptive.ts`
- Modify: `src/lib/adaptive.test.ts`
- Modify: `src/store/progress.ts`
- Modify: `src/lib/useSession.ts`

**Interfaces:**
- Produces: expanded `ReviewItem`, `ReviewSelection`, `selectReviewQuestion(item, options)`, and `applyReviewAnswer(queue, input)` with `sourceQuestionId` and `servedQuestionId`.

- [ ] **Step 1: Write failing queue transition tests**

```ts
test("a wrong review variant records the variant without opening another item", () => {
  const next = applyReviewAnswer(initialQueue, {
    sourceQuestionId: "acc-03-q04",
    servedQuestionId: "acc-03-q07",
    levelId: "acc-03",
    conceptIds: ["acc-working-capital"],
    correct: false,
    source: "review",
    answeredAt: 200,
  });

  assert.deepEqual(Object.keys(next), ["acc-03-q04"]);
  assert.deepEqual(next["acc-03-q04"].attemptedVariantIds, ["acc-03-q07"]);
  assert.equal(next["acc-03-q04"].missCount, 2);
});
```

- [ ] **Step 2: Write failing selector tests**

Cover the exact ranking order: same primary concept, same or one-rank-higher difficulty, not recently correct, not previously attempted, original as final fallback, and entitlement filtering.

- [ ] **Step 3: Run the focused tests and confirm failures**

Run: `npm test -- src/lib/reviewQueue.test.ts src/lib/adaptive.test.ts`

Expected: FAIL on missing fields and selector.

- [ ] **Step 4: Expand `ReviewItem` and transitions**

```ts
export interface ReviewItem {
  sourceQuestionId: string;
  levelId: string;
  conceptIds: string[];
  firstMissedAt: number;
  lastMissedAt: number;
  missCount: number;
  attemptedVariantIds: string[];
}
```

A correct ordinary level answer never closes an item. A correct review answer closes the source item. A wrong review answer updates the source item and does not create a second key.

- [ ] **Step 5: Implement deterministic alternate selection**

```ts
export interface ReviewSelection {
  sourceQuestionId: string;
  question: Question;
}

export function selectReviewQuestion(
  item: ReviewItem,
  options: {
    questions: readonly Question[];
    recentlyCorrect: ReadonlySet<string>;
    allowedModules?: ReadonlySet<string>;
  },
): ReviewSelection | undefined;
```

Use content order as the final tie breaker so server and client builds remain deterministic.

- [ ] **Step 6: Thread the source id through review sessions**

`buildPracticeSession` returns a mapping from served question id to source question id. `useSession` passes that source id to `recordAnswer`. Level sessions use the question's own id as the source id.

- [ ] **Step 7: Run focused and full tests**

Run: `npm test -- src/lib/reviewQueue.test.ts src/lib/adaptive.test.ts`

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 8: Commit**

```bash
git add src/lib/reviewQueue.ts src/lib/reviewQueue.test.ts src/lib/adaptive.ts src/lib/adaptive.test.ts src/store/progress.ts src/lib/useSession.ts
git commit -m "feat: serve alternate weakness questions"
```

---

### Task 6: Progress version and Restructuring entitlement

**Files:**
- Modify: `src/content/types.ts`
- Create: `src/content/modules/restructuring/concepts.ts`
- Modify: `src/store/progress.ts`
- Modify: `src/lib/plan.ts`
- Modify: `src/lib/plan.test.ts`
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Adds `"restructuring"` to `ModuleId`.
- Keeps `FREE_MODULES` equal to `['accounting']`.
- Changes the persisted key to `alpha-progress-v2`.

- [ ] **Step 1: Write entitlement tests**

```ts
test("Restructuring is locked on Free and open on Pro", () => {
  assert.equal(isModuleUnlocked("free", "restructuring"), false);
  assert.equal(isModuleUnlocked("pro", "restructuring"), true);
});
```

- [ ] **Step 2: Run the test and confirm the type failure**

Run: `npm test -- src/lib/plan.test.ts`

Expected: FAIL because `restructuring` is not a `ModuleId`.

- [ ] **Step 3: Add the module identity and concepts**

Define concepts for distress diagnosis, seniority, liquidity, credit metrics, debt returns, restructuring alternatives, creditor negotiations, rescue financing, distressed valuation, and recovery outcomes. Use original blurbs and a restrained new accent that remains distinct from existing modules.

- [ ] **Step 4: Keep the production curriculum complete during staged authoring**

Do not append Restructuring to `MODULES` yet. The content plan adds the complete ten-level module after all 100 questions exist, so no incomplete production path is exposed.

- [ ] **Step 5: Move persistence to v2**

Change only the storage name:

```ts
name: "alpha-progress-v2"
```

Keep the Zustand schema version for future migrations. Do not read or merge `alpha-progress-v1` because completion meanings changed.

- [ ] **Step 6: Update repository documentation**

Document the sixth module, 60-level target, 600-question target, model question kind, alternate review behavior, and intentional v2 progress reset. Remove stale counts.

- [ ] **Step 7: Run tests and build**

Run: `npm test`

Run: `npm run build`

Expected: both commands exit 0.

- [ ] **Step 8: Commit**

```bash
git add src/content/types.ts src/content/modules/restructuring/concepts.ts src/store/progress.ts src/lib/plan.ts src/lib/plan.test.ts AGENTS.md CLAUDE.md
git commit -m "feat: prepare restructuring curriculum"
```

---

### Task 7: Module directory boundaries

**Files:**
- Move: `src/content/modules/accounting.ts` to `src/content/modules/accounting/index.ts`
- Move: `src/content/modules/valuation.ts` to `src/content/modules/valuation/index.ts`
- Move: `src/content/modules/dcf.ts` to `src/content/modules/dcf/index.ts`
- Move: `src/content/modules/ma.ts` to `src/content/modules/ma/index.ts`
- Move: `src/content/modules/lbo.ts` to `src/content/modules/lbo/index.ts`
- Create: one `concepts.ts` and `levels/` directory per module
- Modify: `src/content/index.ts`

**Interfaces:**
- Public imports remain `./modules/accounting`, `./modules/valuation`, `./modules/dcf`, `./modules/ma`, and `./modules/lbo`.
- Each module index exports one `Module` value with levels sorted by `index`.

- [ ] **Step 1: Add a module assembly test**

```ts
test("module public imports preserve ids and level order", () => {
  for (const module of MODULES) {
    assert.equal(module.levels.every((level, i) => level.index === i + 1), true);
  }
});
```

- [ ] **Step 2: Run the test against the current layout**

Run: `npm test -- src/content/index.test.ts`

Expected: PASS. This brackets a structural refactor with a behavior test.

- [ ] **Step 3: Move one module at a time**

For each module, move concepts to `concepts.ts`, move each existing level to its own level file, and assemble them in `index.ts`. Do not rewrite question content during this task.

```ts
export const accounting: Module = {
  id: "accounting",
  name: "Accounting",
  tagline: "The three statements, cold",
  description: ACCOUNTING_DESCRIPTION,
  accent: "#0e7a52",
  icon: "◵",
  concepts: ACCOUNTING_CONCEPTS,
  levels: ACCOUNTING_LEVELS,
};
```

- [ ] **Step 4: Run tests after each module move**

Run after each move: `npm test -- src/content/index.test.ts`

Expected: PASS after Accounting, Valuation, DCF, M&A, and LBO.

- [ ] **Step 5: Run build**

Run: `npm run build`

Expected: exit 0 with unchanged current curriculum counts.

- [ ] **Step 6: Commit**

```bash
git add src/content/modules src/content/index.ts src/content/index.test.ts
git commit -m "refactor: split curriculum into level files"
```

---

### Task 8: Platform verification checkpoint

**Files:**
- Modify only if verification exposes a defect.

**Interfaces:**
- Verifies all outputs from Tasks 1 through 7 before content replacement begins.

- [ ] **Step 1: Run the complete automated suite**

Run: `npm test`

Expected: zero failures.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: TypeScript, lint, static generation, and route collection all complete with exit 0.

- [ ] **Step 3: Start the app**

Run: `npm run dev -- --port 3004`

- [ ] **Step 4: Browser-check the bounded UI changes**

Verify:

- The weakness copy uses normal paragraph spacing.
- Both right-hand cards reveal together.
- Every visible Pro label has a lock.
- Accounting remains open on Free.
- Paid modules, including Restructuring once content lands, are locked on Free.
- The explanation panel is locked on Free and readable on Pro.
- Keyboard submission and continuation still work.

- [ ] **Step 5: Commit any verification-only fixes**

Inspect `git status --short`, stage only the exact source files changed to fix a verified defect, and commit them with `git commit -m "fix: close curriculum platform verification gaps"`. If no fix is required, do not create an empty commit.
