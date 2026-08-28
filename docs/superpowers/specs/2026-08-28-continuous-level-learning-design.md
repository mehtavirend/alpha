# Continuous Level Learning Design

## Goal

Turn every level into one continuous learning experience with two substantive teaching chapters followed by the quiz, while preserving the same header, stage rail, and spatial context throughout the flow.

## Product intent

Alpha should teach a candidate before it tests them. The lesson must explain each concept with enough precision that a student who is new to the topic can understand the mechanics, recognize how the concept appears in an interview, and apply it in the quiz. The experience should remain professional and restrained. It should feel like structured finance preparation, not a generic course platform.

## Information architecture

Each level has three ordered stages:

1. Fundamental concepts
2. Interview applications
3. Quiz

The level header and left rail remain mounted for all three stages. Advancing between stages replaces only the main content and bottom controls. Starting the quiz must not navigate to a visually separate page or replace the level shell.

Before the quiz begins, its question rows are visible under stage three with lock icons. During the quiz, the same rows show current, unanswered, correct, and incorrect states. Completed lesson stages remain visibly complete.

The URL may record the current stage for refresh and direct-entry behavior, but stage changes use client state and history replacement rather than route navigation.

## Lesson content model

Short curriculum blurbs remain suitable for module cards and summaries. They must not be used as lesson definitions.

Every curriculum concept receives a dedicated teaching entry keyed by its stable concept id. Each entry contains:

- A two or three sentence definition written in complete sentences
- A plain-language explanation of what the concept represents
- The mechanics that cause it to change
- Where it appears in a financial statement, valuation, or model
- A common interview mistake or point of confusion
- Optional visual structure when a relationship is materially clearer as a diagram

Fundamental concepts assembles the teaching entries needed by the current level in a deliberate order. It must read as a coherent lesson rather than a collection of copied answer explanations.

Interview applications explains how the level's concepts are tested, the order in which a candidate should reason through them, and the checks that make an answer defensible. It may include a precise finance diagram and a response framework. It must not contain worked quiz questions or reveal quiz answers.

## Definitions

A defined term is bold and underlined only on its first body-text occurrence in each chapter. The chapter heading and concept section headings are not interactive definitions. Repeated occurrences render as ordinary prose.

The first-occurrence rule is deterministic and derived before rendering. It does not mutate state during render. Hover, keyboard focus, and tap reveal the full definition. The tooltip remains accessible through `aria-describedby`, has a visible focus state, and does not rely on hover alone.

The rule resets for each chapter so a student who opens Interview applications directly can still access each relevant definition once.

## Lesson presentation

The main article begins with one large chapter heading. Remove the small repeated chapter label and the numeric stage counter from the article header. The persistent rail already provides stage context.

Long-form copy uses the existing Pitchbook typography and color tokens. Body measure stays near 65 to 75 characters. Section rules organize the lesson without turning each concept into a card. Diagrams use the established blue-input, green-link, red-flag convention and only appear when they clarify a real financial relationship.

## Persistent level shell

`LevelExperience` owns the stage and session transition. A shared level shell owns:

- Breadcrumb header
- Level title and three-stage rail
- Main content region
- Bottom action area

Lesson chapters render as article content inside the shell. The level quiz renders the existing question interaction inside the same shell. Review drills continue using the standalone session player because they do not have lesson stages.

The shared quiz rail preserves the question order and uses the same answer outcomes as the session player. The shell must remain responsive: a desktop rail at 1024 pixels and above, a compact stage header below that breakpoint, and no horizontal scrolling at 390, 768, 1024, or 1440 pixels.

## Temporary review access

Pricing plan clicks provide temporary local review access without modifying authentication JWTs or the real account plan.

A server endpoint sets an HTTP-only, same-site review cookie. The endpoint is enabled automatically in development and disabled in production unless `REVIEW_UNLOCK_ENABLED=true` is explicitly configured. The server session route and root plan provider both read the same override, so server guards and client presentation remain consistent.

When a signed-in reviewer selects any pricing plan, the endpoint sets the cookie and sends them to Learn with every module unlocked. Signed-out users still enter the sign-in flow. Production checkout behavior remains unchanged unless review access is explicitly enabled.

## Testing

Content validation must prove:

- Every production concept has a teaching entry
- Every definition contains at least two complete sentences
- Teaching copy is substantive and contains no em dashes
- Lesson chapters contain no worked quiz-question blocks
- Every level resolves all of its concept teaching entries

Pure tokenizer tests must prove:

- Only the first occurrence of a term in a chapter is marked as defined
- Matching is case-insensitive and prefers longer overlapping terms
- The seen-term set resets between chapters

Entitlement tests must prove:

- Review access can elevate Free to Pro when enabled
- Review access is ignored when disabled
- Normal Pro accounts remain Pro without the override

Browser verification must cover:

- Fundamental concepts to Interview applications to Quiz without a shell replacement
- Persistent rail and question-state changes during the quiz
- Keyboard and pointer access to one definition per term
- Any pricing plan unlocking every module in local review mode
- Desktop and mobile layouts with no horizontal overflow

## Constraints

- No em dashes in user-visible copy, comments, tests, or documentation
- No new component library or animation dependency
- Preserve existing question grading, mastery, progress, and review-queue behavior
- Preserve the server-side entitlement guard
- Do not expose review access in production by default
- Use only existing design tokens and type roles
