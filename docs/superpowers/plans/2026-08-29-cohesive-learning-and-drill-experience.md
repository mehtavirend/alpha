# Cohesive Learning and Drill Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify Alpha's lessons, quiz continuity, Learn page, navigation, and adaptive Drill experience into one professional and persistent product flow.

**Architecture:** Keep curriculum and mastery ownership unchanged. Add serializable session drafts to the existing persisted progress store, expand lesson assembly to produce three application examples from level-specific teaching, and reshape the existing route components around a shared analyst-sheet visual language. The adaptive builder remains the single source for Drill selection, with a fixed target of 12 and broader eligible fallback selection.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5 strict, Zustand persist, Tailwind CSS v4, Motion, Node test runner through tsx.

**Spec:** `docs/superpowers/specs/2026-08-29-cohesive-learning-and-drill-experience.md`

## Global Constraints

- Preserve the existing mastery model, question bank, module order, entitlements, and one-pass grading rules.
- Copy must remain professional, direct, and free of em dashes.
- Use Newsreader for prompts and titles, IBM Plex Sans for body and controls, and IBM Plex Mono for figures.
- Color remains semantic: navy structure, blue input, green correct, red incorrect, brass earned.
- Motion must use transform and opacity, remain interruptible, and respect `prefers-reduced-motion`.
- Verify 390, 768, 1024, and 1440 pixel widths with no horizontal overflow.

---

### Task 1: Persist and restore unfinished quiz sessions

**Files:**
- Create: `src/lib/sessionDraft.ts`
- Create: `src/lib/sessionDraft.test.ts`
- Modify: `src/store/progress.ts`
- Modify: `src/lib/useSession.ts`
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/components/session/LevelExperience.tsx`

**Interfaces:**
- Produces: `SessionDraft`, `draftKey(levelId)`, `isResumableDraft(draft, questionIds)`, and persisted `sessionDrafts: Record<string, SessionDraft>`.
- Produces store actions: `saveSessionDraft(key, draft)` and `clearSessionDraft(key)`.
- `useSession` accepts `{ draft?, onDraftChange?, onComplete? }` as an optional fifth argument.

- [ ] **Step 1: Write failing pure-state tests**

```ts
test("a matching unfinished draft can resume", () => {
  const draft = makeDraft({ questionIds: ["q1", "q2"], index: 1, phase: "answering" });
  assert.equal(isResumableDraft(draft, ["q1", "q2"]), true);
});

test("a draft from a changed queue is rejected", () => {
  const draft = makeDraft({ questionIds: ["q1", "q2"] });
  assert.equal(isResumableDraft(draft, ["q1", "q3"]), false);
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `npx tsx --test src/lib/sessionDraft.test.ts`

Expected: FAIL because `sessionDraft.ts` does not exist.

- [ ] **Step 3: Implement the serializable draft contract**

```ts
export interface SessionDraft {
  questionIds: string[];
  index: number;
  phase: "answering" | "feedback";
  answer: AnswerValue;
  result?: GradeResult;
  outcomes: Record<string, boolean>;
  combo: number;
  bestCombo: number;
  xpEarned: number;
  updatedAt: number;
}

export const draftKey = (levelId: string) => `level:${levelId}`;
```

`isResumableDraft` must require identical ordered question ids, a valid index, and a non-complete phase.

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run: `npx tsx --test src/lib/sessionDraft.test.ts`

Expected: PASS.

- [ ] **Step 5: Add store persistence and restoration wiring**

Add `sessionDrafts` to the Zustand shape and initial state. `saveSessionDraft` replaces only the keyed draft. `clearSessionDraft` removes only that key. `resetProgress` restores an empty draft map. Migration backfills an empty map.

In `useSession`, restore a valid draft once after hydration, save after each meaningful transition, and never invoke `recordAnswer` during restoration. Completion calls `onComplete` and clears the draft.

In `SessionPlayer`, a resumable level draft switches `activeStage` to `quiz`; the close link continues to `/learn` without clearing it.

- [ ] **Step 6: Add a regression test for duplicate recording**

Extract or expose a pure restore transition and assert that restoring a feedback-phase draft preserves its outcomes without producing a submit effect.

Run: `npx tsx --test src/lib/sessionDraft.test.ts src/lib/sessionState.test.ts`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/sessionDraft.ts src/lib/sessionDraft.test.ts src/store/progress.ts src/lib/useSession.ts src/components/session/SessionPlayer.tsx src/components/session/LevelExperience.tsx
git commit -m "feat: preserve unfinished quiz sessions"
```

### Task 2: Simplify lessons and add three interview examples

**Files:**
- Modify: `src/content/lessons.ts`
- Modify: `src/content/lessons.test.ts`
- Modify: `src/components/session/LessonReader.tsx`
- Modify: `src/components/session/LevelShell.tsx`
- Modify: `src/components/session/lessonTerms.ts`
- Modify: `src/app/globals.css`

**Interfaces:**
- Replace singular `sampleQuestion` and `sampleResponse` with `examples: LessonExample[]`.
- Produce `LessonExample = { id: string; label: string; question: string; response: string }`.
- Preserve exactly two `LessonPage` entries.

- [ ] **Step 1: Write failing lesson contract tests**

```ts
test("lessons move directly from title into concept briefs", () => {
  const lesson = buildLevelLesson(accounting.levels[0], accounting);
  assert.equal(lesson.pages[0].lead, undefined);
  assert.deepEqual(lesson.pages[0].paragraphs, []);
});

test("every level produces three interview examples", () => {
  for (const level of ALL_LEVELS) {
    const lesson = buildLevelLesson(level, getModule(level.moduleId)!);
    assert.equal(lesson.pages[1].examples?.length, 3, level.id);
  }
});
```

- [ ] **Step 2: Run the focused tests and confirm RED**

Run: `npx tsx --test src/content/lessons.test.ts`

Expected: FAIL because leads still render and application pages have one example.

- [ ] **Step 3: Implement lesson assembly**

The fundamentals page contains only title, terms, and concept sections. The applications page contains three examples:

1. `Worked case`, split from the level guide's authored worked example.
2. `Follow-up`, asking the candidate to explain the level mechanism and answered with the authored focus plus the first method steps.
3. `Pressure test`, asking how the answer changes or is checked and answered with the remaining method steps plus a consistency check.

Each response must be complete prose, not a list of fragments. Preserve the first-occurrence tooltip annotation across all blocks.

- [ ] **Step 4: Rebuild the lesson UI**

Render concept briefs as a single ledger stack with a narrow navy rule and aligned sequence column. Remove the free-floating lead and paragraph blocks. Render application examples as three full-width case records with a navy prompt band and white model-answer body. Use one consistent body size and black text.

In the quiz outline, remove the separate number square from `QuestionRow`; keep the label, state icon, and lock.

- [ ] **Step 5: Run focused tests and confirm GREEN**

Run: `npx tsx --test src/content/lessons.test.ts src/components/session/lessonTerms.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/content/lessons.ts src/content/lessons.test.ts src/components/session/LessonReader.tsx src/components/session/LevelShell.tsx src/components/session/lessonTerms.ts src/app/globals.css
git commit -m "feat: sharpen level lessons and interview examples"
```

### Task 3: Standardize adaptive Drill at 12 questions

**Files:**
- Modify: `src/lib/adaptive.ts`
- Modify: `src/lib/adaptive.test.ts`
- Modify: `src/app/practice/page.tsx`

**Interfaces:**
- Export `DRILL_SIZE = 12`.
- `buildPracticeSession` defaults to `DRILL_SIZE` and fills from unresolved misses, weak targets, then other eligible unlocked questions.

- [ ] **Step 1: Write failing adaptive tests**

```ts
test("drill defaults to twelve questions", () => {
  const session = buildPracticeSession(mastery, queue, new Set(), undefined, now);
  assert.equal(session.questions.length, 12);
});

test("drill broadens beyond open misses to fill the batch", () => {
  const session = buildPracticeSession(mastery, twoMisses, new Set(), 12, now);
  assert.equal(session.questions.length, 12);
  assert.equal(new Set(session.questions.map((q) => q.id)).size, 12);
});
```

- [ ] **Step 2: Run focused tests and confirm RED**

Run: `npx tsx --test src/lib/adaptive.test.ts`

Expected: FAIL because the default is eight and candidate selection can stop before twelve.

- [ ] **Step 3: Implement ranked fallback selection**

After unresolved, primary, and recently-correct fallback lists, build an `eligibleRemainder` from all questions in unlocked modules. Rank by the effective strength of each question's primary concept, then difficulty weight descending, then stable question id. Exclude already seen ids and append until `size`.

- [ ] **Step 4: Simplify and redesign the Drill page**

Remove local `size` state and the 5, 8, 12 selector. Use `DRILL_SIZE`. Rename the surface to Drill, show “Next 12” plus unresolved count and target concepts, and use one primary `Start drill` action. If fewer than 12 questions are eligible, state the exact available count.

- [ ] **Step 5: Run focused tests and confirm GREEN**

Run: `npx tsx --test src/lib/adaptive.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/adaptive.ts src/lib/adaptive.test.ts src/app/practice/page.tsx
git commit -m "feat: standardize adaptive drills"
```

### Task 4: Unify navigation and homepage behavior

**Files:**
- Modify: `src/components/shell/AppShell.tsx`
- Modify: `src/app/page.tsx`
- Test: `src/lib/navigationContract.test.ts`

**Interfaces:**
- Navigation destinations are `/learn`, `/practice`, and `/pricing` with labels Learn, Drill, and Pricing.
- Alpha wordmark points to `/`.

- [ ] **Step 1: Write a failing source contract test**

Read `AppShell.tsx` as text and assert it includes the three labels and does not include a Resume button. Read `page.tsx` and assert it does not redirect authenticated visitors.

- [ ] **Step 2: Run the contract test and confirm RED**

Run: `npx tsx --test src/lib/navigationContract.test.ts`

Expected: FAIL because Drill is absent and Resume is present.

- [ ] **Step 3: Implement navigation and homepage behavior**

Add Drill to `NAV`, remove recommender and router dependencies from `TopBar`, remove Resume, keep Sign out, and point Alpha at `/`. Remove the signed-in server redirect from the marketing page while preserving signed-in CTA behavior.

- [ ] **Step 4: Run the contract test and confirm GREEN**

Run: `npx tsx --test src/lib/navigationContract.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/shell/AppShell.tsx src/app/page.tsx src/lib/navigationContract.test.ts
git commit -m "feat: add drill to primary navigation"
```

### Task 5: Uplevel Learn, module sheets, and weakness visualization

**Files:**
- Modify: `src/app/learn/page.tsx`
- Modify: `src/components/learn/ModuleRow.tsx`
- Modify: `src/components/learn/LockedModule.tsx`
- Modify: `src/components/ui/primitives.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- `ModuleRow` no longer renders `Grade` beside completion.
- The weakness area uses the existing `FootballField` API inside a dedicated analyst-sheet wrapper.

- [ ] **Step 1: Add failing presentation contract tests**

Extend `navigationContract.test.ts` to assert Learn does not contain “Levels open in sequence” and `ModuleRow.tsx` does not render `<Grade`.

- [ ] **Step 2: Run and confirm RED**

Run: `npx tsx --test src/lib/navigationContract.test.ts`

Expected: FAIL on both current strings.

- [ ] **Step 3: Implement the Learn hierarchy**

Remove the module explanatory paragraph. Give module rows a consistent header grid for index, name, objective description, and completion. Remove grade marks and unexplained decorative indicators. Keep level state, lock, progress, and selected-detail behavior.

Wrap the weakness explanation and Football Field in one cool analyst sheet with a subtle navy tint, a darker header rule, and balanced two-column alignment. Keep Football Field semantics intact.

- [ ] **Step 4: Run and confirm GREEN**

Run: `npx tsx --test src/lib/navigationContract.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/learn/page.tsx src/components/learn/ModuleRow.tsx src/components/learn/LockedModule.tsx src/components/ui/primitives.tsx src/app/globals.css src/lib/navigationContract.test.ts
git commit -m "feat: refine learn and weakness surfaces"
```

### Task 6: Finish correct-answer motion and verify the integrated experience

**Files:**
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/app/globals.css`
- Modify: `CLAUDE.md`
- Modify: `AGENTS.md`

**Interfaces:**
- Feedback remains immediately interactive and does not wait on animation completion.

- [ ] **Step 1: Add the verification motion**

Keep the existing green sweep, strengthen the checkmark draw, and add a short earned-value rise using Motion. Ensure `Continue` remains available throughout. Add reduced-motion rules that remove transforms and animation.

- [ ] **Step 2: Run the complete automated gates**

Run:

```bash
npm test
npm run lint
npm run build
npm run audit:originality -- /Users/virenmehta/Downloads/400-Question-IB-Bible.docx
```

Expected: every command exits 0, and the originality audit reports no disallowed overlap.

- [ ] **Step 3: Run browser verification**

Start the clean production build on port 3007. Verify:

- lessons at 390, 768, 1024, and 1440 pixels;
- three application examples per level;
- close and reopen resumes the exact quiz question and phase;
- restored feedback does not change mastery or the answer log;
- correct-answer motion appears and does not block Continue;
- Learn, Drill, Pricing, and Alpha homepage navigation;
- a Drill run contains 12 unique questions when at least 12 are eligible;
- no horizontal overflow.

- [ ] **Step 4: Update architecture documentation**

Document session drafts, fixed Drill sizing, navigation, lesson examples, and revised Learn surfaces in `CLAUDE.md` and `AGENTS.md`.

- [ ] **Step 5: Commit**

```bash
git add src/components/session/SessionPlayer.tsx src/app/globals.css CLAUDE.md AGENTS.md
git commit -m "feat: complete cohesive learning experience"
```
