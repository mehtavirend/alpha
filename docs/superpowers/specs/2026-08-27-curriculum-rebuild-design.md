# Alpha curriculum rebuild design

Date: 2026-08-27

## Objective

Rebuild Alpha into a complete investment-banking technical interview curriculum with six modules, ten levels per module, and ten questions per level. The resulting 600-question core must progress deliberately from recall to interview-level synthesis, support sophisticated workbook-style questions, preserve the adaptive weakness loop, and remain independently authored.

The attached 400-question guide is a topic-coverage reference only. Alpha will not reproduce, lightly paraphrase, or numerically reskin its questions or answers.

## Product boundary

The curriculum remains focused on finance technicals. Behavioral questions, brain teasers, resume walkthroughs, and general recruiting advice are outside this rebuild because they would dilute the product's central promise.

The six modules are:

1. Accounting
2. Valuation
3. DCF
4. M&A
5. LBO
6. Restructuring

Accounting remains available on the free plan. Every other module requires Pro. Detailed explanations, misconception analysis, and hints require Pro in every module, including Accounting.

## Curriculum architecture

Each module contains exactly ten levels. Each level contains exactly ten questions. Question difficulty rises within each level and across the full module.

Within a level:

1. Questions 1 to 3 establish the mechanism.
2. Questions 4 to 6 apply the mechanism through calculations or judgment.
3. Questions 7 and 8 connect multiple concepts.
4. Questions 9 and 10 simulate interview-level cases.

The exact question-kind sequence may vary when a topic demands it, but cognitive load must not fall sharply near the end of a level. Later levels may assume concepts taught earlier in the module.

### Accounting

1. Statement foundations
2. Accrual accounting
3. Working capital
4. Non-cash charges
5. PP&E and intangibles
6. Debt and equity accounts
7. Revenue and expense recognition
8. Three-statement transactions
9. Complex statement linkages
10. Interview-grade statement models

### Valuation

1. Enterprise value versus equity value
2. The enterprise value bridge
3. Matching multiples and metrics
4. Diluted shares
5. Comparable companies
6. Calendarization and LTM metrics
7. Precedent transactions
8. Choosing valuation methodologies
9. Special industries and unprofitable companies
10. Integrated valuation cases

### DCF

1. Unlevered free cash flow
2. Operating projections
3. CAPM and WACC
4. Beta and capital structure
5. Terminal value
6. Stub periods and mid-year convention
7. Sensitivity analysis
8. Enterprise-to-equity bridge
9. Private, cyclical, and financial companies
10. Full interview DCF cases

### M&A

1. Deal rationale
2. Accretion and dilution
3. Cash, stock, and debt funding
4. Synergies
5. Purchase price allocation
6. Goodwill and deferred taxes
7. Transaction and tax structures
8. Merger-model construction
9. Earnouts, exchange ratios, and break-even analysis
10. Integrated acquisition cases

### LBO

1. LBO candidates and leverage
2. Sources and uses
3. Debt tranches
4. Cash sweeps and revolvers
5. Operating projections
6. MoIC and IRR
7. Value-creation drivers
8. Dividend recaps and management rollover
9. Covenants and downside cases
10. Full paper-LBO cases

### Restructuring

1. Diagnosing distress
2. Capital structure and seniority
3. Liquidity and runway
4. Credit and recovery metrics
5. Debt pricing and returns
6. Restructuring alternatives
7. Formal restructurings and creditor negotiations
8. Rescue financing and short-term cash flow
9. Distressed valuation
10. Integrated creditor and restructuring cases

No restructuring level will be named after a specific statutory chapter. The content should teach transferable financial mechanics and negotiation incentives rather than mirror a particular guide's labels.

## Content organization

The current single-file module format will become unwieldy at 100 questions per module. Each module will move to a directory while preserving the public import path:

```text
src/content/modules/
  accounting/
    index.ts
    concepts.ts
    levels/
      01-statement-foundations.ts
      ...
      10-interview-statement-models.ts
  valuation/
  dcf/
  ma/
  lbo/
  restructuring/
```

Each level file owns its ten questions. A module index assembles its concepts and levels. `src/content/index.ts` remains the single curriculum index used by the application.

Concept identifiers remain stable where the underlying concept is unchanged. New concepts receive module-prefixed identifiers. Question identifiers use the module, level, and position, for example `acc-03-q07`.

## Question model

The existing `choice`, `multi`, `numeric`, `order`, and `impact` kinds remain. A new `model` kind supports grouped workbook-style questions.

```ts
interface ModelQuestion extends QuestionBase {
  kind: "model";
  unit?: string;
  sections: Array<{
    id: string;
    title: string;
    note?: string;
    lines: Array<{
      id: string;
      label: string;
      response: "direction" | "delta" | "value";
      answer: number;
      tolerance?: number;
      unit?: string;
    }>;
  }>;
}
```

The `direction` response accepts increase, no change, or decrease. The `delta` response requires both direction and magnitude. The `value` response accepts a signed numeric answer.

Model questions can render sections such as:

- Income Statement
- Cash Flow Statement
- Balance Sheet
- Sources and Uses
- Debt Schedule
- Accretion and Dilution
- DCF
- LBO Returns

On wide screens, related sections may sit beside one another like workbook panels. On narrow screens, sections stack without horizontal scrolling. Each section keeps its own header, line-item rules, input controls, and grading state.

The session card widens for model questions while retaining the existing roster and bottom action bar. Grading remains all-or-nothing at the question level, while `parts` identifies the exact lines that were correct or wrong.

## Explanation entitlement and Pro treatment

The explanation payload remains part of each authored question, but free accounts do not receive it in the session interface. They see correctness and the selected-answer state, followed by a locked explanation panel.

A shared `ProMark` component will render the lock glyph and the word `Pro` together. Every visible use of `Pro` must use this component or place the same lock glyph directly beside the label. This includes:

- Locked-module badges
- Unlock buttons
- Explanation panels
- Pricing headings and plan labels
- Pro status messages
- Any inline Pro feature label

Page metadata is not visible interface content and does not require an icon.

The existing local `Lock` SVG remains the icon source so the product does not add a component library solely for one glyph. Decorative lock icons beside visible text use `aria-hidden`.

## Weakness review behavior

A missed level question creates or updates a review item tied to the original question and its concepts. The permanent level result continues to use only the first attempt.

Each review item stores:

```ts
interface ReviewItem {
  sourceQuestionId: string;
  levelId: string;
  conceptIds: string[];
  firstMissedAt: number;
  lastMissedAt: number;
  missCount: number;
  attemptedVariantIds: string[];
}
```

When building a review session, Alpha selects questions in this order:

1. A different authored question with the same primary concept
2. A question at the same or slightly higher difficulty
3. A question not recently answered correctly
4. A question not already used for this review item
5. The original question only when suitable alternatives are exhausted

Calculation follow-ups use independently authored figures and assumptions. The system does not perform blind numeric substitution inside prose. This prevents broken arithmetic, unnatural scenarios, and repetitive practice.

A correct review answer resolves the source review item. A wrong review answer increments its miss count and records the attempted variant. It does not create an expanding chain of duplicate review items. Mastery still updates for every concept attached to the review question.

Repeated misses should increase synthesis rather than merely increase numbers. For example, a missed depreciation calculation may first receive another depreciation case, then a complete three-statement model if the focused follow-up is also missed.

## Adaptive model

The existing per-concept mastery estimate remains the recommendation signal. The rebuild does not replace the exponential update, difficulty weighting, confidence calculation, or read-time decay.

The curriculum expansion changes the evidence available to the model:

- More questions per concept reduce overreaction to one result.
- Later questions carry higher difficulty weights.
- Grouped model questions can update several linked concepts at once.
- Review selection draws from a substantially larger pool before repeating material.

The recommender remains entitlement-aware and must never recommend a locked module.

## Progress compatibility

The curriculum changes level meanings, question identifiers, and review behavior. Existing completion records cannot safely unlock the rebuilt path.

The persisted store key will move from `alpha-progress-v1` to `alpha-progress-v2`. This intentionally starts local practice history fresh for the new curriculum. Authentication cookies and account access are unaffected.

This is acceptable before public launch and is safer than attaching old completion records to materially different levels. The version change must be called out in the repository documentation.

## Copyright-safe authoring rules

The reference guide is used only to identify broad topic coverage. It is not committed to the repository and is never used as runtime content.

Every Alpha question must have:

- An independently written prompt
- Original numbers and assumptions
- Original distractors
- Original rebuttals
- An original explanation organized around the tested mechanism
- A context appropriate to modern investment-banking interviews

Changing a number or swapping a company name is not sufficient originality.

Before completion, a local one-time overlap audit will compare Alpha prompts and explanations with the reference document using normalized phrase windows. The audit source remains outside the repository. Any suspicious overlap is manually rewritten. The repository validator separately checks duplication within Alpha.

## Content validation

`src/content/validate.ts` will provide a deterministic curriculum audit, covered by tests. It must reject:

- A module with anything other than ten levels
- A level with anything other than ten questions
- Duplicate module, concept, level, question, section, or line identifiers
- References to missing concepts
- Empty prompts, options, answers, explanations, or model sections
- Choice questions without exactly one valid answer
- Multi-select questions with missing answer identifiers
- Numeric or model questions with invalid tolerances
- Model questions with duplicate line identifiers
- Missing rebuttals on incorrect choice options
- Difficulty that falls sharply at the end of a level
- Duplicate normalized prompts
- Em dash characters in any user-visible content

The validator runs in the automated test suite. The production build remains the full TypeScript integrity check.

## Homepage spacing correction

The weakness section will stop stretching three left-column text blocks across the full height of the right-hand cards. The left copy returns to a normal vertical rhythm and is centered as one coherent block against the combined visual. No filler paragraph will be added solely to occupy space.

The two right-hand cards remain one reveal unit, so they enter at the same time. Their reduced internal padding remains.

## Verification

Each module is complete only when:

1. It contains ten levels and 100 questions.
2. Its difficulty curve passes the validator.
3. Every prompt, answer, calculation, rebuttal, and explanation has been manually reviewed.
4. Numeric and model answers have independent arithmetic checks.
5. The curriculum test suite passes.
6. The production build passes.
7. Representative choice, numeric, order, impact, and model questions are completed in the browser.
8. The session and grouped model layouts are checked at 390, 768, 1024, and 1440 pixels without horizontal scrolling.
9. Reduced-motion behavior leaves all content visible.
10. The external overlap audit reports no suspicious reference-guide matches.

## Implementation sequence

1. Add validation and tests before expanding content.
2. Add `ProMark`, apply lock treatment, and correct homepage spacing.
3. Add the `model` schema, grading, answer state, grouped input, and responsive session width.
4. Upgrade the review-item structure and alternate-question selector with migration tests.
5. Split module files into directories.
6. Build Accounting and verify the complete level flow.
7. Build Valuation.
8. Build DCF.
9. Build M&A.
10. Build LBO.
11. Add Restructuring and its entitlement treatment.
12. Run full content, arithmetic, copyright-overlap, build, and browser verification.

The implementation should preserve unrelated worktree changes and avoid broad refactors outside the content, session, review, entitlement, and affected marketing surfaces.
