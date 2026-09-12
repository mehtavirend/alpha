# One-shot Levels and Weakness Review Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make curriculum levels permanent one-time assessments, route every miss into an adaptive weakness-review bank, reserve detailed feedback for Pro, and refine the landing demo header and cursor.

**Architecture:** Keep the existing local-first architecture. Add pure review-queue transition and migration helpers, persist the queue in the existing Zustand store, simplify sessions to one pass, and make adaptive review separate from level progression. UI gates explanations from the current Auth.js plan while leaving grading and correct-answer state available to every account.

**Tech Stack:** Next.js 15.5, React 19, TypeScript 5 strict, Zustand 5 persist, Tailwind CSS v4, Motion, Node test runner through `tsx`.

**Spec:** `docs/superpowers/specs/2026-08-27-one-shot-levels-and-review-queue-design.md`

## Global Constraints

- Preserve `localStorage` key `alpha-progress-v1` and migrate old saves in place.
- A level can complete once only; its original score, stars, and completion timestamp are permanent.
- Every level question appears once, with no immediate retry or `Second look` state.
- Free users see correctness and the correct answer; Pro users additionally see explanations, rebuttals, and hints.
- The recommender serves only unlocked, uncompleted levels. Review owns reinforcement.
- Free module entitlements apply to review selection and next-level recommendations.
- Keep the `/practice` URL but call it `Weakness review` in student-facing copy.
- Do not add all-capital copy or em dashes.
- Preserve the Pitchbook type and color semantics and all current responsive behavior.
- Do not commit implementation changes from this dirty shared checkout.

---

### Task 1: Lightweight TypeScript Tests and Review Queue Domain

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `src/lib/reviewQueue.ts`
- Create: `src/lib/reviewQueue.test.ts`

**Interfaces:**
- Produces `ReviewItem`, `ReviewQueue`, `applyReviewAnswer(queue, input)`, `migrateReviewQueue(queue, answerLog)`, and `countReviewItems(queue, allowedModules?)`.
- `applyReviewAnswer` consumes `{ questionId, levelId, correct, source, answeredAt }`, where `source` is `level | review`.

- [ ] Add `tsx` as a development dependency and add `"test": "tsx --test src/**/*.test.ts"`.
- [ ] Write failing Node tests proving that a wrong level answer creates an item, a wrong review answer increments it without changing `firstMissedAt`, and a correct review answer removes it.
- [ ] Run `npm test -- src/lib/reviewQueue.test.ts` and confirm failures are caused by missing review-queue behavior.
- [ ] Implement immutable queue transitions in `src/lib/reviewQueue.ts`. A correct ordinary level answer is a no-op; a correct review answer deletes only that question.
- [ ] Add failing migration tests where the latest answer for a question wins, then implement migration from the bounded answer log without overwriting an already persisted queue.
- [ ] Run the focused test and the complete test command until both pass.

### Task 2: Persisted Queue and Idempotent Level Completion

**Files:**
- Modify: `src/store/progress.ts`
- Create: `src/store/progress.test.ts`

**Interfaces:**
- `ProgressState.reviewQueue: ReviewQueue`.
- `recordAnswer(question, levelId, correct, source?: "level" | "review")` defaults to `level` for compatibility.
- `completeLevel(levelId, accuracy)` preserves the first completion and returns the existing earned result on repeated calls without changing XP.

- [ ] Extract or expose a pure progress-transition helper and write a failing test for repeated completion: completions remains `1`, original accuracy remains unchanged, and XP is not awarded again.
- [ ] Run the focused test and confirm the second call currently mutates progress.
- [ ] Add `reviewQueue` to initial state, persistence, reset, and hydration migration. Normalize historical completion counts to `0 | 1` while preserving historical score fields.
- [ ] Route `recordAnswer` through `applyReviewAnswer`, passing the explicit session source.
- [ ] Make `completeLevel` idempotent and retain the first completion result.
- [ ] Run store and queue tests together and confirm they pass.

### Task 3: One-pass Session State

**Files:**
- Modify: `src/lib/useSession.ts`
- Create: `src/lib/sessionState.test.ts`

**Interfaces:**
- `useSession(questions, levelId, source)` where `source` is `level | review`.
- Removes public `retried`, `isRetry`, and retry queue state.
- Preserves `outcomes`, first-try accuracy, combo, timing, keyboard-compatible phases, and grading.

- [ ] Extract the session reducer/transition into a pure helper and write a failing test that a wrong first answer advances to the next original question rather than appending the missed question.
- [ ] Run the focused test and confirm current retry behavior fails it.
- [ ] Replace mutable queue behavior with an index over the provided question list and pass source into `recordAnswer`.
- [ ] Keep phases exactly `answering -> feedback -> answering | done` and preserve one outcome per question.
- [ ] Remove retry-derived API fields and run the focused test plus all tests.

### Task 4: Progression and Adaptive Selection

**Files:**
- Modify: `src/lib/progression.ts`
- Modify: `src/lib/adaptive.ts`
- Create: `src/lib/progression.test.ts`
- Create: `src/lib/adaptive.test.ts`

**Interfaces:**
- `levelStatus` treats any `completions > 0` as `complete` or `perfect`, regardless of accuracy.
- `Recommendation.kind` becomes `next` only.
- `buildPracticeSession(mastery, reviewQueue, recentlyCorrect, size, now, allowedModules)` prioritizes eligible open misses, then adaptive filler.

- [ ] Write a failing progression test showing a completed 40 percent level is complete and unlocks its successor.
- [ ] Write a failing adaptive test showing completed levels are never ranked or recommended.
- [ ] Write a failing practice-selection test showing eligible open misses precede filler, are de-duplicated, and remain limited by session size.
- [ ] Run the three focused tests and confirm each fails for the intended behavior.
- [ ] Simplify level ranking to unlocked levels with zero completions, retaining mastery pressure only as a tie-breaker among unattempted levels.
- [ ] Update practice selection to resolve review question ids through the content index, sort by weakest primary concept then oldest miss, filter locked modules, append filler, and slice without mutating the queue.
- [ ] Run all logic tests and confirm they pass.

### Task 5: Session UI, Explanation Gate, and Results

**Files:**
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/components/session/QuestionCard.tsx`
- Modify: `src/components/session/SessionResults.tsx`
- Modify: `src/app/session/[levelId]/page.tsx`
- Modify: `src/lib/plan.ts`

**Interfaces:**
- `SessionPlayer` receives `mode: "level" | "review"` and uses `usePlan()`.
- `FeedbackSheet` receives the plan and renders either authored detail or a locked Pro panel.
- `SessionResults` receives outcomes, unresolved review count, and allowed modules.

- [ ] Remove `Second look`, retry roster markers, and retry keys from question/session rendering.
- [ ] Add a hydration-safe completed-level redirect in the client player while allowing the finishing session to render results after it writes completion.
- [ ] Keep correctness and graded input state above the paywall. For free accounts replace explanation, rebuttal, and hint with a `Detailed explanation` Pro panel linking to `/pricing`.
- [ ] For Pro accounts retain the full authored explanation, selected-option rebuttal, and hint.
- [ ] Replace low-score rerun language with review language, report misses added to review, and render next-unattempted-level and `Review weaknesses` actions.
- [ ] Ensure review-mode results never call `completeLevel` and show the remaining unresolved count.
- [ ] Run `npm run build` to catch prop, server/client, and entitlement typing errors.

### Task 6: Learn, Weakness Review, and Pricing Surfaces

**Files:**
- Modify: `src/components/learn/ModuleRow.tsx`
- Modify: `src/app/learn/page.tsx`
- Modify: `src/app/practice/page.tsx`
- Modify: `src/app/pricing/page.tsx`
- Modify: `src/components/pricing/PricingContent.tsx` if pricing content is owned there

**Interfaces:**
- Learn reads `reviewQueue` after hydration and displays its eligible unresolved count.
- `/practice` builds a review session from the new adaptive signature and passes `mode="review"`.

- [ ] Replace completed level replay actions with a non-interactive `Completed` state while preserving original score and stars.
- [ ] If a completed level has unresolved misses, show `Weakness review` linking to `/practice`.
- [ ] Rename drill-facing copy to `Weakness review`, show unresolved count, retain 5/8/12 batch controls, and disable starting when no eligible review or filler content exists.
- [ ] Update Learn’s weakness action to `Review weaknesses` and display unresolved questions without hardcoded curriculum totals.
- [ ] Add detailed explanations and misconception breakdowns to Pro pricing copy without implying Free includes them.
- [ ] Run `npm run build` and inspect changed copy for capitals and em dashes.

### Task 7: Distinct Spreadsheet Header and Continuous Cursor

**Files:**
- Modify: `src/components/marketing/HeroPreview.tsx`
- Modify: `src/app/globals.css` only if the existing utility composition cannot express the motion state

**Interfaces:**
- One cursor overlay is positioned relative to the preview root.
- Direction and amount controls expose stable `data-demo-target` identifiers.

- [ ] Read the frontend design and UI/UX skills before editing this visual surface.
- [ ] Replace only the preview header with a compact navy file bar: grid/document glyph, `Accounting practice.xlsx`, and a vertically centered `Interview drill` label. Remove the secondary descriptor.
- [ ] Replace per-cell cursors with one persistent overlay. Measure the active target from real DOM rectangles, calculate preview-relative coordinates, and animate `x` and `y` with an interruptible spring.
- [ ] Recalculate measurements on target changes, window resize, and responsive layout changes. Place the click ring at direction targets and typing caret at amount targets.
- [ ] Under reduced motion, render the solved model and no travelling cursor.
- [ ] Keep all statement tables, values, typing sequence, and spacing beneath the header unchanged.
- [ ] Run `npm run build` and inspect at 390, 768, 1024, and 1440 pixels for overflow and target alignment.

### Task 8: Documentation and End-to-end Verification

**Files:**
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Documentation must describe actual post-change behavior, not the superseded retry loop.

- [ ] Update architecture docs for one-shot levels, `reviewQueue`, review source, Pro explanation gate, and next-only recommendation.
- [ ] Run `npm test`, `npm run lint`, and `npm run build`.
- [ ] Start or reuse the local app and test with a clean `alpha-progress-v1` save: wrong level answer adds review without requeue; completion blocks replay; next level unlocks.
- [ ] Test Free feedback: correct answer visible, detailed explanation locked. Test Pro feedback with an allowed Pro identity or controlled plan state: full explanation, rebuttal, and hint visible.
- [ ] Test `/practice`: an open miss appears, survives another miss, and disappears after a correct review answer.
- [ ] Test a direct completed-level URL redirects to `/learn` after hydration.
- [ ] Test landing preview motion and reduced-motion state at the required widths.
- [ ] Review `git diff` to ensure no unrelated edits were overwritten and report any pre-existing failures separately.

