# Curriculum Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Alpha's current uneven question bank with six complete modules, 60 levels, and 600 independently authored technical-interview questions.

**Architecture:** Each module owns ten level files with ten questions each. The first three questions establish mechanics, the middle questions apply them, and the final questions connect concepts through advanced numeric, impact, or grouped model work. Every completed module passes its own arithmetic, originality, and content review before the next module starts.

**Tech Stack:** Typed TypeScript content, the question union in `src/content/types.ts`, curriculum validation through `src/content/validate.ts`, Node tests through `tsx`, and the existing Next.js session player.

**Spec:** `docs/superpowers/specs/2026-08-27-curriculum-rebuild-design.md`

## Global Constraints

- Produce exactly six modules, ten levels per module, and ten questions per level.
- Author every prompt, number, distractor, rebuttal, hint, and explanation independently.
- Use the attached guide only as a topic-coverage reference.
- Never create originality by changing only a number, company name, or noun.
- Add no em dash character to user-visible content.
- Every incorrect choice option must include a specific rebuttal.
- Every question must include a substantive explanation, even though free accounts cannot view it.
- Questions 9 and 10 in each level must be advanced or interview difficulty unless a documented financial prerequisite makes `core` the highest honest rating.
- Numeric and model answers require an independent arithmetic check.
- At least two of the final four questions in every level must be something other than single-choice.
- Every module's final level must contain at least four grouped `model` questions.
- Preserve stable concept ids where the concept meaning has not changed.

---

### Task 1: Accounting, 100 questions

**Files:**
- Create or replace: `src/content/modules/accounting/concepts.ts`
- Create or replace: `src/content/modules/accounting/levels/01-statement-foundations.ts`
- Create or replace: `src/content/modules/accounting/levels/02-accrual-accounting.ts`
- Create or replace: `src/content/modules/accounting/levels/03-working-capital.ts`
- Create or replace: `src/content/modules/accounting/levels/04-non-cash-charges.ts`
- Create or replace: `src/content/modules/accounting/levels/05-ppe-intangibles.ts`
- Create or replace: `src/content/modules/accounting/levels/06-debt-equity.ts`
- Create or replace: `src/content/modules/accounting/levels/07-recognition-judgment.ts`
- Create or replace: `src/content/modules/accounting/levels/08-three-statement-transactions.ts`
- Create or replace: `src/content/modules/accounting/levels/09-complex-linkages.ts`
- Create or replace: `src/content/modules/accounting/levels/10-interview-models.ts`
- Modify: `src/content/modules/accounting/index.ts`
- Create: `src/content/testSupport.ts`
- Test: `src/content/modules/accounting/accounting.test.ts`

**Interfaces:**
- Produces: `accounting` with ten ordered levels and 100 questions.
- Uses: existing accounting concept ids plus new ids for PP&E, recognition judgment, debt, and model reconciliation where required.

- [ ] **Step 1: Add the shared module audit and write the failing shape test**

```ts
export function assertCompleteModule(module: Module, expectedId: ModuleId) {
  assert.equal(module.id, expectedId);
  assert.equal(module.levels.length, 10);
  assert.deepEqual(module.levels.map((level) => level.index), [1,2,3,4,5,6,7,8,9,10]);
  assert.equal(module.levels.every((level) => level.questions.length === 10), true);
  for (const level of module.levels) {
    const finalFour = level.questions.slice(6);
    assert.ok(finalFour.filter((question) => question.kind !== "choice").length >= 2);
  }
  assert.ok(module.levels[9].questions.filter((question) => question.kind === "model").length >= 4);
}

test("Accounting has ten complete levels", () => {
  assertCompleteModule(accounting, "accounting");
});
```

- [ ] **Step 2: Run the test and confirm the current eight-level failure**

Run: `npm test -- src/content/modules/accounting/accounting.test.ts`

Expected: FAIL with current level count 8.

- [ ] **Step 3: Author levels 1 through 5**

Use this progression:

| Level | Early mechanics | Applied middle | Final synthesis |
| --- | --- | --- | --- |
| 1 | Statement purpose and classification | Profit versus cash | Linked statement identification |
| 2 | Accruals, prepaids, deferred revenue | Recognition timing | Accrued revenue and expense cases |
| 3 | Receivables, inventory, payables | Cash conversion effects | Multi-account working-capital cases |
| 4 | D&A, SBC, impairments | Tax shields | Non-cash charge statement links |
| 5 | Capex, depreciation, asset sales | Book value and gains | PP&E and intangible roll-forwards |

Each level contains at least one numeric question and one multi, order, impact, or model question.

- [ ] **Step 4: Run Accounting tests and fix arithmetic**

Run: `npm test -- src/content/modules/accounting/accounting.test.ts`

Expected: still fails only because levels 6 through 10 are not complete. Any answer or identifier error must be fixed now.

- [ ] **Step 5: Author levels 6 through 10**

Use this progression:

| Level | Early mechanics | Applied middle | Final synthesis |
| --- | --- | --- | --- |
| 6 | Debt issuance, interest, dividends, buybacks | Equity account movements | Financing transaction models |
| 7 | Revenue, reserves, write-offs, capitalization | Management judgment | Quality-of-earnings cases |
| 8 | One-event three-statement impacts | Taxes and cash reconciliation | Grouped three-statement models |
| 9 | Multiple simultaneous changes | Deferred tax and acquisition links | Balance-check cases |
| 10 | Compact interview prompts | Full line-item completion | Four or more grouped statement models |

Include the homepage depreciation interaction as an independently authored level question with different figures and a complete three-section model.

- [ ] **Step 6: Run Accounting validation**

Run: `npm test -- src/content/modules/accounting/accounting.test.ts src/content/validate.test.ts`

Expected: PASS for structure, ids, concepts, rebuttals, difficulty, and no em dash.

- [ ] **Step 7: Manually audit calculations**

For every numeric, impact, and model question, recompute the answer from the context without reading the authored explanation. Compare tax effects, cash movement, and balance-sheet equality. Record any corrected question ids in the commit message body.

- [ ] **Step 8: Commit**

```bash
git add src/content/modules/accounting src/content/testSupport.ts
git commit -m "feat: rebuild accounting curriculum"
```

---

### Task 2: Valuation, 100 questions

**Files:**
- Create or replace: `src/content/modules/valuation/concepts.ts`
- Create or replace: `src/content/modules/valuation/levels/01-enterprise-equity-value.ts`
- Create or replace: `src/content/modules/valuation/levels/02-enterprise-value-bridge.ts`
- Create or replace: `src/content/modules/valuation/levels/03-multiple-matching.ts`
- Create or replace: `src/content/modules/valuation/levels/04-diluted-shares.ts`
- Create or replace: `src/content/modules/valuation/levels/05-comparable-companies.ts`
- Create or replace: `src/content/modules/valuation/levels/06-calendarization-ltm.ts`
- Create or replace: `src/content/modules/valuation/levels/07-precedent-transactions.ts`
- Create or replace: `src/content/modules/valuation/levels/08-methodology-selection.ts`
- Create or replace: `src/content/modules/valuation/levels/09-special-situations.ts`
- Create or replace: `src/content/modules/valuation/levels/10-integrated-cases.ts`
- Modify: `src/content/modules/valuation/index.ts`
- Test: `src/content/modules/valuation/valuation.test.ts`

**Interfaces:**
- Produces: `valuation` with ten levels and 100 questions.

- [ ] **Step 1: Write and run the failing ten-level test**

```ts
test("Valuation has ten complete levels", () => {
  assertCompleteModule(valuation, "valuation");
});
```

Run: `npm test -- src/content/modules/valuation/valuation.test.ts`

Expected: FAIL with current level count 8.

- [ ] **Step 2: Author levels 1 through 5**

Cover EV and equity value meaning, the full bridge including debt-like and non-operating items, numerator and denominator consistency, treasury-stock and if-converted methods, peer selection, normalization, and valuation spread interpretation.

Level 5 ends with a grouped comps table that asks the student to select appropriate metrics and derive an implied valuation range.

- [ ] **Step 3: Author levels 6 through 10**

Cover calendarization, LTM construction, transaction premiums, methodology choice, private companies, financial institutions, natural resources, negative EBITDA, sum-of-the-parts, and integrated football-field cases.

The final level contains grouped models for diluted shares, EV bridge, comps valuation, and methodology reconciliation.

- [ ] **Step 4: Validate structure and calculations**

Run: `npm test -- src/content/modules/valuation/valuation.test.ts src/content/validate.test.ts`

Independently recompute every implied share price, enterprise value, equity value, multiple, and diluted share count.

- [ ] **Step 5: Commit**

```bash
git add src/content/modules/valuation
git commit -m "feat: rebuild valuation curriculum"
```

---

### Task 3: DCF, 100 questions

**Files:**
- Create or replace: `src/content/modules/dcf/concepts.ts`
- Create or replace: `src/content/modules/dcf/levels/01-unlevered-fcf.ts`
- Create or replace: `src/content/modules/dcf/levels/02-operating-projections.ts`
- Create or replace: `src/content/modules/dcf/levels/03-capm-wacc.ts`
- Create or replace: `src/content/modules/dcf/levels/04-beta-capital-structure.ts`
- Create or replace: `src/content/modules/dcf/levels/05-terminal-value.ts`
- Create or replace: `src/content/modules/dcf/levels/06-stub-midyear.ts`
- Create or replace: `src/content/modules/dcf/levels/07-sensitivities.ts`
- Create or replace: `src/content/modules/dcf/levels/08-equity-bridge.ts`
- Create or replace: `src/content/modules/dcf/levels/09-special-situations.ts`
- Create or replace: `src/content/modules/dcf/levels/10-integrated-cases.ts`
- Modify: `src/content/modules/dcf/index.ts`
- Test: `src/content/modules/dcf/dcf.test.ts`

**Interfaces:**
- Produces: `dcf` with ten levels and 100 questions.

- [ ] **Step 1: Write and run the failing ten-level test**

```ts
test("DCF has ten complete levels", () => {
  assertCompleteModule(dcf, "dcf");
});
```

Run: `npm test -- src/content/modules/dcf/dcf.test.ts`

Expected: FAIL with current level count 4.

- [ ] **Step 2: Author levels 1 through 5**

Build from UFCF construction through revenue and margin projections, CAPM, WACC, beta unlevering and relevering, capital structure weights, perpetuity growth, and exit multiples. Include calculation chains that force correct cash-flow and discount-rate matching.

- [ ] **Step 3: Author levels 6 through 10**

Cover stub periods, mid-year convention, terminal-value timing, two-way sensitivities, the EV-to-equity bridge, per-share value, private-company WACC, cyclical normalization, financial institutions, and full interview DCF cases.

The final level contains grouped projection, discounting, terminal value, and equity bridge models.

- [ ] **Step 4: Validate and independently recompute**

Run: `npm test -- src/content/modules/dcf/dcf.test.ts src/content/validate.test.ts`

Recompute present values with unrounded intermediate values. Check that percentages are clearly labeled and that terminal growth never exceeds a defensible long-term economic rate in the authored scenario.

- [ ] **Step 5: Commit**

```bash
git add src/content/modules/dcf
git commit -m "feat: rebuild dcf curriculum"
```

---

### Task 4: M&A, 100 questions

**Files:**
- Create or replace: `src/content/modules/ma/concepts.ts`
- Create or replace: `src/content/modules/ma/levels/01-deal-rationale.ts`
- Create or replace: `src/content/modules/ma/levels/02-accretion-dilution.ts`
- Create or replace: `src/content/modules/ma/levels/03-funding-mix.ts`
- Create or replace: `src/content/modules/ma/levels/04-synergies.ts`
- Create or replace: `src/content/modules/ma/levels/05-purchase-price-allocation.ts`
- Create or replace: `src/content/modules/ma/levels/06-goodwill-deferred-tax.ts`
- Create or replace: `src/content/modules/ma/levels/07-transaction-tax-structures.ts`
- Create or replace: `src/content/modules/ma/levels/08-merger-model.ts`
- Create or replace: `src/content/modules/ma/levels/09-advanced-terms.ts`
- Create or replace: `src/content/modules/ma/levels/10-integrated-cases.ts`
- Modify: `src/content/modules/ma/index.ts`
- Test: `src/content/modules/ma/ma.test.ts`

**Interfaces:**
- Produces: `ma` with ten levels and 100 questions.

- [ ] **Step 1: Write and run the failing ten-level test**

```ts
test("M&A has ten complete levels", () => {
  assertCompleteModule(ma, "ma");
});
```

Run: `npm test -- src/content/modules/ma/ma.test.ts`

Expected: FAIL with current level count 4.

- [ ] **Step 2: Author levels 1 through 5**

Cover strategic rationale, purchase premiums, all-stock shortcut logic, full accretion and dilution math, cash and debt opportunity cost, cost and revenue synergies, purchase price allocation, asset write-ups, and identifiable intangibles.

- [ ] **Step 3: Author levels 6 through 10**

Cover goodwill, deferred taxes, stock versus asset transactions in general financial terms, tax consequences, merger-model construction, exchange ratios, earnouts, break-even synergies, contribution analysis, transaction fees, and integrated acquisition cases.

Do not name a jurisdiction-specific tax election. Teach the transferable economic distinction instead.

- [ ] **Step 4: Validate and independently recompute**

Run: `npm test -- src/content/modules/ma/ma.test.ts src/content/validate.test.ts`

Recompute share issuance, after-tax financing costs, synergies, incremental D&A and amortization, pro forma net income, pro forma share count, EPS, goodwill, and deferred-tax effects.

- [ ] **Step 5: Commit**

```bash
git add src/content/modules/ma
git commit -m "feat: rebuild m-and-a curriculum"
```

---

### Task 5: LBO, 100 questions

**Files:**
- Create or replace: `src/content/modules/lbo/concepts.ts`
- Create or replace: `src/content/modules/lbo/levels/01-candidates-leverage.ts`
- Create or replace: `src/content/modules/lbo/levels/02-sources-uses.ts`
- Create or replace: `src/content/modules/lbo/levels/03-debt-tranches.ts`
- Create or replace: `src/content/modules/lbo/levels/04-cash-sweep-revolver.ts`
- Create or replace: `src/content/modules/lbo/levels/05-operating-projections.ts`
- Create or replace: `src/content/modules/lbo/levels/06-moic-irr.ts`
- Create or replace: `src/content/modules/lbo/levels/07-value-creation.ts`
- Create or replace: `src/content/modules/lbo/levels/08-recaps-rollover.ts`
- Create or replace: `src/content/modules/lbo/levels/09-covenants-downside.ts`
- Create or replace: `src/content/modules/lbo/levels/10-paper-lbo.ts`
- Modify: `src/content/modules/lbo/index.ts`
- Test: `src/content/modules/lbo/lbo.test.ts`

**Interfaces:**
- Produces: `lbo` with ten levels and 100 questions.

- [ ] **Step 1: Write and run the failing ten-level test**

```ts
test("LBO has ten complete levels", () => {
  assertCompleteModule(lbo, "lbo");
});
```

Run: `npm test -- src/content/modules/lbo/lbo.test.ts`

Expected: FAIL with current level count 4.

- [ ] **Step 2: Author levels 1 through 5**

Cover candidate quality, leverage mechanics, sources and uses, debt sizing, sponsor equity as the plug, debt seniority, cash versus PIK interest, mandatory amortization, cash sweeps, revolver draws, and operating cash flow available for debt repayment.

- [ ] **Step 3: Author levels 6 through 10**

Cover MoIC, IRR, hold periods, EBITDA growth, deleveraging, multiple movement, dividend recaps, management rollover, option pools, covenants, downside cases, and full paper-LBO interviews.

The final level contains grouped sources and uses, debt schedule, exit bridge, and returns models.

- [ ] **Step 4: Validate and independently recompute**

Run: `npm test -- src/content/modules/lbo/lbo.test.ts src/content/validate.test.ts`

Recompute debt balances, interest, cash sweep, revolver use, exit equity value, MoIC, and IRR. Verify that every sources-and-uses model balances.

- [ ] **Step 5: Commit**

```bash
git add src/content/modules/lbo
git commit -m "feat: rebuild lbo curriculum"
```

---

### Task 6: Restructuring, 100 questions

**Files:**
- Create or replace: `src/content/modules/restructuring/concepts.ts`
- Create: `src/content/modules/restructuring/levels/01-diagnosing-distress.ts`
- Create: `src/content/modules/restructuring/levels/02-capital-structure-seniority.ts`
- Create: `src/content/modules/restructuring/levels/03-liquidity-runway.ts`
- Create: `src/content/modules/restructuring/levels/04-credit-recovery-metrics.ts`
- Create: `src/content/modules/restructuring/levels/05-debt-pricing-returns.ts`
- Create: `src/content/modules/restructuring/levels/06-restructuring-alternatives.ts`
- Create: `src/content/modules/restructuring/levels/07-creditor-negotiations.ts`
- Create: `src/content/modules/restructuring/levels/08-rescue-financing-cash-flow.ts`
- Create: `src/content/modules/restructuring/levels/09-distressed-valuation.ts`
- Create: `src/content/modules/restructuring/levels/10-integrated-cases.ts`
- Modify: `src/content/modules/restructuring/index.ts`
- Modify: `src/content/index.ts`
- Modify: `src/lib/plan.ts`
- Test: `src/content/modules/restructuring/restructuring.test.ts`

**Interfaces:**
- Produces: `restructuring` with ten levels and 100 questions, appended after LBO.

- [ ] **Step 1: Write and run the failing module test**

```ts
test("Restructuring is the sixth complete module", () => {
  assertCompleteModule(restructuring, "restructuring");
  assert.equal(MODULES.at(-1)?.id, "restructuring");
});
```

Run: `npm test -- src/content/modules/restructuring/restructuring.test.ts`

Expected: FAIL until the module is assembled and indexed.

- [ ] **Step 2: Author levels 1 through 5**

Cover operational versus financial distress, liquidity warning signs, debt seniority, collateral, structural and contractual subordination, liquidity runway, leverage and coverage ratios, recovery waterfalls, bond pricing, yield, and expected returns.

- [ ] **Step 3: Author levels 6 through 10**

Cover amendments, extensions, exchanges, asset sales, new money, creditor incentives, court-supervised versus out-of-court processes without statutory chapter labels, rescue financing, 13-week cash flow construction, distressed enterprise value, recovery by class, and integrated creditor cases.

The final level contains grouped liquidity, recovery waterfall, rescue financing, and distressed valuation models.

- [ ] **Step 4: Validate and independently recompute**

Run: `npm test -- src/content/modules/restructuring/restructuring.test.ts src/content/validate.test.ts`

Recompute liquidity runway, coverage, yield, enterprise value, collateral coverage, class recovery, and post-restructuring leverage.

- [ ] **Step 5: Verify entitlement copy**

Update pricing feature lists so paid access names Restructuring. Confirm Accounting remains the only free module and every visible Pro label still has a lock.

- [ ] **Step 6: Commit**

```bash
git add src/content/modules/restructuring src/content/index.ts src/lib/plan.ts
git commit -m "feat: add restructuring curriculum"
```

---

### Task 7: Full curriculum, originality, and browser verification

**Files:**
- Create: `scripts/reference-overlap.ts`
- Create: `src/content/curriculum.test.ts`
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`
- Modify only content files that fail review.

**Interfaces:**
- Produces: strict six-module validation and a local overlap report against an explicitly supplied DOCX path.

- [ ] **Step 1: Add the full-curriculum test**

```ts
test("the production curriculum is complete and valid", () => {
  assert.equal(MODULES.length, 6);
  assert.equal(ALL_LEVELS.length, 60);
  assert.equal(ALL_QUESTIONS.length, 600);
  assert.deepEqual(validateCurriculum(curriculum, { expectedModules: 6 }), []);
});
```

- [ ] **Step 2: Implement the external reference-overlap checker**

The script accepts one DOCX path, extracts `word/document.xml` through the system `unzip` command, normalizes text, and compares reference eight-word windows against normalized Alpha prompts and explanations. It prints question id, field, and matching phrase for every hit and exits 1 when any hit remains.

```ts
const referencePath = process.argv[2];
if (!referencePath) throw new Error("Usage: tsx scripts/reference-overlap.ts PATH_TO_REFERENCE_DOCX");

const referenceText = extractDocxText(referencePath);
const referenceWindows = ngrams(normalize(referenceText), 8);
const matches = findQuestionOverlap(ALL_QUESTIONS, referenceWindows);
for (const match of matches) console.error(`${match.questionId}\t${match.field}\t${match.phrase}`);
process.exitCode = matches.length > 0 ? 1 : 0;
```

Do not copy the DOCX, extracted text, or matching source passages into the repository.

- [ ] **Step 3: Run all automated checks**

Run: `npm test`

Run: `npm run build`

Expected: 600 questions, 60 levels, 6 modules, zero validation issues, zero test failures, and successful production build.

- [ ] **Step 4: Run the external overlap audit**

Run:

```bash
./node_modules/.bin/tsx scripts/reference-overlap.ts /Users/virenmehta/Downloads/400-Question-IB-Bible.docx
```

Expected: exit 0. Rewrite every flagged Alpha field rather than changing the overlap threshold.

- [ ] **Step 5: Browser-test representative levels**

At minimum, complete:

- Accounting level 1, choice and first-run flow
- Accounting level 10, grouped three-statement model
- Valuation level 10, grouped valuation model
- DCF level 10, integrated DCF model
- M&A level 10, integrated acquisition model
- LBO level 10, paper-LBO model
- Restructuring level 10, recovery and liquidity model
- One weakness-review session that serves a different question from the missed source

Check 390, 768, 1024, and 1440 pixel widths. Confirm no horizontal scrolling, the bottom action bar does not obscure inputs, all Pro labels have locks, and reduced motion leaves content visible.

- [ ] **Step 6: Update repository documentation**

Replace all old counts and module descriptions with the real final curriculum. Document the model schema, v2 progress key, Restructuring module, alternate review selection, and validation commands.

- [ ] **Step 7: Final verification commit**

```bash
git add scripts/reference-overlap.ts src/content/curriculum.test.ts AGENTS.md CLAUDE.md src/content
git commit -m "test: verify complete interview curriculum"
```
