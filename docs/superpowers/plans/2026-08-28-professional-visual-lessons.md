# Professional Visual Lessons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dense three-page lesson experience with two clear teaching articles, customized finance visuals, reliable top-of-section navigation, and professional quiz success motion.

**Architecture:** Extend `ConceptTeaching` with a typed `LessonVisualSpec` that describes finance diagrams without image dependencies. Assemble exactly two `LessonPage` objects per level, render them through a dedicated visual component inside the persistent `LevelShell`, and keep quiz state in `SessionPlayer`.

**Tech Stack:** Next.js 15.5, React 19, TypeScript 5 strict mode, Tailwind CSS v4, Motion, Node test runner.

**Spec:** `docs/superpowers/specs/2026-08-28-professional-visual-lessons-design.md`

## Global Constraints

- Every level has exactly two teaching pages followed by the quiz.
- Every production concept has an original typed visual specification.
- Lesson instructional text uses `--ink`; muted text is limited to captions and labels.
- No third-party image dependency or new package.
- Stage changes scroll to and focus the new section heading.
- Correct-answer motion respects `prefers-reduced-motion`.
- No em dashes in authored copy or documentation.
- No horizontal overflow at 390, 768, 1024, or 1440 pixels.

---

### Task 1: Collapse lessons to two teaching stages

**Files:**
- Modify: `src/content/lessons.ts`
- Modify: `src/content/lessons.test.ts`
- Modify: `src/components/session/LevelShell.tsx`

**Interfaces:**
- Produces: `LevelStage = "fundamentals" | "applications" | "quiz"`
- Produces: every `buildLevelLesson()` result has two pages in fixed order.

- [ ] Add a failing lesson test asserting `pages.length === 2`, exact ids, and no `interview-lens` output.
- [ ] Run `npx tsx --test src/content/lessons.test.ts` and confirm the third-page test fails.
- [ ] Remove `interview-lens` from `LessonPage.id`, `LevelStage`, and lesson assembly.
- [ ] Fold `levelGuide.lens.probe`, `trap`, and `drill` into Interview applications data where present.
- [ ] Run the focused lesson tests and confirm they pass.

### Task 2: Add typed concept visuals

**Files:**
- Modify: `src/content/teaching.ts`
- Modify: `src/content/teaching.test.ts`
- Modify: `src/content/lessons.ts`
- Create: `src/components/session/LessonVisual.tsx`
- Create: `src/components/session/LessonVisual.test.ts`

**Interfaces:**
- Produces: `LessonVisualSpec` with `kind`, `title`, `summary`, `items`, and optional `formula`.
- Produces: `LessonVisual({ visual }: { visual: LessonVisualSpec })`.

- [ ] Add failing tests that require a visual for every production concept and require at least five visual kinds across the curriculum.
- [ ] Define `LessonVisualKind` as `equation | bridge | waterfall | timeline | stack | comparison | flow | table`.
- [ ] Add one concept-specific visual specification to every `CONCEPT_TEACHING` entry using a helper that supplies accessible labels and semantic colors.
- [ ] Attach each visual to its `LessonConceptSection` during lesson assembly.
- [ ] Implement responsive HTML and SVG-free CSS renderers for all eight visual kinds, including a visible title and screen-reader summary.
- [ ] Run teaching and visual tests and confirm they pass.

### Task 3: Rebuild the lesson article hierarchy

**Files:**
- Modify: `src/components/session/LessonReader.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `LessonConceptSection.visual` and `LessonPage.diagram`.
- Produces: a focusable heading with `data-lesson-heading` for stage navigation.

- [ ] Replace the ruled sheet layout with a black-text article and semantic section spacing.
- [ ] Render the overview as a compact introduction with a clear objective label.
- [ ] Render every concept as a teaching block with definition, explanation, interview relevance, mistake, and `LessonVisual`.
- [ ] Replace generic application diagrams with a visual selected from the level guide shape and render method steps as a compact numbered sequence.
- [ ] Limit rules to article boundaries and remove repetitive line separators.
- [ ] Add responsive styles and confirm tooltips remain keyboard accessible.

### Task 4: Fix stage navigation and success motion

**Files:**
- Modify: `src/components/session/SessionPlayer.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `[data-lesson-heading]` in the mounted lesson article.
- Produces: action labels `Next: Interview applications` and `Start quiz`.

- [ ] Add a stage transition helper that updates state, waits for the next animation frame, scrolls the heading into view below the sticky header, and focuses it without adding a visible focus ring for pointer users.
- [ ] Change `Next chapter` to `Next: Interview applications`.
- [ ] Keep `?phase=questions` and the persistent rail when the quiz starts.
- [ ] Add a correct-only Motion sequence to `FeedbackSheet`: check draw, linked edge sweep, and short upward settle.
- [ ] Add a reduced-motion override that preserves color and correctness without movement.

### Task 5: Documentation and verification

**Files:**
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Documents: two-stage lesson model, typed visual schema, and navigation behavior.

- [ ] Update both repository guides identically.
- [ ] Run `npm run test` and require zero failures.
- [ ] Run `npm run lint` and require exit code 0.
- [ ] Run `npm run build` and require exit code 0.
- [ ] Use the browser testing workflow to verify stage labels, top reset, customized visual variety, correct-answer motion, console errors, and responsive overflow at 390, 768, 1024, and 1440 pixels.
- [ ] Run `git diff --check`, confirm `AGENTS.md` and `CLAUDE.md` match, and scan source and docs for em dashes.
