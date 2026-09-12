import type {
  ChoiceOption,
  ChoiceQuestion,
  Difficulty,
  ImpactQuestion,
  ModelQuestion,
  ModelSection,
  MultiQuestion,
  NumericQuestion,
  OrderQuestion,
  Module,
} from "../../types";

type WrongOption = [text: string, rebuttal: string];
type ImpactLine = [id: string, label: string, answer: number, tolerance?: number];

function choice(
  id: string, concepts: string[], difficulty: Difficulty, prompt: string,
  answer: string, wrong: WrongOption[], explanation: string, context?: string,
): ChoiceQuestion {
  const options: ChoiceOption[] = [
    { id: "a", text: answer },
    ...wrong.map(([text, rebuttal], index) => ({ id: String.fromCharCode(98 + index), text, rebuttal })),
  ];
  return { id, kind: "choice", concepts, difficulty, prompt, options, answerId: "a", explanation, ...(context ? { context } : {}) };
}

function multi(
  id: string, concepts: string[], difficulty: Difficulty, prompt: string,
  correct: string[], wrong: WrongOption[], explanation: string, context?: string,
): MultiQuestion {
  const correctOptions = correct.map((text, index) => ({ id: String.fromCharCode(97 + index), text }));
  const wrongOptions = wrong.map(([text, rebuttal], index) => ({ id: String.fromCharCode(97 + correct.length + index), text, rebuttal }));
  return {
    id, kind: "multi", concepts, difficulty, prompt,
    options: [...correctOptions, ...wrongOptions], answerIds: correctOptions.map((option) => option.id),
    explanation, ...(context ? { context } : {}),
  };
}

function numeric(
  id: string, concepts: string[], difficulty: Difficulty, context: string,
  prompt: string, answer: number, unit: string, explanation: string, tolerance?: number,
): NumericQuestion {
  return { id, kind: "numeric", concepts, difficulty, context, prompt, answer, unit, explanation, ...(tolerance === undefined ? {} : { tolerance }) };
}

function order(
  id: string, concepts: string[], difficulty: Difficulty, prompt: string,
  steps: string[], explanation: string,
): OrderQuestion {
  return { id, kind: "order", concepts, difficulty, prompt, steps: steps.map((text, index) => ({ id: `s${index + 1}`, text })), explanation };
}

function impact(
  id: string, concepts: string[], difficulty: Difficulty, context: string,
  prompt: string, lines: ImpactLine[], explanation: string, unit?: string,
): ImpactQuestion {
  return {
    id, kind: "impact", mode: "value", concepts, difficulty, context, prompt,
    lines: lines.map(([lineId, label, answer, tolerance]) => ({ id: lineId, label, answer, ...(tolerance === undefined ? {} : { tolerance }) })),
    explanation, ...(unit ? { unit } : {}),
  };
}

function model(
  id: string, concepts: string[], difficulty: Difficulty, context: string,
  prompt: string, sections: ModelSection[], explanation: string, unit = "$m",
): ModelQuestion {
  return { id, kind: "model", concepts, difficulty, context, prompt, sections, explanation, unit };
}

export const lbo: Module = {
  id: "lbo",
  name: "LBO",
  tagline: "Sources and uses, debt schedules, cash sweeps, exit assumptions, MoIC, and IRR",
  description: "Covers sources and uses, debt capacity and schedules, operating cases, cash sweeps, covenants, exit assumptions, MoIC, IRR, and downside analysis.",
  accent: "#f472b6",
  icon: "◑",
  concepts: [
    { id: "lbo-mechanics", moduleId: "lbo", name: "LBO mechanics", blurb: "The transaction logic from entry valuation through sponsor exit." },
    { id: "lbo-candidates", moduleId: "lbo", name: "LBO candidates", blurb: "Business qualities that support leverage and credible underwriting." },
    { id: "lbo-sources-uses", moduleId: "lbo", name: "Sources and uses", blurb: "Purchase funding, transaction uses, and the sponsor equity plug." },
    { id: "lbo-debt", moduleId: "lbo", name: "Debt structure", blurb: "Capital stack seniority, pricing, amortization, and cash sweeps." },
    { id: "lbo-operating-model", moduleId: "lbo", name: "Operating model", blurb: "EBITDA, free cash flow, and the forecast that supports debt service." },
    { id: "lbo-returns", moduleId: "lbo", name: "Sponsor returns", blurb: "MoIC, IRR, exit equity value, and hold-period effects." },
    { id: "lbo-drivers", moduleId: "lbo", name: "Value creation", blurb: "EBITDA growth, deleveraging, and changes in valuation multiples." },
    { id: "lbo-covenants", moduleId: "lbo", name: "Credit protection", blurb: "Coverage, leverage, liquidity, covenants, and lender downside." },
    { id: "lbo-sensitivities", moduleId: "lbo", name: "Returns sensitivities", blurb: "How entry, exit, operations, rates, and timing change returns." },
    { id: "lbo-sponsor-actions", moduleId: "lbo", name: "Sponsor actions", blurb: "Recapitalizations, rollovers, add-ons, and other equity decisions." },
  ],
  levels: [
    {
      id: "lbo-1", moduleId: "lbo", index: 1, title: "LBO foundations",
      summary: "Understand the transaction, the role of leverage, and the profile of a financeable company.", difficulty: "fundamentals",
      questions: [
        choice("lbo-1-q1", ["lbo-mechanics"], "fundamentals", "What does a sponsor acquire in a standard leveraged buyout?", "Control of a company, funded with sponsor equity and debt that the acquired business must support", [
          ["Only a minority share position with no influence over operations", "A conventional LBO is a control transaction, even when management retains or rolls a minority stake."],
          ["A portfolio of loans that remains separate from the operating company", "The debt finances an operating-company acquisition. The sponsor is buying equity control, not a loan portfolio."],
          ["The seller's cash balance without assuming the rest of the business", "Cash may affect net debt at closing, but the acquired asset is the whole enterprise rather than one balance-sheet account."],
        ], "An LBO is a control acquisition financed with a mix of debt and sponsor equity. The target's future cash flow must pay interest and reduce debt, while the sponsor owns the residual equity value at exit."),
        choice("lbo-1-q2", ["lbo-mechanics", "lbo-returns"], "fundamentals", "Why can debt magnify a sponsor's equity return when the investment performs well?", "Debt reduces the initial equity check, so value growth and debt repayment accrue to a smaller equity base", [
          ["Debt automatically increases the company's revenue after closing", "Financing does not create sales. Revenue improves only if the business or market performs better."],
          ["Lenders give the sponsor ownership without requiring repayment", "Debt has contractual interest and principal claims. Sponsor equity receives value only after those claims are satisfied."],
          ["Interest expense raises net income and therefore raises equity value", "Interest expense lowers pre-tax income. Its tax deduction helps cash flow, but the expense itself does not raise earnings."],
        ], "Leverage lets the sponsor buy the same enterprise value with less initial equity. If enterprise value rises or company cash flow repays debt, the increase in equity value is measured against that smaller opening check."),
        multi("lbo-1-q3", ["lbo-candidates"], "fundamentals", "Which qualities generally make a company a stronger LBO candidate?", ["Predictable recurring cash flow", "Defensible market position and stable margins", "Manageable capital expenditure needs"], [
          ["Large ongoing cash burn with uncertain funding needs", "A persistent cash burn competes with interest and principal payments, making a highly levered capital structure fragile."],
        ], "A lender and sponsor both need confidence that the business can produce cash across a cycle. Recurring revenue, durable margins, and moderate reinvestment needs create debt-service capacity and downside room."),
        choice("lbo-1-q4", ["lbo-candidates", "lbo-covenants"], "core", "Why is a highly cyclical commodity producer often difficult to underwrite with heavy leverage?", "A downturn can reduce EBITDA just when fixed interest and principal obligations remain due", [
          ["Commodity companies are legally prohibited from borrowing acquisition debt", "No general legal ban exists. The concern is volatile cash generation and limited downside protection."],
          ["Cyclical companies cannot have tangible assets that lenders secure", "Many commodity businesses own substantial assets. Collateral does not eliminate earnings and liquidity volatility."],
          ["Their enterprise values never change with market prices", "Commodity valuations often move sharply with prices, adding exit-value risk to cash-flow risk."],
        ], "Debt service is contractual while commodity earnings can move sharply. A sponsor that sizes leverage to peak EBITDA may face weak coverage, covenant pressure, and little repayment capacity when prices normalize."),
        order("lbo-1-q5", ["lbo-mechanics"], "core", "Put the core stages of a basic LBO analysis in order.", ["Calculate entry enterprise value and transaction uses", "Size debt and solve for the sponsor equity contribution", "Forecast operating results and free cash flow", "Apply available cash to debt repayment", "Calculate exit enterprise value and subtract remaining net debt", "Calculate MoIC and IRR"], "The analysis starts by determining what must be funded and ends by measuring sponsor proceeds. The operating forecast connects those points because cash generation controls debt repayment and exit EBITDA supports terminal value."),
        numeric("lbo-1-q6", ["lbo-mechanics"], "core", "A target has $72m of LTM EBITDA and is purchased for 9.0x EBITDA.", "What is entry enterprise value?", 648, "$m", "Entry enterprise value equals the purchase multiple times the relevant EBITDA. Multiplying $72m by 9.0x gives $648m, before adding fees or considering how the acquisition is financed."),
        numeric("lbo-1-q7", ["lbo-sources-uses"], "core", "Entry enterprise value is $648m. The business can raise $288m of acquisition debt, with no other uses or sources.", "What sponsor equity is required?", 360, "$m", "Sponsor equity is the funding plug after debt. The $648m use less $288m of debt leaves a $360m equity contribution, so debt funds 44.4% and equity funds 55.6% of the purchase."),
        impact("lbo-1-q8", ["lbo-mechanics", "lbo-returns"], "core", "A sponsor invests $300m. At exit, enterprise value is $760m and remaining net debt is $190m.", "Complete the basic exit return bridge.", [["equity", "Exit equity value ($m)", 570], ["gain", "Equity value gained ($m)", 270], ["moic", "MoIC", 1.9, 0.01]], "Exit equity value is $760m less $190m of net debt, or $570m. Relative to the $300m opening check, the sponsor gains $270m and realizes a 1.90x multiple of invested capital."),
        numeric("lbo-1-q9", ["lbo-candidates", "lbo-covenants"], "advanced", "A company produces $90m of EBITDA and has $36m of annual cash interest before capex, taxes, or working capital.", "What is EBITDA to cash-interest coverage?", 2.5, "x", "Coverage is $90m divided by $36m, which equals 2.5x. Because EBITDA is measured before capex, taxes, and working capital, actual cash cushion is thinner than this headline ratio suggests."),
        numeric("lbo-1-q10", ["lbo-mechanics", "lbo-sensitivities"], "advanced", "A $600m company is financed with $250m of debt and $350m of equity. Enterprise value later falls by 15% while debt remains $250m.", "By what percentage does sponsor equity value decline?", 25.71, "%", "Enterprise value falls by $90m to $510m, leaving $260m of equity after subtracting debt. The $90m equity loss divided by the initial $350m check is 25.7%, showing how leverage magnifies downside.", 0.1),
      ],
    },
    {
      id: "lbo-2", moduleId: "lbo", index: 2, title: "Sources and uses",
      summary: "Build the acquisition funding table and solve cleanly for sponsor equity.", difficulty: "core",
      questions: [
        choice("lbo-2-q1", ["lbo-sources-uses"], "core", "Which item normally appears as a use of funds in an LBO sources and uses table?", "Refinancing the target's existing debt at closing", [
          ["The new term loan raised for the acquisition", "New acquisition debt supplies cash and therefore belongs in sources, not uses."],
          ["The sponsor's common equity contribution", "Sponsor equity is a funding source that fills the gap after all other sources are counted."],
          ["Management equity rolled into the new ownership structure", "Rollover equity reduces the new cash equity need and is presented as a source of funding."],
        ], "Existing debt is usually repaid because a change of control triggers repayment or new lenders require a clean structure. Purchase consideration, debt refinancing, fees, and minimum cash are common uses."),
        choice("lbo-2-q2", ["lbo-sources-uses"], "core", "How should usable excess target cash affect the transaction funding table?", "It is a source that reduces the external funding requirement", [
          ["It increases enterprise value dollar for dollar", "Enterprise value excludes excess cash. Cash affects the bridge to equity value and available transaction funding."],
          ["It is an advisory fee paid to the sponsor", "Existing cash belongs to the target balance sheet. Advisory fees are separate transaction uses."],
          ["It must remain untouched regardless of operating liquidity needs", "The model preserves required minimum cash, but genuinely excess cash can fund the transaction."],
        ], "Cash above the amount required to operate the business can be swept into the transaction as a source. The minimum balance remains available to protect day-to-day liquidity after closing."),
        numeric("lbo-2-q3", ["lbo-sources-uses"], "core", "A target's enterprise value is $820m, existing debt is $140m, and excess cash is $35m.", "What equity purchase price is paid to the seller?", 715, "$m", "Equity purchase price equals enterprise value less debt plus cash. Starting with $820m, subtracting $140m and adding $35m produces $715m paid for the seller's equity."),
        numeric("lbo-2-q4", ["lbo-sources-uses"], "core", "The seller receives $715m for equity. Existing debt of $140m is refinanced, fees are $28m, and $12m of new minimum cash is funded.", "What are total uses?", 895, "$m", "Total uses are $715m of equity purchase price, $140m of debt refinancing, $28m of fees, and $12m of required cash. These items sum to $895m and must be matched by sources."),
        choice("lbo-2-q5", ["lbo-sources-uses"], "core", "Why is sponsor equity usually described as the plug in sources and uses?", "It equals total uses less all committed debt, rollover equity, and other sources", [
          ["It is fixed before purchase price and debt capacity are known", "Sponsor equity can only be solved after transaction uses and the other committed sources are established."],
          ["It is the historical book equity on the target balance sheet", "Sponsor equity is a new cash or rollover contribution, not the target's pre-deal accounting equity."],
          ["It must equal debt in every transaction", "Debt and equity shares depend on purchase price, leverage capacity, fees, and rollover rather than a required one-to-one ratio."],
        ], "The acquisition must be fully funded, while debt and rollover amounts are constrained independently. Sponsor equity absorbs the remaining difference, so higher uses or lower debt capacity increase the check directly."),
        multi("lbo-2-q6", ["lbo-sources-uses"], "core", "Which items are commonly treated as acquisition funding sources?", ["New senior debt", "Sponsor common equity", "Management rollover equity"], [
          ["Financing and advisory fees", "Fees consume funding and therefore belong in uses, even when a debt tranche finances them indirectly."],
        ], "Sources identify who provides transaction funding: lenders, the sponsor, and any rolling owners. Fees do not provide cash; they increase the amount those funding parties must contribute."),
        numeric("lbo-2-q7", ["lbo-sources-uses"], "core", "Total uses are $895m. New debt provides $430m, management rolls $45m, and target cash contributes $20m.", "What sponsor equity check balances the transaction?", 400, "$m", "Non-sponsor sources total $495m: $430m of debt, $45m of rollover, and $20m of target cash. Subtracting that amount from $895m of uses leaves a $400m sponsor check."),
        impact("lbo-2-q8", ["lbo-sources-uses"], "core", "A transaction has $960m of uses, $500m of new debt, $40m of rollover equity, and $15m of usable target cash.", "Complete the acquisition funding mix.", [["other", "Sources before sponsor equity ($m)", 555], ["sponsor", "Sponsor equity ($m)", 405], ["equitypct", "Sponsor equity as percent of uses", 42.19, 0.05]], "Debt, rollover, and target cash provide $555m, so sponsor equity must provide $405m. Dividing $405m by $960m shows that the sponsor directly funds about 42.2% of total uses."),
        numeric("lbo-2-q9", ["lbo-sources-uses", "lbo-sensitivities"], "advanced", "A deal initially requires $380m of sponsor equity. Purchase price rises by $25m, fees rise by $4m, and debt commitments rise by $10m.", "What is the revised sponsor equity requirement?", 399, "$m", "The sponsor absorbs $29m of incremental uses but receives $10m of incremental debt funding. The net $19m increase takes the equity check from $380m to $399m."),
        model("lbo-2-q10", ["lbo-sources-uses"], "advanced", "Purchase enterprise value is $750m. Fees are $24m and minimum cash funding is $6m. New debt is $360m and seller rollover is $30m.", "Complete the sources and uses model.", [
          { id: "uses", title: "Uses", lines: [{ id: "purchase", label: "Purchase enterprise value", response: "value", answer: 750 }, { id: "totaluses", label: "Total uses", response: "value", answer: 780 }] },
          { id: "sources", title: "Sources", lines: [{ id: "nonsponsor", label: "Debt plus rollover", response: "value", answer: 390 }, { id: "sponsorequity", label: "Sponsor equity", response: "value", answer: 390 }] },
        ], "Adding $24m of fees and $6m of required cash to $750m of purchase enterprise value gives $780m of uses. Debt and rollover provide $390m, so sponsor equity supplies the remaining $390m."),
      ],
    },
    {
      id: "lbo-3", moduleId: "lbo", index: 3, title: "Debt structure and repayment",
      summary: "Understand the capital stack, interest burden, amortization, and cash sweep.", difficulty: "core",
      questions: [
        choice("lbo-3-q1", ["lbo-debt"], "core", "What is the primary purpose of a revolving credit facility in an LBO?", "Provide flexible liquidity for seasonal working capital and temporary cash shortfalls", [
          ["Fund the sponsor's permanent equity contribution", "A revolver is debt available to the company, not a substitute for the sponsor's required equity capitalization."],
          ["Eliminate amortization on every other debt tranche", "Revolver availability does not cancel principal obligations in separate debt tranches."],
          ["Guarantee that the company can never breach a covenant", "Liquidity can provide time, but borrowing may increase leverage and cannot prevent performance-driven covenant breaches."],
        ], "The revolver is a flexible liquidity backstop that can be drawn and repaid as operating cash moves. It is usually senior secured and is not intended to remain fully drawn as permanent acquisition financing."),
        order("lbo-3-q2", ["lbo-debt"], "core", "Order these claims from most senior to most junior in a typical LBO capital stack.", ["Revolving credit facility", "Senior secured term loan", "Senior unsecured notes", "Subordinated or mezzanine debt", "Sponsor common equity"], "Priority determines who is repaid first in a restructuring and therefore influences required yield. Secured facilities generally sit above unsecured and subordinated claims, while common equity receives residual value."),
        choice("lbo-3-q3", ["lbo-debt"], "core", "What distinguishes mandatory amortization from an optional cash sweep?", "Mandatory amortization follows a contractual schedule, while a sweep uses a defined share of excess cash flow", [
          ["Mandatory amortization is paid only if the sponsor elects to pay it", "Scheduled amortization is a contractual obligation rather than a discretionary sponsor decision."],
          ["A cash sweep always pays a dividend before debt", "A sweep directs excess cash to lenders. Dividend capacity is governed separately and is often restricted."],
          ["The terms describe exactly the same repayment mechanism", "Both reduce debt, but one is scheduled and the other depends on excess cash flow and negotiated sweep terms."],
        ], "Scheduled amortization is due regardless of excess cash production, subject to the credit agreement. The sweep captures additional cash after defined deductions and accelerates repayment beyond that schedule."),
        multi("lbo-3-q4", ["lbo-debt", "lbo-covenants"], "core", "Which features generally make a debt tranche less risky to its lender?", ["First-priority collateral", "Earlier contractual maturity", "Tighter covenant protection"], [
          ["Payment only after all junior claims are satisfied", "A claim paid after junior creditors would be structurally worse because its recovery priority is lower."],
        ], "Collateral, priority, shorter exposure, and stronger controls can reduce expected loss. Lower-risk tranches usually accept lower pricing, while junior capital requires higher returns for weaker recovery prospects."),
        numeric("lbo-3-q5", ["lbo-debt"], "core", "A $240m term loan carries an 8.5% cash interest rate and has no intra-year repayment.", "What annual cash interest expense does the loan generate?", 20.4, "$m", "Cash interest equals average debt balance times the cash coupon. Applying 8.5% to $240m produces $20.4m of annual interest before considering fees, floors, or other tranches."),
        choice("lbo-3-q6", ["lbo-debt"], "core", "Why is interest commonly calculated on average debt balance in an annual LBO model?", "Debt changes during the year, so the average approximates the balance outstanding while interest accrues", [
          ["Ending debt always equals exactly half of beginning debt", "No fixed relationship exists. The average approximates timing, not an assumption that debt halves each year."],
          ["Lenders charge interest only on debt repaid during the year", "Interest accrues on debt while it remains outstanding, including balances not repaid during the period."],
          ["Average debt removes every circular reference automatically", "Average balances can create circularity because repayment depends on cash flow after interest."],
        ], "When principal declines, beginning debt overstates and ending debt understates the balance that generated interest. An average provides a practical annual approximation, although it can introduce circularity."),
        numeric("lbo-3-q7", ["lbo-debt"], "core", "Beginning term debt is $300m. The company makes $15m of mandatory amortization and a $25m year-end sweep.", "What is ending term debt?", 260, "$m", "Both repayment mechanisms reduce principal. Subtracting $15m of scheduled amortization and $25m of sweep repayment from $300m leaves $260m of ending term debt."),
        impact("lbo-3-q8", ["lbo-debt"], "advanced", "Beginning debt is $420m. Mandatory amortization is $12m. Excess cash flow is $50m and the sweep percentage is 60%.", "Complete the annual debt roll-forward.", [["sweep", "Optional sweep repayment", 30], ["totalpay", "Total principal repayment", 42], ["ending", "Ending debt", 378]], "The sweep captures 60% of $50m, or $30m. Adding $12m of mandatory amortization produces $42m of total repayment and reduces debt from $420m to $378m.", "$m"),
        numeric("lbo-3-q9", ["lbo-debt", "lbo-covenants"], "advanced", "EBITDA is $110m. Cash interest is $38m, capex is $18m, and cash taxes are $10m. Ignore working capital.", "What is cash flow available before principal repayment?", 44, "$m", "Cash available before principal equals EBITDA less cash interest, capex, and cash taxes. The calculation is $110m less $38m, $18m, and $10m, which leaves $44m for debt reduction or liquidity."),
        model("lbo-3-q10", ["lbo-debt", "lbo-covenants"], "interview", "A company opens with $100m of revolver debt at 7%, $280m of term debt at 9%, and $120m of notes at 11%. It repays $20m of revolver and $30m of term debt at year-end.", "Complete the capital stack schedule using beginning balances for interest.", [
          { id: "interest", title: "Cash interest", lines: [{ id: "revint", label: "Revolver interest", response: "value", answer: 7 }, { id: "termint", label: "Term loan interest", response: "value", answer: 25.2 }, { id: "noteint", label: "Note interest", response: "value", answer: 13.2 }] },
          { id: "balances", title: "Ending balances", lines: [{ id: "revend", label: "Ending revolver", response: "value", answer: 80 }, { id: "termend", label: "Ending term loan", response: "value", answer: 250 }, { id: "totalend", label: "Total ending debt", response: "value", answer: 450 }] },
        ], "Beginning-balance interest is $7m, $25.2m, and $13.2m, totaling $45.4m. Repaying $20m of revolver and $30m of term debt reduces total principal from $500m to $450m."),
      ],
    },
    {
      id: "lbo-4", moduleId: "lbo", index: 4, title: "Operating case and free cash flow",
      summary: "Translate operating assumptions into cash available for debt service.", difficulty: "core",
      questions: [
        choice("lbo-4-q1", ["lbo-operating-model"], "core", "Why is EBITDA not the same as cash available to repay acquisition debt?", "Cash interest, taxes, capex, and working-capital investment still consume cash below EBITDA", [
          ["EBITDA already deducts every financing and investing outflow", "EBITDA is before interest, taxes, depreciation, and amortization and does not capture capex or working capital."],
          ["EBITDA can only be calculated after all debt is repaid", "EBITDA is an operating measure that can be calculated regardless of capital structure."],
          ["Every dollar of EBITDA must remain as restricted cash", "EBITDA is not a cash balance. The model converts operating earnings into cash after required uses."],
        ], "EBITDA is a starting point for cash generation, not the finish. A leveraged business must fund interest, taxes, capital spending, and working capital before residual cash can reduce debt."),
        numeric("lbo-4-q2", ["lbo-operating-model"], "core", "Revenue is $500m and EBITDA margin is 18%.", "What is EBITDA?", 90, "$m", "EBITDA equals revenue multiplied by EBITDA margin. Applying an 18% margin to $500m of revenue produces $90m of operating earnings before the cash items below EBITDA."),
        choice("lbo-4-q3", ["lbo-operating-model"], "core", "How does an increase in net working capital affect free cash flow?", "It reduces free cash flow because additional operating assets must be funded", [
          ["It increases free cash flow because every asset increase is a source", "An increase in receivables or inventory uses cash. Operating liability increases are cash sources."],
          ["It has no effect because working capital is excluded from EBITDA", "Exclusion from EBITDA is why the cash-flow bridge subtracts working-capital investment separately."],
          ["It reduces enterprise value but always leaves cash unchanged", "Working-capital investment immediately affects cash, while any valuation effect depends on the broader outlook."],
        ], "Higher receivables or inventory ties up cash, while higher payables can provide cash. The LBO bridge subtracts an increase in net working capital because that funding is unavailable for debt repayment."),
        numeric("lbo-4-q4", ["lbo-operating-model"], "core", "EBITDA is $96m, depreciation is $14m, and the tax rate is 25%. There is no interest expense.", "What are cash taxes if taxable income equals EBIT?", 20.5, "$m", "EBIT is EBITDA less depreciation, or $82m. Applying the 25% tax rate gives $20.5m of cash taxes when no interest deduction or other tax adjustment is included."),
        multi("lbo-4-q5", ["lbo-operating-model", "lbo-debt"], "core", "Which items should reduce cash available for optional debt repayment?", ["Cash interest", "Cash taxes", "Capital expenditures"], [
          ["Non-cash depreciation by itself", "Depreciation reduces taxable income but does not directly use cash, so subtracting it again would double count it."],
        ], "Interest, taxes, and capital expenditures require actual cash payments. Depreciation matters through taxes and accounting earnings, but it is not itself a cash outflow in the period recorded."),
        numeric("lbo-4-q6", ["lbo-operating-model"], "core", "EBITDA is $125m, cash interest is $32m, cash taxes are $16m, capex is $24m, and net working capital increases by $7m.", "What is free cash flow before debt repayment?", 46, "$m", "Subtract all cash uses from EBITDA: $125m less $32m of interest, $16m of taxes, $24m of capex, and $7m of working-capital investment. The result is $46m before principal repayment."),
        impact("lbo-4-q7", ["lbo-operating-model"], "advanced", "Revenue is $640m at a 20% EBITDA margin. Cash interest is $35m, taxes are $18m, capex is $26m, and working capital uses $9m.", "Complete the operating cash bridge.", [["ebitda", "EBITDA", 128], ["cashuses", "Cash uses below EBITDA", 88], ["fcf", "Free cash flow before debt repayment", 40]], "A 20% margin on $640m produces $128m of EBITDA. The four cash uses total $88m, leaving $40m of free cash flow that can support amortization, a sweep, or liquidity.", "$m"),
        order("lbo-4-q8", ["lbo-operating-model", "lbo-debt"], "advanced", "Order the lines in a simplified annual LBO cash-flow build.", ["Start with EBITDA from revenue and margin", "Subtract cash interest", "Subtract cash taxes", "Subtract capex and working-capital investment", "Pay mandatory principal amortization", "Apply residual cash to the optional sweep"], "The operating forecast produces EBITDA, while the debt schedule supplies interest. After taxes and reinvestment, remaining cash first satisfies contractual principal payments and then any negotiated sweep."),
        numeric("lbo-4-q9", ["lbo-operating-model", "lbo-debt"], "advanced", "Free cash flow before principal is $52m. Mandatory amortization is $8m, minimum cash must increase by $5m, and 75% of remaining cash is swept.", "How much optional debt repayment occurs?", 29.25, "$m", "After $8m of mandatory amortization and $5m retained for minimum cash, excess cash is $39m. A 75% sweep applies $29.25m to optional repayment, with the rest retained."),
        model("lbo-4-q10", ["lbo-operating-model", "lbo-debt"], "interview", "Revenue is $700m, EBITDA margin is 19%, cash interest is $41m, taxes are $17m, capex is $28m, working capital uses $6m, and mandatory amortization is $9m.", "Complete the first-year cash flow and debt-paydown model.", [
          { id: "operations", title: "Operating case", lines: [{ id: "ebitda", label: "EBITDA", response: "value", answer: 133 }, { id: "preprincipal", label: "Cash flow before principal", response: "value", answer: 41 }] },
          { id: "repayment", title: "Debt repayment", lines: [{ id: "mandatory", label: "Mandatory amortization", response: "value", answer: 9 }, { id: "sweep", label: "Optional sweep", response: "value", answer: 32 }, { id: "total", label: "Total principal reduction", response: "value", answer: 41 }] },
        ], "Revenue and margin produce $133m of EBITDA. Subtracting $41m of interest, $17m of taxes, $28m of capex, and $6m of working capital leaves $41m, all of which repays principal."),
      ],
    },
    {
      id: "lbo-5", moduleId: "lbo", index: 5, title: "MoIC and IRR",
      summary: "Calculate sponsor proceeds and understand how value and time shape returns.", difficulty: "advanced",
      questions: [
        choice("lbo-5-q1", ["lbo-returns"], "advanced", "What is the key difference between MoIC and IRR?", "MoIC measures total value relative to invested capital, while IRR also reflects when cash is received", [
          ["MoIC includes timing but IRR ignores the hold period", "The relationship is reversed. IRR annualizes cash flows over time, while MoIC does not incorporate timing."],
          ["IRR can only be calculated when the investment loses money", "IRR applies to profitable and unprofitable cash-flow streams, subject to limitations with unusual patterns."],
          ["The metrics are always identical when expressed as percentages", "A multiple and an annualized rate answer different questions and are not numerically interchangeable."],
        ], "MoIC divides total sponsor proceeds by invested equity and says nothing about speed. IRR is the annualized rate implied by the timing of contributions and distributions, so faster realization increases IRR for the same MoIC."),
        numeric("lbo-5-q2", ["lbo-returns", "lbo-sources-uses"], "advanced", "A sponsor funds $420m at close and receives no interim distributions.", "What is invested capital for the return calculation?", 420, "$m", "With no later contributions or early distributions, invested capital is the $420m closing equity check. It is the denominator for MoIC and the initial negative cash flow in the IRR calculation."),
        numeric("lbo-5-q3", ["lbo-returns"], "advanced", "Exit-year EBITDA is $145m and the assumed exit multiple is 9.5x.", "What is exit enterprise value?", 1377.5, "$m", "Exit enterprise value equals $145m multiplied by 9.5x, which produces $1,377.5m. The sponsor does not receive this whole amount because remaining debt and other claims must be deducted."),
        numeric("lbo-5-q4", ["lbo-returns"], "advanced", "Exit enterprise value is $1,377.5m, debt is $410m, and cash is $22m.", "What is exit equity value?", 989.5, "$m", "Net debt is $410m less $22m of cash, or $388m. Subtracting net debt from $1,377.5m of enterprise value leaves $989.5m attributable to equity owners."),
        choice("lbo-5-q5", ["lbo-returns"], "advanced", "Two investments each return 2.0x with no interim distributions. Which has the higher IRR?", "The investment that returns the proceeds sooner", [
          ["The investment with the longer hold because it compounds longer", "Reaching the same 2.0x outcome more slowly lowers the annualized return rather than improving it."],
          ["They have identical IRRs because their MoICs match", "Matching multiples do not imply matching annualized returns when proceeds arrive at different times."],
          ["Timing cannot affect any private-equity return metric", "Timing is central to IRR and is why sponsors often value earlier distributions."],
        ], "IRR rewards speed because the same gain is earned over fewer years. A 2.0x return in three years is about 26%, while a 2.0x return in five years is about 15%."),
        multi("lbo-5-q6", ["lbo-returns", "lbo-drivers"], "advanced", "Which changes increase exit equity value if all other assumptions remain fixed?", ["Higher exit EBITDA", "A higher exit valuation multiple", "More debt repayment before exit"], [
          ["A larger remaining debt balance", "More debt at exit is a larger claim deducted from enterprise value, so it reduces sponsor equity proceeds."],
        ], "Exit equity is enterprise value less net debt. EBITDA and the exit multiple build enterprise value, while debt repayment reduces the claim subtracted from it, so each correct change raises sponsor proceeds."),
        numeric("lbo-5-q7", ["lbo-returns"], "advanced", "A sponsor invests $420m and receives $989.5m at exit with no other cash flows.", "What is the MoIC?", 2.36, "x", "MoIC is $989.5m divided by $420m, which equals approximately 2.36x. The sponsor earns $569.5m above invested capital, but the hold period is still needed to evaluate annualized performance.", 0.01),
        numeric("lbo-5-q8", ["lbo-returns"], "advanced", "A sponsor earns 2.0x over a five-year hold with no interim cash flows.", "What is the approximate IRR?", 14.87, "%", "IRR solves 2.0 raised to the one-fifth power minus one. The result is about 14.9%, the standard five-year anchor of roughly 15% for a 2.0x return.", 0.15),
        impact("lbo-5-q9", ["lbo-returns", "lbo-sensitivities"], "interview", "A sponsor invests $350m and exits for $770m. The hold period shortens from five years to four years, with proceeds unchanged.", "Complete the return comparison.", [["moic", "MoIC", 2.2, 0.01], ["irr5", "Five-year IRR (%)", 17.08, 0.2], ["irr4", "Four-year IRR (%)", 21.79, 0.2]], "The $770m proceeds divided by $350m invested produce 2.20x regardless of timing. Receiving that value in four years rather than five raises IRR from about 17.1% to 21.8%."),
        model("lbo-5-q10", ["lbo-returns", "lbo-drivers"], "interview", "Entry EBITDA is $100m at 10.0x. Entry debt is $550m. After five years, EBITDA is $135m, the exit multiple is 9.0x, and debt is $350m.", "Complete the sponsor return model.", [
          { id: "entry", title: "Entry", lines: [{ id: "entryev", label: "Entry enterprise value", response: "value", answer: 1000 }, { id: "entryeq", label: "Entry sponsor equity", response: "value", answer: 450 }] },
          { id: "exit", title: "Exit", lines: [{ id: "exitev", label: "Exit enterprise value", response: "value", answer: 1215 }, { id: "exiteq", label: "Exit equity value", response: "value", answer: 865 }, { id: "moic", label: "MoIC", response: "value", answer: 1.92, tolerance: 0.01, unit: "x" }, { id: "irr", label: "Five-year IRR", response: "value", answer: 13.95, tolerance: 0.2, unit: "%" }] },
        ], "Entry equity is $1,000m less $550m, or $450m. Exit enterprise value is $1,215m and exit equity is $865m, producing 1.92x and about 14.0% over five years despite multiple compression."),
      ],
    },
    {
      id: "lbo-6", moduleId: "lbo", index: 6, title: "Value creation",
      summary: "Separate operating improvement, deleveraging, and multiple movement in sponsor returns.", difficulty: "advanced",
      questions: [
        choice("lbo-6-q1", ["lbo-drivers"], "advanced", "What are the three standard sources of LBO value creation?", "EBITDA growth, debt paydown, and change in the valuation multiple", [
          ["Revenue, gross profit, and EBITDA counted as separate sources", "Those metrics describe related operating performance. The standard bridge isolates EBITDA growth as one source."],
          ["Interest expense, taxes, and fees", "Those items generally reduce cash or returns rather than represent independent value-creation pillars."],
          ["Purchase price, debt, and sponsor equity", "Those are entry funding mechanics, not the changes that create value during ownership."],
        ], "The standard attribution separates growth in the earnings base, reduction of debt claims, and movement in the market multiple. This framework shows which returns came from operations, cash generation, or valuation risk."),
        numeric("lbo-6-q2", ["lbo-drivers"], "advanced", "EBITDA grows from $84m at entry to $117.6m at exit, while the valuation multiple stays at 8.0x.", "How much enterprise value is created by EBITDA growth?", 268.8, "$m", "EBITDA increases by $33.6m. At a constant 8.0x multiple, that growth adds $268.8m of enterprise value, isolating operating improvement from multiple movement."),
        choice("lbo-6-q3", ["lbo-drivers", "lbo-sensitivities"], "advanced", "Why is underwriting material multiple expansion often considered aggressive?", "The exit multiple depends heavily on future market conditions outside the sponsor's control", [
          ["A higher exit multiple always lowers enterprise value", "Enterprise value rises when the same EBITDA is valued at a higher multiple."],
          ["Sponsors are prohibited from selling above their entry multiple", "No such restriction exists. The concern is forecasting discipline, not legality."],
          ["Multiple expansion prevents EBITDA growth", "Operating growth and valuation changes can occur together, although they should be analyzed separately."],
        ], "A sponsor can influence operations and capital allocation more directly than market valuation. A prudent base case usually assumes a flat or lower exit multiple and treats expansion as upside rather than required performance."),
        numeric("lbo-6-q4", ["lbo-drivers"], "advanced", "Enterprise value remains $900m while net debt falls from $480m to $300m.", "How much equity value is created solely through deleveraging?", 180, "$m", "With enterprise value unchanged, each dollar of net debt reduction becomes an additional dollar of equity value. The $180m decline in net debt therefore creates $180m for equity owners."),
        multi("lbo-6-q5", ["lbo-drivers", "lbo-operating-model"], "advanced", "Which initiatives can increase EBITDA without relying on a higher exit multiple?", ["Raise price while retaining customers", "Improve procurement and reduce unit costs", "Grow volume using existing capacity"], [
          ["Assume public-market multiples rise", "A market rerating changes the valuation multiple, not the operating EBITDA produced by the company."],
        ], "Pricing, cost improvement, and efficient volume growth can expand operating profit. They create value through the earnings base, whereas market multiple movement is a separate and less controllable return driver."),
        choice("lbo-6-q6", ["lbo-drivers", "lbo-sensitivities"], "advanced", "Why might an investment committee use a lower exit multiple than the entry multiple?", "It tests whether operating growth and deleveraging can still support acceptable returns", [
          ["It guarantees the sponsor will receive a higher sale price", "A lower multiple reduces sale value for a given EBITDA and therefore makes the return case harder."],
          ["It removes the need to forecast exit EBITDA", "Enterprise value still requires an earnings base, so EBITDA remains essential to the exit calculation."],
          ["It makes remaining debt irrelevant", "Net debt must still be deducted from enterprise value to determine sponsor proceeds."],
        ], "Multiple compression is a disciplined downside assumption that reduces dependence on favorable markets. If returns still work, the case is supported by company performance and cash conversion rather than a rerating."),
        impact("lbo-6-q7", ["lbo-drivers"], "advanced", "Entry EBITDA is $100m at 9.0x. Exit EBITDA is $125m at 10.0x, and net debt declines by $140m.", "Complete the value-creation attribution.", [["growth", "Value from EBITDA growth at entry multiple ($m)", 225], ["multiple", "Value from multiple expansion on exit EBITDA ($m)", 125], ["debt", "Value from debt paydown ($m)", 140]], "EBITDA growth contributes $25m times 9.0x, or $225m. Applying the extra 1.0x turn to $125m of exit EBITDA adds $125m, and deleveraging adds another $140m to equity value."),
        numeric("lbo-6-q8", ["lbo-drivers", "lbo-sensitivities"], "advanced", "Exit EBITDA is $130m, exit net debt is $310m, and the sponsor needs $860m of exit equity value.", "What exit multiple is required?", 9, "x", "Required enterprise value is $860m of equity plus $310m of net debt, or $1,170m. Dividing by $130m of EBITDA produces a required 9.0x exit multiple."),
        numeric("lbo-6-q9", ["lbo-drivers", "lbo-returns"], "interview", "The sponsor invests $400m and targets 2.5x. Exit debt is $250m and the exit multiple is 8.5x.", "What exit EBITDA is required?", 147.06, "$m", "A 2.5x target requires $1,000m of equity proceeds. Adding $250m of debt gives $1,250m of enterprise value, and dividing by 8.5x yields about $147.1m of required EBITDA.", 0.1),
        model("lbo-6-q10", ["lbo-drivers", "lbo-returns"], "interview", "Entry EBITDA is $90m at 8.0x with $360m of debt. Exit EBITDA is $120m at 7.5x with $220m of debt.", "Complete the return and value-creation bridge.", [
          { id: "returns", title: "Sponsor returns", lines: [{ id: "entryeq", label: "Entry equity", response: "value", answer: 360 }, { id: "exiteq", label: "Exit equity", response: "value", answer: 680 }, { id: "moic", label: "MoIC", response: "value", answer: 1.89, tolerance: 0.01, unit: "x" }] },
          { id: "drivers", title: "Value creation", lines: [{ id: "growth", label: "EBITDA growth at entry multiple", response: "value", answer: 240 }, { id: "compression", label: "Multiple compression effect", response: "value", answer: -60 }, { id: "paydown", label: "Debt paydown effect", response: "value", answer: 140 }] },
        ], "Entry equity is $360m and exit equity is $680m, producing 1.89x. The $320m gain consists of $240m from EBITDA growth, negative $60m from multiple compression, and $140m from debt paydown."),
      ],
    },
    {
      id: "lbo-7", moduleId: "lbo", index: 7, title: "Downside and credit protection",
      summary: "Stress operating performance, financing costs, liquidity, and covenant headroom.", difficulty: "advanced",
      questions: [
        choice("lbo-7-q1", ["lbo-sensitivities", "lbo-covenants"], "advanced", "What is the purpose of an LBO downside case?", "Test whether liquidity and debt service remain viable when key assumptions underperform", [
          ["Prove that the sponsor's base case is guaranteed", "A downside case challenges the base case and exposes risk; it cannot guarantee an investment outcome."],
          ["Maximize the exit multiple until target returns are reached", "Raising the exit multiple hides downside rather than testing resilience."],
          ["Remove all debt so credit metrics no longer matter", "The exercise evaluates the proposed financing under stress rather than replacing it with an unlevered case."],
        ], "A useful downside lowers operational and valuation assumptions while testing interest coverage, minimum cash, covenant compliance, and debt maturity. It reveals whether the company has time and flexibility to recover."),
        numeric("lbo-7-q2", ["lbo-sensitivities"], "advanced", "Exit EBITDA is $112m. The exit multiple falls from 9.0x to 7.5x.", "How much exit enterprise value is lost?", 168, "$m", "The multiple declines by 1.5x. Multiplying that change by $112m of exit EBITDA gives a $168m decline in enterprise value before considering any debt change."),
        multi("lbo-7-q3", ["lbo-sensitivities", "lbo-covenants"], "advanced", "Which assumptions belong in a credible LBO downside case?", ["Lower revenue growth", "Margin compression", "Higher borrowing costs", "A lower exit multiple"], [
          ["Automatic debt forgiveness by lenders", "Debt forgiveness is a restructuring outcome, not a normal underwriting assumption for an operating downside case."],
        ], "A credible downside combines pressure on operations, financing, and valuation rather than changing only one favorable input. The resulting cash flow and covenant profile shows whether the capital structure can survive stress."),
        numeric("lbo-7-q4", ["lbo-debt", "lbo-sensitivities"], "advanced", "Average floating-rate debt is $325m and the reference rate rises by 150 basis points with no hedge.", "How much additional annual cash interest is incurred?", 4.875, "$m", "A 150-basis-point increase equals 1.5%. Multiplying 1.5% by $325m of floating-rate debt produces $4.875m of additional annual cash interest and reduces repayment capacity equally."),
        choice("lbo-7-q5", ["lbo-debt", "lbo-covenants"], "advanced", "What usually happens to an optional cash sweep when downside performance consumes all excess cash?", "Optional repayment falls or disappears, leaving more debt outstanding", [
          ["Mandatory amortization automatically becomes a sponsor dividend", "Contractual amortization remains owed, while dividends are separate and usually more restricted under stress."],
          ["Debt is treated as repaid even without cash", "A model cannot reduce principal without a repayment, refinancing, conversion, or negotiated forgiveness."],
          ["Interest expense becomes zero because EBITDA declined", "Interest remains due on outstanding debt and can become more burdensome as EBITDA falls."],
        ], "The sweep is funded only from cash left after operating needs and contractual payments. If downside consumes that cash, deleveraging slows, future interest stays higher, and exit equity value is lower."),
        numeric("lbo-7-q6", ["lbo-covenants"], "advanced", "A maximum leverage covenant is 6.0x and projected net debt is $510m.", "What minimum EBITDA is required for compliance?", 85, "$m", "The covenant requires net debt divided by EBITDA to stay at or below 6.0x. Dividing $510m by 6.0x gives $85m of minimum EBITDA, before allowing any practical headroom."),
        impact("lbo-7-q7", ["lbo-sensitivities", "lbo-debt"], "advanced", "Base EBITDA is $120m and cash flow before principal is $42m. Downside EBITDA is 15% lower, and every dollar of EBITDA loss reduces cash flow equally.", "Complete the downside cash-flow effect.", [["ebitda", "Downside EBITDA ($m)", 102], ["fcf", "Downside cash flow before principal ($m)", 24], ["lostpaydown", "Debt paydown lost ($m)", 18]], "A 15% decline reduces EBITDA by $18m to $102m. With other items fixed, cash flow before principal also falls by $18m to $24m, leaving $18m more debt outstanding than in the base case."),
        order("lbo-7-q8", ["lbo-covenants"], "advanced", "Order the steps for diagnosing a projected liquidity shortfall.", ["Confirm the timing and size of the cash deficit", "Check revolver availability and covenant capacity", "Identify controllable operating and capital-spending actions", "Evaluate sponsor equity or lender amendments", "Model the revised debt and return outcomes"], "A shortfall must first be measured before available liquidity and corrective actions are assessed. Each response changes debt balances, covenants, and sponsor returns, so the model must be rerun rather than patched with an unexplained cash plug."),
        numeric("lbo-7-q9", ["lbo-covenants", "lbo-sensitivities"], "interview", "Downside EBITDA is $78m and the sponsor wants 0.5x of headroom below a 6.0x maximum leverage covenant.", "What is the maximum net debt consistent with that headroom?", 429, "$m", "A 0.5x cushion implies operating at 5.5x rather than the 6.0x limit. Multiplying $78m of downside EBITDA by 5.5x gives $429m of maximum net debt."),
        model("lbo-7-q10", ["lbo-sensitivities", "lbo-covenants", "lbo-returns"], "interview", "A base case exits at $125m of EBITDA, 9.0x, and $300m of debt. The downside uses $105m of EBITDA, 8.0x, and $360m of debt. Entry equity is $400m.", "Complete the base and downside return model.", [
          { id: "base", title: "Base case", lines: [{ id: "baseev", label: "Exit enterprise value", response: "value", answer: 1125 }, { id: "baseeq", label: "Exit equity value", response: "value", answer: 825 }, { id: "basemoic", label: "MoIC", response: "value", answer: 2.06, tolerance: 0.01, unit: "x" }] },
          { id: "down", title: "Downside case", lines: [{ id: "downev", label: "Exit enterprise value", response: "value", answer: 840 }, { id: "downeq", label: "Exit equity value", response: "value", answer: 480 }, { id: "downmoic", label: "MoIC", response: "value", answer: 1.2, tolerance: 0.01, unit: "x" }] },
        ], "The base case produces $825m of equity and 2.06x. Lower EBITDA, multiple compression, and slower debt paydown reduce downside equity to $480m and MoIC to 1.20x, showing the combined stress rather than one isolated sensitivity."),
      ],
    },
    {
      id: "lbo-8", moduleId: "lbo", index: 8, title: "Sponsor actions",
      summary: "Evaluate recapitalizations, rollover equity, PIK debt, and add-on acquisitions.", difficulty: "advanced",
      questions: [
        choice("lbo-8-q1", ["lbo-sponsor-actions"], "advanced", "What is a dividend recapitalization?", "The company raises incremental debt and distributes proceeds to equity owners", [
          ["The sponsor contributes new equity to repay all debt", "That is an equity cure or deleveraging contribution, the opposite cash direction from a dividend recap."],
          ["The company converts every dividend into revenue", "A shareholder distribution does not create operating revenue or EBITDA."],
          ["Lenders waive principal without receiving consideration", "A recap normally adds borrowing under negotiated capacity rather than forgiving existing claims."],
        ], "A dividend recap lets the sponsor realize cash before exit by adding debt to the company. It can improve IRR and reduce capital at risk, but it also increases interest, leverage, and downside exposure."),
        numeric("lbo-8-q2", ["lbo-sponsor-actions", "lbo-debt"], "advanced", "A company can support 5.5x leverage on $100m of EBITDA and currently has $430m of debt.", "How much incremental debt capacity is available for a recap?", 120, "$m", "Maximum debt at 5.5x is $550m. Subtracting the existing $430m balance leaves $120m of incremental capacity before fees, minimum liquidity, or lender restrictions."),
        choice("lbo-8-q3", ["lbo-debt", "lbo-sponsor-actions"], "advanced", "How does payment-in-kind interest differ from cash interest?", "PIK interest accrues to principal instead of using current-period cash", [
          ["PIK interest permanently eliminates the lender's return", "PIK defers payment by increasing the claim, so the lender still earns the contracted return."],
          ["PIK interest reduces debt principal each period", "Capitalized interest increases principal and therefore raises the amount owed at maturity or exit."],
          ["PIK interest is an equity dividend", "It is a debt financing cost that accrues to the lender, not a distribution to shareholders."],
        ], "PIK interest preserves near-term liquidity because no cash coupon is paid, but the unpaid amount compounds into debt. That trade can help cash flow today while reducing exit equity value later."),
        multi("lbo-8-q4", ["lbo-sponsor-actions", "lbo-sources-uses"], "advanced", "What are common effects of management rollover equity?", ["It reduces the new cash purchase funding need", "It aligns management with post-close equity value", "It leaves management owning part of the new company"], [
          ["It guarantees management a return regardless of exit value", "Rollover equity remains at risk and receives value only according to its place in the new equity structure."],
        ], "Rollover converts part of the seller or management proceeds into ownership of the acquired company. It lowers immediate cash funding and creates alignment, while the rolled value remains exposed to investment performance."),
        numeric("lbo-8-q5", ["lbo-sponsor-actions", "lbo-drivers"], "advanced", "A platform with $80m of EBITDA buys a $20m EBITDA add-on for 6.0x. The combined company is valued at 8.0x before synergies.", "How much gross multiple-arbitrage value is created?", 40, "$m", "The add-on costs $120m but contributes $160m of value at the platform's 8.0x multiple. The $40m difference is gross multiple arbitrage before fees, financing costs, and execution risk."),
        choice("lbo-8-q6", ["lbo-sponsor-actions", "lbo-operating-model"], "advanced", "Why can an interest tax shield improve LBO cash flow?", "Deductible interest lowers taxable income and cash taxes", [
          ["Interest is added to revenue before taxes", "Interest is a financing expense below operating profit, not revenue."],
          ["Every jurisdiction permits unlimited interest deductions", "Interest deductibility is often limited, so a model must reflect the applicable tax rules."],
          ["The tax shield removes the obligation to pay interest", "The company still pays cash interest; the shield only reduces part of the associated tax burden."],
        ], "Deductible interest reduces taxable income, so the government effectively bears part of the financing cost through lower taxes. The benefit is limited by tax capacity and interest-deduction rules."),
        impact("lbo-8-q7", ["lbo-sponsor-actions", "lbo-returns"], "advanced", "A sponsor invested $400m. It receives a $100m recap dividend in year two and $700m at exit.", "Complete the sponsor cash return summary.", [["proceeds", "Total sponsor proceeds ($m)", 800], ["moic", "Gross MoIC", 2, 0.01], ["remaining", "Capital not yet returned after recap ($m)", 300]], "The sponsor receives $100m during ownership and $700m at exit, for $800m of total proceeds and 2.0x MoIC. The recap returns one quarter of the original check before exit, leaving $300m unrecovered at that point."),
        order("lbo-8-q8", ["lbo-sponsor-actions"], "advanced", "Order the core steps in evaluating an add-on acquisition.", ["Value the add-on on a standalone basis", "Determine purchase funding and incremental debt", "Combine operating forecasts and quantify synergies", "Recalculate leverage and covenant compliance", "Measure the effect on sponsor returns"], "An add-on must first be priced and financed, then integrated into the operating and debt cases. Only after leverage and synergies are modeled can the sponsor determine whether the acquisition is accretive to returns."),
        numeric("lbo-8-q9", ["lbo-sponsor-actions", "lbo-returns"], "interview", "Management owns 8% of common equity at exit. Total common equity proceeds are $925m.", "How much does management receive before any special waterfall terms?", 74, "$m", "With a simple pro rata common-equity split, management receives 8% of $925m, or $74m. A real model may then apply vesting, dilution, preferred returns, or other waterfall provisions."),
        model("lbo-8-q10", ["lbo-sponsor-actions", "lbo-debt", "lbo-returns"], "interview", "A sponsor invests $500m. In year three, the company raises $140m of debt, pays $8m of fees, and distributes the balance. At exit, equity proceeds are $760m.", "Complete the dividend recap return model.", [
          { id: "recap", title: "Recapitalization", lines: [{ id: "grossdebt", label: "Incremental debt", response: "value", answer: 140 }, { id: "dividend", label: "Sponsor dividend", response: "value", answer: 132 }] },
          { id: "returns", title: "Sponsor returns", lines: [{ id: "totalproceeds", label: "Total proceeds", response: "value", answer: 892 }, { id: "moic", label: "Gross MoIC", response: "value", answer: 1.78, tolerance: 0.01, unit: "x" }] },
        ], "The $140m borrowing less $8m of fees funds a $132m dividend. Adding that interim distribution to $760m of exit proceeds gives $892m of total value, or 1.78x on the $500m opening investment."),
      ],
    },
    {
      id: "lbo-9", moduleId: "lbo", index: 9, title: "Paper LBO",
      summary: "Execute a complete interview case quickly and explain each return driver.", difficulty: "interview",
      questions: [
        numeric("lbo-9-q1", ["lbo-mechanics"], "interview", "A sponsor buys a business with $75m of EBITDA for 8.0x.", "Calculate the paper LBO's entry enterprise value.", 600, "$m", "Multiplying $75m of EBITDA by the 8.0x purchase multiple gives $600m of entry enterprise value. This is the starting transaction use before fees and financing choices."),
        numeric("lbo-9-q2", ["lbo-debt"], "interview", "The transaction supports 4.5x debt on $75m of entry EBITDA.", "How much debt funds the acquisition?", 337.5, "$m", "Debt capacity equals the 4.5x leverage multiple times $75m of EBITDA. The resulting $337.5m is a source of funds and the opening principal balance before repayment."),
        numeric("lbo-9-q3", ["lbo-sources-uses"], "interview", "Entry enterprise value is $600m, debt is $337.5m, and fees are $17.5m. Ignore cash and rollover.", "What sponsor equity is invested?", 280, "$m", "Total uses are $617.5m after fees. Subtracting $337.5m of debt leaves a $280m sponsor equity check, which becomes the denominator for return calculations."),
        numeric("lbo-9-q4", ["lbo-operating-model"], "interview", "Entry EBITDA is $75m and grows by 8% annually for four years.", "What is exit EBITDA?", 102.04, "$m", "Compounding $75m at 8% for four years gives approximately $102.0m. The calculation is $75m times 1.08 to the fourth power, not a simple 32% addition without compounding.", 0.1),
        choice("lbo-9-q5", ["lbo-mechanics", "lbo-returns"], "interview", "What is the fastest reliable sequence for a verbal paper LBO?", "Entry enterprise value, opening debt, sponsor equity, exit enterprise value, exit debt, then returns", [
          ["IRR first, followed by any numbers needed to justify it", "IRR is an output and cannot be supported until entry investment, exit proceeds, and timing are known."],
          ["Exit multiple first, then ignore entry capitalization", "Returns require both entry equity and exit equity, so entry funding cannot be skipped."],
          ["Revenue growth only, because debt does not affect equity returns", "Debt funding and repayment are central to an LBO and directly change sponsor proceeds."],
        ], "A disciplined sequence prevents missing a bridge or mixing enterprise and equity values. State each calculation clearly, keep units consistent, and finish by checking whether the return is plausible."),
        multi("lbo-9-q6", ["lbo-sensitivities", "lbo-returns"], "interview", "Which assumptions should you mention after solving a paper LBO base case?", ["Exit multiple sensitivity", "Debt-paydown sensitivity", "Operating downside", "Hold-period effect"], [
          ["A guarantee that all assumptions will occur", "An underwriting case is a forecast with risks, not a promise that operations, markets, or timing will match the model."],
        ], "Strong interview answers move from arithmetic to judgment. Calling out valuation, cash conversion, operating performance, and timing demonstrates that the candidate understands what actually drives sponsor outcomes."),
        impact("lbo-9-q7", ["lbo-debt", "lbo-operating-model"], "interview", "Opening debt is $337.5m. The company generates $35m, $42m, $48m, and $55m of annual cash available for repayment.", "Complete the four-year debt bridge.", [["paydown", "Cumulative debt paydown ($m)", 180], ["exitdebt", "Exit debt ($m)", 157.5], ["debtpercent", "Percent of opening debt repaid", 53.33, 0.05]], "The four annual cash amounts total $180m of repayment. Debt falls from $337.5m to $157.5m, meaning the company retires about 53.3% of its opening principal during the hold."),
        numeric("lbo-9-q8", ["lbo-returns"], "interview", "Exit EBITDA is $102.04m, the exit multiple is 8.0x, and exit debt is $157.5m.", "How much equity value remains for the sponsor at exit?", 658.82, "$m", "Exit enterprise value is approximately $816.32m. Subtracting $157.5m of remaining debt leaves about $658.82m of equity proceeds for the sponsor and any other equity holders.", 0.1),
        numeric("lbo-9-q9", ["lbo-returns"], "interview", "The sponsor invests $280m and receives $658.82m after four years with no interim distributions.", "What gross multiple does the sponsor earn?", 2.35, "x", "Dividing $658.82m of exit proceeds by the $280m investment gives approximately 2.35x. That multiple over four years implies an annualized return comfortably above 20%.", 0.01),
        model("lbo-9-q10", ["lbo-mechanics", "lbo-returns", "lbo-drivers"], "interview", "A sponsor pays 9.0x for $80m of EBITDA, uses 5.0x debt, and pays $20m of fees. After five years, EBITDA is $110m, exit is 8.5x, and debt is $250m.", "Complete the full paper LBO.", [
          { id: "entry", title: "Entry", lines: [{ id: "entryev", label: "Enterprise value", response: "value", answer: 720 }, { id: "entrydebt", label: "Debt", response: "value", answer: 400 }, { id: "entryeq", label: "Sponsor equity including fees", response: "value", answer: 340 }] },
          { id: "exit", title: "Exit", lines: [{ id: "exitev", label: "Enterprise value", response: "value", answer: 935 }, { id: "exiteq", label: "Equity value", response: "value", answer: 685 }, { id: "moic", label: "MoIC", response: "value", answer: 2.01, tolerance: 0.01, unit: "x" }, { id: "irr", label: "Five-year IRR", response: "value", answer: 15.01, tolerance: 0.2, unit: "%" }] },
        ], "Entry equity is $720m plus $20m of fees less $400m of debt, or $340m. Exit equity is $935m less $250m, or $685m, producing about 2.01x and a 15.0% five-year IRR."),
      ],
    },
    {
      id: "lbo-10", moduleId: "lbo", index: 10, title: "Integrated LBO models",
      summary: "Link operating projections, debt schedules, returns, and downside in grouped interview models.", difficulty: "interview",
      questions: [
        choice("lbo-10-q1", ["lbo-mechanics", "lbo-operating-model"], "interview", "Which dependency order best supports an integrated LBO model?", "Operating assumptions feed cash flow, cash flow feeds debt repayment, and ending debt feeds sponsor returns", [
          ["Sponsor returns determine revenue, which then determines debt", "Returns are outputs of operating and financing assumptions rather than inputs that set company revenue."],
          ["Exit equity is calculated before exit enterprise value", "Enterprise value must be established before subtracting net debt to reach equity value."],
          ["Debt repayment is fixed without reference to available cash", "Optional repayment depends on cash generation, minimum liquidity, and tranche terms."],
        ], "A linked model follows economic causality from operations through cash generation and financing to equity proceeds. Preserving that order prevents hardcoded returns and unsupported debt balances."),
        numeric("lbo-10-q2", ["lbo-operating-model", "lbo-debt"], "interview", "EBITDA is $150m, depreciation is $20m, cash interest is $45m, and the tax rate is 25%.", "What are cash taxes if taxable income is EBIT less interest?", 21.25, "$m", "EBIT is $130m after depreciation, and taxable income is $85m after cash interest. Applying a 25% tax rate produces $21.25m of cash taxes before other tax adjustments."),
        multi("lbo-10-q3", ["lbo-mechanics", "lbo-covenants"], "interview", "Which checks help validate an integrated LBO model?", ["Sources equal uses", "Debt never falls below zero", "Cash respects the minimum balance", "Exit equity equals enterprise value less net debt"], [
          ["Sponsor IRR is hardcoded to the target return", "Hardcoding the desired output hides errors. IRR must be calculated from actual modeled contributions and distributions."],
        ], "These checks reconcile transaction funding, liquidity, debt mechanics, and the exit bridge. A model can calculate without errors and still be economically wrong, so explicit balance and boundary checks are essential."),
        numeric("lbo-10-q4", ["lbo-debt", "lbo-covenants"], "interview", "Beginning cash is $12m, minimum cash is $10m, and pre-financing cash flow is negative $27m.", "How much revolver must be drawn to finish at minimum cash?", 25, "$m", "Without financing, cash would fall from $12m to negative $15m. Drawing $25m restores ending cash to the required $10m minimum and increases revolver debt by the same amount."),
        choice("lbo-10-q5", ["lbo-debt", "lbo-operating-model"], "interview", "What creates the common interest-cash-sweep circularity in an LBO model?", "Interest depends on debt, while debt repayment depends on cash flow after interest", [
          ["Revenue depends directly on the sponsor's exit multiple", "Revenue is an operating input and does not mathematically depend on the terminal valuation multiple."],
          ["Entry enterprise value must equal exit enterprise value", "No such equality is required, and it is unrelated to the debt-interest feedback loop."],
          ["Taxes are always zero when a company has debt", "Interest may reduce taxable income, but taxes can remain positive and do not vanish automatically."],
        ], "Using average debt makes interest depend partly on ending debt, while ending debt depends on cash available after interest. Iteration, a circularity switch, or a simplified beginning-balance convention can resolve the loop."),
        numeric("lbo-10-q6", ["lbo-debt", "lbo-returns"], "interview", "Opening debt is $540m. Cumulative mandatory amortization is $45m, cash sweeps total $155m, and PIK interest adds $25m.", "What is exit debt?", 365, "$m", "Subtracting $200m of total repayments from $540m gives $340m, then adding $25m of capitalized PIK interest produces $365m of exit debt. PIK preserves cash but remains a claim on equity."),
        model("lbo-10-q7", ["lbo-operating-model", "lbo-debt"], "interview", "Revenue is $800m at a 22% EBITDA margin. D&A is $24m, cash interest is $52m, the tax rate is 25%, capex is $30m, and working capital uses $8m.", "Complete the integrated operating and cash-flow model.", [
          { id: "income", title: "Operating profit", lines: [{ id: "ebitda", label: "EBITDA", response: "value", answer: 176 }, { id: "ebit", label: "EBIT", response: "value", answer: 152 }, { id: "taxes", label: "Cash taxes", response: "value", answer: 25 }] },
          { id: "cash", title: "Cash flow", lines: [{ id: "predebt", label: "Cash flow before principal", response: "value", answer: 61 }, { id: "sweep", label: "Debt sweep at 100%", response: "value", answer: 61 }] },
        ], "Revenue and margin produce $176m of EBITDA and $152m of EBIT. After $52m of interest, taxable income is $100m and taxes are $25m; subtracting interest, taxes, capex, and working capital leaves $61m for debt repayment."),
        model("lbo-10-q8", ["lbo-debt", "lbo-covenants"], "interview", "Beginning revolver is $30m and beginning term debt is $470m. Cash flow before principal is $70m. The revolver is repaid first, term amortization is $10m, and remaining cash sweeps term debt.", "Complete the linked debt schedule.", [
          { id: "repay", title: "Repayment waterfall", lines: [{ id: "revpay", label: "Revolver repayment", response: "value", answer: 30 }, { id: "amort", label: "Term amortization", response: "value", answer: 10 }, { id: "termsweep", label: "Term sweep", response: "value", answer: 30 }] },
          { id: "ending", title: "Ending debt", lines: [{ id: "revend", label: "Ending revolver", response: "value", answer: 0 }, { id: "termend", label: "Ending term debt", response: "value", answer: 430 }, { id: "totalend", label: "Total ending debt", response: "value", answer: 430 }] },
        ], "The first $30m repays the revolver, then $10m satisfies scheduled term amortization. The remaining $30m sweeps term debt, leaving no revolver and $430m of total ending debt."),
        model("lbo-10-q9", ["lbo-returns", "lbo-drivers"], "interview", "Entry EBITDA is $120m at 10.0x, entry debt is $650m, and fees are $30m. Exit EBITDA is $165m at 9.0x, exit debt is $390m, and the hold is five years.", "Complete the integrated sponsor return model.", [
          { id: "entry", title: "Entry capitalization", lines: [{ id: "entryev", label: "Enterprise value", response: "value", answer: 1200 }, { id: "entryeq", label: "Sponsor equity including fees", response: "value", answer: 580 }] },
          { id: "exit", title: "Exit returns", lines: [{ id: "exitev", label: "Enterprise value", response: "value", answer: 1485 }, { id: "exiteq", label: "Equity value", response: "value", answer: 1095 }, { id: "moic", label: "MoIC", response: "value", answer: 1.89, tolerance: 0.01, unit: "x" }, { id: "irr", label: "Five-year IRR", response: "value", answer: 13.55, tolerance: 0.2, unit: "%" }] },
        ], "Entry equity is $1,200m plus $30m of fees less $650m of debt, or $580m. Exit equity is $1,095m, producing about 1.89x and a 13.6% five-year IRR after one turn of multiple compression."),
        model("lbo-10-q10", ["lbo-sensitivities", "lbo-covenants", "lbo-returns"], "interview", "Entry equity is $500m. Base exit EBITDA is $160m at 9.0x with $360m of debt. Downside exit EBITDA is $136m at 8.0x with $430m of debt.", "Complete the final downside model.", [
          { id: "base", title: "Base case", lines: [{ id: "baseev", label: "Enterprise value", response: "value", answer: 1440 }, { id: "baseeq", label: "Equity value", response: "value", answer: 1080 }, { id: "basemoic", label: "MoIC", response: "value", answer: 2.16, tolerance: 0.01, unit: "x" }] },
          { id: "down", title: "Downside case", lines: [{ id: "downev", label: "Enterprise value", response: "value", answer: 1088 }, { id: "downeq", label: "Equity value", response: "value", answer: 658 }, { id: "downmoic", label: "MoIC", response: "value", answer: 1.32, tolerance: 0.01, unit: "x" }, { id: "equityloss", label: "Equity value lost versus base", response: "value", answer: 422 }] },
        ], "The base case yields $1,080m of equity and 2.16x. Lower EBITDA, a one-turn multiple decline, and $70m of extra debt reduce downside equity to $658m and MoIC to about 1.32x, a $422m loss of sponsor value."),
      ],
    },
  ],
};
