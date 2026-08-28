import type { Module } from "../../types";

export const valuation: Module = {
  id: "valuation",
  name: "Valuation",
  tagline: "Enterprise value, multiples, comps",
  description:
    "The vocabulary of the job. Enterprise versus equity value is the single most common place candidates quietly lose credibility.",
  accent: "#60a5fa",
  icon: "◧",
  concepts: [
    {
      id: "val-ev-eq",
      moduleId: "valuation",
      name: "Enterprise vs. Equity Value",
      blurb: "The bridge between what the business is worth and what shareholders own.",
    },
    {
      id: "val-multiples",
      moduleId: "valuation",
      name: "Multiples",
      blurb: "Which numerator pairs with which denominator, and why.",
    },
    {
      id: "val-comps",
      moduleId: "valuation",
      name: "Comparable Companies",
      blurb: "Selecting a peer set and reading the spread.",
    },
    {
      id: "val-precedents",
      moduleId: "valuation",
      name: "Precedent Transactions",
      blurb: "Control premiums, synergies, and why precedents run high.",
    },
    {
      id: "val-methodologies",
      moduleId: "valuation",
      name: "Methodology Selection",
      blurb: "Ranking the approaches and defending the football field.",
    },
    {
      id: "val-ebitda",
      moduleId: "valuation",
      name: "EBITDA & Operating Metrics",
      blurb: "What EBITDA proxies for, and what has to be normalised out of it.",
    },
    {
      id: "val-diluted",
      moduleId: "valuation",
      name: "Diluted Shares",
      blurb: "Treasury stock method, options, and convertibles.",
    },
  ],
  levels: [
    /* ------------------------------------------------------------ level 1 */
    {
      id: "val-b1",
      moduleId: "valuation",
      index: 1,
      title: "Enterprise Value Basics",
      summary: "What EV and equity value each represent, and what sits in between.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "val-b1-q1",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "What does enterprise value represent?",
          options: [
            { id: "a", text: "The company's market capitalization", rebuttal: "Market cap is the equity slice only. EV covers every capital provider." },
            { id: "b", text: "The value of the company's core operations to all investors" },
            { id: "c", text: "The value of equity plus dividends" },
            { id: "d", text: "The total assets on the balance sheet" },
          ],
          answerId: "b",
          explanation:
            "Enterprise Value represents the total value of a company's core operating business to all capital providers (both debt and equity holders), excluding non-operating assets like excess cash.",
        },
        {
          id: "val-b1-q2",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "What does equity value represent?",
          options: [
            { id: "a", text: "The value to all investors", rebuttal: "That is enterprise value. Equity value is what is left after the debt holders are paid." },
            { id: "b", text: "The value of debt" },
            { id: "c", text: "The value attributable to shareholders" },
            { id: "d", text: "The liquidation value" },
          ],
          answerId: "c",
          explanation:
            "Equity Value (Market Capitalization) represents the value belonging specifically to common shareholders, what they would receive after all debt and other obligations are paid.",
        },
        {
          id: "val-b1-q3",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "Which formula correctly expresses enterprise value?",
          options: [
            { id: "a", text: "EV = Equity Value – Debt + Cash", rebuttal: "Signs inverted. Debt is a claim you assume; cash is a claim you get back." },
            { id: "b", text: "EV = Equity Value + Debt – Cash" },
            { id: "c", text: "EV = Assets – Liabilities" },
            { id: "d", text: "EV = Market Cap + Retained Earnings" },
          ],
          answerId: "b",
          explanation:
            "Standard EV formula: EV = Equity Value + Debt - Cash. Add debt (claim on the company) and subtract cash (non-operating asset that reduces net acquisition cost).",
        },
        {
          id: "val-b1-q4",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "Why do we subtract cash in the enterprise value formula?",
          options: [
            { id: "a", text: "Cash is not an operating asset" },
            { id: "b", text: "Cash increases net debt" },
            { id: "c", text: "Cash always belongs to lenders" },
            { id: "d", text: "Cash is taxed differently" },
          ],
          answerId: "a",
          explanation:
            "Cash is subtracted because it's an excess, non-operating asset not needed to generate operating earnings. When acquiring a company, you effectively get the cash back, reducing your net cost.",
          hint: "Think about buying the company: the cash on its balance sheet comes back to you at close.",
        },
        {
          id: "val-b1-q5",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "Which of the following is not a component of enterprise value?",
          options: [
            { id: "a", text: "Debt" },
            { id: "b", text: "Preferred Stock" },
            { id: "c", text: "Minority Interest" },
            { id: "d", text: "Accounts Payable" },
          ],
          answerId: "d",
          explanation:
            "Accounts Payable is an operating liability, not part of the EV calculation. EV includes Debt, Preferred Stock, and Minority Interest, all non-operational financing sources with claims on the company.",
          hint: "Operating liabilities are already reflected in the earnings you are applying the multiple to.",
        },
        {
          id: "val-b1-q6",
          kind: "choice",
          concepts: ["val-ev-eq", "val-diluted"],
          difficulty: "fundamentals",
          prompt: "What does the market capitalization of a company represent?",
          options: [
            { id: "a", text: "Book value of equity", rebuttal: "Book value is an accounting figure. Market cap is what the market will pay today." },
            { id: "b", text: "Current share price × diluted shares outstanding" },
            { id: "c", text: "Total debt minus cash" },
            { id: "d", text: "Operating value" },
          ],
          answerId: "b",
          explanation:
            "Market Capitalization = Share Price × Shares Outstanding. It represents the total market value of a company's equity. Use diluted shares for completeness in valuation work.",
        },
        {
          id: "val-b1-q7",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "Which of the following is an example of a non-operating asset?",
          options: [
            { id: "a", text: "Accounts Receivable" },
            { id: "b", text: "Inventory" },
            { id: "c", text: "Cash and Marketable Securities" },
            { id: "d", text: "PP&E" },
          ],
          answerId: "c",
          explanation:
            "Cash and marketable securities don't generate operating returns, they're financial assets. A/R, Inventory, and PP&E are all operational assets used in the core business.",
        },
        {
          id: "val-b1-q8",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "fundamentals",
          prompt: "Which valuation multiple uses enterprise value in the numerator?",
          options: [
            { id: "a", text: "P/E", rebuttal: "Price is equity value, so the denominator has to be an equity metric like net income." },
            { id: "b", text: "EV/EBITDA" },
            { id: "c", text: "Price/Book" },
            { id: "d", text: "Dividend Yield" },
          ],
          answerId: "b",
          explanation:
            "EV/EBITDA uses Enterprise Value in the numerator, making it capital structure-neutral. It compares enterprise value to operating earnings available to all investors.",
        },
        {
          id: "val-b1-q9",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "fundamentals",
          prompt: "Which valuation multiple uses equity value in the numerator?",
          options: [
            { id: "a", text: "EV/EBITDA" },
            { id: "b", text: "EV/EBIT" },
            { id: "c", text: "P/E" },
            { id: "d", text: "EV/Sales" },
          ],
          answerId: "c",
          explanation:
            "P/E = Price (Equity Value) / Earnings (Net Income). Equity value in numerator, earnings to equity holders in denominator. Capital structure-dependent metric.",
        },
        {
          id: "val-b1-q10",
          kind: "choice",
          concepts: ["val-ebitda"],
          difficulty: "fundamentals",
          prompt: "What does EBITDA approximate?",
          options: [
            { id: "a", text: "Cash flow available to all investors" },
            { id: "b", text: "Net income to equity holders" },
            { id: "c", text: "Free cash flow to equity" },
            { id: "d", text: "GAAP profit", rebuttal: "EBITDA is not a GAAP measure at all, it is a constructed proxy." },
          ],
          answerId: "a",
          explanation:
            "EBITDA (Earnings Before Interest, Taxes, Depreciation, Amortization) approximates operating cash flow before financing costs, taxes, and working capital changes, available to both debt and equity holders.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 2 */
    {
      id: "val-b2",
      moduleId: "valuation",
      index: 2,
      title: "EV Mechanics",
      summary: "Running the bridge in both directions, and what actually moves EV.",
      difficulty: "core",
      questions: [
        {
          id: "val-b2-q1",
          kind: "numeric",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          context: "A company has a $200M market cap, $50M of debt, and $10M of cash.",
          prompt: "What is enterprise value, in millions?",
          answer: 240,
          unit: "$M",
          format: "$ in millions",
          explanation: "EV = Market Cap + Debt - Cash = $200M + $50M - $10M = $240M.",
        },
        {
          id: "val-b2-q2",
          kind: "numeric",
          concepts: ["val-multiples"],
          difficulty: "core",
          context: "A company's EV/EBITDA multiple is 8x and EBITDA is $50M.",
          prompt: "What is enterprise value, in millions?",
          answer: 400,
          unit: "$M",
          format: "$ in millions",
          explanation: "EV = EV/EBITDA × EBITDA = 8 × $50M = $400M.",
        },
        {
          id: "val-b2-q3",
          kind: "numeric",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          context: "EV is $400M, debt is $100M and cash is $20M.",
          prompt: "What is equity value, in millions?",
          answer: 320,
          unit: "$M",
          format: "$ in millions",
          explanation:
            "Rearranging the EV formula: Equity Value = EV - Debt + Cash = $400M - $100M + $20M = $320M.",
          hint: "Run the bridge backwards: subtract what you added, add back what you subtracted.",
        },
        {
          id: "val-b2-q4",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          prompt: "Which of the following would decrease enterprise value?",
          options: [
            { id: "a", text: "Issue new debt", rebuttal: "Debt raised as cash is EV-neutral; debt is a component of EV, so issuing it alone does not reduce EV." },
            { id: "b", text: "Repay debt" },
            { id: "c", text: "Acquire another company" },
            { id: "d", text: "Increase EBITDA" },
          ],
          answerId: "b",
          explanation:
            "Repaying debt decreases EV because debt is a component of EV. EV = Equity + Debt - Cash, so reducing debt reduces EV (all else equal).",
        },
        {
          id: "val-b2-q5",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          prompt: "If a company issues stock and keeps the cash, what happens to EV?",
          options: [
            { id: "a", text: "EV increases", rebuttal: "Equity value rises, but so does cash, and cash is subtracted. They cancel." },
            { id: "b", text: "EV decreases" },
            { id: "c", text: "EV stays the same" },
            { id: "d", text: "EV doubles" },
          ],
          answerId: "c",
          explanation:
            "Issuing stock increases Equity Value by X and increases Cash by X. Since EV = Equity + Debt - Cash, the equity increase is offset by the cash increase, leaving EV unchanged.",
          hint: "Nothing about the operating business changed, so EV should not change either.",
        },
        {
          id: "val-b2-q6",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          prompt: "If a company uses $100M in cash to repay debt, what happens to EV?",
          options: [
            { id: "a", text: "No change" },
            { id: "b", text: "Increases $100M" },
            { id: "c", text: "Decreases $100M", rebuttal: "Debt falls $100M, but the cash you subtract also falls $100M. The two offset exactly." },
            { id: "d", text: "Increases $50M" },
          ],
          answerId: "a",
          explanation:
            "Cash ↓$100M and Debt ↓$100M. In the EV formula (EV = Equity + Debt - Cash), both components change by the same amount in opposite directions, so EV is unchanged.",
        },
        {
          id: "val-b2-q7",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          prompt: "Which of the following is added to equity value to calculate EV?",
          options: [
            { id: "a", text: "Cash" },
            { id: "b", text: "Deferred Tax Asset" },
            { id: "c", text: "Debt" },
            { id: "d", text: "Treasury Stock" },
          ],
          answerId: "c",
          explanation:
            "EV = Equity Value + Debt - Cash. Debt is added to equity value because it represents another claim on the company's assets and cash flows.",
        },
        {
          id: "val-b2-q8",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          prompt: "Why is minority interest added to enterprise value?",
          options: [
            { id: "a", text: "To reflect control premium" },
            {
              id: "b",
              text: "Because consolidated EBITDA includes minority-owned subsidiaries",
            },
            { id: "c", text: "To adjust for tax differences" },
            { id: "d", text: "To exclude non-controlling shareholders" },
          ],
          answerId: "b",
          explanation:
            "When you consolidate a majority-owned subsidiary, you include 100% of its EBITDA but only own part of it. Minority interest represents the portion owned by others, so it's added to EV to reflect the full enterprise value.",
          hint: "The rule is consistency: if 100% of the earnings are in the denominator, 100% of the claims belong in the numerator.",
        },
        {
          id: "val-b2-q9",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "core",
          prompt:
            "If a company's EV/EBITDA multiple rises but EBITDA stays constant, what must have changed?",
          options: [
            { id: "a", text: "Market Cap increased" },
            { id: "b", text: "Debt decreased" },
            { id: "c", text: "Cash increased" },
            { id: "d", text: "All of the above" },
          ],
          answerId: "a",
          explanation:
            "If EV/EBITDA rises and EBITDA is constant, then EV must have increased. Since EV = Equity + Debt - Cash, the most likely driver is Market Cap (Equity Value) increasing.",
        },
        {
          id: "val-b2-q10",
          kind: "numeric",
          concepts: ["val-multiples"],
          difficulty: "core",
          context: "A company has EV of $500M and EBITDA of $50M.",
          prompt: "What is its EV/EBITDA multiple?",
          answer: 10,
          unit: "x",
          format: "Enter a multiple, e.g. 8",
          explanation: "EV/EBITDA = $500M / $50M = 10x.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 3 */
    {
      id: "val-b3",
      moduleId: "valuation",
      index: 3,
      title: "Choosing the Right Multiple",
      summary:
        "Which metric survives differences in tax, leverage and profitability.",
      difficulty: "advanced",
      questions: [
        {
          id: "val-b3-q1",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "advanced",
          prompt:
            "Which of the following multiples best compares companies with different tax rates?",
          options: [
            { id: "a", text: "P/E", rebuttal: "Net income is after tax, so a different tax rate changes the multiple without anything operational changing." },
            { id: "b", text: "EV/EBITDA" },
            { id: "c", text: "Price/Book" },
            { id: "d", text: "Dividend Yield" },
          ],
          answerId: "b",
          explanation:
            "EV/EBITDA is pre-tax (EBITDA is before taxes), so it's not affected by different tax rates. P/E uses Net Income which is post-tax, making comparisons difficult across different tax jurisdictions.",
        },
        {
          id: "val-b3-q2",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "advanced",
          prompt: "Why is P/E considered a post-debt multiple?",
          options: [
            { id: "a", text: "It uses Enterprise Value" },
            { id: "b", text: "It uses pre-interest income" },
            { id: "c", text: "It's based on Net Income, after interest expense" },
            { id: "d", text: "It ignores capital structure" },
          ],
          answerId: "c",
          explanation:
            "P/E is based on Net Income, which is calculated after interest expense has been deducted. Therefore, it's affected by capital structure (amount of debt) and is a \"post-debt\" metric.",
        },
        {
          id: "val-b3-q3",
          kind: "choice",
          concepts: ["val-ebitda", "val-comps"],
          difficulty: "advanced",
          prompt:
            "Which of the following items would you adjust out when normalizing EBITDA?",
          options: [
            { id: "a", text: "Recurring rent expense" },
            { id: "b", text: "One-time restructuring charge" },
            { id: "c", text: "Payroll" },
            { id: "d", text: "Cost of goods sold" },
          ],
          answerId: "b",
          explanation:
            "When normalizing EBITDA, remove non-recurring, one-time items like restructuring charges to show run-rate operating performance. Keep recurring operating expenses like rent, payroll, and COGS.",
        },
        {
          id: "val-b3-q4",
          kind: "choice",
          concepts: ["val-precedents", "val-methodologies"],
          difficulty: "advanced",
          prompt: "Which valuation method gives the highest value in strong markets?",
          options: [
            { id: "a", text: "DCF" },
            { id: "b", text: "Precedent Transactions" },
            { id: "c", text: "Public Comps", rebuttal: "Comps reflect where minority stakes trade, no control premium is embedded." },
            { id: "d", text: "Book Value" },
          ],
          answerId: "b",
          explanation:
            "Precedent Transactions typically yield the highest values because they include control premiums and often occur during favorable market conditions when buyers are aggressive. DCF is theoretical; public comps reflect current market.",
        },
        {
          id: "val-b3-q5",
          kind: "choice",
          concepts: ["val-methodologies"],
          difficulty: "advanced",
          prompt: "Which is the most theoretically correct valuation method?",
          options: [
            { id: "a", text: "DCF" },
            { id: "b", text: "Public Comps", rebuttal: "Comps tell you what the market is paying, not what the business is worth." },
            { id: "c", text: "Precedent Transactions" },
            { id: "d", text: "Book Value" },
          ],
          answerId: "a",
          explanation:
            "DCF is most theoretically sound because it values based on intrinsic cash flow generation ability, not market sentiment. It's forward-looking and captures the fundamental value drivers.",
        },
        {
          id: "val-b3-q6",
          kind: "choice",
          concepts: ["val-comps", "val-multiples"],
          difficulty: "advanced",
          prompt: "If a company's EV/EBITDA is lower than peers, it may indicate:",
          options: [
            { id: "a", text: "Overvaluation" },
            { id: "b", text: "Undervaluation" },
            { id: "c", text: "Higher growth", rebuttal: "Higher growth normally earns a premium multiple, not a discount." },
            { id: "d", text: "Lower margins" },
          ],
          answerId: "b",
          explanation:
            "Lower EV/EBITDA than peers suggests the company is cheaper relative to its earnings, potential undervaluation. However, could also indicate lower growth prospects or higher risk. Requires further analysis.",
          hint: "In an interview, always follow this answer with the reason a discount might be deserved.",
        },
        {
          id: "val-b3-q7",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "advanced",
          prompt: "Which multiple is most relevant for unprofitable companies?",
          options: [
            { id: "a", text: "P/E", rebuttal: "Negative earnings make the multiple meaningless." },
            { id: "b", text: "EV/EBITDA" },
            { id: "c", text: "EV/Sales" },
            { id: "d", text: "P/B" },
          ],
          answerId: "c",
          explanation:
            "Unprofitable companies have negative or no earnings, making P/E and EV/EBITDA unusable. EV/Sales works because revenue exists even without profitability. Also called EV/Revenue.",
        },
        {
          id: "val-b3-q8",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "advanced",
          prompt: "Which is most affected by differences in capital structure?",
          options: [
            { id: "a", text: "EV/EBITDA" },
            { id: "b", text: "EV/EBIT" },
            { id: "c", text: "P/E" },
            { id: "d", text: "EV/Sales" },
          ],
          answerId: "c",
          explanation:
            "P/E uses Net Income (post-interest), so it's heavily affected by leverage. High debt → high interest expense → lower Net Income → different P/E. EV multiples are capital structure-neutral.",
        },
        {
          id: "val-b3-q9",
          kind: "choice",
          concepts: ["val-ebitda"],
          difficulty: "advanced",
          prompt: "Which metric reflects operating profitability before non-cash charges?",
          options: [
            { id: "a", text: "EBITDA" },
            { id: "b", text: "EBIT", rebuttal: "EBIT is after depreciation and amortization, which are the non-cash charges in question." },
            { id: "c", text: "Net Income" },
            { id: "d", text: "Free Cash Flow" },
          ],
          answerId: "a",
          explanation:
            "EBITDA = Earnings Before Interest, Taxes, Depreciation, Amortization. It shows operating profitability before non-cash charges (D&A) and financing/tax effects.",
        },
        {
          id: "val-b3-q10",
          kind: "choice",
          concepts: ["val-multiples", "val-comps"],
          difficulty: "advanced",
          prompt:
            "If two firms have identical EV/EBITDA but different growth rates, which likely trades at a higher P/E?",
          options: [
            { id: "a", text: "The higher-growth firm" },
            { id: "b", text: "The lower-growth firm" },
            { id: "c", text: "Both equal" },
            { id: "d", text: "Not enough data" },
          ],
          answerId: "a",
          explanation:
            "Higher growth → higher future earnings → higher equity value → higher P/E. Even with same EV/EBITDA, the higher-growth firm commands a premium P/E because investors value earnings growth.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 4 */
    {
      id: "val-b4",
      moduleId: "valuation",
      index: 4,
      title: "Valuation Math Under Pressure",
      summary: "Multi-step bridges and implied multiples, done in your head.",
      difficulty: "interview",
      questions: [
        {
          id: "val-b4-q1",
          kind: "numeric",
          concepts: ["val-ev-eq"],
          difficulty: "interview",
          context:
            "EV is $600M, debt is $200M, cash is $50M and minority interest is $25M.",
          prompt: "What is equity value, in millions?",
          answer: 425,
          unit: "$M",
          format: "$ in millions",
          explanation:
            "Equity Value = EV - Debt + Cash - Minority Interest = $600M - $200M + $50M - $25M = $425M.",
          hint: "Everything you added to get to EV comes back out, minority interest included.",
        },
        {
          id: "val-b4-q2",
          kind: "numeric",
          concepts: ["val-ev-eq"],
          difficulty: "interview",
          context:
            "A company's market cap is $500M with $100M debt and $50M cash. It acquires a $100M target with 50% cash and 50% new debt.",
          prompt: "What is the new enterprise value, in millions?",
          answer: 700,
          unit: "$M",
          format: "$ in millions",
          explanation:
            "Initial EV = $500M + $100M - $50M = $550M. Add target EV: +$100M. Use $50M cash (reduces cash by $50M, increases EV by $50M net). Add $50M new debt (+$50M to EV). New EV = $550M + $100M + $50M = $700M.",
        },
        {
          id: "val-b4-q3",
          kind: "choice",
          concepts: ["val-multiples", "val-ev-eq"],
          difficulty: "interview",
          prompt:
            "If you increase a company's cash balance while keeping everything else constant, what happens to P/E?",
          options: [
            { id: "a", text: "Increases" },
            { id: "b", text: "Decreases" },
            { id: "c", text: "No change" },
            { id: "d", text: "Depends on dividends" },
          ],
          answerId: "c",
          explanation:
            "P/E = Price / EPS. If cash increases without operational change, neither Net Income nor share price should fundamentally change (cash is non-operating). P/E theoretically remains unchanged. Note: in practice, the market may revalue the company.",
        },
        {
          id: "val-b4-q4",
          kind: "choice",
          concepts: ["dcf-wacc"],
          difficulty: "interview",
          prompt: "In a DCF, what does WACC represent?",
          options: [
            {
              id: "a",
              text: "Weighted average cost of equity and debt for all investors",
            },
            { id: "b", text: "Required return to equity holders", rebuttal: "That is the cost of equity, one input into WACC." },
            { id: "c", text: "Cost of debt only" },
            { id: "d", text: "Tax rate × cost of capital" },
          ],
          answerId: "a",
          explanation:
            "WACC (Weighted Average Cost of Capital) = (E/V) × Cost of Equity + (D/V) × After-tax Cost of Debt. It's the blended cost of capital representing all investors' required returns.",
        },
        {
          id: "val-b4-q5",
          kind: "choice",
          concepts: ["dcf-wacc", "dcf-discounting"],
          difficulty: "interview",
          prompt: "If WACC decreases while free cash flow stays constant, what happens to enterprise value?",
          options: [
            { id: "a", text: "Increases" },
            { id: "b", text: "Decreases", rebuttal: "A smaller denominator makes each discounted cash flow larger, not smaller." },
            { id: "c", text: "No change" },
            { id: "d", text: "Becomes negative" },
          ],
          answerId: "a",
          explanation:
            "Lower discount rate (WACC) increases the present value of future cash flows. DCF formula: EV = Σ(FCF / (1+WACC)^t). Lower WACC in denominator → higher EV.",
        },
        {
          id: "val-b4-q6",
          kind: "choice",
          concepts: ["val-methodologies"],
          difficulty: "interview",
          prompt: "Which valuation method would you trust least in a cyclical industry?",
          options: [
            { id: "a", text: "DCF" },
            { id: "b", text: "Public Comps" },
            { id: "c", text: "Precedent Transactions" },
            { id: "d", text: "EV/Sales" },
          ],
          answerId: "a",
          explanation:
            "DCF requires long-term cash flow projections, which are highly unreliable in cyclical industries where earnings swing dramatically. Hard to forecast normalized performance. Comps and precedents provide market-based reality checks.",
          hint: "The theoretically best method is not always the most defensible one.",
        },
        {
          id: "val-b4-q7",
          kind: "numeric",
          concepts: ["val-multiples", "val-ev-eq"],
          difficulty: "interview",
          context:
            "EV/EBITDA is 10x, net debt is $100M, net income is $30M and EBITDA is $50M.",
          prompt: "What is the implied P/E multiple?",
          answer: 13.3,
          tolerance: 0.1,
          unit: "x",
          format: "Enter a multiple, e.g. 8",
          explanation:
            "EV = 10 × $50M = $500M. Equity Value = EV - Net Debt = $500M - $100M = $400M. P/E = $400M / $30M = 13.33x ≈ 13.3x.",
          hint: "Multiple to EV, EV across the bridge to equity, equity over net income.",
        },
        {
          id: "val-b4-q8",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "interview",
          prompt: "When would EV approximately equal equity value?",
          options: [
            { id: "a", text: "When the company has no debt and no cash" },
            { id: "b", text: "When the company is unprofitable" },
            { id: "c", text: "When its EBITDA = Net Income" },
            { id: "d", text: "When WACC = ROIC" },
          ],
          answerId: "a",
          explanation:
            "EV = Equity Value + Debt - Cash. If Debt = 0 and Cash = 0, then EV = Equity Value. This occurs when a company is all-equity financed with no excess cash.",
        },
        {
          id: "val-b4-q9",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "interview",
          prompt: "Which is a sign of overleveraging in a valuation context?",
          options: [
            { id: "a", text: "EV/EBITDA > P/E" },
            { id: "b", text: "EV/EBITDA < P/E" },
            { id: "c", text: "P/E increasing faster than EV/EBITDA" },
            { id: "d", text: "EV decreases when debt rises" },
          ],
          answerId: "a",
          explanation:
            "When EV/EBITDA > P/E, it suggests high debt burden. EV includes debt, making the EV multiple higher. This indicates significant leverage that's weighing on equity value and P/E.",
        },
        {
          id: "val-b4-q10",
          kind: "numeric",
          concepts: ["val-multiples", "val-ev-eq"],
          difficulty: "interview",
          context:
            "Net income is $60M, EBITDA is $100M, debt is $200M, cash is $20M and P/E is 12x.",
          prompt: "What is EV/EBITDA?",
          answer: 9,
          unit: "x",
          format: "Enter a multiple, e.g. 8",
          explanation:
            "Market Cap = P/E × NI = 12 × $60M = $720M. EV = $720M + $200M - $20M = $900M. EV/EBITDA = $900M / $100M = 9x.",
          hint: "Start from the equity side and walk the bridge the other way.",
        },
      ],
    },

    {
      id: "val-1",
      moduleId: "valuation",
      index: 5,
      title: "Enterprise Value & Equity Value",
      summary: "The bridge, in both directions, without hesitating.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "val-1-q1",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          prompt: "What does enterprise value represent?",
          options: [
            {
              id: "a",
              text: "The value of the core operating business, available to all capital providers",
            },
            {
              id: "b",
              text: "The market value of the company's shares",
              rebuttal:
                "That is equity value, market cap. Enterprise value sits above the capital structure and belongs to debt and equity holders together.",
            },
            {
              id: "c",
              text: "The total book value of assets on the balance sheet",
              rebuttal:
                "Book value is historical cost accounting. Enterprise value is a market-based measure of the operating business.",
            },
          ],
          answerId: "a",
          explanation:
            "Enterprise value is the value of the core operations, independent of how they are financed. That capital-structure neutrality is why it pairs with pre-interest metrics like EBITDA and EBIT, while equity value pairs with post-interest metrics like net income and EPS.",
        },
        {
          id: "val-1-q2",
          kind: "numeric",
          concepts: ["val-ev-eq"],
          difficulty: "fundamentals",
          context:
            "Share price $40. Diluted shares 50 million. Total debt $600m. Cash $150m. Preferred stock $50m. Noncontrolling interest $25m.",
          prompt: "What is enterprise value, in millions?",
          answer: 2525,
          unit: "$m",
          explanation:
            "Equity value = 40 × 50 = 2,000. Enterprise value = 2,000 + 600 debt + 50 preferred + 25 NCI − 150 cash = 2,525. Preferred and noncontrolling interest are added because they are claims on the operating business held by someone other than common shareholders.",
          hint: "Start at equity value, add every non-common claim, subtract non-operating assets.",
        },
        {
          id: "val-1-q3",
          kind: "multi",
          concepts: ["val-ev-eq", "val-multiples"],
          difficulty: "core",
          prompt: "Which multiples are internally consistent?",
          options: [
            { id: "a", text: "EV / EBITDA" },
            { id: "b", text: "EV / Revenue" },
            { id: "c", text: "P / E" },
            {
              id: "d",
              text: "EV / Net income",
              rebuttal:
                "Net income is after interest, so it belongs only to equity holders. Pairing it with enterprise value mismatches the numerator and denominator.",
            },
            {
              id: "e",
              text: "Equity value / EBITDA",
              rebuttal:
                "EBITDA is available to all capital providers, so it must be paired with enterprise value.",
            },
          ],
          answerIds: ["a", "b", "c"],
          explanation:
            "The rule: if the denominator is available to all capital providers (revenue, EBITDA, EBIT, unlevered free cash flow), the numerator must be enterprise value. If the denominator is after interest (net income, EPS, levered free cash flow), the numerator must be equity value.",
        },
        {
          id: "val-1-q4",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "core",
          prompt:
            "A company issues $200 of new debt and holds the proceeds in cash. What happens to enterprise value?",
          options: [
            {
              id: "a",
              text: "No change, debt rises $200 and cash rises $200, and they offset in the bridge",
            },
            {
              id: "b",
              text: "It rises by $200 because total debt increased",
              rebuttal:
                "You added the debt but forgot the cash. The proceeds are sitting on the balance sheet as a non-operating asset and get subtracted right back out.",
            },
            {
              id: "c",
              text: "It falls by $200 because cash is subtracted",
              rebuttal:
                "You subtracted the cash but forgot the debt that created it. Both legs of the transaction belong in the bridge.",
            },
          ],
          answerId: "a",
          explanation:
            "Enterprise value measures the operating business, and raising debt does not change what the operations are worth. In theory equity value is also unchanged. This is exactly why enterprise value is the right measure when comparing companies with different capital structures.",
        },
        {
          id: "val-1-q5",
          kind: "numeric",
          concepts: ["val-diluted"],
          difficulty: "core",
          context:
            "20 million basic shares. Share price $50. 2 million options outstanding with a $25 strike. Use the treasury stock method.",
          prompt: "What is the diluted share count, in millions?",
          answer: 21,
          unit: "m shares",
          explanation:
            "Options are in the money, so all 2m are exercised for proceeds of 2 × 25 = $50m. The company repurchases 50 / 50 = 1m shares at the market price. Net new shares = 2 − 1 = 1m, so diluted shares = 21m. The shortcut: net new shares = options × (price − strike) / price = 2 × 25/50 = 1m.",
          hint: "Exercise proceeds are used to buy back stock at the market price.",
        },
      ],
    },
    {
      id: "val-2",
      moduleId: "valuation",
      index: 6,
      title: "Comparable Companies",
      summary: "Building a peer set and defending why a company trades at a discount.",
      difficulty: "core",
      questions: [
        {
          id: "val-2-q1",
          kind: "multi",
          concepts: ["val-comps"],
          difficulty: "core",
          prompt: "What actually makes two companies comparable?",
          options: [
            { id: "a", text: "Similar industry and business model" },
            { id: "b", text: "Similar growth profile" },
            { id: "c", text: "Similar margins and returns on capital" },
            { id: "d", text: "Similar size and geographic exposure" },
            {
              id: "e",
              text: "Similar capital structure",
              rebuttal:
                "Capital structure is exactly what enterprise value multiples neutralize. It is why you can compare a levered and an unlevered peer on EV/EBITDA.",
            },
          ],
          answerIds: ["a", "b", "c", "d"],
          explanation:
            "Comparability is about the economics of the business: what it sells, how fast it grows, how profitable it is, and where it operates. Capital structure is deliberately excluded because enterprise value multiples already strip it out, that is the entire design of the metric.",
        },
        {
          id: "val-2-q2",
          kind: "choice",
          concepts: ["val-comps", "val-precedents"],
          difficulty: "core",
          prompt:
            "Why do precedent transaction multiples usually come in higher than trading comparables?",
          options: [
            {
              id: "a",
              text: "Acquirers pay a control premium and can underwrite synergies a public shareholder cannot",
            },
            {
              id: "b",
              text: "Precedent transactions use enterprise value while comps use equity value",
              rebuttal:
                "Both methodologies use the same enterprise value construct. The gap is economic, not mechanical.",
            },
            {
              id: "c",
              text: "Transactions are always struck at the peak of the market",
              rebuttal:
                "Precedents span cycles and stale multiples are a real weakness of the method, but the systematic premium comes from control and synergies.",
            },
          ],
          answerId: "a",
          explanation:
            "A buyer acquiring 100% gets control, the ability to change management, capital structure, and strategy, and can pay away part of the synergies to win the deal. Typical control premiums run 20-40%. The flip side is that precedents are backward-looking and reflect the financing conditions of their moment.",
        },
        {
          id: "val-2-q3",
          kind: "choice",
          concepts: ["val-comps", "val-multiples"],
          difficulty: "advanced",
          prompt:
            "Your target trades at 7x EV/EBITDA while the peer median is 10x. What is the strongest first move?",
          options: [
            {
              id: "a",
              text: "Diagnose the discount, check growth, margins, customer concentration, and leverage before assuming it is cheap",
            },
            {
              id: "b",
              text: "Conclude the stock is undervalued and apply the 10x median",
              rebuttal:
                "Markets usually discount companies for reasons. Applying the median without diagnosing the gap is how juniors produce indefensible valuations.",
            },
            {
              id: "c",
              text: "Drop the company from the comp set because it is an outlier",
              rebuttal:
                "The target is the thing you are valuing. You cannot remove it from its own analysis.",
            },
          ],
          answerId: "a",
          explanation:
            "A persistent discount is information. Slower growth, weaker margins, concentrated customers, governance issues, or a levered balance sheet all justify a lower multiple. The credible answer names the driver and then either applies a justified discount to the median or argues the discount is unwarranted with evidence.",
        },
        {
          id: "val-2-q4",
          kind: "choice",
          concepts: ["val-multiples"],
          difficulty: "advanced",
          prompt:
            "When would you use EV/Revenue instead of EV/EBITDA?",
          options: [
            {
              id: "a",
              text: "When EBITDA is negative or near zero, as with early-stage or high-growth companies",
            },
            {
              id: "b",
              text: "When the company is highly levered",
              rebuttal:
                "Leverage is already handled by using enterprise value in the numerator. It does not push you toward the revenue line.",
            },
            {
              id: "c",
              text: "When the company has heavy depreciation",
              rebuttal:
                "Heavy depreciation is an argument for EBITDA over EBIT or net income, not for abandoning EBITDA.",
            },
          ],
          answerId: "a",
          explanation:
            "Revenue multiples are a fallback for when the profit line is not yet meaningful. The cost is real: revenue says nothing about profitability, so a revenue multiple implicitly assumes the company will converge to peer margins. Always pair it with a margin discussion.",
        },
      ],
    },
    {
      id: "val-3",
      moduleId: "valuation",
      index: 7,
      title: "Choosing a Methodology",
      summary: "The football field, the ranges, and why they differ.",
      difficulty: "advanced",
      questions: [
        {
          id: "val-3-q1",
          kind: "order",
          concepts: ["val-methodologies"],
          difficulty: "advanced",
          prompt:
            "Order these methodologies from LOWEST to HIGHEST typical implied value.",
          steps: [
            { id: "s1", text: "Comparable companies (public market, minority stake)" },
            { id: "s2", text: "Discounted cash flow (intrinsic, no control premium)" },
            { id: "s3", text: "Precedent transactions (control premium included)" },
            { id: "s4", text: "Precedent transactions with full synergies credited to the seller" },
          ],
          explanation:
            "The ordering is a rule of thumb, not a law, and a good candidate says so. Comps reflect minority stakes with no control. DCFs often land somewhat higher because analysts are optimistic about the long run. Precedents carry a control premium, and a strategic buyer paying away synergies sets the ceiling. An LBO analysis typically marks the floor, since a sponsor needs a return threshold that a strategic does not.",
        },
        {
          id: "val-3-q2",
          kind: "choice",
          concepts: ["val-methodologies"],
          difficulty: "advanced",
          prompt:
            "Which methodology is generally considered the most theoretically sound, and what is its practical weakness?",
          options: [
            {
              id: "a",
              text: "DCF, it values cash flows directly, but it is extremely sensitive to terminal value and discount rate assumptions",
            },
            {
              id: "b",
              text: "Comparable companies, the market sets the price, but peer sets are never perfect",
              rebuttal:
                "Comps are the most defensible in practice precisely because they are market-based, but they are relative valuation. They tell you what the market pays, not what the business is worth.",
            },
            {
              id: "c",
              text: "Precedent transactions, actual deals are real evidence, but the data is stale",
              rebuttal:
                "Real prices are compelling evidence, yet precedents are relative valuation with the added noise of deal-specific circumstances.",
            },
          ],
          answerId: "a",
          explanation:
            "A DCF is the only method that values a business from its own cash flows rather than by reference to others. That intrinsic quality is its strength and its vulnerability: 60-80% of the value typically sits in terminal value, so the answer moves substantially with assumptions you cannot verify. The professional posture is to run a DCF for insight and triangulate with comps for defensibility.",
        },
        {
          id: "val-3-q3",
          kind: "choice",
          concepts: ["val-methodologies", "val-multiples"],
          difficulty: "interview",
          prompt:
            "Two identical companies have identical EBITDA. One owns its factories, one leases them. Which trades at a higher EV/EBITDA multiple, and why?",
          options: [
            {
              id: "a",
              text: "The owner, because leasing pushes rent expense into EBITDA and reduces the denominator, mechanically raising the multiple for the lessee",
            },
            {
              id: "b",
              text: "The lessee, because it has fewer assets and higher returns on capital",
              rebuttal:
                "Asset-light businesses often do earn higher multiples, but the question stipulates identical EBITDA, which forces you to reason about the mechanics rather than the narrative.",
            },
            {
              id: "c",
              text: "Neither, EV/EBITDA is capital structure neutral so they must match",
              rebuttal:
                "EV/EBITDA neutralizes debt versus equity financing. It does not neutralize the operating-versus-capital-lease decision, which moves the EBITDA line itself.",
            },
          ],
          answerId: "a",
          explanation:
            "Careful reading matters here. If EBITDA is stated as identical, the lessee's rent is already deducted, so its true operating scale is larger than the owner's. Under the current standard, leases are capitalized onto the balance sheet, which is why the sophisticated answer is to check whether leases are inside debt in the enterprise value bridge and to compare on EBITDAR when they are not.",
        },
      ],
    },
    {
      id: "val-4",
      moduleId: "valuation",
      index: 8,
      title: "Interview Drills: Valuation",
      summary: "The curveballs, negative equity value, cash-rich companies, multiple expansion.",
      difficulty: "interview",
      questions: [
        {
          id: "val-4-q1",
          kind: "choice",
          concepts: ["val-ev-eq"],
          difficulty: "interview",
          prompt: "Can enterprise value be negative? What would that mean?",
          options: [
            {
              id: "a",
              text: "Yes, when net cash exceeds equity value, which implies the market values the operating business below zero",
            },
            {
              id: "b",
              text: "No, enterprise value is bounded at zero because a business cannot be worth less than nothing",
              rebuttal:
                "It happens in practice. Distressed companies sitting on cash while burning it have traded at negative enterprise value.",
            },
            {
              id: "c",
              text: "Only for companies with no debt",
              rebuttal:
                "Debt is not the constraint. What matters is whether cash exceeds market cap plus debt.",
            },
          ],
          answerId: "a",
          explanation:
            "Negative enterprise value means investors expect the operations to consume the cash pile. It shows up in busted biotechs and post-crash tech names. Equity value, by contrast, cannot go below zero because shareholders have limited liability.",
        },
        {
          id: "val-4-q2",
          kind: "impact",
          concepts: ["val-ev-eq"],
          difficulty: "interview",
          context:
            "A company with $500m equity value and $100m of cash pays a $50m cash dividend. Assume the shares fall by exactly the dividend.",
          prompt: "What happens to each measure, in millions?",
          unit: "$m",
          lines: [
            { id: "eq", label: "Equity value", answer: -50 },
            { id: "ev", label: "Enterprise value", answer: 0 },
          ],
          explanation:
            "Equity value falls by the dividend because the shares drop. Enterprise value is unchanged: equity fell 50 and cash fell 50, and since cash is subtracted in the bridge, the two effects cancel. The operating business is worth the same the day after the dividend as the day before, the shareholders simply moved cash from one pocket to another.",
        },
        {
          id: "val-4-q3",
          kind: "numeric",
          concepts: ["val-multiples"],
          difficulty: "interview",
          context:
            "A company is bought at 8.0x EV/EBITDA on $150m of EBITDA. The buyer grows EBITDA to $210m over five years and exits at 9.0x. Net debt at entry was $600m and at exit is $300m.",
          prompt: "What is the equity value at exit, in millions?",
          answer: 1590,
          unit: "$m",
          explanation:
            "Exit enterprise value = 210 × 9.0 = 1,890. Equity value = 1,890 − 300 net debt = 1,590. For contrast, entry equity value was 150 × 8.0 − 600 = 600. That three-part decomposition, EBITDA growth, multiple expansion, and debt paydown, is the whole story of a sponsor's return.",
          hint: "Build enterprise value first, then bridge down to equity.",
        },
        {
          id: "val-4-q4",
          kind: "choice",
          concepts: ["val-multiples", "val-methodologies"],
          difficulty: "interview",
          prompt:
            "Company A and Company B are identical except A grows EBITDA at 15% and B at 5%. A trades at 12x and B at 8x. Is A more expensive?",
          options: [
            {
              id: "a",
              text: "Not necessarily, on forward multiples the gap narrows, and growth justifies a higher multiple if returns on capital exceed the cost of capital",
            },
            {
              id: "b",
              text: "Yes, 12x is a higher price than 8x for the same business",
              rebuttal:
                "They are not the same business. Identical current EBITDA with different growth means different future cash flows, and valuation is about the future.",
            },
            {
              id: "c",
              text: "No, faster growth always makes a company cheaper",
              rebuttal:
                "Growth only creates value when incremental returns exceed the cost of capital. Growth funded at destructive returns makes a company worse, not cheaper.",
            },
          ],
          answerId: "a",
          explanation:
            "Multiples are shorthand for a DCF. Higher growth mathematically supports a higher multiple, so the correct comparison is growth-adjusted, which is what a forward multiple partially achieves. The nuance that impresses: growth is only worth paying for when returns on incremental capital exceed the cost of that capital.",
        },
      ],
    },
  ],
};
