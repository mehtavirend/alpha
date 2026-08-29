# Professional visual lessons

## Objective

Redesign every level lesson into a clear, professional teaching article that is easier to scan, easier to understand, and visually specific to the finance concept being taught. The lesson must feel like rigorous interview preparation, not a generic dashboard or a child-focused course.

## Experience structure

Every level has exactly three stages in the persistent level rail:

1. Fundamental concepts
2. Interview applications
3. Quiz

The optional Interview Lens stage is removed from the schema, renderer, navigation, tests, and authored lesson output. Relevant interview guidance from that material may be folded into Interview applications where it improves the lesson.

The lesson and quiz continue to render inside the same `LevelShell`. Moving between stages does not navigate to a different page or replace the rail.

## Article direction

The article uses a quiet white reading surface with a narrower measure, generous vertical rhythm, and black text. The current repeated horizontal rules are replaced by meaningful grouping:

- A compact introduction establishes the lesson objective.
- Each concept becomes a distinct teaching section with a heading, definition, explanation, and visual.
- Small background shifts and whitespace separate sections.
- Rules appear only when they communicate a real boundary.
- Serif remains reserved for major headings. IBM Plex Sans carries the teaching prose, and IBM Plex Mono carries formulas, values, and labels.

All lesson prose uses `--ink` for primary text. Muted colors are reserved for captions and secondary labels, not the instructional body.

## Fundamental concepts

The page begins with a high-level overview written for someone encountering the topic for the first time. It explains what the lesson covers, why the concepts fit together, and what the student should understand before proceeding.

Each concept section contains:

- Concept name
- Complete definition
- Plain-language explanation of how it works
- Interview relevance
- Common mistake or distinction
- One customized visual

Definitions remain available from the first inline glossary occurrence, but the concept section also states the definition directly. Glossary terms are annotated only on their first natural occurrence in each page.

## Concept visuals

Visuals are original HTML and SVG diagrams generated from typed content metadata. No third-party images are required, which avoids licensing issues and produces a coherent visual language.

The visual schema supports multiple finance-specific forms:

- `equation`: accounting identities, valuation formulas, free cash flow bridges
- `bridge`: Enterprise Value to Equity Value, EBITDA to cash flow, purchase price to goodwill
- `waterfall`: creditor recoveries, sources and uses, cash allocation
- `timeline`: accrual timing, debt maturities, forecast and terminal value
- `stack`: capital structure, seniority, transaction consideration
- `comparison`: book versus tax, cash versus stock, MoIC versus IRR
- `flow`: statement linkages, merger model sequence, restructuring process
- `table`: compact worked relationships where rows and columns explain the concept better than a diagram

Every production concept receives a visual specification. A visual includes a title, accessible summary, labels, and values or relationships. Color follows Alpha semantics: navy for structure, blue for inputs, green for linked outputs, red for warnings, and brass for returns or earned value.

Visuals reflow vertically on small screens and never require horizontal scrolling. Every visual has a text summary for screen readers.

## Interview applications

The second page teaches how the level's concepts appear in an interview. It contains:

- A short framing paragraph
- One level-specific scenario or practical setup that does not reveal a quiz answer
- A customized application visual selected from the same visual system
- A numbered answer method
- A concise section on what the interviewer is testing and the mistake to avoid

The current repeated three-box arrow treatment is removed. Each level uses a visual structure that matches its mechanics.

## Navigation behavior

The lesson action labels are explicit:

- Fundamental concepts: `Next: Interview applications`
- Interview applications: `Start quiz`

Changing stages scrolls the article region to its top after the new content mounts and moves programmatic focus to the new stage heading. This gives keyboard and screen-reader users the same clear reset as pointer users.

The URL gains `?phase=questions` when the quiz begins, preserving refresh behavior. Lesson stage changes do not create new routes.

## Quiz success motion

A correct answer triggers one restrained 450 millisecond confirmation sequence:

- The check icon draws in.
- A soft green edge highlight travels across the feedback sheet.
- The result text settles upward by a few pixels.

There is no confetti, particle burst, screen shake, or sound. Incorrect feedback keeps the current direct treatment. `prefers-reduced-motion` disables the movement while preserving the state change.

## Code boundaries

- `src/content/teaching.ts`: extend concept teaching with typed visual specifications.
- `src/content/lessons.ts`: produce exactly two lesson pages and attach the correct concept and application visuals.
- `src/content/levelGuides.ts`: retain level-specific teaching and diagrams, but fold Interview Lens guidance into Interview applications rather than rendering a third page.
- `src/components/session/LessonReader.tsx`: render the new article hierarchy and visual components.
- `src/components/session/LessonVisual.tsx`: render the typed visual variants with accessible summaries.
- `src/components/session/LevelShell.tsx`: reduce the stage union to fundamentals, applications, and quiz.
- `src/components/session/SessionPlayer.tsx`: update labels, stage transition scrolling and focus, and success motion.
- Lesson, teaching, and browser tests: enforce two pages, complete visuals, correct stage labels, scroll behavior, responsiveness, and no em dashes.

## Acceptance criteria

- Every level has exactly two teaching pages followed by the quiz.
- No Interview Lens stage is visible or produced.
- Every concept used by a level has a customized visual specification.
- Fundamental concepts and Interview applications do not reuse one generic diagram layout.
- Instructional text renders black with accessible contrast.
- Section changes begin at the top and focus the new heading.
- Quiz start preserves the rail and adds `?phase=questions`.
- Correct-answer motion is professional and reduced-motion safe.
- No horizontal overflow at 390, 768, 1024, or 1440 pixels.
- Tests, ESLint, production build, and browser verification pass.
- No em dashes appear in authored application copy or documentation.
