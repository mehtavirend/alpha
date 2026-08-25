import type { Module } from "../types";

export const lbo: Module = {
  id: "lbo",
  name: "LBO",
  tagline: "Leverage, returns, sponsor math",
  description:
    "How private equity actually makes money. The paper LBO is a live-fire test: no spreadsheet, sixty seconds, an IRR at the end.",
  accent: "#f472b6",
  icon: "◑",
  concepts: [
    {
      id: "lbo-mechanics",
      moduleId: "lbo",
      name: "LBO Mechanics",
      blurb: "Sources and uses, entry equity, and the sponsor's balance sheet.",
    },
    {
      id: "lbo-debt",
      moduleId: "lbo",
      name: "Debt Structure",
      blurb: "Revolver, term loans, high yield, and the cash flow sweep.",
    },
    {
      id: "lbo-returns",
      moduleId: "lbo",
      name: "Returns: IRR & MoIC",
      blurb: "Computing returns and knowing the rules of thumb cold.",
    },
    {
      id: "lbo-drivers",
      moduleId: "lbo",
      name: "Value Creation Drivers",
      blurb: "Deleveraging, EBITDA growth, and multiple expansion.",
    },
    {
      id: "lbo-candidates",
      moduleId: "lbo",
      name: "LBO Candidates",
      blurb: "What makes a business financeable.",
    },
  ],
  levels: [
    {
      id: "lbo-1",
      moduleId: "lbo",
      index: 1,
      title: "LBO Fundamentals",
      summary: "Why leverage boosts returns, and what makes a good candidate.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "lbo-1-q1",
          kind: "choice",
          concepts: ["lbo-mechanics"],
          difficulty: "fundamentals",
          prompt: "Why does using debt increase a sponsor's equity returns?",
          options: [
            {
              id: "a",
              text: "The sponsor puts in less equity for the same asset, so any gain in enterprise value is spread over a smaller equity base — and the company's own cash flow repays the debt",
            },
            {
              id: "b",
              text: "Debt reduces the purchase price of the company",
              rebuttal:
                "The purchase price is what it is. Debt changes who funds it, not what it costs.",
            },
            {
              id: "c",
              text: "Interest payments increase net income through the tax shield",
              rebuttal:
                "Interest reduces net income. The tax shield softens the blow but never makes interest accretive to earnings.",
            },
          ],
          answerId: "a",
          explanation:
            "Two mechanisms. First, leverage: buy a $1,000 business with $300 of equity, and if it is worth $1,300 later with debt unchanged, equity has more than doubled. Second, amortization: the company's free cash flow pays down debt, so equity value grows even at a flat enterprise value. Leverage magnifies losses just as forcefully, which is why cash flow stability matters so much.",
        },
        {
          id: "lbo-1-q2",
          kind: "multi",
          concepts: ["lbo-candidates"],
          difficulty: "fundamentals",
          prompt: "What makes a company a good LBO candidate?",
          options: [
            { id: "a", text: "Stable, predictable free cash flow" },
            { id: "b", text: "Low capital expenditure requirements" },
            { id: "c", text: "A strong market position with defensible margins" },
            { id: "d", text: "Identifiable operational improvements or non-core assets to divest" },
            {
              id: "e",
              text: "High revenue growth funded by heavy reinvestment",
              rebuttal:
                "Hypergrowth companies consume cash rather than generating it, which is the opposite of what a levered balance sheet needs. They are venture and growth-equity assets, not LBO candidates.",
            },
          ],
          answerIds: ["a", "b", "c", "d"],
          explanation:
            "An LBO needs cash flow to service debt, so the profile is boring on purpose: predictable demand, modest capex, real competitive protection, and an identified path to improvement. Cyclicality is the enemy — a business whose EBITDA can halve in a downturn cannot carry 6x leverage through a cycle.",
        },
        {
          id: "lbo-1-q3",
          kind: "order",
          concepts: ["lbo-mechanics"],
          difficulty: "core",
          prompt: "Walk me through an LBO. Order the steps.",
          steps: [
            { id: "s1", text: "Determine entry enterprise value from the purchase multiple and LTM EBITDA" },
            { id: "s2", text: "Build sources and uses: how much debt the business can carry, with sponsor equity as the plug" },
            { id: "s3", text: "Project operating performance and free cash flow over the hold period" },
            { id: "s4", text: "Use free cash flow to pay down debt each year" },
            { id: "s5", text: "Calculate exit enterprise value from the exit multiple and exit-year EBITDA" },
            { id: "s6", text: "Subtract remaining net debt to get exit equity value" },
            { id: "s7", text: "Compute MoIC and IRR against the sponsor's initial equity check" },
          ],
          explanation:
            "The structural insight is that equity is the plug. You size debt against what lenders will fund and what cash flow will service, and the sponsor writes a check for the rest. Everything after that is a cash flow projection whose main job is retiring debt.",
        },
        {
          id: "lbo-1-q4",
          kind: "numeric",
          concepts: ["lbo-mechanics"],
          difficulty: "core",
          context:
            "A sponsor buys a company with $100m LTM EBITDA at 10.0x. Debt is 5.5x EBITDA. Transaction fees are $25m and are funded with additional equity.",
          prompt: "How large is the sponsor's equity check, in millions?",
          answer: 475,
          unit: "$m",
          explanation:
            "Uses = 1,000 purchase price + 25 fees = 1,025. Sources = 550 of debt, so sponsor equity = 1,025 − 550 = 475. Sources must always equal uses; whichever side is short, equity fills the gap. Fees are a real drag — that $25m immediately reduces returns without buying any earnings.",
          hint: "Sources equal uses. Solve for the equity line.",
        },
      ],
    },
    {
      id: "lbo-2",
      moduleId: "lbo",
      index: 2,
      title: "Debt Structure & Cash Sweep",
      summary: "The capital stack, seniority, and how debt actually gets repaid.",
      difficulty: "core",
      questions: [
        {
          id: "lbo-2-q1",
          kind: "order",
          concepts: ["lbo-debt"],
          difficulty: "core",
          prompt:
            "Order the capital stack from MOST senior (lowest cost) to MOST junior (highest cost).",
          steps: [
            { id: "s1", text: "Revolving credit facility" },
            { id: "s2", text: "Senior secured term loan (Term Loan A / B)" },
            { id: "s3", text: "Senior unsecured notes" },
            { id: "s4", text: "Subordinated / mezzanine debt" },
            { id: "s5", text: "Preferred equity" },
            { id: "s6", text: "Common equity" },
          ],
          explanation:
            "Seniority and cost move together for a reason: the tranche that gets paid first in a bankruptcy takes the least risk and accepts the lowest return. Revolvers and term loans are secured by assets with tight covenants; mezzanine sits behind everything with equity-like pricing and sometimes warrants; common equity is last in line and takes everything that remains.",
        },
        {
          id: "lbo-2-q2",
          kind: "choice",
          concepts: ["lbo-debt"],
          difficulty: "core",
          prompt: "What is a cash flow sweep?",
          options: [
            {
              id: "a",
              text: "A covenant requiring a set percentage of excess free cash flow to prepay debt, typically the most senior tranche first",
            },
            {
              id: "b",
              text: "A dividend paid to the sponsor from excess cash",
              rebuttal:
                "That is a dividend recapitalization, which lenders limit precisely because it moves cash away from debt service.",
            },
            {
              id: "c",
              text: "The revolver being drawn to fund working capital swings",
              rebuttal:
                "That is normal revolver usage. A sweep pushes cash toward lenders rather than pulling cash from them.",
            },
          ],
          answerId: "a",
          explanation:
            "The sweep is why an LBO deleverages. After mandatory amortization and interest, a stated share of remaining cash — often 50-100%, stepping down as leverage falls — must prepay debt rather than sit on the balance sheet or go to shareholders. In a model, the sweep is the line that converts operating performance into equity value.",
        },
        {
          id: "lbo-2-q3",
          kind: "numeric",
          concepts: ["lbo-debt"],
          difficulty: "advanced",
          context:
            "EBITDA $120m. Cash interest $45m. Mandatory amortization $10m. Capex $25m. Increase in working capital $5m. Cash taxes $12m.",
          prompt: "How much cash is available for the sweep, in millions?",
          answer: 23,
          unit: "$m",
          explanation:
            "120 − 45 interest − 12 taxes − 25 capex − 5 working capital = 33 of free cash flow, less 10 of mandatory amortization = 23 available to sweep. Total debt paydown this year is therefore 33. Note how much of EBITDA the interest bill consumes — that ratio is what a leveraged credit lives or dies by.",
          hint: "Work down from EBITDA to cash flow, then remove the required amortization.",
        },
        {
          id: "lbo-2-q4",
          kind: "choice",
          concepts: ["lbo-debt", "lbo-candidates"],
          difficulty: "advanced",
          prompt:
            "Lenders size a loan against an interest coverage ratio. What is the concern when EBITDA/interest approaches 2.0x?",
          options: [
            {
              id: "a",
              text: "There is little cushion — a moderate EBITDA decline puts the company near a covenant breach or an inability to service interest",
            },
            {
              id: "b",
              text: "The company is under-levered and leaving returns on the table",
              rebuttal:
                "2.0x coverage is tight, not loose. Sponsors and lenders generally want more headroom than that at close.",
            },
            {
              id: "c",
              text: "Coverage ratios only matter for investment grade issuers",
              rebuttal:
                "They matter most in leveraged credit, where they are the covenants that give lenders control.",
            },
          ],
          answerId: "a",
          explanation:
            "At 2.0x coverage, a 30% EBITDA decline puts you near 1.4x and inside most covenant thresholds. Because EBITDA ignores capex and working capital, real cash coverage is thinner still. This is the arithmetic behind why sponsors avoid cyclicals at high leverage, and why deals struck at peak EBITDA are the ones that end up restructuring.",
        },
      ],
    },
    {
      id: "lbo-3",
      moduleId: "lbo",
      index: 3,
      title: "Returns: IRR & MoIC",
      summary: "The paper LBO arithmetic, and the rules of thumb you should know by heart.",
      difficulty: "advanced",
      questions: [
        {
          id: "lbo-3-q1",
          kind: "numeric",
          concepts: ["lbo-returns"],
          difficulty: "core",
          context:
            "Entry: $100m EBITDA at 10.0x, with 5.0x of debt. Exit in year 5: $150m EBITDA at 10.0x, with net debt paid down to $300m.",
          prompt: "What is the MoIC?",
          answer: 2.4,
          tolerance: 0.05,
          unit: "x",
          explanation:
            "Entry: enterprise value 1,000, debt 500, so equity is 500. Exit: enterprise value 1,500, debt 300, so equity is 1,200. MoIC = 1,200 / 500 = 2.4x. Notice the decomposition: EBITDA grew 50% and debt fell 200, and together they turned a flat multiple into a 2.4x outcome.",
          hint: "Get equity value at both ends, then divide.",
        },
        {
          id: "lbo-3-q2",
          kind: "numeric",
          concepts: ["lbo-returns"],
          difficulty: "advanced",
          context: "The sponsor turns 2.4x over a five-year hold, with no interim distributions.",
          prompt: "What is the approximate IRR, in percent?",
          answer: 19.1,
          tolerance: 1.5,
          unit: "%",
          explanation:
            "IRR = 2.4^(1/5) − 1 ≈ 19%. Memorize the anchors so you can do this without a calculator: over five years, 2.0x is about 15%, 2.5x is about 20%, and 3.0x is about 25%. Over three years, 2.0x is about 26%. Being able to say '2.4x in five years, so call it 19%' in an interview is worth more than the precise number.",
          hint: "Take the fifth root of the multiple.",
        },
        {
          id: "lbo-3-q3",
          kind: "choice",
          concepts: ["lbo-returns"],
          difficulty: "advanced",
          prompt:
            "Two deals both return 2.5x. Deal A exits in year 3, Deal B in year 6. What does this tell you?",
          options: [
            {
              id: "a",
              text: "Deal A has a far higher IRR — roughly 36% versus 16% — because IRR is time-weighted while MoIC is not",
            },
            {
              id: "b",
              text: "They have the same IRR since the multiple is identical",
              rebuttal:
                "MoIC ignores time entirely. The same multiple earned in half the time is a dramatically better annualized return.",
            },
            {
              id: "c",
              text: "Deal B is better because it compounded for longer",
              rebuttal:
                "Longer holds only help if the multiple keeps growing. Reaching the same 2.5x more slowly is strictly worse.",
            },
          ],
          answerId: "a",
          explanation:
            "This is why sponsors report both metrics and why they chase early exits and dividend recaps. IRR rewards speed; MoIC rewards absolute dollars. A quick 3.0x on a small check can beat a slow 2.5x on IRR while returning less money to the fund, which is exactly the tension LPs push on.",
        },
        {
          id: "lbo-3-q4",
          kind: "multi",
          concepts: ["lbo-drivers"],
          difficulty: "advanced",
          prompt: "What are the three sources of value creation in an LBO?",
          options: [
            { id: "a", text: "EBITDA growth from revenue growth or margin expansion" },
            { id: "b", text: "Debt paydown using free cash flow" },
            { id: "c", text: "Multiple expansion between entry and exit" },
            {
              id: "d",
              text: "The interest tax shield on acquisition debt",
              rebuttal:
                "The tax shield is real and helps free cash flow, but it is a contributor to debt paydown rather than a separate pillar in the standard framework.",
            },
          ],
          answerIds: ["a", "b", "c"],
          explanation:
            "Every sponsor return attribution breaks into these three. Deleveraging is the most reliable and depends only on cash generation. EBITDA growth is where operating teams earn their fees. Multiple expansion is largely market timing, which is why underwriting to it is considered undisciplined — most committees require the base case to assume exit at or below the entry multiple.",
        },
      ],
    },
    {
      id: "lbo-4",
      moduleId: "lbo",
      index: 4,
      title: "Interview Drills: Paper LBO",
      summary: "Full sixty-second paper LBOs and the judgment questions around them.",
      difficulty: "interview",
      questions: [
        {
          id: "lbo-4-q1",
          kind: "numeric",
          concepts: ["lbo-mechanics", "lbo-returns"],
          difficulty: "interview",
          context:
            "Paper LBO. Buy a company at 8.0x $50m EBITDA with 4.0x leverage. EBITDA grows to $70m by year 5. Cumulative free cash flow over the hold pays down $80m of debt. Exit at 8.0x.",
          prompt: "What is the MoIC?",
          answer: 2.2,
          tolerance: 0.05,
          unit: "x",
          explanation:
            "Entry: EV 400, debt 200, equity 200. Exit: EV = 70 × 8 = 560, debt = 200 − 80 = 120, equity = 440. MoIC = 440 / 200 = 2.2x, which is roughly a 17% IRR over five years. Of the 240 of equity value created, 160 came from EBITDA growth and 80 from debt paydown, with nothing from the multiple.",
          hint: "Entry equity, exit equity, divide. The multiple is unchanged.",
        },
        {
          id: "lbo-4-q2",
          kind: "impact",
          mode: "value",
          concepts: ["lbo-returns", "lbo-drivers"],
          difficulty: "interview",
          context:
            "In the deal above, the exit multiple compresses from 8.0x to 7.0x. Everything else holds.",
          prompt: "What is the new exit equity value and MoIC?",
          unit: "",
          lines: [
            { id: "eq", label: "Exit equity value ($m)", answer: 370, tolerance: 2 },
            { id: "moic", label: "MoIC (enter as 1.85 for 1.85x)", answer: 1.85, tolerance: 0.03 },
          ],
          explanation:
            "Exit EV = 70 × 7 = 490, less 120 of debt gives 370 of equity, so MoIC = 370 / 200 = 1.85x — about 13% IRR, down from 17%. One turn of multiple compression cost roughly four points of IRR. This sensitivity is why investment committees stress-test the exit multiple before anything else.",
        },
        {
          id: "lbo-4-q3",
          kind: "choice",
          concepts: ["lbo-drivers", "lbo-candidates"],
          difficulty: "interview",
          prompt:
            "A sponsor and a strategic bid on the same asset. Why can the strategic usually pay more?",
          options: [
            {
              id: "a",
              text: "The strategic can underwrite synergies and accepts a lower required return, while the sponsor needs a roughly 20% IRR on a standalone business",
            },
            {
              id: "b",
              text: "Strategics have cheaper access to debt financing",
              rebuttal:
                "Investment grade strategics do borrow more cheaply, but the decisive gap is synergies and required return, not the debt cost.",
            },
            {
              id: "c",
              text: "Sponsors are barred from paying control premiums",
              rebuttal:
                "Sponsors pay control premiums constantly. Their constraint is the return threshold their fund has promised LPs.",
            },
          ],
          answerId: "a",
          explanation:
            "A strategic buys cash flows it can improve by folding them into an existing platform, and its hurdle is its own cost of capital — perhaps 8-10%. A sponsor buys the business as it stands and must clear roughly 20% to justify the fund's fees. This is also why an LBO analysis is usually treated as the floor on a football field: it shows the price at which the least aggressive credible buyer still clears its hurdle.",
        },
      ],
    },
  ],
};
