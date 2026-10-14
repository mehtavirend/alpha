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
type MultiOption = [correct: true, text: string] | [correct: false, text: string, rebuttal: string];
type ImpactLine = [id: string, label: string, answer: number, tolerance?: number];

function choice(
  id: string, concepts: string[], difficulty: Difficulty, prompt: string,
  answer: string, answerAt: number, wrong: WrongOption[], explanation: string, context?: string,
): ChoiceQuestion {
  const ordered: Omit<ChoiceOption, "id">[] = wrong.map(([text, rebuttal]) => ({ text, rebuttal }));
  ordered.splice(answerAt, 0, { text: answer });
  const options: ChoiceOption[] = ordered.map((option, index) => ({ ...option, id: String.fromCharCode(97 + index) }));
  return { id, kind: "choice", concepts, difficulty, prompt, options, answerId: String.fromCharCode(97 + answerAt), explanation, ...(context ? { context } : {}) };
}

function multi(
  id: string, concepts: string[], difficulty: Difficulty, prompt: string,
  items: MultiOption[], explanation: string, context?: string,
): MultiQuestion {
  const options: ChoiceOption[] = items.map((item, index) => {
    const optionId = String.fromCharCode(97 + index);
    return item[0] ? { id: optionId, text: item[1] } : { id: optionId, text: item[1], rebuttal: item[2] };
  });
  return {
    id, kind: "multi", concepts, difficulty, prompt,
    options, answerIds: options.filter((_, index) => items[index][0]).map((option) => option.id),
    explanation, ...(context ? { context } : {}),
  };
}

function withHints(module: Module, hints: Record<string, string>): Module {
  return {
    ...module,
    levels: module.levels.map((level) => ({
      ...level,
      questions: level.questions.map((question) => (hints[question.id] ? { ...question, hint: hints[question.id] } : question)),
    })),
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

const lboDraft: Module = {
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
        choice("lbo-1-q1", ["lbo-mechanics"], "fundamentals", "What does a sponsor acquire in a standard leveraged buyout?", "Control of the company, funded by sponsor equity plus debt the target itself must service", 1, [
          ["A minority stake alongside management, with the debt held at the sponsor's fund level", "A conventional LBO is a control deal, and the acquisition debt sits at the company level, where the target's own cash flow services it."],
          ["Control of the company, funded entirely by the sponsor's fund with debt added only after closing", "Acquisition debt is raised at closing as part of the purchase funding. That leverage is what makes the deal an LBO."],
          ["The target's assets only, with its existing debt and liabilities left behind with the seller", "Asset purchases exist, but a standard LBO acquires the whole company. Existing debt is typically refinanced at closing rather than left behind."],
        ], "An LBO is a control acquisition financed with a mix of debt and sponsor equity. The target's future cash flow must pay interest and reduce debt, while the sponsor owns the residual equity value at exit."),
        choice("lbo-1-q2", ["lbo-mechanics", "lbo-returns"], "fundamentals", "Why can debt magnify a sponsor's equity return when the investment performs well?", "Debt shrinks the equity check, so gains in enterprise value accrue to a smaller equity base", 3, [
          ["Debt is cheaper than equity, so it lowers the purchase multiple paid for the business", "The purchase multiple is negotiated with the seller. The financing mix changes who funds the price, not the price itself."],
          ["The interest tax shield is large enough on its own to account for most of the sponsor's return", "The tax shield helps cash flow, but returns come mainly from EBITDA growth, debt paydown, and the exit multiple."],
          ["Lenders absorb losses first, which protects the sponsor's equity in a downturn", "The opposite holds. Debt is senior, so equity absorbs losses first, and leverage magnifies the downside as well as the upside."],
        ], "Leverage lets the sponsor buy the same enterprise value with less initial equity. If enterprise value rises or company cash flow repays debt, the increase in equity value is measured against that smaller opening check."),
        multi("lbo-1-q3", ["lbo-candidates"], "fundamentals", "Which qualities generally make a company a stronger LBO candidate?", [
          [true, "Predictable recurring cash flow"],
          [false, "Revenue growth funded by ongoing cash burn", "Cash burn competes with interest and principal payments, which makes a highly levered structure fragile."],
          [true, "Modest ongoing capital expenditure needs"],
          [false, "High fixed costs in a cyclical end market", "High operating leverage in a cyclical market makes EBITDA swing sharply, which is hard to pair with fixed debt service."],
        ], "Lenders and sponsors need confidence that the business produces cash through a cycle. Recurring revenue and modest reinvestment create debt-service capacity, while cash burn and high fixed costs in a cyclical market leave little room for fixed obligations."),
        choice("lbo-1-q4", ["lbo-candidates", "lbo-covenants"], "core", "Why is a highly cyclical commodity producer often difficult to underwrite with heavy leverage?", "A downturn can cut EBITDA while interest and principal payments stay fixed", 0, [
          ["Its assets are too specialized to serve as collateral for secured lenders", "Many commodity producers own substantial, financeable hard assets. The core problem is volatile cash flow against fixed debt service."],
          ["Hedging locks in prices, leaving little EBITDA growth for the sponsor to underwrite", "Hedges smooth near-term cash flow but rarely cover a multi-year hold. The leverage concern is earnings volatility, not limited growth."],
          ["Inventory write-downs automatically trigger immediate repayment under most credit agreements", "Write-downs hurt earnings but don't by themselves force repayment. The issue is the gap between volatile EBITDA and fixed obligations."],
        ], "Debt service is contractual while commodity earnings can move sharply. A sponsor that sizes leverage to peak EBITDA may face weak coverage, covenant pressure, and little repayment capacity when prices normalize."),
        order("lbo-1-q5", ["lbo-mechanics"], "core", "Put the core stages of a basic LBO analysis in order.", ["Calculate entry enterprise value and transaction uses", "Size debt and solve for the sponsor equity contribution", "Forecast operating results and free cash flow after interest on the new debt", "Apply available cash to debt repayment", "Calculate exit enterprise value and subtract remaining net debt", "Calculate MoIC and IRR"], "The analysis starts by determining what must be funded and ends by measuring sponsor proceeds. Free cash flow depends on interest on the new debt, debt repayment depends on that cash flow, and exit equity depends on the debt left."),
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
        choice("lbo-2-q1", ["lbo-sources-uses"], "core", "Which item normally appears as a use of funds in an LBO sources and uses table?", "Refinancing the target's existing debt at closing", 2, [
          ["The new term loan raised to fund the purchase", "New acquisition debt supplies cash, so it belongs in sources, not uses."],
          ["Management equity rolled into the new company", "Rollover equity reduces the new cash equity needed and is presented as a source of funding."],
          ["Excess cash on the target's balance sheet at closing", "Usable excess cash helps fund the deal, so it appears as a source, not a use."],
        ], "Existing debt is usually repaid because a change of control triggers repayment or new lenders require a clean structure. Purchase consideration, debt refinancing, fees, and minimum cash are common uses."),
        choice("lbo-2-q2", ["lbo-sources-uses"], "core", "How should usable excess target cash affect the transaction funding table?", "It is a source that reduces the external funding needed", 2, [
          ["It is a use, because the buyer pays the seller for it", "The equity purchase price already reflects the cash. Once acquired, excess cash can fund the deal, so it shows up as a source."],
          ["It increases enterprise value dollar for dollar", "Enterprise value excludes excess cash. Cash affects the bridge to equity value and the funding available for the deal."],
          ["It stays on the balance sheet as part of minimum cash", "Only the operating minimum stays. Cash above that minimum is excess by definition and can fund the transaction."],
        ], "Cash above the amount required to operate the business can be swept into the transaction as a source. The minimum balance remains available to protect day-to-day liquidity after closing."),
        numeric("lbo-2-q3", ["lbo-sources-uses"], "core", "A target's enterprise value is $820m, existing debt is $140m, and excess cash is $35m.", "What equity purchase price is paid to the seller?", 715, "$m", "Equity purchase price equals enterprise value less debt plus cash. Starting with $820m, subtracting $140m and adding $35m produces $715m paid for the seller's equity."),
        numeric("lbo-2-q4", ["lbo-sources-uses"], "core", "The seller receives $715m for equity. Existing debt of $140m is refinanced, fees are $28m, and $12m of new minimum cash is funded.", "What are total uses?", 895, "$m", "Total uses are $715m of equity purchase price, $140m of debt refinancing, $28m of fees, and $12m of required cash. These items sum to $895m and must be matched by sources."),
        choice("lbo-2-q5", ["lbo-sources-uses"], "core", "Why is sponsor equity usually described as the plug in sources and uses?", "It equals total uses less debt, rollover, and any other sources", 0, [
          ["It is set first, and debt is then sized to cover the remaining uses", "Debt is sized to what the business can support, usually a multiple of EBITDA. The sponsor then funds whatever is left."],
          ["It is the target's existing book equity carried into the new structure", "Sponsor equity is a new cash or rollover contribution, not the target's pre-deal accounting equity."],
          ["It is sized to hit the target IRR, with fees adjusting to balance the table", "Fees are set by advisers and lenders, not used to balance the table. The return target shapes the bid price, not the plug."],
        ], "The acquisition must be fully funded, while debt and rollover amounts are constrained independently. Sponsor equity absorbs the remaining difference, so higher uses or lower debt capacity increase the check directly."),
        multi("lbo-2-q6", ["lbo-sources-uses"], "core", "Which items are commonly treated as acquisition funding sources?", [
          [false, "Financing and advisory fees", "Fees consume funding, so they belong in uses even when a debt tranche finances them indirectly."],
          [false, "Refinancing the target's existing debt", "Repaying existing debt consumes funding at closing, so it is a use."],
          [true, "Management rollover equity"],
          [false, "Minimum cash funded onto the balance sheet at closing", "Funding a minimum cash balance spends money at closing, so it is a use."],
        ], "Sources are the parties that put money into the deal: lenders, the sponsor, rolling owners, and usable target cash. Fees, debt refinancing, and funded minimum cash all consume money, so they are uses."),
        numeric("lbo-2-q7", ["lbo-sources-uses"], "core", "Continuing the same deal, total uses are $895m. New debt provides $430m, management rolls $45m, and the target's $35m of excess cash is used as a source.", "What sponsor equity check balances the transaction?", 385, "$m", "Non-sponsor sources total $510m: $430m of debt, $45m of rollover, and $35m of target cash. Subtracting that amount from $895m of uses leaves a $385m sponsor check."),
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
        choice("lbo-3-q1", ["lbo-debt"], "core", "What is the primary purpose of a revolving credit facility in an LBO?", "Flexible liquidity for working-capital swings and short-term needs", 3, [
          ["Permanent acquisition funding that stays fully drawn through the hold", "Revolvers are usually undrawn or lightly drawn at close. Term debt and notes provide the permanent acquisition funding."],
          ["A bridge that is refinanced by high-yield notes shortly after closing", "That describes a bridge loan, which is a separate facility. A revolver stays in place as an ongoing liquidity line."],
          ["A standby line that cures covenant breaches when EBITDA falls short", "Drawing the revolver adds debt and can worsen leverage. It provides liquidity, not covenant protection."],
        ], "The revolver is a flexible liquidity backstop that can be drawn and repaid as operating cash moves. It is usually senior secured and is not intended to remain fully drawn as permanent acquisition financing."),
        order("lbo-3-q2", ["lbo-debt"], "core", "Order these claims from most senior to most junior in a typical LBO capital stack.", ["First-lien secured debt (revolver and term loan)", "Second-lien secured term loan", "Senior unsecured notes", "Subordinated or mezzanine debt", "Sponsor common equity"], "Priority determines who is repaid first in a restructuring, which drives each tranche's required yield. The revolver and first-lien term loan usually share the same collateral pari passu, ahead of second-lien, unsecured, and subordinated claims. Common equity receives what is left."),
        choice("lbo-3-q3", ["lbo-debt"], "core", "What distinguishes mandatory amortization from an optional cash sweep?", "Amortization follows a fixed schedule; a sweep applies a share of excess cash", 1, [
          ["Amortization applies to bonds, while a sweep applies only to the revolver", "Both are term-loan features. Bonds usually have no amortization, and the revolver is repaid at the company's discretion."],
          ["Amortization varies with cash flow, while the sweep is a fixed annual payment", "This reverses them. Scheduled amortization is due regardless of performance; the sweep amount moves with excess cash flow."],
          ["Amortization reduces interest expense, while a sweep reduces principal", "Both repay principal, which in turn lowers future interest. They differ in what sets the amount."],
        ], "Scheduled amortization is due regardless of excess cash production, subject to the credit agreement. The sweep captures additional cash after defined deductions and accelerates repayment beyond that schedule."),
        multi("lbo-3-q4", ["lbo-debt", "lbo-covenants"], "core", "Which features generally make a debt tranche less risky to its lender?", [
          [false, "A longer maturity than the other tranches", "A longer maturity extends the lender's exposure and usually means being repaid after shorter tranches."],
          [true, "First-priority collateral"],
          [false, "PIK interest instead of cash interest", "PIK lets the claim compound without cash payments, which raises exposure and loss severity."],
          [false, "Subordination to a larger senior tranche", "Sitting behind other debt lowers recovery in a default, which adds risk."],
        ], "Collateral gives a lender first claim on specific assets, improving recovery in a default. Longer maturities, PIK interest, and subordination all leave the lender more exposed, which is why those tranches demand higher yields."),
        numeric("lbo-3-q5", ["lbo-debt"], "core", "A $240m term loan carries an 8.5% cash interest rate and has no intra-year repayment.", "What annual cash interest expense does the loan generate?", 20.4, "$m", "Cash interest equals average debt balance times the cash coupon. Applying 8.5% to $240m produces $20.4m of annual interest before considering fees, floors, or other tranches."),
        choice("lbo-3-q6", ["lbo-debt"], "core", "Why is interest commonly calculated on average debt balance in an annual LBO model?", "Debt changes during the year, so the average approximates the balance outstanding", 1, [
          ["Credit agreements require interest to be charged on the average annual balance", "Interest accrues on actual daily balances. The average is a modeling approximation for an annual period, not a contract term."],
          ["It avoids the circular reference that beginning-balance interest would create", "It's the other way around. Average balances create the circularity, because ending debt depends on cash flow after interest."],
          ["Beginning debt understates interest when repayments happen during the year", "When debt falls during the year, beginning debt overstates interest. The average corrects for that."],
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
        choice("lbo-4-q1", ["lbo-operating-model"], "core", "Why is EBITDA not the same as cash available to repay acquisition debt?", "Interest, taxes, capex, and working capital all use cash below EBITDA", 3, [
          ["Depreciation must be paid in cash before any debt can be repaid", "Depreciation is non-cash. Capex is the cash outflow; depreciation affects cash only through taxes."],
          ["EBITDA includes deferred revenue that must be reversed before it becomes cash", "Timing differences in revenue show up in working capital. The main gaps to cash are interest, taxes, capex, and working capital."],
          ["Lenders count only the EBITDA left after the sponsor's monitoring fees", "Monitoring fees are small and often added back in covenant EBITDA. The large gaps are interest, taxes, capex, and working capital."],
        ], "EBITDA is a starting point for cash generation, not the finish. A leveraged business must fund interest, taxes, capital spending, and working capital before residual cash can reduce debt."),
        numeric("lbo-4-q2", ["lbo-operating-model"], "core", "Revenue is $500m and EBITDA margin is 18%.", "What is EBITDA?", 90, "$m", "EBITDA equals revenue multiplied by EBITDA margin. Applying an 18% margin to $500m of revenue produces $90m of operating earnings before the cash items below EBITDA."),
        choice("lbo-4-q3", ["lbo-operating-model"], "core", "How does an increase in net working capital affect free cash flow?", "It reduces FCF because the extra operating assets must be funded", 0, [
          ["It increases FCF because more current assets mean more liquidity", "Higher receivables or inventory tie up cash. Increases in operating liabilities, such as payables, are what provide cash."],
          ["It has no effect because working capital stays on the balance sheet", "Balance-sheet changes are exactly what hits cash. More receivables or inventory means cash tied up rather than collected."],
          ["It reduces EBITDA, which then flows through to lower free cash flow", "Working capital sits below EBITDA. It reduces cash flow directly without changing EBITDA."],
        ], "Higher receivables or inventory ties up cash, while higher payables can provide cash. The LBO bridge subtracts an increase in net working capital because that funding is unavailable for debt repayment."),
        numeric("lbo-4-q4", ["lbo-operating-model"], "core", "EBITDA is $96m, depreciation is $14m, and the tax rate is 25%. There is no interest expense.", "What are cash taxes if taxable income equals EBIT?", 20.5, "$m", "EBIT is EBITDA less depreciation, or $82m. Applying the 25% tax rate gives $20.5m of cash taxes when no interest deduction or other tax adjustment is included."),
        multi("lbo-4-q5", ["lbo-operating-model", "lbo-debt"], "core", "Which items should reduce cash available for optional debt repayment?", [
          [true, "Cash interest"],
          [false, "Non-cash depreciation by itself", "Depreciation reduces taxable income but doesn't use cash, so subtracting it again would double count it."],
          [false, "Stock-based compensation expense", "Stock compensation is non-cash. It dilutes equity but doesn't use cash in the period."],
          [true, "Capital expenditures"],
        ], "Interest and capex require cash payments, as do taxes and working-capital investment. Depreciation and stock compensation are non-cash; they matter through taxes and dilution but don't use cash in the period."),
        numeric("lbo-4-q6", ["lbo-operating-model"], "core", "EBITDA is $125m, cash interest is $32m, cash taxes are $16m, capex is $24m, and net working capital increases by $7m.", "What is free cash flow before debt repayment?", 46, "$m", "Subtract all cash uses from EBITDA: $125m less $32m of interest, $16m of taxes, $24m of capex, and $7m of working-capital investment. The result is $46m before principal repayment."),
        impact("lbo-4-q7", ["lbo-operating-model"], "advanced", "Revenue is $640m at a 20% EBITDA margin. Cash interest is $35m, taxes are $18m, capex is $26m, and working capital uses $9m.", "Complete the operating cash bridge.", [["ebitda", "EBITDA", 128], ["cashuses", "Cash uses below EBITDA", 88], ["fcf", "Free cash flow before debt repayment", 40]], "A 20% margin on $640m produces $128m of EBITDA. The four cash uses total $88m, leaving $40m of free cash flow that can support amortization, a sweep, or liquidity.", "$m"),
        order("lbo-4-q8", ["lbo-operating-model", "lbo-debt"], "advanced", "Order the lines in a simplified annual LBO cash-flow build.", ["Project revenue from the growth assumptions", "Apply the margin to get EBITDA", "Subtract interest, taxes, capex, and working capital to get free cash flow", "Pay mandatory principal amortization", "Apply the remaining cash to the optional sweep"], "The operating forecast produces EBITDA, and subtracting interest, taxes, capex, and working capital gives free cash flow. That cash first covers contractual amortization, and whatever remains goes to the sweep."),
        numeric("lbo-4-q9", ["lbo-operating-model", "lbo-debt"], "advanced", "Free cash flow before principal is $52m. Mandatory amortization is $8m, minimum cash must increase by $5m, and 75% of remaining cash is swept.", "How much optional debt repayment occurs?", 29.25, "$m", "After $8m of mandatory amortization and $5m retained for minimum cash, excess cash is $39m. A 75% sweep applies $29.25m to optional repayment, with the rest retained."),
        model("lbo-4-q10", ["lbo-operating-model", "lbo-debt"], "interview", "Revenue is $700m, EBITDA margin is 19%, cash interest is $41m, taxes are $17m, capex is $28m, working capital uses $6m, and mandatory amortization is $9m. Minimum cash is already funded, and all cash left after amortization sweeps the term loan.", "Complete the first-year cash flow and debt-paydown model.", [
          { id: "operations", title: "Operating case", lines: [{ id: "ebitda", label: "EBITDA", response: "value", answer: 133 }, { id: "preprincipal", label: "Cash flow before principal", response: "value", answer: 41 }] },
          { id: "repayment", title: "Debt repayment", lines: [{ id: "mandatory", label: "Mandatory amortization", response: "value", answer: 9 }, { id: "sweep", label: "Optional sweep", response: "value", answer: 32 }, { id: "total", label: "Total principal reduction", response: "value", answer: 41 }] },
        ], "Revenue and margin produce $133m of EBITDA. Subtracting $41m of interest, $17m of taxes, $28m of capex, and $6m of working capital leaves $41m, all of which repays principal."),
      ],
    },
    {
      id: "lbo-5", moduleId: "lbo", index: 5, title: "MoIC and IRR",
      summary: "Calculate sponsor proceeds and understand how value and time shape returns.", difficulty: "advanced",
      questions: [
        choice("lbo-5-q1", ["lbo-returns"], "advanced", "What is the key difference between MoIC and IRR?", "MoIC measures total value returned; IRR also reflects timing", 2, [
          ["MoIC is stated gross of fees, while IRR is always net of fees", "Both can be stated gross or net. What separates them is timing, not fee treatment."],
          ["MoIC includes interim dividends, while IRR counts only exit proceeds", "Both include interim distributions. IRR also weights each cash flow by when it arrives."],
          ["MoIC is an annualized rate, while IRR is a cumulative multiple", "This reverses them. IRR is the annualized rate; MoIC is the cumulative multiple."],
        ], "MoIC divides total sponsor proceeds by invested equity and says nothing about speed. IRR is the annualized rate implied by the timing of contributions and distributions, so faster realization increases IRR for the same MoIC."),
        numeric("lbo-5-q2", ["lbo-returns", "lbo-sources-uses"], "advanced", "A sponsor funds $420m at close. In year two it contributes another $30m to fund an add-on, and in year three it receives a $50m dividend.", "What invested capital goes in the MoIC denominator?", 450, "$m", "Invested capital counts every contribution: $420m at close plus $30m in year two. The $50m dividend is a distribution, so it belongs in total proceeds, the numerator, rather than reducing the denominator."),
        numeric("lbo-5-q3", ["lbo-returns"], "advanced", "Exit-year EBITDA is $145m and the assumed exit multiple is 9.5x.", "What is exit enterprise value?", 1377.5, "$m", "Exit enterprise value equals $145m multiplied by 9.5x, which produces $1,377.5m. The sponsor does not receive this whole amount because remaining debt and other claims must be deducted."),
        numeric("lbo-5-q4", ["lbo-returns"], "advanced", "Exit enterprise value is $1,377.5m, debt is $410m, and cash is $22m.", "What is exit equity value?", 989.5, "$m", "Net debt is $410m less $22m of cash, or $388m. Subtracting net debt from $1,377.5m of enterprise value leaves $989.5m attributable to equity owners."),
        choice("lbo-5-q5", ["lbo-returns"], "advanced", "Two investments each return 2.0x with no interim distributions. Which has the higher IRR?", "The one that returns the proceeds sooner", 0, [
          ["The one held longer, since it compounds for more years", "Reaching the same 2.0x more slowly lowers the annualized return rather than raising it."],
          ["Neither, because matching MoICs imply matching IRRs", "Matching multiples don't imply matching annualized returns when proceeds arrive at different times."],
          ["The one with more debt, since leverage raises IRR", "Leverage affects how the 2.0x was reached, but given the same multiple, only timing changes IRR."],
        ], "IRR rewards speed because the same gain is earned over fewer years. A 2.0x return in three years is about 26%, while a 2.0x return in five years is about 15%."),
        multi("lbo-5-q6", ["lbo-returns", "lbo-drivers"], "advanced", "Which changes increase exit equity value if all other assumptions remain fixed?", [
          [false, "Higher transaction fees paid at entry", "Equity-funded entry fees raise the amount invested, which lowers returns, but they don't change exit enterprise value or exit debt."],
          [true, "Higher exit EBITDA"],
          [false, "A larger remaining debt balance", "More debt at exit is a larger claim deducted from enterprise value, so it reduces sponsor proceeds."],
          [true, "A higher exit valuation multiple"],
        ], "Exit equity is EBITDA times the exit multiple, less net debt. Higher EBITDA and a higher multiple raise enterprise value. More debt lowers exit equity, and entry fees change the amount invested, not the value at exit."),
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
        choice("lbo-6-q1", ["lbo-drivers"], "advanced", "What are the three standard sources of LBO value creation?", "EBITDA growth, debt paydown, and change in the valuation multiple", 3, [
          ["Revenue growth, margin expansion, and EBITDA growth", "Revenue and margin drive EBITDA, so this counts one source three times and leaves out debt paydown and the multiple."],
          ["EBITDA growth, the interest tax shield, and transaction fees", "The tax shield shows up through cash flow and debt paydown, and fees reduce returns rather than create value."],
          ["Debt paydown, dividend recapitalizations, and multiple expansion", "A recap returns cash early and lifts IRR, but it is financing, not value creation. EBITDA growth is missing."],
        ], "The standard attribution separates growth in the earnings base, reduction of debt claims, and movement in the market multiple. This framework shows which returns came from operations, cash generation, or valuation risk."),
        numeric("lbo-6-q2", ["lbo-drivers"], "advanced", "EBITDA grows from $84m at entry to $117.6m at exit, while the valuation multiple stays at 8.0x.", "How much enterprise value is created by EBITDA growth?", 268.8, "$m", "EBITDA increases by $33.6m. At a constant 8.0x multiple, that growth adds $268.8m of enterprise value, isolating operating improvement from multiple movement."),
        choice("lbo-6-q3", ["lbo-drivers", "lbo-sensitivities"], "advanced", "Why is underwriting material multiple expansion often considered aggressive?", "The exit multiple depends on market conditions the sponsor can't control", 1, [
          ["Credit agreements cap the exit multiple at the entry multiple", "Credit agreements don't constrain the sale price. The concern is forecasting discipline."],
          ["Gains from multiple expansion are taxed more heavily than operating gains", "Exit proceeds are taxed the same whatever drove them. The issue is that multiples are hard to forecast."],
          ["Multiple expansion usually happens only when EBITDA is declining", "Multiples and EBITDA can rise together. They're analyzed separately because the multiple depends on markets."],
        ], "A sponsor can influence operations and capital allocation more directly than market valuation. A prudent base case usually assumes a flat or lower exit multiple and treats expansion as upside rather than required performance."),
        numeric("lbo-6-q4", ["lbo-drivers"], "advanced", "Enterprise value remains $900m while net debt falls from $480m to $300m.", "How much equity value is created solely through deleveraging?", 180, "$m", "With enterprise value unchanged, each dollar of net debt reduction becomes an additional dollar of equity value. The $180m decline in net debt therefore creates $180m for equity owners."),
        multi("lbo-6-q5", ["lbo-drivers", "lbo-operating-model"], "advanced", "Which initiatives can increase EBITDA without relying on a higher exit multiple?", [
          [false, "Refinance debt at a lower interest rate", "Lower interest raises net income and cash flow, but interest sits below EBITDA, so EBITDA is unchanged."],
          [true, "Raise price while retaining customers"],
          [true, "Improve procurement and reduce unit costs"],
          [false, "Assume public-market multiples rise", "A market rerating changes the valuation multiple, not the operating EBITDA the company produces."],
        ], "Pricing and cost improvements raise operating profit. A market rerating changes the multiple rather than EBITDA, and cheaper debt lowers interest, which sits below EBITDA."),
        choice("lbo-6-q6", ["lbo-drivers", "lbo-sensitivities"], "advanced", "Why might an investment committee use a lower exit multiple than the entry multiple?", "It tests whether operating growth and paydown alone deliver the return", 2, [
          ["Accounting rules require exit value to be modeled below the purchase price", "No such rule exists. A lower multiple is a conservative assumption, not a requirement."],
          ["A lower multiple raises IRR by reducing the taxes paid at exit", "A lower multiple reduces sale proceeds and returns. It is used to stress the case, not to improve it."],
          ["Exit EBITDA is usually overstated, and the lower multiple corrects for it", "If EBITDA is overstated, fix the EBITDA forecast. The multiple assumption tests valuation risk separately."],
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
        choice("lbo-7-q1", ["lbo-sensitivities", "lbo-covenants"], "advanced", "What is the purpose of an LBO downside case?", "Test whether liquidity and debt service hold up when key assumptions miss", 2, [
          ["Estimate the sponsor's most likely return across a range of scenarios", "The most likely outcome is the base case. The downside deliberately models underperformance to test resilience."],
          ["Replace the base case once the deal has closed and actual results arrive", "The downside sits alongside the base case. It doesn't replace it after closing."],
          ["Find how far the exit multiple can rise before returns stop improving", "That's an upside sensitivity. The downside lowers assumptions to see whether the company can still service its debt."],
        ], "A useful downside lowers operational and valuation assumptions while testing interest coverage, minimum cash, covenant compliance, and debt maturity. It reveals whether the company has time and flexibility to recover."),
        numeric("lbo-7-q2", ["lbo-sensitivities"], "advanced", "Exit EBITDA is $112m. The exit multiple falls from 9.0x to 7.5x.", "How much exit enterprise value is lost?", 168, "$m", "The multiple declines by 1.5x. Multiplying that change by $112m of exit EBITDA gives a $168m decline in enterprise value before considering any debt change."),
        multi("lbo-7-q3", ["lbo-sensitivities", "lbo-covenants"], "advanced", "Which assumptions belong in a credible LBO downside case?", [
          [true, "Margin compression"],
          [true, "Higher borrowing costs on floating-rate debt"],
          [false, "A higher exit multiple to offset weaker EBITDA", "Offsetting weak operations with a richer multiple hides the downside instead of testing it."],
          [true, "A lower exit multiple"],
        ], "A credible downside puts pressure on operations, financing, and valuation together. Offsetting weaker results with a higher exit multiple would mask the stress the case is meant to reveal."),
        numeric("lbo-7-q4", ["lbo-debt", "lbo-sensitivities"], "advanced", "Average floating-rate debt is $325m and the reference rate rises by 150 basis points with no hedge.", "How much additional annual cash interest is incurred?", 4.875, "$m", "A 150-basis-point increase equals 1.5%. Multiplying 1.5% by $325m of floating-rate debt produces $4.875m of additional annual cash interest and reduces repayment capacity equally."),
        choice("lbo-7-q5", ["lbo-debt", "lbo-covenants"], "advanced", "What usually happens to an optional cash sweep when downside performance consumes all excess cash?", "Optional repayment falls or stops, so more debt remains", 1, [
          ["The company draws its revolver to keep the sweep on schedule", "Companies don't borrow to fund an optional sweep. The sweep simply falls with excess cash."],
          ["Mandatory amortization is deferred until the sweep can resume", "Scheduled amortization remains due. Deferring it would require a lender amendment."],
          ["The sweep percentage steps up to keep leverage on target", "A higher percentage of zero excess cash is still zero. Sweep step-downs are usually tied to lower leverage, not higher."],
        ], "The sweep is funded only from cash left after operating needs and contractual payments. If downside consumes that cash, deleveraging slows, future interest stays higher, and exit equity value is lower."),
        numeric("lbo-7-q6", ["lbo-covenants"], "advanced", "A maximum leverage covenant is 6.0x and projected net debt is $510m.", "What minimum EBITDA is required for compliance?", 85, "$m", "The covenant requires net debt divided by EBITDA to stay at or below 6.0x. Dividing $510m by 6.0x gives $85m of minimum EBITDA, before allowing any practical headroom."),
        impact("lbo-7-q7", ["lbo-sensitivities", "lbo-debt"], "advanced", "Base EBITDA is $120m and cash flow before principal is $42m. Downside EBITDA is 15% lower, and every dollar of EBITDA loss reduces cash flow equally.", "Complete the downside cash-flow effect.", [["ebitda", "Downside EBITDA ($m)", 102], ["fcf", "Downside cash flow before principal ($m)", 24], ["lostpaydown", "Debt paydown lost ($m)", 18]], "A 15% decline reduces EBITDA by $18m to $102m. With other items fixed, cash flow before principal also falls by $18m to $24m, leaving $18m more debt outstanding than in the base case."),
        order("lbo-7-q8", ["lbo-covenants"], "advanced", "Order the steps for diagnosing a projected liquidity shortfall.", ["Confirm the timing and size of the cash deficit", "Identify internal levers: revolver capacity and operating or capex cuts", "If those fall short, evaluate sponsor equity or a lender amendment", "Rerun the debt schedule, covenants, and returns with the chosen fix"], "Measure the shortfall first, then use the company's own levers before turning to the sponsor or lenders. Whatever fix is chosen changes debt, covenants, and returns, so the model is rerun rather than patched with a cash plug."),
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
        choice("lbo-8-q1", ["lbo-sponsor-actions"], "advanced", "What is a dividend recapitalization?", "The company borrows new debt and pays the proceeds to shareholders", 0, [
          ["The sponsor injects equity to repay debt ahead of a refinancing", "That is an equity contribution, the opposite cash direction from a dividend recap."],
          ["The company sells a division and distributes the sale proceeds", "That is a special dividend funded by an asset sale. A recap is funded with new debt."],
          ["Existing debt is swapped for preferred equity to cut cash interest", "That is a debt-for-equity exchange, typically in distress. A dividend recap adds debt and pays cash out."],
        ], "A dividend recap lets the sponsor realize cash before exit by adding debt to the company. It can improve IRR and reduce capital at risk, but it also increases interest, leverage, and downside exposure."),
        numeric("lbo-8-q2", ["lbo-sponsor-actions", "lbo-debt"], "advanced", "A company can support 5.5x leverage on $100m of EBITDA and currently has $430m of debt.", "How much incremental debt capacity is available for a recap?", 120, "$m", "Maximum debt at 5.5x is $550m. Subtracting the existing $430m balance leaves $120m of incremental capacity before fees, minimum liquidity, or lender restrictions."),
        choice("lbo-8-q3", ["lbo-debt", "lbo-sponsor-actions"], "advanced", "How does payment-in-kind interest differ from cash interest?", "PIK interest accrues to principal instead of being paid in cash", 3, [
          ["PIK interest is paid in the sponsor's shares rather than company cash", "Paying lenders in shares would be equity. PIK interest is paid by increasing the debt itself."],
          ["PIK interest carries a lower rate because it is paid later", "PIK debt usually carries a higher rate, since lenders wait longer and take more risk."],
          ["PIK interest is paid in cash, but only once a year instead of quarterly", "Payment frequency isn't the difference. PIK interest isn't paid in cash until maturity or repayment."],
        ], "PIK interest preserves near-term liquidity because no cash coupon is paid, but the unpaid amount compounds into debt. That trade can help cash flow today while reducing exit equity value later."),
        multi("lbo-8-q4", ["lbo-sponsor-actions", "lbo-sources-uses"], "advanced", "What are common effects of management rollover equity?", [
          [true, "It reduces the new cash funding needed"],
          [false, "It guarantees management a fixed return", "Rollover equity remains at risk and receives value only according to its place in the equity structure."],
          [false, "It is repaid ahead of sponsor equity at exit", "Rollover is usually common equity alongside the sponsor's, sharing pro rata rather than ranking ahead of it."],
          [true, "It aligns management with post-close equity value"],
        ], "Rollover converts part of management's proceeds into equity in the new company. It reduces the cash needed and aligns incentives, but it ranks alongside the sponsor's common equity and remains at risk."),
        numeric("lbo-8-q5", ["lbo-sponsor-actions", "lbo-drivers"], "advanced", "A platform with $80m of EBITDA buys a $20m EBITDA add-on for 6.0x. The combined company is valued at 8.0x before synergies.", "How much gross multiple-arbitrage value is created?", 40, "$m", "The add-on costs $120m but contributes $160m of value at the platform's 8.0x multiple. The $40m difference is gross multiple arbitrage before fees, financing costs, and execution risk."),
        choice("lbo-8-q6", ["lbo-sponsor-actions", "lbo-operating-model"], "advanced", "Why can an interest tax shield improve LBO cash flow?", "Interest is deductible, which lowers taxable income and cash taxes", 1, [
          ["Interest is excluded from EBITDA, so it reduces the tax base used by lenders", "EBITDA is an operating measure, not a tax base. The shield comes from deducting interest below EBIT."],
          ["Interest payments reduce the purchase price for tax purposes", "Tax basis depends on the deal structure, not interest. The shield comes from deducting interest each year."],
          ["Interest deductions are unlimited, so enough leverage cuts taxes to zero", "Many jurisdictions cap deductible interest, and a company can't deduct more than its taxable income supports."],
        ], "Deductible interest reduces taxable income, so the government effectively bears part of the financing cost through lower taxes. The benefit is limited by tax capacity and interest-deduction rules."),
        impact("lbo-8-q7", ["lbo-sponsor-actions", "lbo-returns"], "advanced", "A sponsor invested $400m. It receives a $100m recap dividend in year two and $700m at exit.", "Complete the sponsor cash return summary.", [["proceeds", "Total sponsor proceeds ($m)", 800], ["moic", "Gross MoIC", 2, 0.01], ["remaining", "Capital not yet returned after recap ($m)", 300]], "The sponsor receives $100m during ownership and $700m at exit, for $800m of total proceeds and 2.0x MoIC. The recap returns one quarter of the original check before exit, leaving $300m unrecovered at that point."),
        order("lbo-8-q8", ["lbo-sponsor-actions"], "advanced", "Order the core steps in evaluating an add-on acquisition.", ["Value the add-on on a standalone basis", "Combine the operating forecasts and quantify synergies", "Size incremental debt against combined EBITDA and set the equity funding", "Rerun the debt schedule and check covenant compliance", "Measure the effect on sponsor returns"], "Price the add-on on its own first, then combine it with the platform. Debt is sized on combined EBITDA, the debt schedule and covenants are rerun, and only then can you measure whether the deal improves sponsor returns."),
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
        choice("lbo-9-q5", ["lbo-mechanics", "lbo-returns"], "interview", "What is the fastest reliable sequence for a verbal paper LBO?", "Entry EV, entry debt, sponsor equity, exit EV, exit debt, then returns", 0, [
          ["Exit EV first, then work backward to the entry equity check", "Working backward suits a target-return question, but a standard paper LBO starts at entry so the equity check is known first."],
          ["Entry EV, exit EV, then subtract total debt paid down to get returns", "Paydown alone doesn't give exit equity. You need exit debt to bridge EV to equity, and entry equity as the denominator."],
          ["IRR first, then fill in the inputs needed to support it", "IRR is an output. It can't be supported until entry investment, exit proceeds, and timing are known."],
        ], "A disciplined sequence prevents missing a bridge or mixing enterprise and equity values. State each calculation clearly, keep units consistent, and finish by checking whether the return is plausible."),
        multi("lbo-9-q6", ["lbo-sensitivities", "lbo-returns"], "interview", "Which assumptions should you mention after solving a paper LBO base case?", [
          [true, "Exit multiple sensitivity"],
          [false, "The seller's original purchase price", "The seller's historical cost has no bearing on your returns. Focus on what drives exit value and timing."],
          [true, "Operating downside"],
          [true, "Hold-period effect on IRR"],
        ], "Strong answers move from arithmetic to judgment. Valuation, operating performance, and timing drive the result, so they are the sensitivities to call out. The seller's historical cost has no bearing on your return."),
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
        choice("lbo-10-q1", ["lbo-mechanics", "lbo-operating-model"], "interview", "Which dependency order best supports an integrated LBO model?", "Operations drive cash flow, which drives paydown, which drives returns", 2, [
          ["Debt schedule first, then operations, since interest sets the margins", "Interest sits below EBITDA and doesn't set operating margins. Operations come first."],
          ["Returns first, then back-solve revenue to hit the target IRR", "Returns are outputs of operating and financing assumptions, not inputs that set revenue."],
          ["Operations drive returns directly, with debt as a separate side schedule", "Ending debt is subtracted from exit EV to get equity, so the debt schedule sits between operations and returns."],
        ], "A linked model follows economic causality from operations through cash generation and financing to equity proceeds. Preserving that order prevents hardcoded returns and unsupported debt balances."),
        numeric("lbo-10-q2", ["lbo-operating-model", "lbo-debt"], "interview", "EBITDA is $150m, depreciation is $20m, cash interest is $45m, and the tax rate is 25%.", "What are cash taxes if taxable income is EBIT less interest?", 21.25, "$m", "EBIT is $130m after depreciation, and taxable income is $85m after cash interest. Applying a 25% tax rate produces $21.25m of cash taxes before other tax adjustments."),
        multi("lbo-10-q3", ["lbo-mechanics", "lbo-covenants"], "interview", "Which checks help validate an integrated LBO model?", [
          [false, "Sponsor IRR is hardcoded to the target return", "Hardcoding the desired output hides errors. IRR must be calculated from modeled contributions and distributions."],
          [true, "Sources equal uses"],
          [false, "Net income equals free cash flow each year", "Net income and FCF differ by D&A, capex, working capital, and other items, so they shouldn't match."],
          [true, "Debt never falls below zero"],
        ], "These checks reconcile transaction funding and debt mechanics. A model can calculate without errors and still be wrong, so explicit balance and boundary checks are essential. Net income and FCF differ by design, and a hardcoded IRR hides errors."),
        numeric("lbo-10-q4", ["lbo-debt", "lbo-covenants"], "interview", "Beginning cash is $12m, minimum cash is $10m, and pre-financing cash flow is negative $27m.", "How much revolver must be drawn to finish at minimum cash?", 25, "$m", "Without financing, cash would fall from $12m to negative $15m. Drawing $25m restores ending cash to the required $10m minimum and increases revolver debt by the same amount."),
        choice("lbo-10-q5", ["lbo-debt", "lbo-operating-model"], "interview", "What creates the common interest-cash-sweep circularity in an LBO model?", "Interest depends on debt; paydown depends on cash after interest", 3, [
          ["Taxes depend on interest, and interest depends on the tax rate", "Interest depends on the debt balance and rate, not on taxes. The loop runs through debt repayment."],
          ["Exit value depends on debt, and debt depends on the exit multiple", "Annual debt repayment doesn't depend on the exit multiple. The loop sits within each year's cash flow."],
          ["Revenue depends on capex, and capex is set as a percent of revenue", "In a standard model capex follows revenue, but revenue isn't driven by capex, so no loop forms."],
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

const LBO_HINTS: Record<string, string> = {
  "lbo-1-q1": "Think about who ends up owning the company and whose cash flow pays back the borrowing.",
  "lbo-1-q2": "Compare the size of the equity check with and without debt for the same purchase price.",
  "lbo-1-q3": "Lenders care about steady cash generation and limited reinvestment needs.",
  "lbo-1-q4": "Debt service doesn't fall when earnings do.",
  "lbo-1-q5": "You can't fund a deal before knowing its price, and free cash flow depends on the interest you owe.",
  "lbo-1-q6": "Enterprise value equals the purchase multiple times EBITDA.",
  "lbo-1-q7": "Sponsor equity fills whatever the debt doesn't cover.",
  "lbo-1-q8": "Exit equity is exit EV less net debt. MoIC is exit equity divided by the equity invested.",
  "lbo-1-q9": "Divide EBITDA by cash interest.",
  "lbo-1-q10": "Debt is unchanged, so the entire drop in enterprise value lands on the equity.",
  "lbo-2-q1": "Uses are where the money goes; sources are where it comes from.",
  "lbo-2-q2": "Cash the business doesn't need to operate can help pay for the deal.",
  "lbo-2-q3": "Bridge from enterprise value to equity value: subtract debt, add cash.",
  "lbo-2-q4": "Add up everything the transaction has to pay for.",
  "lbo-2-q5": "Lenders and rolling owners commit their amounts first.",
  "lbo-2-q6": "Ask whether each item brings money into the deal or spends it.",
  "lbo-2-q7": "Subtract every non-sponsor source from total uses.",
  "lbo-2-q8": "Sum the non-sponsor sources, then divide the remaining plug by total uses.",
  "lbo-2-q9": "Higher uses raise the check and more debt lowers it. Net the two changes.",
  "lbo-2-q10": "Uses are purchase EV plus fees plus cash funded. Equity is uses less debt and rollover.",
  "lbo-3-q1": "Think about seasonal swings in receivables and inventory.",
  "lbo-3-q2": "Secured before unsecured, senior before subordinated, equity last.",
  "lbo-3-q3": "One amount is fixed in the credit agreement; the other moves with how much cash is left over.",
  "lbo-3-q4": "What improves a lender's recovery if the company defaults?",
  "lbo-3-q5": "Interest equals the balance times the rate.",
  "lbo-3-q6": "If debt falls during the year, which balance was outstanding while interest accrued?",
  "lbo-3-q7": "Both types of repayment reduce principal.",
  "lbo-3-q8": "Apply the sweep percentage to excess cash, then add mandatory amortization.",
  "lbo-3-q9": "Start from EBITDA and subtract each cash outflow.",
  "lbo-3-q10": "Multiply each beginning balance by its own rate, then subtract each tranche's repayment.",
  "lbo-4-q1": "EBITDA sits above several lines that still require cash.",
  "lbo-4-q2": "EBITDA equals revenue times the margin.",
  "lbo-4-q3": "When receivables or inventory grow, cash is tied up rather than collected.",
  "lbo-4-q4": "Taxes apply to EBIT here, so take out depreciation first.",
  "lbo-4-q5": "Only real cash outflows reduce cash. Non-cash charges don't.",
  "lbo-4-q6": "Start from EBITDA and subtract all four cash uses.",
  "lbo-4-q7": "Compute EBITDA first, then subtract the cash uses below it.",
  "lbo-4-q8": "Each step needs the output of the one before it.",
  "lbo-4-q9": "Take out mandatory amortization and the cash you must keep before applying the sweep percentage.",
  "lbo-4-q10": "Find free cash flow before principal first, then split it between amortization and the sweep.",
  "lbo-5-q1": "Which metric would change if the same proceeds arrived two years later?",
  "lbo-5-q2": "Contributions go in the denominator; distributions go in the numerator.",
  "lbo-5-q3": "Multiply exit EBITDA by the exit multiple.",
  "lbo-5-q4": "Net debt is debt less cash.",
  "lbo-5-q5": "The same gain over fewer years means a higher annual rate.",
  "lbo-5-q6": "Exit equity is EBITDA times the multiple, less net debt. Which changes raise that?",
  "lbo-5-q7": "MoIC is proceeds divided by invested capital.",
  "lbo-5-q8": "IRR is MoIC raised to the power of one over the years, minus one.",
  "lbo-5-q9": "MoIC ignores timing. For IRR, take the root that matches each hold period.",
  "lbo-5-q10": "Entry equity is EV less entry debt. Exit equity is exit EV less exit debt.",
  "lbo-6-q1": "Exit equity changes because the earnings base, the multiple, or the debt changes.",
  "lbo-6-q2": "Multiply the EBITDA increase by the constant multiple.",
  "lbo-6-q3": "Which part of exit value can the sponsor actually influence?",
  "lbo-6-q4": "With enterprise value fixed, each dollar of debt repaid moves to equity.",
  "lbo-6-q5": "The multiple is a market input. EBITDA comes from the business.",
  "lbo-6-q6": "A lower multiple removes help from the market. What's left to drive returns?",
  "lbo-6-q7": "Value EBITDA growth at the entry multiple, and value the multiple change on exit EBITDA.",
  "lbo-6-q8": "Required enterprise value is target equity plus net debt.",
  "lbo-6-q9": "Work backward: target equity, then enterprise value, then EBITDA.",
  "lbo-6-q10": "The three effects should add up to the change in equity value.",
  "lbo-7-q1": "What does the company have to keep paying even if things go wrong?",
  "lbo-7-q2": "Multiply the change in multiple by exit EBITDA.",
  "lbo-7-q3": "A credible downside stresses operations, financing, and valuation.",
  "lbo-7-q4": "150 basis points is 1.5%.",
  "lbo-7-q5": "The sweep only gets cash that's left after everything else.",
  "lbo-7-q6": "Minimum EBITDA is net debt divided by maximum leverage.",
  "lbo-7-q7": "With everything else fixed, cash flow falls dollar for dollar with EBITDA.",
  "lbo-7-q8": "Measure the gap before fixing it, and use internal options before asking outside parties.",
  "lbo-7-q9": "Headroom means operating below the covenant level, not at it.",
  "lbo-7-q10": "Run the same EV-to-equity bridge twice with each case's inputs.",
  "lbo-8-q1": "Follow the cash: where does it come from, and who receives it?",
  "lbo-8-q2": "Maximum debt is the leverage multiple times EBITDA. Subtract what's already borrowed.",
  "lbo-8-q3": "What happens to unpaid interest on a PIK instrument?",
  "lbo-8-q4": "Rollover equity sits in the same equity as the sponsor's.",
  "lbo-8-q5": "Compare what the add-on costs with what it's worth at the platform's multiple.",
  "lbo-8-q6": "Interest is subtracted before taxable income is calculated.",
  "lbo-8-q7": "Add the recap dividend to the exit proceeds.",
  "lbo-8-q8": "Debt is sized on the combined business, and returns depend on the resulting debt schedule.",
  "lbo-8-q9": "Apply management's ownership percentage to total common proceeds.",
  "lbo-8-q10": "The dividend is the new debt less fees. Total proceeds include both the dividend and the exit.",
  "lbo-9-q1": "Enterprise value is the multiple times EBITDA.",
  "lbo-9-q2": "Debt is the leverage multiple times EBITDA.",
  "lbo-9-q3": "Fees are a use, so they add to the equity check.",
  "lbo-9-q4": "Compound the growth: multiply by 1.08 four times.",
  "lbo-9-q5": "Start at entry and finish with returns.",
  "lbo-9-q6": "Which inputs, if wrong, would move the returns the most?",
  "lbo-9-q7": "Sum the four annual repayments and subtract them from opening debt.",
  "lbo-9-q8": "Exit EV is exit EBITDA times the multiple. Then subtract exit debt.",
  "lbo-9-q9": "MoIC is exit equity divided by the initial equity check.",
  "lbo-9-q10": "Remember to add fees to the entry equity check.",
  "lbo-10-q1": "Follow cause and effect from the business to the equity holders.",
  "lbo-10-q2": "Taxable income is EBIT less interest.",
  "lbo-10-q3": "A good check catches an error rather than hiding it.",
  "lbo-10-q4": "Find where cash would end without borrowing, then draw enough to reach the minimum.",
  "lbo-10-q5": "Trace what interest depends on, and what depends on interest.",
  "lbo-10-q6": "Repayments reduce debt; PIK interest adds to it.",
  "lbo-10-q7": "Go from EBITDA to EBIT to taxes, then subtract the cash uses.",
  "lbo-10-q8": "Follow the waterfall: revolver first, then amortization, then the sweep.",
  "lbo-10-q9": "Entry equity includes fees. Exit equity is exit EV less exit debt.",
  "lbo-10-q10": "Run the same bridge for each case, then compare equity values.",
};

export const lbo: Module = withHints(lboDraft, LBO_HINTS);
