# Cohesive Learning and Drill Experience

## Objective

Make Alpha feel like one professional finance preparation product across lessons, quizzes, Learn, and Drill. Remove duplicated explanation and decorative UI, preserve unfinished quiz work, and make weakness review useful whether a student has two misses or one hundred.

## Product principles

- The lesson teaches, the quiz tests, and the drill resolves weaknesses. Each surface has one job.
- Structural devices must encode real sequence or state. Numbering is retained only where order matters.
- Motion confirms cause and effect. It does not decorate the interface.
- The existing mastery model, question bank, module order, entitlements, and one-pass grading rules remain unchanged.
- Copy remains professional, direct, and free of em dashes.

## Lesson experience

Every level continues to have exactly two lesson sections followed by its quiz.

### Fundamental concepts

The page begins with the single title “Fundamental concepts” and proceeds directly into concept briefs. The level summary and generic framing paragraphs are removed from this page.

Each concept brief contains:

- a sequence number because the concepts form the reading order;
- the concept name;
- one complete, level-relevant explanation that combines the definition and core mechanics;
- the existing first-occurrence term tooltip where appropriate.

The visual treatment is an analyst ledger: a quiet sheet, a narrow functional accent rule, strong serif concept titles, black body copy, and consistent internal spacing. The cards do not introduce decorative diagrams or repeated subsections.

### Interview applications

The page begins with the single title “Interview applications” and proceeds directly into three examples ordered from direct to more demanding.

Each example contains:

- an original interviewer prompt;
- a complete model response that demonstrates the order, arithmetic, terminology, and final consistency check expected in an interview;
- a clear visual distinction between prompt and response without resembling a chat interface.

Examples are assembled from level-specific authored teaching and advanced questions, with altered figures and framing where necessary. They must teach the method without revealing a quiz item verbatim.

### Lesson outline

The persistent outline remains Fundamental concepts, Interview applications, and Quiz. Quiz rows display only “Question 01” through “Question 10”. The separate number badge inside each row is removed. Lock, current, correct, and incorrect states remain visible.

## Quiz continuity

An unfinished session is persisted in the progress store under a dedicated draft keyed by session identity. The draft contains:

- question order and current index;
- answering or feedback phase;
- the current answer;
- the current grade result when feedback is open;
- permanent outcomes already recorded in this run;
- combo, best combo, and earned XP for the run.

The draft is updated after every meaningful state transition. Leaving through the close control preserves it. Reopening the level restores the quiz stage and exact question state. Restoring feedback must never call `recordAnswer` again. Completing the session clears its draft. Resetting progress clears all drafts.

Lesson navigation remains available only before the first quiz answer. Once a draft contains answered work, opening the level resumes the quiz.

## Correct-answer motion

A correct submission triggers one restrained verification sequence:

1. a green rule sweeps across the feedback sheet;
2. the checkmark draws and settles;
3. the earned amount appears with a short upward transition.

The sequence uses transform and opacity only, remains interruptible, and is disabled under reduced motion. It never gates advancing to the next question.

## App navigation

Desktop and mobile navigation use three destinations: Learn, Drill, and Pricing. The Resume button is removed. Sign out remains the only account action in the top right.

The Alpha wordmark links to `/`. The marketing homepage no longer redirects authenticated visitors to `/learn`, so the wordmark genuinely returns to the homepage. Signed-in calls to action may still send the student into Learn.

## Learn page

The Modules heading proceeds directly into module sheets. “Levels open in sequence” and review-access explanatory copy are removed.

Module sheets:

- retain module name, objective description, level count, and completion count;
- remove decorative grade marks beside completion;
- use stronger hierarchy and consistent level states;
- avoid explanatory filler beneath titles.

The weakness area becomes a distinct analyst sheet with a subtle cool background, a clear explanation of estimate and confidence, the existing Football Field visualization, and a direct Drill action. Color remains semantic.

## Drill model

Every normal weakness drill targets 12 questions. The length selector is removed.

Selection order is:

1. unresolved misses, weakest primary concept first and oldest miss second;
2. unseen variants and questions from the weakest attempted concepts;
3. additional eligible questions from unlocked modules when needed to fill the set.

Recently correct questions remain deprioritized. The same question cannot appear twice in one drill. If fewer than 12 eligible questions exist, the interface states the available count rather than presenting a disabled or misleading 12-question promise.

For large queues, each run is the next ranked batch of 12. The page displays the unresolved queue count and makes it clear that completing a run advances through the queue rather than attempting to clear everything at once.

## Drill page

The page is renamed and framed as Drill rather than Weakness review. Its primary sheet shows:

- unresolved question count;
- concepts targeted by the next set;
- the next batch size;
- one primary “Start drill” action.

The mastery overview sits on a quieter supporting surface below. Empty state copy directs a new student to complete a level first.

## Motion and accessibility

- All interactive targets remain at least 44 pixels tall where practical.
- Keyboard selection and Enter flow remain unchanged.
- Focus indicators remain visible.
- Motion respects `prefers-reduced-motion`.
- No state is conveyed by color alone.
- Layout is verified at 390, 768, 1024, and 1440 pixels with no horizontal overflow.

## Testing

Automated tests cover:

- lesson pages no longer expose redundant lead paragraphs;
- every level produces three interview examples;
- question outline labels are not duplicated;
- session drafts serialize, restore, avoid duplicate answer recording, and clear on completion;
- Drill requests a standard 12-question set and fills beyond unresolved misses;
- the navigation includes Learn, Drill, and Pricing without Resume;
- existing curriculum, originality, grading, mastery, entitlement, and review-queue contracts continue to pass.

Browser verification covers lesson reading, lesson-to-quiz transition, exit-and-resume behavior, correct-answer motion, Learn, Drill, Pricing, homepage navigation, and responsive layouts.
