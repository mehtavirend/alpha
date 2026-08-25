import type { Module } from "../types";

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
      id: "val-diluted",
      moduleId: "valuation",
      name: "Diluted Shares",
      blurb: "Treasury stock method, options, and convertibles.",
    },
  ],
  levels: [
    {
      id: "val-1",
      moduleId: "valuation",
      index: 1,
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
                "That is equity value — market cap. Enterprise value sits above the capital structure and belongs to debt and equity holders together.",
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
              text: "No change — debt rises $200 and cash rises $200, and they offset in the bridge",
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
      index: 2,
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
            "Comparability is about the economics of the business: what it sells, how fast it grows, how profitable it is, and where it operates. Capital structure is deliberately excluded because enterprise value multiples already strip it out — that is the entire design of the metric.",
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
            "A buyer acquiring 100% gets control — the ability to change management, capital structure, and strategy — and can pay away part of the synergies to win the deal. Typical control premiums run 20-40%. The flip side is that precedents are backward-looking and reflect the financing conditions of their moment.",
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
              text: "Diagnose the discount — check growth, margins, customer concentration, and leverage before assuming it is cheap",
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
      index: 3,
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
              text: "DCF — it values cash flows directly, but it is extremely sensitive to terminal value and discount rate assumptions",
            },
            {
              id: "b",
              text: "Comparable companies — the market sets the price, but peer sets are never perfect",
              rebuttal:
                "Comps are the most defensible in practice precisely because they are market-based, but they are relative valuation. They tell you what the market pays, not what the business is worth.",
            },
            {
              id: "c",
              text: "Precedent transactions — actual deals are real evidence, but the data is stale",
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
              text: "Neither — EV/EBITDA is capital structure neutral so they must match",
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
      index: 4,
      title: "Interview Drills: Valuation",
      summary: "The curveballs — negative equity value, cash-rich companies, multiple expansion.",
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
              text: "Yes — when net cash exceeds equity value, which implies the market values the operating business below zero",
            },
            {
              id: "b",
              text: "No — enterprise value is bounded at zero because a business cannot be worth less than nothing",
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
            "Equity value falls by the dividend because the shares drop. Enterprise value is unchanged: equity fell 50 and cash fell 50, and since cash is subtracted in the bridge, the two effects cancel. The operating business is worth the same the day after the dividend as the day before — the shareholders simply moved cash from one pocket to another.",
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
            "Exit enterprise value = 210 × 9.0 = 1,890. Equity value = 1,890 − 300 net debt = 1,590. For contrast, entry equity value was 150 × 8.0 − 600 = 600. That three-part decomposition — EBITDA growth, multiple expansion, and debt paydown — is the whole story of a sponsor's return.",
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
              text: "Not necessarily — on forward multiples the gap narrows, and growth justifies a higher multiple if returns on capital exceed the cost of capital",
            },
            {
              id: "b",
              text: "Yes — 12x is a higher price than 8x for the same business",
              rebuttal:
                "They are not the same business. Identical current EBITDA with different growth means different future cash flows, and valuation is about the future.",
            },
            {
              id: "c",
              text: "No — faster growth always makes a company cheaper",
              rebuttal:
                "Growth only creates value when incremental returns exceed the cost of capital. Growth funded at destructive returns makes a company worse, not cheaper.",
            },
          ],
          answerId: "a",
          explanation:
            "Multiples are shorthand for a DCF. Higher growth mathematically supports a higher multiple, so the correct comparison is growth-adjusted — which is what a forward multiple partially achieves. The nuance that impresses: growth is only worth paying for when returns on incremental capital exceed the cost of that capital.",
        },
      ],
    },
  ],
};
