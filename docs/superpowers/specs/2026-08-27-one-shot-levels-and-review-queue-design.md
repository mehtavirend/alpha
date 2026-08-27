# One-shot levels, weakness review, and Pro explanations

Date: 2026-08-27

## Objective

Turn each curriculum level into a one-time assessment. A student answers every question once, keeps the resulting score, and moves forward. Every miss enters a persistent weakness review bank and remains there until the student answers that exact question correctly in review. Free accounts can see correctness and the correct answer, while the detailed teaching material is reserved for Pro.

This change also finishes the landing-page demo treatment: an Alpha-specific spreadsheet file header and one continuously moving cursor replace the borrowed browser chrome and cursor jumps.

## Product rules

### Level attempts

1. A level can be started only when it has no recorded completion.
2. Every question appears exactly once during the level. There is no immediate requeue and no `Second look` state.
3. The first completed run is the permanent level result. Any score completes the level and unlocks the next level in that module.
4. Stars still describe the score: three at 100 percent, two at 80 percent or higher, one at 60 percent or higher, and zero below 60 percent.
5. A completed level remains visible on Learn as a record, but has no `Run it again` action.
6. Opening a completed level URL directly redirects to `/learn` after local progress hydration. The current finishing session is allowed to show its results even after completion is written.
7. `completeLevel` is idempotent. A repeated call cannot increment completions, replace the original score, or award bonuses again.

### Results and progression

1. Results show the permanent first-try score and how many questions were added to weakness review.
2. Low scores use review language such as `Added to your review`, never `Worth a rerun`.
3. The primary next action is the next unattempted, unlocked level.
4. When the run produced misses, results also offer `Review weaknesses` with the unresolved count.
5. The level recommender never returns a completed level. Reinforcement happens through weakness review, not by replaying curriculum levels.
6. Existing completed levels count as completed regardless of their historical accuracy. Existing stars and scores are preserved.

### Weakness review bank

Add a persisted `reviewQueue` to the progress store:

```ts
interface ReviewItem {
  questionId: string;
  levelId: string;
  firstMissedAt: number;
  lastMissedAt: number;
  missCount: number;
}
```

Rules:

1. A wrong first attempt in a level creates or updates the question's `ReviewItem`.
2. A wrong answer in review leaves the item open and increments `missCount`.
3. A correct answer in review removes the item.
4. Correct answers in ordinary levels do not alter unrelated review state.
5. Every unresolved missed question remains represented in the bank even when a single review session is shorter than the full bank.
6. Review sessions use manageable batches of 5, 8, or 12. Open review items are selected first, ordered by weakest primary concept, then oldest miss. Existing concept-based adaptive questions can fill unused slots after open misses.
7. Review sessions continue to respect module entitlements. Questions from a formerly accessible paid module remain saved but are not served to a free account.
8. The Learn weakness section and `/practice` show the unresolved question count. `/practice` remains the route, but its student-facing name becomes `Weakness review`.

### Saved-progress migration

The persisted key stays `alpha-progress-v1` to preserve existing accounts.

During hydration:

1. Backfill an empty `reviewQueue` when it is absent.
2. Reconstruct unresolved historical misses where possible by reducing the bounded `answerLog` to the latest result for each question. A latest incorrect result becomes an open review item; a later correct result closes it.
3. Historical misses that have already fallen out of the capped answer log cannot be reconstructed. Do not invent them.
4. Normalize historical `LevelProgress.completions` to at most one for future writes, while preserving score, stars, and timestamps.

## Explanation entitlement

### Free experience

After checking an answer, free users always receive:

- `Correct` or `Not quite`;
- the correct option, line, order, or impact values through the existing graded input state;
- progress and earned-work feedback.

The written explanation area becomes a compact locked panel with:

- `Detailed explanation`;
- a Pro badge;
- one professional sentence explaining that Pro includes the reasoning, statement linkage, misconception diagnosis, and hint;
- a link to `/pricing`.

Do not blur text that is already present. Do not show a fake excerpt.

### Pro experience

Pro users continue to see the full authored explanation, selected-option rebuttal, and hint immediately after checking.

The session receives the account plan through `usePlan()`. `FeedbackSheet` renders either the detailed material or the locked panel. The result and correct answer remain outside the entitlement gate.

### Paywall limitation

This is presentation-level gating in the current architecture. Curriculum TypeScript is bundled into client routes, so a determined user can inspect shipped assets. True content secrecy requires moving explanations behind a server-side content store or API. That migration is outside this scope.

Pricing copy must add detailed explanations and misconception breakdowns to Pro, and must not claim that Free includes the same complete teaching experience.

## Session implementation

### `useSession`

Remove the mutable queue, `retried`, and second-pass behavior. Session order is the provided question order:

```text
answering -> feedback -> next original question
answering -> feedback -> done
```

`outcomes` remains the source of level accuracy and results. `recordAnswer` receives an explicit source, `level` or `review`, so review-queue transitions never depend on the magic level id string.

### `SessionPlayer`

- Pass the session source to `useSession`.
- Remove retry keys, retry tags, roster requeue markers, and related comments.
- Gate completed level entry only after persisted progress hydrates.
- Pass the plan to feedback rendering.
- Pass outcomes and unresolved-review count to results.

### `SessionResults`

- Remove any completed-level recommendation.
- Resolve the next action from unattempted levels only and respect allowed modules.
- Add a weakness-review action when unresolved misses exist.
- Keep practice results separate from level completion.

## Adaptive logic

`rankLevels` and `recommendNext` rank only unlocked levels with zero completions. Remove the `retry` and `reinforce` cases from level recommendation. Concept decay and mastery still influence weakness review ordering, so reinforcement remains adaptive without violating one-shot levels.

`buildPracticeSession` accepts the review queue. It adds all eligible unresolved missed questions to the ordered candidate pool before concept-derived questions, de-duplicates by question id, deprioritizes recently correct filler questions, and slices only at the selected session size. Slicing never removes items from persisted review state.

## Learn and level UI

### Completed level detail

- Show original score and stars.
- Replace `Run it again` with a non-interactive `Completed` state.
- If the level has unresolved review items, provide a link to `Weakness review`, not to the level session.

### Weakness section

- Rename `Drill the weakest` to `Review weaknesses`.
- Show the unresolved question count near the action.
- Keep the football-field concept view because it explains why the review order is adaptive.

## Landing-page demo refinement

### Spreadsheet file header

Only the preview header changes. The question, statement tables, controls, typing sequence, and spacing beneath the header remain unchanged.

- Use a compact navy file bar inspired by spreadsheet software without copying Microsoft Excel chrome.
- Add a small grid/document glyph and `Accounting practice.xlsx` on the left.
- Remove `Statement linkages · Three-statement impact`.
- Place `Interview drill` on the right, vertically centered, at approximately 13px with stronger weight and clear contrast.
- Keep the existing sheet border and restrained pitchbook palette.

### Continuous cursor

Render one cursor overlay for the entire demo instead of mounting a cursor inside each active control.

1. Give each correct direction cell and amount field a stable demo-target identifier.
2. Measure the active target's bounding rectangle relative to the preview root.
3. Move the persistent cursor to that coordinate with an interruptible spring transition.
4. Recalculate on resize and when the responsive table layout changes.
5. Keep the click ring at the direction target and the typing caret at the amount target.
6. Under reduced motion, render the completed model without the travelling cursor.

## Files expected to change

- `src/components/marketing/HeroPreview.tsx`
- `src/lib/useSession.ts`
- `src/store/progress.ts`
- `src/lib/adaptive.ts`
- `src/lib/progression.ts`
- `src/components/session/SessionPlayer.tsx`
- `src/components/session/SessionResults.tsx`
- `src/components/session/QuestionCard.tsx`
- `src/components/learn/ModuleRow.tsx`
- `src/app/learn/page.tsx`
- `src/app/practice/page.tsx`
- `src/lib/plan.ts`
- `AGENTS.md` and `CLAUDE.md`

Small pure helpers may be extracted when doing so makes review-queue transitions or ordering independently testable.

## Verification

### Automated logic tests

Add a lightweight TypeScript test command before production changes so these behaviors can follow a red-green cycle:

1. a wrong level answer opens a review item;
2. a wrong review answer keeps it open and increments its miss count;
3. a correct review answer closes it;
4. review selection prioritizes every eligible unresolved miss before filler questions;
5. completed levels never appear in recommendations;
6. any completed level reports a completed status even below 60 percent;
7. repeated level completion is idempotent.

Prefer a small `tsx --test` setup using Node's built-in test runner rather than introducing a full browser-component test framework.

### Build and browser checks

- `npm run test`
- `npm run build`
- Free accounting question: correct answer visible, detailed explanation locked.
- Pro question: full explanation, rebuttal, and hint visible.
- Wrong level answer: no immediate requeue, review count increases.
- Completed level: no replay action and direct URL returns to Learn.
- Weakness review: missed question appears and disappears only after a correct review answer.
- Recommendation: next unattempted level, never the completed level.
- Landing preview at 390, 768, 1024, and 1440 widths: no overflow, file header remains legible, cursor travels continuously to measured targets.
- Reduced motion: completed preview, no travelling cursor.

## Out of scope

- Billing or checkout integration.
- Database-backed progress.
- Cryptographically secure explanation delivery.
- Changing curriculum content or question wording.
- Allowing administrators to reset an individual level.
