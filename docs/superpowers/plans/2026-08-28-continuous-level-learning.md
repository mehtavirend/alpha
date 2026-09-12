# Continuous Level Learning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build substantive concept teaching, first-occurrence definitions, a persistent lesson-to-quiz level shell, and a safe local pricing unlock for curriculum review.

**Architecture:** Keep short curriculum metadata separate from a new concept-teaching catalog. Extend the existing level session player so one mounted level shell owns both lesson chapters and the quiz, while review sessions keep their existing standalone chrome. Add a server-recognized review cookie that is enabled in development and opt-in only in production.

**Tech Stack:** Next.js 15.5 App Router, React 19, TypeScript 5 strict, Tailwind CSS v4, Auth.js 5, Node test runner through `tsx`, Playwright browser verification.

**Spec:** `docs/superpowers/specs/2026-08-28-continuous-level-learning-design.md`

## Global Constraints

- No em dashes in user-visible copy, comments, tests, or documentation.
- No new component library or animation dependency.
- Preserve existing question grading, mastery, progress, and review-queue behavior.
- Preserve the server-side entitlement guard.
- Do not expose review access in production by default.
- Use only existing design tokens and type roles.
- Execute inline in the current task. Do not dispatch subagents.

---

### Task 1: Create the professional concept-teaching catalog

**Files:**
- Create: `src/content/teaching.ts`
- Create: `src/content/teaching.test.ts`
- Modify: `src/content/lessons.ts`
- Modify: `src/content/lessons.test.ts`

**Interfaces:**
- Produces: `ConceptTeaching`, `CONCEPT_TEACHING`, and `getConceptTeaching(conceptId)`.
- Consumes: stable concept ids from `MODULES` and level concept tags.
- Later tasks consume the complete definition and teaching paragraphs returned by `getConceptTeaching`.

- [ ] **Step 1: Write the failing catalog coverage tests**

Add tests that iterate through every concept in `MODULES` and require a teaching entry with this contract:

```ts
export interface ConceptTeaching {
  definition: string;
  overview: string;
  mechanics: string;
  interviewUse: string;
  commonMistake: string;
}
```

For every field, assert nonempty complete sentences. Require `definition` to contain at least two sentence-ending punctuation marks and at least 24 words. Require the other fields to end in sentence punctuation. Search the serialized catalog for the em dash character and require no match.

- [ ] **Step 2: Run the focused tests and confirm the catalog is missing**

Run:

```bash
npx tsx --test src/content/teaching.test.ts src/content/lessons.test.ts
```

Expected: FAIL because `src/content/teaching.ts` and the required entries do not exist.

- [ ] **Step 3: Author one teaching entry for every production concept**

Create `src/content/teaching.ts` with the interface above and a catalog keyed by stable concept id. Write definitions as a teacher would explain them to a candidate. Each entry must explain what the term means, what drives it, where it appears, how it is tested, and the most likely misconception. Do not reuse `concept.blurb` as definition text.

Expose:

```ts
export function getConceptTeaching(conceptId: string): ConceptTeaching {
  const teaching = CONCEPT_TEACHING[conceptId];
  if (!teaching) throw new Error(`Missing teaching content for ${conceptId}`);
  return teaching;
}
```

- [ ] **Step 4: Rebuild lessons from teaching entries**

In `src/content/lessons.ts`:

- Remove `LessonExample` and `examples` from the lesson schema.
- Build each `LessonTerm.definition` from `ConceptTeaching.definition`.
- Build each fundamental concept section from `overview`, `mechanics`, `interviewUse`, and `commonMistake`.
- Stop copying question explanations into the lesson.
- Keep module-specific introductory guidance and finance diagrams.
- Make Interview applications flow from explanation to diagram to answer structure to takeaway, with no worked quiz questions.

- [ ] **Step 5: Update lesson contract tests**

Require every level to resolve all concept teaching entries, contain exactly two chapters, contain no examples property, and contain at least four substantive paragraphs per concept section. Retain the no-em-dash assertion.

- [ ] **Step 6: Run focused content tests**

Run:

```bash
npx tsx --test src/content/teaching.test.ts src/content/lessons.test.ts
```

Expected: PASS.

---

### Task 2: Implement first-occurrence term definitions

**Files:**
- Create: `src/components/session/lessonTerms.ts`
- Create: `src/components/session/lessonTerms.test.ts`
- Modify: `src/components/session/LessonReader.tsx`

**Interfaces:**
- Produces: `LessonTextToken` and `annotateFirstTerms(textBlocks, terms)`.
- Consumes: `LessonTerm[]` from the current chapter.
- `LessonReader` renders tokens with `DefinedTerm` only when `token.term` exists.

- [ ] **Step 1: Write tokenizer tests**

Define the expected interface:

```ts
export interface LessonTextToken {
  text: string;
  term?: LessonTerm;
}

export function annotateFirstTerms(
  textBlocks: string[],
  terms: LessonTerm[],
): LessonTextToken[][];
```

Test that the first body occurrence is annotated and later occurrences are plain; matching is case-insensitive; `Enterprise Value` is matched before the overlapping word `Value`; calling the function again for chapter two starts with a fresh seen-term set; and punctuation plus original capitalization are preserved.

- [ ] **Step 2: Run the tokenizer test and confirm failure**

Run:

```bash
npx tsx --test src/components/session/lessonTerms.test.ts
```

Expected: FAIL because the tokenizer does not exist.

- [ ] **Step 3: Implement deterministic tokenization**

Sort terms longest-first, build a case-insensitive escaped regular expression, and walk text blocks in reading order with a local `Set<string>`. Attach a term only when its lowercase id has not appeared in the current call. Do not store seen terms in React state and do not mutate shared lesson data.

- [ ] **Step 4: Simplify LessonReader presentation**

Remove the small `page.label` line and the `pageIndex + 1 of totalStages` counter above the chapter heading. Remove all rendering for `page.examples`. Keep one large chapter heading.

Before JSX rendering, flatten the chapter's body strings in visual reading order, call `annotateFirstTerms`, and render those tokens through an `InlineTerms` helper. Concept headings remain plain text. The first body use of a term receives the interactive `DefinedTerm`; repeated uses render ordinary prose.

- [ ] **Step 5: Verify tokenizer and lesson tests**

Run:

```bash
npx tsx --test src/components/session/lessonTerms.test.ts src/content/lessons.test.ts
```

Expected: PASS.

---

### Task 3: Build the persistent three-stage level shell

**Files:**
- Create: `src/components/session/LevelShell.tsx`
- Modify: `src/components/session/LessonReader.tsx`
- Modify: `src/components/session/LevelExperience.tsx`
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/app/session/[levelId]/page.tsx`

**Interfaces:**
- Produces: `LevelShell`, `LevelRail`, `LevelStage`, and `LevelQuestionState`.
- `SessionPlayer` accepts optional `lesson`, `level`, and `moduleName` for level mode.
- Review mode continues to call `SessionPlayer` without lesson-shell props.

- [ ] **Step 1: Define the shared shell contract**

Create:

```ts
export type LevelStage = "fundamentals" | "applications" | "quiz";
export type LevelQuestionState = "locked" | "unanswered" | "current" | "correct" | "incorrect";

export interface LevelShellProps {
  crumbs: string[];
  moduleName: string;
  level: Level;
  activeStage: LevelStage;
  completedStages: Set<LevelStage>;
  questionStates: Record<string, LevelQuestionState>;
  onSelectStage: (stage: LevelStage) => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}
```

The desktop rail renders the three stage rows once. Quiz questions remain nested under stage three. Locked lesson-state rows use lock icons. Active quiz rows use current, correct, incorrect, or unanswered visual states derived from session outcomes.

- [ ] **Step 2: Move header and rail markup into LevelShell**

Extract the breadcrumb header and `LevelOutline` from `LessonReader`. Keep the existing sticky positions, Pitchbook type roles, and token colors. Add a compact stage strip below 1024 pixels so mobile users retain stage context without the desktop rail.

- [ ] **Step 3: Convert LessonReader into article-only content**

Change `LessonReader` to render the current chapter article and expose chapter footer controls. It no longer owns the page header, rail, or fixed shell footer. Rename it to `LessonArticle` if that makes the responsibility clearer, and update imports consistently.

- [ ] **Step 4: Extend SessionPlayer for level-shell mode**

For `mode="level"`, keep one mounted component with internal `activeStage` state. Initialize from the phase query supplied by `LevelExperience`. The session hook may initialize immediately, but elapsed quiz time advances only while `activeStage === "quiz"` and the session is not done.

Render one `LevelShell` around both branches:

```tsx
<LevelShell footer={activeStage === "quiz" ? quizFooter : lessonFooter}>
  {activeStage === "quiz" ? questionContent : lessonContent}
</LevelShell>
```

Starting the quiz sets local state and calls `window.history.replaceState` with `?phase=questions`. It must not call `router.replace`, mount a new route, or replace the level shell.

For `mode="review"`, preserve the existing standalone header, roster, question content, feedback sheet, and footer.

- [ ] **Step 5: Keep lesson and quiz navigation coherent**

Allow stage one and stage two to be revisited before quiz answers begin. Once a quiz answer has been submitted, keep the lesson stages visible as completed but do not allow navigation away from the active session. This prevents accidental loss of an in-progress answer sequence.

- [ ] **Step 6: Simplify LevelExperience**

Keep `LevelExperience` as the curriculum wrapper that builds `buildLevelLesson(level, mod)` and passes the lesson, level, module name, crumbs, and initial query phase into `SessionPlayer`. Remove the component-level swap between `LessonReader` and `SessionPlayer`.

- [ ] **Step 7: Run the full test suite and type checking**

Run:

```bash
npm run test
npm run lint
npm run build
```

Expected: all commands pass with no change to grading, progress, mastery, or review behavior.

---

### Task 4: Add development review access from pricing

**Files:**
- Create: `src/lib/review-access.ts`
- Create: `src/lib/review-access.test.ts`
- Create: `src/app/api/review-access/route.ts`
- Create: `src/components/pricing/ReviewPlanAction.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/components/auth/Providers.tsx`
- Modify: `src/app/pricing/page.tsx`
- Modify: `src/app/session/[levelId]/page.tsx`
- Modify: `.env.example`

**Interfaces:**
- Produces: `REVIEW_ACCESS_COOKIE`, `reviewAccessEnabled`, and `resolveEffectivePlan`.
- The API route sets the HTTP-only cookie.
- `Providers` receives `reviewUnlocked: boolean` from the server layout.
- Server route guards and client `usePlan()` resolve through the same rule.

- [ ] **Step 1: Write review entitlement tests**

Test this pure interface:

```ts
export function reviewAccessEnabled(
  nodeEnv: string | undefined,
  explicitFlag: string | undefined,
): boolean;

export function resolveEffectivePlan(
  accountPlan: Plan,
  hasReviewCookie: boolean,
  reviewEnabled: boolean,
): Plan;
```

Require development to enable review access, production to disable it by default, `REVIEW_UNLOCK_ENABLED=true` to opt production in, Free plus a valid override to become Pro, and existing Pro to remain Pro.

- [ ] **Step 2: Run the entitlement test and confirm failure**

Run:

```bash
npx tsx --test src/lib/review-access.test.ts
```

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement the pure entitlement resolver**

Use cookie name `alpha-review-access`. Accept only cookie value `pro`. Keep environment checks server-side.

- [ ] **Step 4: Add the review-access API route**

Implement `POST /api/review-access`. Return 404 when review access is disabled. When enabled, set `alpha-review-access=pro` with `httpOnly`, `sameSite: "lax"`, `path: "/"`, `secure` in production, and a seven-day maximum age. Return `{ unlocked: true }`.

- [ ] **Step 5: Feed the override into client and server plan resolution**

In the root layout, read the cookie with `cookies()` and pass `reviewUnlocked` to `Providers`. Add a small React context inside `Providers`; `usePlan()` returns Pro when that context is true, otherwise it returns the Auth.js session plan.

In the session route, resolve the account plan with the same cookie and environment helpers before calling `isModuleUnlocked`. Do not remove or bypass the route guard.

- [ ] **Step 6: Replace pricing actions for signed-in reviewers**

Create a client `ReviewPlanAction` that posts to `/api/review-access`, disables while pending, then performs `window.location.assign("/learn")` so the server layout reads the new HTTP-only cookie. Use it for Free, Annual, and Monthly cards when signed in. Signed-out actions retain their sign-in behavior. If the endpoint is disabled, paid plans retain the existing mail request and Free returns to Learn.

- [ ] **Step 7: Document the opt-in environment variable**

Add `REVIEW_UNLOCK_ENABLED` to `.env.example` with a warning that it grants temporary Pro review access and should remain unset in normal production.

- [ ] **Step 8: Verify entitlement tests and production build**

Run:

```bash
npx tsx --test src/lib/review-access.test.ts src/lib/plan.test.ts
npm run lint
npm run build
```

Expected: PASS.

---

### Task 5: Browser verification and final documentation

**Files:**
- Modify: `CLAUDE.md`
- Modify: `AGENTS.md`

**Interfaces:**
- Documents the teaching catalog, continuous level shell, and review access switch.
- Produces no new runtime interface.

- [ ] **Step 1: Update repository guidance**

Document concept teaching ownership in `src/content/teaching.ts`, the two chapters and persistent quiz rail, first-occurrence definition behavior, the development review cookie and production opt-in, and the rule that review sessions keep standalone session chrome. Keep `AGENTS.md` and `CLAUDE.md` identical.

- [ ] **Step 2: Start the development server**

Run `npm run dev` and confirm Next.js reports ready at `http://localhost:3000`.

- [ ] **Step 3: Verify the level flow in the browser**

Using the webapp-testing skill:

- Open an unlocked Accounting level.
- Confirm the article has one chapter label, no numeric stage counter, and no Worked applications section.
- Confirm a repeated concept is underlined only on its first body occurrence in each chapter.
- Confirm its tooltip works with pointer and keyboard focus.
- Advance through both chapters and start the quiz.
- Confirm the header and three-stage rail retain the same geometry.
- Confirm question rows switch from locks to quiz state without route navigation.
- Answer one question and verify the current and completed states update.

- [ ] **Step 4: Verify pricing review access**

On a signed-in Free account, open Pricing and click each plan in separate reset passes. Confirm each action sends the reviewer to Learn and all modules render unlocked. Open a non-Accounting session route directly and confirm the server guard permits it only while the valid review cookie is present.

- [ ] **Step 5: Verify responsive and accessible behavior**

Check widths 390, 768, 1024, and 1440. Confirm no horizontal overflow, the compact mobile stage strip remains visible, every interactive definition can be reached by keyboard, focus is not hidden by fixed controls, and reduced motion leaves content visible.

- [ ] **Step 6: Run the final verification gate**

Run:

```bash
npm run test
npm run lint
npm run build
git diff --check
rg -n "—" src CLAUDE.md AGENTS.md
```

Expected: tests, lint, and build pass; diff check is clean; the em dash search returns no matches in edited user-visible copy or documentation.

