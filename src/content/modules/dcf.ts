import type { Module } from "../types";

export const dcf: Module = {
  id: "dcf",
  name: "DCF",
  tagline: "Free cash flow, WACC, terminal value",
  description:
    "'Walk me through a DCF' is asked in almost every interview. The mechanics are learnable; the judgment about assumptions is what gets graded.",
  accent: "#f59e0b",
  icon: "◈",
  concepts: [
    {
      id: "dcf-ufcf",
      moduleId: "dcf",
      name: "Unlevered Free Cash Flow",
      blurb: "Building FCF from EBIT and why it is unlevered.",
    },
    {
      id: "dcf-wacc",
      moduleId: "dcf",
      name: "WACC",
      blurb: "Blending cost of equity and after-tax cost of debt.",
    },
    {
      id: "dcf-capm",
      moduleId: "dcf",
      name: "Cost of Equity & Beta",
      blurb: "CAPM, levered vs. unlevered beta, and the equity risk premium.",
    },
    {
      id: "dcf-terminal",
      moduleId: "dcf",
      name: "Terminal Value",
      blurb: "Gordon growth vs. exit multiple, and sanity-checking both.",
    },
    {
      id: "dcf-discounting",
      moduleId: "dcf",
      name: "Discounting & Mid-Year",
      blurb: "Present value mechanics and the mid-year convention.",
    },
    {
      id: "dcf-sensitivity",
      moduleId: "dcf",
      name: "Sensitivity & Judgment",
      blurb: "What actually moves the answer, and how to defend it.",
    },
  ],
  levels: [
    {
      id: "dcf-1",
      moduleId: "dcf",
      index: 1,
      title: "DCF Mechanics",
      summary: "The walkthrough, step by step, and building unlevered free cash flow.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "dcf-1-q1",
          kind: "order",
          concepts: ["dcf-ufcf", "dcf-terminal"],
          difficulty: "fundamentals",
          prompt: "Walk me through a DCF. Put the steps in order.",
          steps: [
            { id: "s1", text: "Project unlevered free cash flow for 5-10 years" },
            { id: "s2", text: "Calculate WACC as the discount rate" },
            { id: "s3", text: "Discount each projected cash flow to present value" },
            { id: "s4", text: "Calculate terminal value at the end of the projection period" },
            { id: "s5", text: "Discount terminal value back to present value" },
            { id: "s6", text: "Sum the discounted cash flows and terminal value to get enterprise value" },
            { id: "s7", text: "Bridge from enterprise value to equity value, then divide by diluted shares" },
          ],
          explanation:
            "Seven steps, and the last one is where candidates run out of steam. A DCF using unlevered free cash flow produces enterprise value, not equity value — so you must subtract net debt and other claims and divide by diluted shares to reach an implied share price. Finishing that bridge unprompted signals you have actually built one.",
        },
        {
          id: "dcf-1-q2",
          kind: "order",
          concepts: ["dcf-ufcf"],
          difficulty: "fundamentals",
          prompt: "Build unlevered free cash flow. Order the calculation.",
          steps: [
            { id: "s1", text: "Start with EBIT" },
            { id: "s2", text: "Multiply by (1 − tax rate) to get NOPAT" },
            { id: "s3", text: "Add back depreciation & amortization" },
            { id: "s4", text: "Subtract capital expenditures" },
            { id: "s5", text: "Subtract the increase in net working capital" },
          ],
          explanation:
            "Unlevered free cash flow = EBIT × (1 − t) + D&A − capex − ΔNWC. Starting at EBIT rather than net income is what makes it unlevered: interest never enters, so the cash flow belongs to all capital providers and is correctly discounted at WACC.",
        },
        {
          id: "dcf-1-q3",
          kind: "choice",
          concepts: ["dcf-ufcf", "dcf-wacc"],
          difficulty: "core",
          prompt: "Why do we use unlevered free cash flow with WACC rather than levered free cash flow?",
          options: [
            {
              id: "a",
              text: "Unlevered cash flow belongs to all capital providers, so it must be discounted at the blended cost of all capital — and the result is comparable across capital structures",
            },
            {
              id: "b",
              text: "Levered free cash flow is harder to project",
              rebuttal:
                "Projecting interest is not the obstacle. The issue is matching the cash flow to the right discount rate and the right output.",
            },
            {
              id: "c",
              text: "Unlevered free cash flow is always larger, producing a higher valuation",
              rebuttal:
                "A DCF is not a device for producing the number you want, and the discount rate adjusts anyway. Both approaches should converge in theory.",
            },
          ],
          answerId: "a",
          explanation:
            "Match the cash flow to the claimants. Unlevered cash flow goes to debt and equity together, so it is discounted at WACC and yields enterprise value. Levered free cash flow is after interest and goes only to equity, so it is discounted at the cost of equity and yields equity value directly. Mixing the two is the classic error.",
        },
        {
          id: "dcf-1-q4",
          kind: "numeric",
          concepts: ["dcf-ufcf"],
          difficulty: "core",
          context:
            "EBIT $400. Tax rate 25%. D&A $80. Capex $120. Net working capital increased $30.",
          prompt: "What is unlevered free cash flow?",
          answer: 230,
          unit: "$",
          explanation:
            "NOPAT = 400 × 0.75 = 300. Then 300 + 80 − 120 − 30 = 230. Note that D&A is added back and then capex is subtracted separately — they are not the same number, and the gap between them is one of the more informative things in a projection.",
          hint: "Tax EBIT first, then handle the non-cash and investment items.",
        },
        {
          id: "dcf-1-q5",
          kind: "choice",
          concepts: ["dcf-ufcf"],
          difficulty: "core",
          prompt:
            "In the final projection year of a DCF, what should the relationship between capex and D&A generally be?",
          options: [
            {
              id: "a",
              text: "Roughly equal — a business in steady state reinvests about what it depreciates",
            },
            {
              id: "b",
              text: "Capex should be well above D&A to reflect continued growth",
              rebuttal:
                "That is appropriate during the growth years, but the terminal year is meant to represent a mature steady state that can be perpetuated.",
            },
            {
              id: "c",
              text: "Capex should be zero because the asset base is complete",
              rebuttal:
                "Assets wear out. Zero capex in perpetuity implies the business eventually stops operating.",
            },
          ],
          answerId: "a",
          explanation:
            "Terminal value assumes the final year repeats forever with modest growth, so that year must be sustainable. Capex materially above D&A in the terminal year understates cash flow permanently; capex below D&A implies a shrinking asset base. Converging them is a standard sanity check, along with a normalized margin and a working capital change consistent with terminal growth.",
        },
      ],
    },
    {
      id: "dcf-2",
      moduleId: "dcf",
      index: 2,
      title: "WACC & Cost of Capital",
      summary: "CAPM, beta unlevering, and where the inputs actually come from.",
      difficulty: "core",
      questions: [
        {
          id: "dcf-2-q1",
          kind: "numeric",
          concepts: ["dcf-capm"],
          difficulty: "core",
          context: "Risk-free rate 4%. Equity risk premium 6%. Levered beta 1.3.",
          prompt: "What is the cost of equity, in percent?",
          answer: 11.8,
          tolerance: 0.05,
          unit: "%",
          explanation:
            "CAPM: cost of equity = risk-free + beta × equity risk premium = 4% + 1.3 × 6% = 11.8%. The risk-free rate is typically the 10-year or 20-year Treasury to match the long horizon of the cash flows. A size premium is often added for smaller companies.",
        },
        {
          id: "dcf-2-q2",
          kind: "numeric",
          concepts: ["dcf-wacc"],
          difficulty: "core",
          context:
            "Equity value $700m. Debt $300m. Cost of equity 12%. Pre-tax cost of debt 7%. Tax rate 25%.",
          prompt: "What is WACC, in percent?",
          answer: 9.975,
          tolerance: 0.05,
          unit: "%",
          explanation:
            "Total capital = 1,000. WACC = (700/1,000) × 12% + (300/1,000) × 7% × (1 − 0.25) = 8.4% + 1.575% = 9.975%, so about 10.0%. The after-tax adjustment on debt captures the fact that interest is deductible, which is why debt is the cheaper source of capital.",
          hint: "Weight by market values, and remember only debt gets the tax adjustment.",
        },
        {
          id: "dcf-2-q3",
          kind: "order",
          concepts: ["dcf-capm"],
          difficulty: "advanced",
          prompt:
            "You need a beta for a private company. Put the steps in order.",
          steps: [
            { id: "s1", text: "Collect levered betas for a set of public comparable companies" },
            { id: "s2", text: "Unlever each comp's beta using its own capital structure and tax rate" },
            { id: "s3", text: "Take the median or mean unlevered beta of the peer set" },
            { id: "s4", text: "Relever that beta at the target's capital structure and tax rate" },
            { id: "s5", text: "Plug the relevered beta into CAPM to get the cost of equity" },
          ],
          explanation:
            "Unlevering strips out each peer's financing risk to isolate business risk; relevering adds back the target's own financing risk. The formula is βU = βL / (1 + (1 − t) × D/E). Skipping the unlever step imports the peers' capital structures into your target, which is the whole thing the process exists to prevent.",
        },
        {
          id: "dcf-2-q4",
          kind: "choice",
          concepts: ["dcf-wacc"],
          difficulty: "advanced",
          prompt:
            "A company adds a large amount of debt to its capital structure. What happens to WACC?",
          options: [
            {
              id: "a",
              text: "It falls at first as cheap after-tax debt is added, then rises as financial distress risk pushes up both the cost of equity and the cost of debt",
            },
            {
              id: "b",
              text: "It falls continuously, since debt is always cheaper than equity",
              rebuttal:
                "That holds only while leverage is modest. At high leverage, equity holders demand more for bearing greater risk and lenders reprice too.",
            },
            {
              id: "c",
              text: "It is unchanged, because capital structure does not affect firm value",
              rebuttal:
                "That is Modigliani-Miller without taxes. Once you allow interest deductibility and bankruptcy costs, the U-shaped curve appears.",
            },
          ],
          answerId: "a",
          explanation:
            "WACC is U-shaped in leverage. Early debt lowers it through the tax shield. Past some point, distress costs dominate: beta rises with leverage, credit spreads widen, and WACC turns back up. The minimum is the theoretical optimal capital structure — a concept interviewers like, even though nobody can locate it precisely in practice.",
        },
      ],
    },
    {
      id: "dcf-3",
      moduleId: "dcf",
      index: 3,
      title: "Terminal Value",
      summary: "Two methods, and the sanity check that ties them together.",
      difficulty: "advanced",
      questions: [
        {
          id: "dcf-3-q1",
          kind: "numeric",
          concepts: ["dcf-terminal"],
          difficulty: "core",
          context:
            "Final year unlevered free cash flow $100. WACC 10%. Perpetuity growth rate 2.5%.",
          prompt: "What is terminal value using the Gordon growth method?",
          answer: 1366.67,
          tolerance: 1,
          unit: "$",
          explanation:
            "TV = FCF × (1 + g) / (WACC − g) = 100 × 1.025 / (0.10 − 0.025) = 102.5 / 0.075 = 1,366.7. The most common error is forgetting to grow the final year cash flow by one period before capitalizing it. Note also that this terminal value sits at the end of the final year and still needs discounting back.",
          hint: "Grow the cash flow one year forward before dividing.",
        },
        {
          id: "dcf-3-q2",
          kind: "choice",
          concepts: ["dcf-terminal"],
          difficulty: "advanced",
          prompt:
            "What is the upper bound on a defensible perpetuity growth rate, and why?",
          options: [
            {
              id: "a",
              text: "Roughly long-run GDP growth or inflation — a company growing faster forever would eventually become the entire economy",
            },
            {
              id: "b",
              text: "The company's historical revenue growth rate",
              rebuttal:
                "Historical growth is usually far above what is sustainable in perpetuity. Perpetuity means literally forever.",
            },
            {
              id: "c",
              text: "WACC minus one percent, to keep the formula stable",
              rebuttal:
                "The formula does break down as g approaches WACC, but that is a mathematical constraint. The economic constraint binds much earlier.",
            },
          ],
          answerId: "a",
          explanation:
            "Perpetuity growth is normally set between inflation and nominal GDP — typically 2-3% in developed markets. The reductio is clean: a company compounding at 6% forever in a 4% economy eventually exceeds the economy, which cannot happen. Interviewers ask this because a suspiciously high g is the easiest way to inflate a DCF.",
        },
        {
          id: "dcf-3-q3",
          kind: "choice",
          concepts: ["dcf-terminal", "dcf-sensitivity"],
          difficulty: "advanced",
          prompt:
            "You compute terminal value with the exit multiple method. What is the standard cross-check?",
          options: [
            {
              id: "a",
              text: "Back out the implied perpetuity growth rate and confirm it is economically reasonable",
            },
            {
              id: "b",
              text: "Confirm terminal value is less than half of enterprise value",
              rebuttal:
                "A useful instinct, but terminal value routinely exceeds 60-70% of enterprise value in a normal DCF. That fraction is a flag to discuss, not a rule to enforce.",
            },
            {
              id: "c",
              text: "Compare the exit multiple to the entry multiple and make them equal",
              rebuttal:
                "Holding the multiple flat is a common convention, but it is an assumption, not a check.",
            },
          ],
          answerId: "a",
          explanation:
            "The two methods are duals. Pick an exit multiple, solve for the growth rate it implies; or pick a growth rate and solve for the implied multiple. If your 10x exit multiple implies 5% perpetuity growth, the multiple is too aggressive. Presenting both, reconciled, is what a well-built DCF looks like.",
        },
        {
          id: "dcf-3-q4",
          kind: "numeric",
          concepts: ["dcf-terminal", "dcf-discounting"],
          difficulty: "interview",
          context:
            "Terminal value at the end of year 5 is $1,500. WACC is 10%. Use end-of-year discounting.",
          prompt: "What is the present value of terminal value?",
          answer: 931.38,
          tolerance: 2,
          unit: "$",
          explanation:
            "PV = 1,500 / 1.10^5 = 1,500 / 1.61051 = 931.4. The terminal value is stated as of the end of year 5, so it is discounted five periods — not six. Discounting one period too many is the most frequent arithmetic error in a DCF, and it understates value by about 10%.",
          hint: "The terminal value already sits at the end of year 5. How many periods back is that?",
        },
      ],
    },
    {
      id: "dcf-4",
      moduleId: "dcf",
      index: 4,
      title: "Interview Drills: DCF",
      summary: "Sensitivity, mid-year convention, and defending the output.",
      difficulty: "interview",
      questions: [
        {
          id: "dcf-4-q1",
          kind: "choice",
          concepts: ["dcf-discounting"],
          difficulty: "interview",
          prompt:
            "What does the mid-year convention do to your valuation, and why use it?",
          options: [
            {
              id: "a",
              text: "It raises the valuation, because it assumes cash flows arrive evenly through the year rather than in a lump at year-end, shortening the effective discount period",
            },
            {
              id: "b",
              text: "It lowers the valuation by adding half a year of discounting",
              rebuttal:
                "It removes half a year of discounting rather than adding it. Cash arriving sooner is worth more.",
            },
            {
              id: "c",
              text: "It has no effect on enterprise value, only on the timing of terminal value",
              rebuttal:
                "It shifts every projected cash flow, and it is usually applied to terminal value too.",
            },
          ],
          answerId: "a",
          explanation:
            "Discount factors become 1/(1+r)^0.5, 1/(1+r)^1.5, and so on. Since real businesses collect cash continuously rather than in a single December payment, the convention is more realistic and typically lifts value by a few percent. Be ready to say whether you applied it to terminal value as well — the consistent choice is yes.",
        },
        {
          id: "dcf-4-q2",
          kind: "multi",
          concepts: ["dcf-sensitivity"],
          difficulty: "interview",
          prompt:
            "Which assumptions typically move a DCF output the most?",
          options: [
            { id: "a", text: "WACC" },
            { id: "b", text: "Terminal growth rate or exit multiple" },
            { id: "c", text: "Terminal-year operating margin" },
            {
              id: "d",
              text: "Year 2 working capital assumption",
              rebuttal:
                "A single mid-projection working capital line is a rounding error against a terminal value that carries most of the enterprise value.",
            },
          ],
          answerIds: ["a", "b", "c"],
          explanation:
            "Because most of the value sits in terminal value, the inputs that scale it dominate: the discount rate, the terminal growth or exit multiple, and the normalized margin that sets terminal cash flow. This is exactly why a DCF is presented as a sensitivity table on WACC and terminal assumptions rather than as a single number.",
        },
        {
          id: "dcf-4-q3",
          kind: "choice",
          concepts: ["dcf-sensitivity", "dcf-wacc"],
          difficulty: "interview",
          prompt:
            "Your DCF produces a value 40% above the current share price. How do you respond?",
          options: [
            {
              id: "a",
              text: "Pressure-test the assumptions first, then articulate what the market must believe that you do not — and be willing to conclude the market is right",
            },
            {
              id: "b",
              text: "Recommend buying the stock — the DCF is the intrinsic value",
              rebuttal:
                "A DCF is a model, not a verdict. A 40% gap is more often a signal that an assumption is off than that the market has mispriced a widely covered company.",
            },
            {
              id: "c",
              text: "Adjust WACC upward until the model matches the market price",
              rebuttal:
                "Reverse-engineering to the answer you want destroys the analysis. Solving for the implied assumption is legitimate — but as a diagnostic you disclose, not a fudge you hide.",
            },
          ],
          answerId: "a",
          explanation:
            "The mature answer separates the model from the conclusion. Check the terminal assumptions and margin trajectory, then run the DCF in reverse: what growth and margin does the current price imply? If the market implies 3% growth and you underwrite 7%, the debate is about that gap, not about the model. Framing valuation as a disagreement about assumptions is how the job is actually done.",
        },
        {
          id: "dcf-4-q4",
          kind: "impact",
          mode: "direction",
          concepts: ["dcf-wacc", "dcf-sensitivity"],
          difficulty: "interview",
          context:
            "The risk-free rate rises 100 basis points. Everything else about the business is unchanged.",
          prompt: "Directionally, what happens to each?",
          lines: [
            { id: "coe", label: "Cost of equity", answer: 1 },
            { id: "wacc", label: "WACC", answer: 1 },
            { id: "ev", label: "DCF enterprise value", answer: -1 },
          ],
          explanation:
            "A higher risk-free rate raises the cost of equity through CAPM and typically raises the cost of debt too, so WACC rises. A higher discount rate lowers the present value of every cash flow, and it compresses terminal value doubly because the denominator (WACC − g) widens. This is the mechanism behind long-duration assets selling off when rates rise.",
        },
      ],
    },
  ],
};
