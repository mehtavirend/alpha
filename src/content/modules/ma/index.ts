import type { Module } from "../../types";

export const ma: Module = {
  id: "ma",
  name: "M&A",
  tagline: "Transaction value, consideration, accretion, synergies, purchase accounting, and deal structures",
  description:
    "Covers transaction value, cash, debt, and stock consideration, accretion and dilution, synergies, purchase accounting, deal structures, and merger-model mechanics.",
  accent: "#a78bfa",
  icon: "◐",
  concepts: [
    { id: "ma-rationale", moduleId: "ma", name: "Deal Rationale", blurb: "Strategic logic, transaction vocabulary, and value creation." },
    { id: "ma-transaction-value", moduleId: "ma", name: "Transaction Value", blurb: "Premiums, diluted equity value, and enterprise value bridges." },
    { id: "ma-accretion", moduleId: "ma", name: "Accretion / Dilution", blurb: "How a transaction changes the acquirer's earnings per share." },
    { id: "ma-consideration", moduleId: "ma", name: "Cash vs. Stock vs. Debt", blurb: "How the funding mix changes ownership, financing cost, and EPS." },
    { id: "ma-synergies", moduleId: "ma", name: "Synergies", blurb: "Cost savings, revenue benefits, dis-synergies, and break-even analysis." },
    { id: "ma-ppa", moduleId: "ma", name: "Purchase Price Allocation", blurb: "Asset write-ups, deferred taxes, goodwill, and new amortization." },
    { id: "ma-structure", moduleId: "ma", name: "Deal Structure", blurb: "Tax form, exchange ratios, ownership, and contractual protections." },
    { id: "ma-process", moduleId: "ma", name: "Deal Process", blurb: "Auctions, diligence, signing, closing, and the banker's role." },
    { id: "ma-modeling", moduleId: "ma", name: "Merger Modeling", blurb: "Linked purchase price, financing, purchase accounting, and EPS schedules." },
  ],
  levels: [
    {
      id: "ma-1", moduleId: "ma", index: 1, title: "M&A Foundations", summary: "Build the vocabulary and logic behind strategic transactions.", difficulty: "fundamentals",
      questions: [
        {
          id: "ma-1-q1", kind: "choice", concepts: ["ma-rationale"], difficulty: "fundamentals",
          prompt: "What is the strongest starting point for evaluating an acquisition?",
          options: [
            { id: "a", text: "Identify a specific strategic or financial benefit and test whether its value exceeds the premium and execution risk" },
            { id: "b", text: "Confirm that the transaction increases the acquirer's revenue", rebuttal: "Revenue growth alone says nothing about margins, price paid, financing cost, or value creation." },
            { id: "c", text: "Check whether the target operates in the same industry", rebuttal: "Industry overlap can support a rationale, but it does not establish that the economics justify the purchase." },
          ],
          answerId: "a",
          explanation: "A sound deal thesis names a measurable source of value, then compares it with the premium, integration cost, and downside risk. Scale or adjacency can support the thesis, but neither creates value automatically.",
        },
        {
          id: "ma-1-q2", kind: "choice", concepts: ["ma-rationale"], difficulty: "fundamentals",
          prompt: "Which transaction is a horizontal acquisition?",
          options: [
            { id: "a", text: "A regional packaging manufacturer buys a competing packaging manufacturer" },
            { id: "b", text: "A packaging manufacturer buys its resin supplier", rebuttal: "Buying a supplier is vertical integration because the target sits upstream in the value chain." },
            { id: "c", text: "A packaging manufacturer buys an unrelated payroll software company", rebuttal: "Buying an unrelated business is diversification, not a horizontal combination between competitors." },
          ],
          answerId: "a",
          explanation: "Horizontal deals combine companies at the same point in a value chain, often to gain share or remove duplicated costs. Vertical deals move upstream or downstream, while conglomerate deals enter unrelated markets.",
        },
        {
          id: "ma-1-q3", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "fundamentals",
          context: "A target's unaffected share price is $40.00 and the buyer offers $52.00 per share.", prompt: "What premium is the buyer offering?", answer: 30, tolerance: 0.01, unit: "%",
          explanation: "The premium is offer price divided by unaffected price, less one: 52 / 40 - 1 = 30%. The unaffected date matters because rumors can lift the stock before an offer becomes public.",
        },
        {
          id: "ma-1-q4", kind: "order", concepts: ["ma-rationale", "ma-process"], difficulty: "core",
          prompt: "Order a basic acquisition evaluation from initial thesis through completion.",
          steps: [
            { id: "s1", text: "Define the strategic rationale and screening criteria" },
            { id: "s2", text: "Value the target on a standalone basis" },
            { id: "s3", text: "Estimate credible synergies and integration costs" },
            { id: "s4", text: "Set a walk-away price and financing plan" },
            { id: "s5", text: "Complete diligence, negotiate documents, and obtain approvals" },
            { id: "s6", text: "Close the transaction and execute the integration plan" },
          ],
          explanation: "The sequence separates value from price. A buyer first understands the asset and possible benefits, then sets a limit, verifies assumptions in diligence, secures approvals, and finally takes on integration risk.",
        },
        {
          id: "ma-1-q5", kind: "multi", concepts: ["ma-rationale", "ma-synergies"], difficulty: "core",
          prompt: "Which are credible acquisition rationales when supported by evidence?",
          options: [
            { id: "a", text: "Removing duplicated distribution and corporate costs" },
            { id: "b", text: "Entering a market faster than building capabilities internally" },
            { id: "c", text: "Acquiring scarce technology or customer relationships" },
            { id: "d", text: "Increasing EPS regardless of the price paid", rebuttal: "EPS accretion can be manufactured with financing and does not prove that the buyer created economic value." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "Cost removal, speed to market, and scarce capabilities can create real value if quantified and achievable. EPS accretion is an output of assumptions, not a standalone strategic rationale or valuation conclusion.",
        },
        {
          id: "ma-1-q6", kind: "choice", concepts: ["ma-transaction-value"], difficulty: "core",
          prompt: "Why is transaction enterprise value usually higher than the equity purchase price?",
          options: [
            { id: "a", text: "The buyer assumes or refinances debt and receives the target's cash, so enterprise value bridges equity value by adding debt and subtracting cash" },
            { id: "b", text: "Enterprise value always includes expected synergies", rebuttal: "Headline enterprise value reflects claims acquired, not the buyer's forecast of future synergies." },
            { id: "c", text: "Equity purchase price excludes the control premium", rebuttal: "The offered share price already includes the control premium paid to target shareholders." },
          ],
          answerId: "a",
          explanation: "Equity value is what target shareholders receive. Enterprise value represents the operating asset acquired by adding debt-like claims and subtracting cash that effectively reduces the buyer's net cost.",
        },
        {
          id: "ma-1-q7", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "core",
          context: "The buyer pays $900m for the target's equity. The target has $220m of debt and $70m of cash.", prompt: "What is transaction enterprise value?", answer: 1050, unit: "$m",
          explanation: "Transaction enterprise value equals 900 of equity value plus 220 of debt less 70 of cash, or $1,050m. This bridge makes offers comparable across targets with different capital structures.",
        },
        {
          id: "ma-1-q8", kind: "impact", concepts: ["ma-consideration", "ma-rationale"], difficulty: "core", mode: "direction",
          context: "A buyer closes an all-cash acquisition using cash already on its balance sheet. Ignore the target's assets and all operating effects.", prompt: "Show the immediate direction of the buyer's funding accounts.",
          lines: [
            { id: "cash", label: "Cash", answer: -1 },
            { id: "debt", label: "Debt", answer: 0 },
            { id: "shares", label: "Shares outstanding", answer: 0 },
          ],
          explanation: "Existing cash falls because it funds the purchase. No new borrowing or shares are required, so debt and share count remain unchanged before the acquired balance sheet and purchase accounting are recorded.",
        },
        {
          id: "ma-1-q9", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "advanced",
          context: "A target has 48m diluted shares. Its unaffected price is $25 and the offer price is $31.", prompt: "How many dollars of aggregate premium is the buyer paying?", answer: 288, unit: "$m",
          explanation: "The premium per share is 31 - 25 = $6. Multiplying by 48m diluted shares gives $288m of aggregate premium, the amount that synergy value and strategic benefits must first overcome.",
        },
        {
          id: "ma-1-q10", kind: "order", concepts: ["ma-rationale", "ma-transaction-value", "ma-consideration"], difficulty: "interview",
          prompt: "An interviewer asks whether a proposed deal creates value. Order the analytical response.",
          steps: [
            { id: "s1", text: "Value both companies on a standalone basis" },
            { id: "s2", text: "Estimate risk-adjusted synergies and integration costs" },
            { id: "s3", text: "Compare synergy value with the control premium" },
            { id: "s4", text: "Assess financing, ownership transfer, and EPS impact" },
            { id: "s5", text: "Test downside cases, execution risk, and the walk-away price" },
          ],
          hint: "A premium has to be paid for with synergies or it is a transfer, not value creation.",
          explanation: "A strong interview answer begins with intrinsic economics, not accretion. It then considers who captures synergies, how consideration transfers value, and whether downside cases leave enough return for the buyer's shareholders.",
        },
      ],
    },
    {
      id: "ma-2", moduleId: "ma", index: 2, title: "Purchase Price and Premiums", summary: "Bridge share price to diluted equity value and transaction enterprise value.", difficulty: "core",
      questions: [
        {
          id: "ma-2-q1", kind: "choice", concepts: ["ma-transaction-value"], difficulty: "fundamentals",
          prompt: "Why do bankers measure an offer premium against an unaffected share price?",
          options: [
            { id: "a", text: "It approximates the target's market value before deal expectations or rumors entered the price" },
            { id: "b", text: "It guarantees the reference price equals intrinsic value", rebuttal: "An unaffected market price is observable, but it can still differ materially from intrinsic value." },
            { id: "c", text: "It removes all market and sector movement from the analysis", rebuttal: "A simple unaffected price still reflects market conditions and may require additional benchmarking over longer periods." },
          ],
          answerId: "a",
          explanation: "The unaffected price provides a clean public baseline before transaction speculation changes expectations. Bankers also compare premiums across dates and precedent deals because no single market price establishes intrinsic value.",
        },
        {
          id: "ma-2-q2", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "core",
          context: "A target has 80m basic shares and 6m in-the-money options with a $15 strike. The offer price is $30.", prompt: "What is the target's diluted share count under the treasury stock method?", answer: 83, unit: "m shares",
          explanation: "Option exercise adds 6m shares and provides $90m of proceeds. At the $30 offer price, those proceeds repurchase 3m shares, so net dilution is 3m and diluted shares equal 83m.",
        },
        {
          id: "ma-2-q3", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "core",
          context: "The target has 83m diluted shares and the buyer offers $30 per share.", prompt: "What is the implied equity purchase price?", answer: 2490, unit: "$m",
          explanation: "Equity purchase price equals diluted shares multiplied by offer price: 83m times $30 equals $2,490m. Using basic shares would omit value delivered to option holders and understate consideration.",
        },
        {
          id: "ma-2-q4", kind: "choice", concepts: ["ma-transaction-value"], difficulty: "core",
          prompt: "Which balance sheet item is normally subtracted when bridging equity purchase price to transaction enterprise value?",
          options: [
            { id: "a", text: "Cash and cash equivalents that the buyer acquires" },
            { id: "b", text: "Funded debt that must be repaid or assumed", rebuttal: "Debt is added because the buyer must assume or refinance that claim in addition to paying shareholders." },
            { id: "c", text: "An underfunded pension liability treated as debt-like", rebuttal: "Debt-like pension deficits increase the effective purchase burden and are generally added in the bridge." },
          ],
          answerId: "a",
          explanation: "Acquired cash reduces net purchase cost and is therefore subtracted. Funded debt and negotiated debt-like liabilities are added because the buyer takes responsibility for those claims at closing.",
        },
        {
          id: "ma-2-q5", kind: "numeric", concepts: ["ma-transaction-value", "ma-consideration"], difficulty: "core",
          context: "A stock offer provides 0.40 buyer shares for each of 60m target shares. The buyer trades at $75.", prompt: "Convert the exchange ratio into consideration. What is the implied equity purchase price?", answer: 1800, unit: "$m",
          explanation: "Each target share receives value of 0.40 times $75, or $30. Multiplying $30 by 60m target shares produces an implied equity purchase price of $1,800m.",
        },
        {
          id: "ma-2-q6", kind: "multi", concepts: ["ma-transaction-value"], difficulty: "core",
          prompt: "Which items commonly increase transaction enterprise value relative to equity purchase price?",
          options: [
            { id: "a", text: "Funded debt" },
            { id: "b", text: "Finance lease liabilities when treated as debt-like" },
            { id: "c", text: "An agreed underfunded pension adjustment" },
            { id: "d", text: "Excess cash retained by the target", rebuttal: "Excess cash is generally subtracted because it reduces the buyer's net cost of acquiring the operations." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "The bridge adds claims that a buyer assumes or refinances, including funded debt and negotiated debt-like liabilities. Cash is subtracted because ownership of that cash accompanies the acquired business.",
        },
        {
          id: "ma-2-q7", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "core",
          context: "A stock offer implies $1,800m of equity value. The target has $400m of debt and $100m of cash.", prompt: "Add net debt to the offer. What is transaction enterprise value?", answer: 2100, unit: "$m",
          explanation: "Add $400m of debt to $1,800m of equity value, then subtract $100m of acquired cash. The resulting $2,100m enterprise value measures consideration for the target's operations.",
        },
        {
          id: "ma-2-q8", kind: "impact", concepts: ["ma-transaction-value"], difficulty: "advanced", mode: "value", unit: "$m",
          context: "Equity purchase price is $1,800m, funded debt is $400m, and acquired cash is $100m.", prompt: "Complete the transaction value bridge using signed values.",
          lines: [
            { id: "equity", label: "Equity purchase price", answer: 1800 },
            { id: "debt", label: "Add: funded debt", answer: 400 },
            { id: "cash", label: "Less: acquired cash", answer: -100 },
            { id: "enterprise", label: "Transaction enterprise value", answer: 2100 },
          ],
          explanation: "A signed bridge makes the direction of each adjustment explicit. Equity value plus debt less cash equals $2,100m, which is the value compared with operating metrics such as revenue and EBITDA.",
        },
        {
          id: "ma-2-q9", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "advanced",
          context: "A target has 100m basic shares and 10m options struck at $10. The buyer offers $22 per share.", prompt: "What is the fully diluted equity purchase price under the treasury stock method?", answer: 2320, tolerance: 0.5, unit: "$m",
          explanation: "The options provide $100m of proceeds, which repurchase about 4.545m shares at $22. Net option dilution is about 5.455m, so 105.455m diluted shares times $22 equals $2,320m.",
        },
        {
          id: "ma-2-q10", kind: "numeric", concepts: ["ma-transaction-value"], difficulty: "interview",
          context: "The unaffected equity value is $1,600m. The buyer offers a 20% premium. The target has $300m of debt and $120m of cash.", prompt: "What transaction enterprise value does the offer imply?", answer: 2100, unit: "$m",
          hint: "Multiples use transaction enterprise value, not the equity cheque.",
          explanation: "A 20% premium produces equity purchase price of $1,920m. Adding $300m of debt and subtracting $120m of cash gives transaction enterprise value of $2,100m.",
        },
      ],
    },
    {
      id: "ma-3", moduleId: "ma", index: 3, title: "Consideration and Financing", summary: "Understand how cash, debt, and stock change cost and ownership.", difficulty: "core",
      questions: [
        {
          id: "ma-3-q1", kind: "choice", concepts: ["ma-consideration"], difficulty: "fundamentals",
          prompt: "What is the main earnings cost of using excess balance sheet cash for an acquisition?",
          options: [
            { id: "a", text: "The after-tax interest income the buyer no longer earns on that cash" },
            { id: "b", text: "New interest expense on acquisition debt", rebuttal: "Using existing cash creates no new debt, so the cost is forgone income rather than borrowing expense." },
            { id: "c", text: "Dilution from issuing additional buyer shares", rebuttal: "An all-cash funding source does not increase shares outstanding or dilute ownership directly." },
          ],
          answerId: "a",
          explanation: "Cash has an opportunity cost equal to the after-tax yield the buyer gives up. Because cash usually earns a modest return, it can be cheaper for EPS than debt or stock.",
        },
        {
          id: "ma-3-q2", kind: "numeric", concepts: ["ma-consideration"], difficulty: "core",
          context: "A buyer funds a $1,200m equity purchase entirely with stock. Its share price is $60.", prompt: "How many new shares must the buyer issue?", answer: 20, unit: "m shares",
          explanation: "New shares equal stock consideration divided by the buyer's share price: $1,200m divided by $60 equals 20m shares. Those shares permanently transfer part of the combined company to target holders.",
        },
        {
          id: "ma-3-q3", kind: "numeric", concepts: ["ma-consideration", "ma-accretion"], difficulty: "core",
          context: "The buyer raises $800m of debt at 7% interest. The tax rate is 25%.", prompt: "What is the annual after-tax financing cost?", answer: 42, unit: "$m",
          explanation: "Pre-tax interest is $800m times 7%, or $56m. Interest deductibility creates a $14m tax benefit, leaving $42m of after-tax expense that reduces pro forma net income.",
        },
        {
          id: "ma-3-q4", kind: "choice", concepts: ["ma-consideration", "ma-accretion"], difficulty: "core",
          prompt: "In an all-stock deal with no synergies or purchase accounting, what shortcut predicts accretion?",
          options: [
            { id: "a", text: "The buyer's P/E exceeds the effective P/E paid for the target" },
            { id: "b", text: "The target's revenue growth exceeds the buyer's", rebuttal: "Revenue growth does not determine the immediate exchange of earnings for newly issued shares." },
            { id: "c", text: "The target has less debt than the buyer", rebuttal: "Relative leverage can affect risk and financing, but it does not drive the basic all-stock P/E shortcut." },
          ],
          answerId: "a",
          explanation: "A high-P/E buyer issues fewer dollars of earnings yield to purchase each dollar of target earnings. The shortcut is useful, but synergies, amortization, and financing details can overturn it.",
        },
        {
          id: "ma-3-q5", kind: "multi", concepts: ["ma-consideration", "ma-structure"], difficulty: "core",
          prompt: "Which considerations can favor stock consideration over cash?",
          options: [
            { id: "a", text: "The buyer wants target shareholders to share future integration risk" },
            { id: "b", text: "The buyer wants to preserve cash and borrowing capacity" },
            { id: "c", text: "Target holders value potential tax deferral in a qualifying stock transaction" },
            { id: "d", text: "Stock always produces more EPS accretion", rebuttal: "Stock can be expensive earnings currency and is often less accretive than available cash or debt." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "Stock preserves liquidity, shares post-close outcomes, and may support tax deferral for sellers. Its disadvantages include ownership dilution, market exposure, and a potentially high implied cost of capital.",
        },
        {
          id: "ma-3-q6", kind: "numeric", concepts: ["ma-consideration"], difficulty: "advanced",
          context: "$400m of cash earns 2% pre-tax and $600m of new debt costs 6%. The tax rate is 25%.", prompt: "What is the total annual after-tax financing cost?", answer: 33, unit: "$m",
          explanation: "Forgone cash interest is $8m pre-tax and $6m after tax. Debt interest is $36m pre-tax and $27m after tax, so total after-tax financing cost is $33m.",
        },
        {
          id: "ma-3-q7", kind: "order", concepts: ["ma-consideration", "ma-modeling"], difficulty: "core",
          prompt: "Order the steps for building a consideration schedule.",
          steps: [
            { id: "s1", text: "Calculate diluted equity purchase price" },
            { id: "s2", text: "Allocate the price among cash, debt, and stock" },
            { id: "s3", text: "Divide stock consideration by the buyer's share price" },
            { id: "s4", text: "Calculate forgone interest and new debt interest" },
            { id: "s5", text: "Feed new shares and after-tax financing cost into pro forma EPS" },
          ],
          explanation: "The schedule begins with total value and converts each funding source into its accounting consequence. Stock drives share count, while cash and debt affect earnings through forgone or new interest.",
        },
        {
          id: "ma-3-q8", kind: "numeric", concepts: ["ma-consideration"], difficulty: "advanced",
          context: "A $1,500m purchase is funded 40% with stock. The buyer's share price is $50.", prompt: "How many new shares are issued?", answer: 12, unit: "m shares",
          explanation: "Stock consideration is 40% of $1,500m, or $600m. Dividing $600m by the buyer's $50 share price produces 12m new shares for target shareholders. The share price used is the buyer's, not the target's, because the buyer is the one issuing paper. Those 12m shares enlarge the pro forma denominator and are the reason stock deals dilute unless the target earns its keep.",
        },
        {
          id: "ma-3-q9", kind: "numeric", concepts: ["ma-consideration", "ma-accretion"], difficulty: "advanced",
          context: "Buyer net income is $240m with 120m shares. Target net income is $45m and costs $900m. One-third is stock issued at $30 and two-thirds is debt at 6%. Tax is 25%.", prompt: "What is pro forma EPS?", answer: 1.98, tolerance: 0.02, unit: "$",
          explanation: "The buyer issues 10m shares and incurs $27m of after-tax interest. Pro forma net income is 240 + 45 - 27 = $258m, and $258m divided by 130m shares is about $1.98.",
        },
        {
          id: "ma-3-q10", kind: "model", concepts: ["ma-consideration", "ma-modeling"], difficulty: "interview", unit: "$m",
          context: "A $1,000m purchase uses $300m of cash, $500m of debt, and buyer stock worth $200m. The buyer trades at $25.", prompt: "Complete the grouped funding schedule.",
          sections: [
            { id: "sources", title: "Consideration Sources", lines: [
              { id: "cash-source", label: "Cash consideration", response: "value", answer: 300 },
              { id: "debt-source", label: "Debt consideration", response: "value", answer: 500 },
              { id: "stock-source", label: "Stock consideration", response: "value", answer: 200 },
              { id: "total-source", label: "Total consideration", response: "value", answer: 1000 },
            ] },
            { id: "shares", title: "Share Issuance", lines: [
              { id: "issued-shares", label: "New shares issued", response: "value", answer: 8, unit: "m shares" },
            ] },
          ],
          hint: "Price every funding form after tax before comparing them.",
          explanation: "The sources must sum to the $1,000m purchase price. Only the $200m stock component changes share count, producing 8m new shares at a $25 buyer share price.",
        },
      ],
    },
    {
      id: "ma-4", moduleId: "ma", index: 4, title: "Accretion and Dilution", summary: "Build the core EPS bridge across stock, cash, and debt funding.", difficulty: "core",
      questions: [
        {
          id: "ma-4-q1", kind: "numeric", concepts: ["ma-accretion"], difficulty: "fundamentals",
          context: "A buyer earns $300m of net income and has 100m diluted shares.", prompt: "What is the buyer's standalone EPS?", answer: 3, unit: "$",
          explanation: "Standalone EPS is net income divided by diluted shares: $300m divided by 100m equals $3.00. Every accretion analysis compares the pro forma result with this baseline.",
        },
        {
          id: "ma-4-q2", kind: "numeric", concepts: ["ma-accretion", "ma-consideration"], difficulty: "core",
          context: "Buyer net income is $300m with 100m shares at $45. Target net income is $60m and costs $720m. The deal is all stock with no other adjustments.", prompt: "Under all-stock consideration, what is pro forma EPS?", answer: 3.10, tolerance: 0.02, unit: "$",
          explanation: "The buyer issues 16m shares because $720m divided by $45 equals 16m. Combined net income is $360m, so pro forma EPS is 360 / 116, or about $3.10.",
        },
        {
          id: "ma-4-q3", kind: "numeric", concepts: ["ma-accretion", "ma-consideration"], difficulty: "core",
          context: "Use the same buyer and target, but fund $720m with cash earning 3% pre-tax. The tax rate is 25%.", prompt: "Funding the same deal entirely with cash, what is pro forma EPS?", answer: 3.44, tolerance: 0.02, unit: "$",
          explanation: "Forgone interest is $21.6m pre-tax and $16.2m after tax. Pro forma net income is 300 + 60 - 16.2 = $343.8m, divided by 100m shares for $3.44 EPS.",
        },
        {
          id: "ma-4-q4", kind: "numeric", concepts: ["ma-accretion", "ma-consideration"], difficulty: "core",
          context: "Use the same buyer and target, but fund $720m with debt at 6%. The tax rate is 25%.", prompt: "Funding the same deal entirely with debt, what is pro forma EPS?", answer: 3.28, tolerance: 0.02, unit: "$",
          explanation: "Debt interest is $43.2m pre-tax and $32.4m after tax. Pro forma net income is $327.6m, and unchanged shares produce EPS of about $3.28, still above $3.00.",
        },
        {
          id: "ma-4-q5", kind: "choice", concepts: ["ma-accretion", "ma-ppa"], difficulty: "core",
          prompt: "Why can a strategically attractive deal be dilutive to reported EPS?",
          options: [
            { id: "a", text: "New intangible amortization and financing costs can reduce accounting earnings even when the deal adds cash flow value" },
            { id: "b", text: "EPS dilution proves the buyer paid more than intrinsic value", rebuttal: "Dilution is an accounting output and can arise from non-cash charges without proving overpayment." },
            { id: "c", text: "A target's revenue is excluded from consolidated results", rebuttal: "The target's post-close revenue and expenses are consolidated; exclusion is not the source of dilution." },
          ],
          answerId: "a",
          explanation: "Purchase accounting can create non-cash amortization, while funding creates interest expense or new shares. Those items may depress EPS even if risk-adjusted cash flows exceed the price paid.",
        },
        {
          id: "ma-4-q6", kind: "numeric", concepts: ["ma-accretion"], difficulty: "core",
          context: "Standalone EPS is $2.50 and pro forma EPS is $2.70.", prompt: "What is EPS accretion?", answer: 8, unit: "%",
          explanation: "Accretion equals pro forma EPS divided by standalone EPS, less one. $2.70 / $2.50 - 1 equals 8%, meaning first-year EPS rises by eight percent.",
        },
        {
          id: "ma-4-q7", kind: "multi", concepts: ["ma-accretion", "ma-ppa", "ma-consideration"], difficulty: "advanced",
          prompt: "Which changes generally make an acquisition more dilutive, all else equal?",
          options: [
            { id: "a", text: "A higher purchase premium" },
            { id: "b", text: "A larger amortizable intangible write-up" },
            { id: "c", text: "A higher interest rate on acquisition debt" },
            { id: "d", text: "Greater recurring cost synergies", rebuttal: "Recurring cost synergies increase pro forma earnings and therefore reduce dilution or increase accretion." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "A higher price requires more costly financing, amortizable intangibles lower reported income, and debt rates raise interest expense. Recurring synergies work in the opposite direction by adding after-tax earnings.",
        },
        {
          id: "ma-4-q8", kind: "numeric", concepts: ["ma-accretion", "ma-consideration"], difficulty: "advanced",
          context: "A buyer earns $200m on 80m shares and trades at $40. It pays $600m entirely in stock. Ignore all adjustments.", prompt: "What target net income produces exactly break-even EPS?", answer: 37.5, unit: "$m",
          explanation: "The buyer issues 15m shares, bringing pro forma shares to 95m. To preserve $2.50 EPS, combined income must be $237.5m, so the target must contribute $37.5m.",
        },
        {
          id: "ma-4-q9", kind: "numeric", concepts: ["ma-accretion", "ma-consideration"], difficulty: "advanced",
          context: "Buyer net income is $500m with 200m shares at $50. Target net income is $80m and costs $1,200m. Half is stock and half is debt at 6%. Tax is 25%.", prompt: "For the half-stock, half-debt structure, what is EPS accretion?", answer: 4.34, tolerance: 0.08, unit: "%",
          explanation: "The buyer issues 12m shares and records $27m of after-tax interest. Pro forma EPS is $553m divided by 212m, or about $2.608, versus $2.50 standalone, producing roughly 4.34% accretion.",
        },
        {
          id: "ma-4-q10", kind: "model", concepts: ["ma-accretion", "ma-consideration", "ma-modeling"], difficulty: "interview",
          context: "Use the mixed-funding deal from the prior question.", prompt: "Complete the accretion schedule.",
          sections: [
            { id: "standalone", title: "Buyer Standalone", lines: [
              { id: "buyer-eps", label: "Standalone EPS", response: "value", answer: 2.5, unit: "$" },
            ] },
            { id: "adjustments", title: "Transaction Adjustments", lines: [
              { id: "new-shares", label: "New shares issued", response: "value", answer: 12, unit: "m shares" },
              { id: "after-tax-interest", label: "After-tax interest expense", response: "value", answer: 27, unit: "$m" },
            ] },
            { id: "pro-forma", title: "Pro Forma", lines: [
              { id: "pf-income", label: "Pro forma net income", response: "value", answer: 553, unit: "$m" },
              { id: "pf-shares", label: "Pro forma shares", response: "value", answer: 212, unit: "m shares" },
              { id: "pf-eps", label: "Pro forma EPS", response: "value", answer: 2.608, tolerance: 0.01, unit: "$" },
            ] },
          ],
          hint: "Combine both earnings streams, subtract the after-tax financing cost, then adjust shares only if stock was issued.",
          explanation: "The model links consideration to both earnings and share count. Debt reduces combined income after tax, stock increases the denominator, and the resulting $2.608 EPS is about 4.34% above standalone EPS.",
        },
      ],
    },
    {
      id: "ma-5", moduleId: "ma", index: 5, title: "Synergies and Break-Even", summary: "Separate credible benefits from hopeful forecasts and price their impact.", difficulty: "advanced",
      questions: [
        {
          id: "ma-5-q1", kind: "choice", concepts: ["ma-synergies"], difficulty: "fundamentals",
          prompt: "Why do deal teams usually give more credit to cost synergies than revenue synergies?",
          options: [
            { id: "a", text: "Management can directly remove identified costs, while revenue benefits depend more heavily on customer behavior and execution" },
            { id: "b", text: "Cost synergies are never taxed", rebuttal: "Cost savings raise taxable income and must be converted to an after-tax earnings benefit." },
            { id: "c", text: "Revenue synergies cannot be included in valuation", rebuttal: "Revenue synergies can be valued, but they usually receive lower probabilities and slower realization assumptions." },
          ],
          answerId: "a",
          explanation: "Facility closures, procurement savings, and duplicated headcount can be tied to specific actions. Cross-selling and pricing benefits require customers to respond as expected, making timing and realization less certain.",
        },
        {
          id: "ma-5-q2", kind: "numeric", concepts: ["ma-synergies", "ma-accretion"], difficulty: "core",
          context: "A buyer expects $40m of recurring pre-tax cost synergies. The tax rate is 25%.", prompt: "What is the annual after-tax earnings benefit?", answer: 30, unit: "$m",
          explanation: "Recurring pre-tax cost savings increase taxable income, so multiply $40m by one minus the 25% tax rate. The resulting $30m after-tax benefit feeds pro forma net income.",
        },
        {
          id: "ma-5-q3", kind: "numeric", concepts: ["ma-synergies", "ma-transaction-value"], difficulty: "core",
          context: "After-tax synergies are $25m per year in perpetuity. Use an 8% discount rate and no growth.", prompt: "What is the present value of the synergy stream?", answer: 312.5, unit: "$m",
          explanation: "A no-growth perpetuity equals annual cash flow divided by the discount rate. $25m divided by 8% equals $312.5m, before considering integration costs, delay, or probability of realization.",
        },
        {
          id: "ma-5-q4", kind: "choice", concepts: ["ma-synergies", "ma-rationale"], difficulty: "core",
          prompt: "Who captures synergy value when a buyer pays a premium for control?",
          options: [
            { id: "a", text: "Target holders capture the premium, while buyer holders retain only synergy value above the premium and execution costs" },
            { id: "b", text: "Buyer holders capture all synergies because they control integration", rebuttal: "The purchase premium transfers part of expected synergy value to target holders at signing." },
            { id: "c", text: "Target holders capture all synergies in every transaction", rebuttal: "The split depends on price and realized benefits; disciplined buyers can retain meaningful net synergy value." },
          ],
          answerId: "a",
          explanation: "The premium is value paid upfront to target shareholders. Buyer shareholders create value only if realized, risk-adjusted synergies exceed that premium plus integration costs and other transaction burdens.",
        },
        {
          id: "ma-5-q5", kind: "numeric", concepts: ["ma-synergies", "ma-accretion"], difficulty: "core",
          context: "A transaction creates $18m of after-tax EPS dilution before synergies. The tax rate is 25%.", prompt: "What recurring pre-tax synergy is needed to break even?", answer: 24, unit: "$m",
          explanation: "The model needs $18m of after-tax benefit to eliminate dilution. Dividing $18m by 75% produces $24m of pre-tax break-even synergies, a useful credibility threshold for management.",
        },
        {
          id: "ma-5-q6", kind: "multi", concepts: ["ma-synergies"], difficulty: "advanced",
          prompt: "Which items should reduce headline synergy value in a disciplined deal case?",
          options: [
            { id: "a", text: "Customer attrition caused by integration" },
            { id: "b", text: "One-time systems and severance costs" },
            { id: "c", text: "Delayed ramp to the full run rate" },
            { id: "d", text: "The target's standalone EBITDA already in forecasts", rebuttal: "Standalone EBITDA is part of the target valuation, not a transaction-created synergy deduction." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "A credible synergy valuation includes dis-synergies, implementation spending, probability, and timing. Standalone earnings belong in the base case and must not be relabeled as incremental deal value.",
        },
        {
          id: "ma-5-q7", kind: "order", concepts: ["ma-synergies", "ma-modeling"], difficulty: "advanced",
          prompt: "Order the steps for building a risk-adjusted synergy case.",
          steps: [
            { id: "s1", text: "Identify initiatives with accountable owners" },
            { id: "s2", text: "Estimate gross run-rate benefits by initiative" },
            { id: "s3", text: "Subtract recurring dis-synergies and implementation costs" },
            { id: "s4", text: "Apply timing, taxes, and realization probabilities" },
            { id: "s5", text: "Discount the resulting cash flows and compare value with the premium" },
          ],
          explanation: "The build moves from operating actions to valuation rather than starting with a convenient headline number. Timing, tax, implementation cost, and probability convert gross ambitions into risk-adjusted buyer value.",
        },
        {
          id: "ma-5-q8", kind: "numeric", concepts: ["ma-synergies"], difficulty: "advanced",
          context: "Cost synergies are $50m. Revenue synergies are $30m of sales at a 40% EBITDA margin. Recurring dis-synergies are $8m. Tax is 25%.", prompt: "What is the annual after-tax earnings benefit at full run rate?", answer: 40.5, unit: "$m",
          explanation: "Revenue synergies contribute $12m of EBITDA, so net pre-tax benefit is 50 + 12 - 8 = $54m. Applying the 25% tax rate produces $40.5m after tax.",
        },
        {
          id: "ma-5-q9", kind: "numeric", concepts: ["ma-synergies"], difficulty: "advanced",
          context: "Cost synergies of $60m have an 80% realization probability. Revenue synergies contribute $30m of EBITDA with a 40% probability. Tax is 25%.", prompt: "What is probability-weighted after-tax synergy?", answer: 45, unit: "$m",
          explanation: "Probability-weighted pre-tax benefit is $48m from costs plus $12m from revenue, totaling $60m. After a 25% tax rate, the expected annual earnings contribution is $45m.",
        },
        {
          id: "ma-5-q10", kind: "model", concepts: ["ma-synergies", "ma-accretion", "ma-modeling"], difficulty: "interview",
          context: "A deal has $15m of after-tax dilution before synergies. Expected synergies are $30m pre-tax and tax is 25%.", prompt: "Complete the break-even synergy schedule.",
          sections: [
            { id: "break-even", title: "Break-Even", lines: [
              { id: "base-dilution", label: "After-tax dilution before synergies", response: "value", answer: 15, unit: "$m" },
              { id: "break-even-synergy", label: "Pre-tax break-even synergies", response: "value", answer: 20, unit: "$m" },
            ] },
            { id: "expected", title: "Expected Case", lines: [
              { id: "expected-pre-tax", label: "Expected pre-tax synergies", response: "value", answer: 30, unit: "$m" },
              { id: "expected-after-tax", label: "Expected after-tax synergies", response: "value", answer: 22.5, unit: "$m" },
              { id: "net-accretion", label: "Net earnings accretion", response: "value", answer: 7.5, unit: "$m" },
            ] },
          ],
          hint: "Convert synergies to after-tax before comparing them with the dilution gap.",
          explanation: "The deal needs $20m pre-tax to offset $15m after tax. Expected synergies of $30m contribute $22.5m after tax, leaving $7.5m of net earnings benefit above break-even.",
        },
      ],
    },
    {
      id: "ma-6", moduleId: "ma", index: 6, title: "Purchase Price Allocation", summary: "Allocate the premium across assets, deferred taxes, and goodwill.", difficulty: "advanced",
      questions: [
        {
          id: "ma-6-q1", kind: "choice", concepts: ["ma-ppa"], difficulty: "core",
          prompt: "What does goodwill represent in purchase accounting?",
          options: [
            { id: "a", text: "The residual purchase price after identifiable acquired assets and liabilities are recorded at fair value" },
            { id: "b", text: "Only the present value of expected cost synergies", rebuttal: "Goodwill is a residual and can reflect synergies, assembled workforce, overpayment, and other unidentifiable value." },
            { id: "c", text: "A cash reserve established for integration spending", rebuttal: "Goodwill is a non-cash balance sheet asset, not funding set aside for future integration costs." },
          ],
          answerId: "a",
          explanation: "Goodwill is the plug that balances consideration with the fair value of identifiable net assets. It may reflect expected synergies and going-concern value, but it is not a direct valuation of either.",
        },
        {
          id: "ma-6-q2", kind: "numeric", concepts: ["ma-ppa"], difficulty: "core",
          context: "Equity purchase price is $1,000m and target book equity is $450m. PP&E is written up $120m and intangibles $200m. Tax is 25%, with no tax basis step-up.", prompt: "How much goodwill is created?", answer: 310, unit: "$m",
          explanation: "The $320m write-up creates an $80m deferred tax liability. Goodwill equals 1,000 - 450 - 120 - 200 + 80, producing a residual balance of $310m.",
        },
        {
          id: "ma-6-q3", kind: "numeric", concepts: ["ma-ppa"], difficulty: "core",
          context: "Book asset write-ups total $320m, tax basis does not change, and the tax rate is 25%.", prompt: "What deferred tax liability is recorded?", answer: 80, unit: "$m",
          explanation: "The temporary difference is the $320m gap between new book basis and unchanged tax basis. Multiplying by 25% records an $80m deferred tax liability at closing.",
        },
        {
          id: "ma-6-q4", kind: "numeric", concepts: ["ma-ppa", "ma-accretion"], difficulty: "core",
          context: "Customer relationships are written up to $150m and amortized straight-line over 10 years.", prompt: "What annual pre-tax amortization expense is created?", answer: 15, unit: "$m",
          explanation: "Straight-line amortization divides the $150m fair value by the 10-year useful life. The resulting $15m annual non-cash expense lowers reported operating income and EPS.",
        },
        {
          id: "ma-6-q5", kind: "numeric", concepts: ["ma-ppa", "ma-accretion"], difficulty: "core",
          context: "New intangible amortization is $15m per year and the tax rate is 25%.", prompt: "What is the annual after-tax reduction to net income?", answer: 11.25, unit: "$m",
          explanation: "The after-tax earnings impact is $15m times 75%, or $11.25m. The charge is non-cash, which is why deal teams often reconcile GAAP EPS with cash EPS.",
        },
        {
          id: "ma-6-q6", kind: "choice", concepts: ["ma-ppa", "ma-structure"], difficulty: "advanced",
          prompt: "Why does a taxable asset acquisition often benefit the buyer?",
          options: [
            { id: "a", text: "The buyer may step up tax basis and deduct future depreciation or amortization, creating cash tax shields" },
            { id: "b", text: "The seller avoids tax on appreciated assets", rebuttal: "Asset sales can create heavier seller taxes, including corporate and shareholder taxation in some structures." },
            { id: "c", text: "The buyer records no goodwill", rebuttal: "An asset acquisition can still create goodwill when consideration exceeds identifiable net asset value." },
          ],
          answerId: "a",
          explanation: "A tax basis step-up turns purchase price allocation into future deductions that reduce cash taxes. Sellers often demand compensation because an asset sale can produce less favorable tax treatment for them.",
        },
        {
          id: "ma-6-q7", kind: "impact", concepts: ["ma-ppa"], difficulty: "advanced", mode: "value", unit: "$m",
          context: "Inventory is written up $30m in a stock deal with no tax basis step-up. Tax is 25%. Hold purchase price constant.", prompt: "Show the closing purchase accounting effects.",
          lines: [
            { id: "inventory-step", label: "Inventory", answer: 30 },
            { id: "inventory-dtl", label: "Deferred tax liability", answer: 7.5 },
            { id: "inventory-goodwill", label: "Change in goodwill", answer: -22.5 },
          ],
          explanation: "The $30m asset write-up creates a $7.5m deferred tax liability, so identifiable net assets rise by $22.5m. With price fixed, goodwill falls by the same $22.5m.",
        },
        {
          id: "ma-6-q8", kind: "numeric", concepts: ["ma-ppa", "ma-structure"], difficulty: "advanced",
          context: "An asset deal creates a $200m depreciable tax basis step-up with a 10-year life. The tax rate is 25%.", prompt: "What annual cash tax shield does the step-up create?", answer: 5, unit: "$m",
          explanation: "Annual tax depreciation is $200m divided by 10, or $20m. Multiplying by the 25% tax rate creates a $5m annual cash tax shield for the buyer.",
        },
        {
          id: "ma-6-q9", kind: "numeric", concepts: ["ma-ppa", "ma-transaction-value"], difficulty: "advanced",
          context: "Equity purchase price is $1,300m and target book equity is $500m. PP&E is written up $160m and intangibles $240m. Tax is 25%, with no tax basis step-up.", prompt: "What goodwill is created?", answer: 500, unit: "$m",
          explanation: "The $400m of write-ups creates a $100m deferred tax liability. Goodwill equals 1,300 - 500 - 160 - 240 + 100, resulting in a $500m residual.",
        },
        {
          id: "ma-6-q10", kind: "model", concepts: ["ma-ppa", "ma-modeling"], difficulty: "interview", unit: "$m",
          context: "Use the purchase price allocation from the prior question.", prompt: "Complete the grouped purchase price allocation.",
          sections: [
            { id: "consideration", title: "Consideration", lines: [
              { id: "purchase-equity", label: "Equity purchase price", response: "value", answer: 1300 },
            ] },
            { id: "identifiable", title: "Identifiable Net Assets", lines: [
              { id: "book-equity", label: "Target book equity", response: "value", answer: 500 },
              { id: "ppe-writeup", label: "PP&E write-up", response: "value", answer: 160 },
              { id: "intangible-writeup", label: "Intangible write-up", response: "value", answer: 240 },
              { id: "ppa-dtl", label: "Deferred tax liability", response: "value", answer: 100 },
            ] },
            { id: "residual", title: "Residual", lines: [
              { id: "ppa-goodwill", label: "Goodwill", response: "value", answer: 500 },
            ] },
          ],
          hint: "Write the deferred tax liability on the write-ups before solving for goodwill.",
          explanation: "Purchase accounting raises identifiable assets by $400m and records a $100m deferred tax liability. The remaining $500m between purchase price and fair-value net assets becomes goodwill.",
        },
      ],
    },
    {
      id: "ma-7", moduleId: "ma", index: 7, title: "Pro Forma Adjustments", summary: "Link financing, purchase accounting, and synergies into combined earnings.", difficulty: "advanced",
      questions: [
        {
          id: "ma-7-q1", kind: "choice", concepts: ["ma-modeling", "ma-accretion"], difficulty: "core",
          prompt: "What is the basic starting point for pro forma net income in a merger model?",
          options: [
            { id: "a", text: "Buyer net income plus target net income, followed by after-tax transaction adjustments" },
            { id: "b", text: "Buyer EBITDA plus target revenue", rebuttal: "Mixing EBITDA with revenue does not produce an earnings measure and cannot be reconciled to EPS." },
            { id: "c", text: "Target net income plus the purchase premium", rebuttal: "The premium is consideration paid, not recurring income available to combined shareholders." },
          ],
          answerId: "a",
          explanation: "A merger model combines standalone earnings, then adds or subtracts after-tax synergies, financing costs, and purchase accounting charges. That adjusted numerator is divided by pro forma diluted shares.",
        },
        {
          id: "ma-7-q2", kind: "numeric", concepts: ["ma-consideration", "ma-modeling"], difficulty: "core",
          context: "The buyer raises $600m of debt at 6.5%. Tax is 25%.", prompt: "What after-tax interest expense enters pro forma net income?", answer: 29.25, unit: "$m",
          explanation: "Pre-tax interest is $600m times 6.5%, or $39m. After the 25% tax shield, the merger model subtracts $29.25m from combined net income. Interest is deductible, so the earnings cost of debt funding is always the after-tax figure. Using the pre-tax $39m would overstate the drag and understate accretion.",
        },
        {
          id: "ma-7-q3", kind: "numeric", concepts: ["ma-ppa", "ma-modeling"], difficulty: "core",
          context: "A $120m PP&E write-up is depreciated over 12 years. Tax is 25%.", prompt: "What is the annual after-tax earnings reduction?", answer: 7.5, unit: "$m",
          explanation: "Annual incremental depreciation is $10m. Applying the 25% tax shield leaves a $7.5m reduction to net income, although the depreciation itself is a non-cash expense.",
        },
        {
          id: "ma-7-q4", kind: "numeric", concepts: ["ma-ppa", "ma-modeling"], difficulty: "core",
          context: "A $180m customer-relationship write-up is amortized over 9 years. Tax is 25%.", prompt: "What annual after-tax earnings reduction does the intangible amortisation create?", answer: 15, unit: "$m",
          explanation: "Annual amortization is $180m divided by 9, or $20m. After the 25% tax shield, pro forma net income falls by $15m each year. The charge is non-cash, so cash flow is untouched, which is why buyers so often present adjusted earnings excluding deal amortization while GAAP earnings carry the full hit.",
        },
        {
          id: "ma-7-q5", kind: "choice", concepts: ["ma-modeling", "ma-process"], difficulty: "advanced",
          prompt: "How are advisory and legal transaction fees generally treated in the buyer's earnings model?",
          options: [
            { id: "a", text: "They are generally expensed and treated as one-time costs rather than recurring pro forma earnings adjustments" },
            { id: "b", text: "They are added to goodwill and amortized forever", rebuttal: "Buyer transaction costs are generally expensed, while certain financing fees follow separate accounting treatment." },
            { id: "c", text: "They increase recurring synergies because they enable the deal", rebuttal: "Professional fees are costs of executing the transaction and do not create recurring operating savings." },
          ],
          answerId: "a",
          explanation: "Advisory, legal, and diligence fees are usually expensed and excluded from recurring accretion analysis. Financing fees may be capitalized and amortized, so the model must classify each cost correctly.",
        },
        {
          id: "ma-7-q6", kind: "multi", concepts: ["ma-modeling", "ma-accretion"], difficulty: "advanced",
          prompt: "Which recurring items belong in a first-year pro forma EPS bridge?",
          options: [
            { id: "a", text: "After-tax interest on new acquisition debt" },
            { id: "b", text: "After-tax recurring synergies realized in the year" },
            { id: "c", text: "After-tax amortization of newly recognized intangibles" },
            { id: "d", text: "The control premium as an income statement expense", rebuttal: "The premium affects consideration and goodwill, not recurring income statement expense at closing." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "The EPS bridge includes recurring financing, synergy, and purchase accounting effects on net income. The control premium is capitalized through the acquisition accounting balance sheet rather than expensed directly.",
        },
        {
          id: "ma-7-q7", kind: "model", concepts: ["ma-modeling", "ma-ppa", "ma-consideration"], difficulty: "advanced",
          context: "New debt interest is $36m, synergies are $50m, and new amortization is $20m. Tax is 25%.", prompt: "Complete the after-tax transaction adjustment bridge.",
          sections: [
            { id: "pretax", title: "Pre-Tax Adjustments", lines: [
              { id: "bridge-synergy", label: "Synergies", response: "value", answer: 50, unit: "$m" },
              { id: "bridge-interest", label: "Interest expense", response: "value", answer: -36, unit: "$m" },
              { id: "bridge-amort", label: "New amortization", response: "value", answer: -20, unit: "$m" },
              { id: "bridge-net-pretax", label: "Net pre-tax adjustment", response: "value", answer: -6, unit: "$m" },
            ] },
            { id: "aftertax", title: "After-Tax Adjustment", lines: [
              { id: "bridge-net-aftertax", label: "Net after-tax adjustment", response: "value", answer: -4.5, unit: "$m" },
            ] },
          ],
          explanation: "The recurring pre-tax adjustments net to negative $6m because financing and amortization exceed synergies. Applying the 25% tax shield produces a negative $4.5m pro forma net income adjustment.",
        },
        {
          id: "ma-7-q8", kind: "numeric", concepts: ["ma-modeling", "ma-accretion"], difficulty: "advanced",
          context: "Buyer net income is $400m and target net income is $90m. Synergies are $50m, interest is $36m, and amortization is $20m, all pre-tax. Tax is 25%.", prompt: "What is pro forma net income?", answer: 485.5, unit: "$m",
          explanation: "Combined standalone income is $490m. The transaction adjustments net to negative $6m pre-tax and negative $4.5m after tax, so pro forma net income equals $485.5m.",
        },
        {
          id: "ma-7-q9", kind: "numeric", concepts: ["ma-modeling", "ma-accretion"], difficulty: "advanced",
          context: "Buyer net income is $400m with 200m shares. Pro forma net income is $485.5m and 15m shares are issued.", prompt: "Given pro forma net income and the new share count, what is EPS accretion?", answer: 12.91, tolerance: 0.08, unit: "%",
          explanation: "Standalone EPS is $2.00. Pro forma shares are 215m and pro forma EPS is about $2.258, so 2.258 / 2.00 - 1 produces approximately 12.91% accretion.",
        },
        {
          id: "ma-7-q10", kind: "model", concepts: ["ma-modeling", "ma-accretion", "ma-ppa"], difficulty: "interview",
          context: "Use the combined earnings case from the prior two questions.", prompt: "Complete the linked pro forma earnings model.",
          sections: [
            { id: "income", title: "Net Income", lines: [
              { id: "model-buyer-ni", label: "Buyer net income", response: "value", answer: 400, unit: "$m" },
              { id: "model-target-ni", label: "Target net income", response: "value", answer: 90, unit: "$m" },
              { id: "model-adjustment", label: "After-tax transaction adjustments", response: "value", answer: -4.5, unit: "$m" },
              { id: "model-pf-ni", label: "Pro forma net income", response: "value", answer: 485.5, unit: "$m" },
            ] },
            { id: "eps", title: "EPS", lines: [
              { id: "model-pf-shares", label: "Pro forma shares", response: "value", answer: 215, unit: "m shares" },
              { id: "model-pf-eps", label: "Pro forma EPS", response: "value", answer: 2.258, tolerance: 0.01, unit: "$" },
              { id: "model-accretion", label: "EPS accretion", response: "value", answer: 12.91, tolerance: 0.08, unit: "%" },
            ] },
          ],
          hint: "Tag each adjustment as cash or non-cash, and take everything after tax.",
          explanation: "The linked model carries the negative $4.5m after-tax adjustment into combined income and adds issued shares to the denominator. The result is $2.258 EPS and approximately 12.91% accretion.",
        },
      ],
    },
    {
      id: "ma-8", moduleId: "ma", index: 8, title: "Deal Process and Protections", summary: "Navigate auctions, diligence, signing mechanics, and closing risk.", difficulty: "advanced",
      questions: [
        {
          id: "ma-8-q1", kind: "order", concepts: ["ma-process"], difficulty: "core",
          prompt: "Order the main phases of a broad sell-side auction.",
          steps: [
            { id: "s1", text: "Prepare marketing materials and the buyer list" },
            { id: "s2", text: "Distribute teasers and execute confidentiality agreements" },
            { id: "s3", text: "Share the CIM and receive first-round indications" },
            { id: "s4", text: "Invite selected bidders to diligence and management meetings" },
            { id: "s5", text: "Receive final bids and negotiate definitive documents" },
            { id: "s6", text: "Sign, secure approvals, and close" },
          ],
          explanation: "A broad auction reveals information in stages so the seller preserves competitive tension while limiting access. Finalists receive deeper diligence and negotiate documentation before the seller selects certainty and value.",
        },
        {
          id: "ma-8-q2", kind: "choice", concepts: ["ma-process"], difficulty: "core",
          prompt: "What is the purpose of a confidential information memorandum, or CIM?",
          options: [
            { id: "a", text: "Provide qualified buyers with a detailed business, market, and financial overview for valuation and bidding" },
            { id: "b", text: "Serve as the binding purchase agreement", rebuttal: "A CIM is a marketing and diligence document, not a negotiated contract governing closing." },
            { id: "c", text: "Replace management presentations and confirmatory diligence", rebuttal: "Buyers still require management access and detailed diligence beyond information summarized in the CIM." },
          ],
          answerId: "a",
          explanation: "The CIM gives approved bidders enough information to understand operations, forecasts, risks, and value. It supports bids but includes disclaimers and does not replace independent diligence or legal agreements.",
        },
        {
          id: "ma-8-q3", kind: "choice", concepts: ["ma-process", "ma-structure"], difficulty: "core",
          prompt: "How does a letter of intent differ from an initial indication of interest?",
          options: [
            { id: "a", text: "An LOI is a later, more detailed proposal that can include exclusivity and negotiated terms, while an IOI is preliminary" },
            { id: "b", text: "An IOI is always legally binding and an LOI is never binding", rebuttal: "Most economic terms in both are nonbinding, while selected provisions such as confidentiality or exclusivity may bind." },
            { id: "c", text: "An LOI is delivered before a buyer receives any information", rebuttal: "An LOI typically follows meaningful information review and often management access in a sale process." },
          ],
          answerId: "a",
          explanation: "An IOI is an early valuation range with limited conditions. An LOI usually follows further diligence and specifies price, structure, financing, approvals, and sometimes an exclusive negotiation period.",
        },
        {
          id: "ma-8-q4", kind: "multi", concepts: ["ma-process"], difficulty: "core",
          prompt: "Which workstreams are standard in confirmatory acquisition diligence?",
          options: [
            { id: "a", text: "Quality of earnings and working capital" },
            { id: "b", text: "Legal, regulatory, and contract review" },
            { id: "c", text: "Tax, technology, and cybersecurity review" },
            { id: "d", text: "Guaranteeing that all forecast revenue will occur", rebuttal: "Diligence tests assumptions and risks but cannot guarantee future customer demand or forecast performance." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "Diligence tests earnings quality, liabilities, contracts, tax exposure, systems, and operational risks. Its purpose is to refine valuation and protections, not to eliminate all uncertainty about the future.",
        },
        {
          id: "ma-8-q5", kind: "choice", concepts: ["ma-structure", "ma-process"], difficulty: "advanced",
          prompt: "What does a no-shop provision generally do after signing?",
          options: [
            { id: "a", text: "Restrict the seller from actively soliciting competing offers, subject to negotiated fiduciary exceptions" },
            { id: "b", text: "Prevent the board from considering any superior proposal", rebuttal: "Public-company agreements usually preserve negotiated fiduciary mechanisms for unsolicited superior proposals." },
            { id: "c", text: "Require the buyer to raise its price if another bidder appears", rebuttal: "A no-shop limits seller solicitation but does not automatically force the signed buyer to improve terms." },
          ],
          answerId: "a",
          explanation: "A no-shop protects the signed buyer from the seller running another process. Fiduciary outs may still let the board evaluate and accept a superior unsolicited proposal after following specified procedures.",
        },
        {
          id: "ma-8-q6", kind: "numeric", concepts: ["ma-structure", "ma-process"], difficulty: "advanced",
          context: "A merger agreement sets a termination fee at 3% of a $2.4bn equity purchase price.", prompt: "What is the termination fee?", answer: 72, unit: "$m",
          explanation: "Three percent of $2.4bn is $72m. The fee compensates the signed buyer for some costs and lost opportunity, but it cannot be so large that it improperly blocks superior bids.",
        },
        {
          id: "ma-8-q7", kind: "order", concepts: ["ma-process"], difficulty: "advanced",
          prompt: "Order the post-signing path from announcement to closing.",
          steps: [
            { id: "s1", text: "Announce the signed transaction and file required disclosures" },
            { id: "s2", text: "Submit regulatory and shareholder approval materials" },
            { id: "s3", text: "Respond to regulator questions and satisfy closing conditions" },
            { id: "s4", text: "Obtain required votes and final financing readiness" },
            { id: "s5", text: "Close funds, deliver consideration, and begin integration" },
          ],
          explanation: "Signing fixes contractual terms, but closing occurs only after approvals and conditions are satisfied. Deal teams coordinate disclosure, regulatory review, financing, shareholder votes, and operational readiness during the interim period.",
        },
        {
          id: "ma-8-q8", kind: "multi", concepts: ["ma-structure", "ma-process"], difficulty: "advanced",
          prompt: "Which provisions can protect a buyer between signing and closing?",
          options: [
            { id: "a", text: "Interim operating covenants" },
            { id: "b", text: "Representations, warranties, and negotiated closing conditions" },
            { id: "c", text: "A reverse termination fee tied to specified buyer failures" },
            { id: "d", text: "An unlimited right to abandon the deal for any reason", rebuttal: "Sellers require deal certainty, so termination rights are limited to negotiated conditions and defined breaches." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "Interim covenants preserve the business, representations allocate information risk, and closing conditions define required outcomes. A reverse fee can compensate the seller when specified buyer-side failures prevent closing.",
        },
        {
          id: "ma-8-q9", kind: "numeric", concepts: ["ma-structure", "ma-consideration"], difficulty: "advanced",
          context: "A fixed-value stock offer promises $50 per target share. The buyer's stock is $32 at closing and the collar permits adjustment.", prompt: "What exchange ratio delivers the fixed value?", answer: 1.5625, tolerance: 0.001, unit: "buyer shares",
          explanation: "The exchange ratio equals promised value divided by buyer share price. $50 divided by $32 equals 1.5625 buyer shares for each target share when the collar permits full adjustment.",
        },
        {
          id: "ma-8-q10", kind: "model", concepts: ["ma-structure", "ma-consideration", "ma-modeling"], difficulty: "interview",
          context: "A fixed-exchange-ratio offer gives 1.25 buyer shares. Buyer stock falls from $40 at signing to $32 at closing. Target unaffected price was $30.", prompt: "Complete the stock consideration analysis.",
          sections: [
            { id: "signing", title: "Signing", lines: [
              { id: "signing-value", label: "Offer value per target share", response: "value", answer: 50, unit: "$" },
              { id: "signing-premium", label: "Premium to unaffected price", response: "value", answer: 66.67, tolerance: 0.05, unit: "%" },
            ] },
            { id: "closing", title: "Closing", lines: [
              { id: "closing-value", label: "Offer value per target share", response: "value", answer: 40, unit: "$" },
              { id: "closing-premium", label: "Premium to unaffected price", response: "value", answer: 33.33, tolerance: 0.05, unit: "%" },
              { id: "value-decline", label: "Decline in value per target share", response: "value", answer: 10, unit: "$" },
            ] },
          ],
          hint: "Ask who carries the risk between signing and closing, then name the protection for it.",
          explanation: "A fixed ratio leaves target holders exposed to buyer share movement. The offer falls from $50 to $40 per share, and the premium compresses from 66.67% to 33.33%.",
        },
      ],
    },
    {
      id: "ma-9", moduleId: "ma", index: 9, title: "Advanced Deal Structuring", summary: "Analyze ownership, exchange ratios, tax form, and complex EPS trade-offs.", difficulty: "interview",
      questions: [
        {
          id: "ma-9-q1", kind: "choice", concepts: ["ma-structure"], difficulty: "advanced",
          prompt: "What question does contribution analysis answer in a stock merger?",
          options: [
            { id: "a", text: "Whether each shareholder group receives ownership consistent with the operating and valuation metrics it contributes" },
            { id: "b", text: "Whether the transaction will receive antitrust approval", rebuttal: "Antitrust analysis studies competition and market concentration, not relative shareholder ownership contributions." },
            { id: "c", text: "Whether purchase accounting creates goodwill", rebuttal: "Goodwill follows purchase price allocation and does not determine whether negotiated ownership matches contributions." },
          ],
          answerId: "a",
          explanation: "Contribution analysis compares each company's share of revenue, EBITDA, net income, and market value with post-deal ownership. Divergence helps explain which shareholder group is giving or receiving value.",
        },
        {
          id: "ma-9-q2", kind: "numeric", concepts: ["ma-structure", "ma-consideration"], difficulty: "advanced",
          context: "Buyer equity value is $3.6bn and target equity value is $1.2bn. Assume a no-premium stock merger at market values.", prompt: "What ownership percentage should target shareholders receive?", answer: 25, unit: "%",
          explanation: "Target holders contribute $1.2bn of the combined $4.8bn equity value. Their implied ownership is 1.2 / 4.8, or 25%, before any control premium changes the negotiated split.",
        },
        {
          id: "ma-9-q3", kind: "choice", concepts: ["ma-structure", "ma-consideration"], difficulty: "advanced",
          prompt: "What is the key difference between fixed-value and fixed-exchange-ratio stock consideration?",
          options: [
            { id: "a", text: "Fixed value adjusts shares to protect target value, while a fixed ratio fixes shares and leaves target value exposed to buyer stock movement" },
            { id: "b", text: "Fixed value eliminates all market risk for both parties", rebuttal: "Collars and adjustment limits can leave residual market risk, and buyer holders still bear issuance changes." },
            { id: "c", text: "A fixed ratio guarantees the buyer's ownership percentage", rebuttal: "Buyer ownership can still change with target dilution, issuance mechanics, and other negotiated adjustments." },
          ],
          answerId: "a",
          explanation: "Fixed value protects a dollar outcome by varying the number of buyer shares, often within a collar. A fixed ratio fixes the share count and passes buyer price movements to target holders.",
        },
        {
          id: "ma-9-q4", kind: "numeric", concepts: ["ma-structure"], difficulty: "advanced",
          context: "A seller would receive $900m in a taxable cash sale and has an aggregate tax basis of $540m. The applicable tax rate is 25%.", prompt: "What after-tax proceeds does the seller retain?", answer: 810, unit: "$m",
          explanation: "Taxable gain is $900m less $540m of basis, or $360m. Tax is $90m at 25%, leaving the seller with $810m of after-tax cash proceeds.",
        },
        {
          id: "ma-9-q5", kind: "choice", concepts: ["ma-structure", "ma-ppa"], difficulty: "advanced",
          prompt: "Why might a seller demand a higher headline price for an asset sale than for a stock sale?",
          options: [
            { id: "a", text: "An asset sale can create less favorable seller taxes, while the buyer may receive valuable tax basis step-ups" },
            { id: "b", text: "Asset sales never transfer operating liabilities", rebuttal: "Parties negotiate assumed liabilities, and some obligations can transfer by law or contract despite structure." },
            { id: "c", text: "Stock sales prevent buyers from recognizing goodwill", rebuttal: "Stock acquisitions can create book goodwill through purchase accounting even without a tax basis step-up." },
          ],
          answerId: "a",
          explanation: "Asset deals can impose heavier seller taxes while generating buyer deductions from stepped-up tax basis. The negotiated price often shifts to share the value of those tax benefits and burdens.",
        },
        {
          id: "ma-9-q6", kind: "multi", concepts: ["ma-structure", "ma-rationale"], difficulty: "interview",
          prompt: "Which facts support describing a transaction as a merger of equals?",
          options: [
            { id: "a", text: "Comparable equity values and ownership stakes" },
            { id: "b", text: "Balanced board representation and management roles" },
            { id: "c", text: "Limited or no control premium" },
            { id: "d", text: "One company contributes nearly all EBITDA and receives a small minority stake", rebuttal: "That imbalance indicates an acquisition or a transfer of value, not balanced economic contribution." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "A merger of equals is supported by balanced economics and governance, not merely branding. Contribution, ownership, leadership, and premium analysis should all point toward a genuinely shared combination.",
        },
        {
          id: "ma-9-q7", kind: "numeric", concepts: ["ma-structure", "ma-consideration"], difficulty: "advanced",
          context: "A fixed-value offer promises $42 per target share. Buyer stock falls to $28, inside the adjustment collar.", prompt: "What exchange ratio is required?", answer: 1.5, unit: "buyer shares",
          explanation: "Divide the fixed $42 value by the $28 buyer share price. The exchange ratio rises to 1.5 shares, causing the buyer to issue more shares when its stock falls.",
        },
        {
          id: "ma-9-q8", kind: "model", concepts: ["ma-structure", "ma-modeling"], difficulty: "advanced",
          context: "Buyer contributes $800m revenue, $120m EBITDA, and $3,000m equity value. Target contributes $200m revenue, $80m EBITDA, and $1,000m equity value.", prompt: "Complete the target contribution analysis.",
          sections: [
            { id: "contribution", title: "Target Contribution", lines: [
              { id: "target-revenue-contribution", label: "Revenue contribution", response: "value", answer: 20, unit: "%" },
              { id: "target-ebitda-contribution", label: "EBITDA contribution", response: "value", answer: 40, unit: "%" },
              { id: "target-value-contribution", label: "Equity value contribution", response: "value", answer: 25, unit: "%" },
            ] },
            { id: "ownership", title: "No-Premium Ownership", lines: [
              { id: "target-implied-ownership", label: "Target shareholder ownership", response: "value", answer: 25, unit: "%" },
            ] },
          ],
          explanation: "The target contributes only 20% of revenue but 40% of EBITDA, indicating higher margins. Market values imply 25% ownership, which sits between operating contribution measures and frames negotiation.",
        },
        {
          id: "ma-9-q9", kind: "numeric", concepts: ["ma-accretion", "ma-synergies", "ma-ppa"], difficulty: "advanced",
          context: "Buyer net income is $360m with 120m shares at $60. Target net income is $75m and costs $900m, funded with stock. Synergies are $40m and new amortization is $20m, both pre-tax. Tax is 25%.", prompt: "After synergies and new amortisation, what is EPS accretion?", answer: 11.11, tolerance: 0.08, unit: "%",
          explanation: "The buyer issues 15m shares. Synergies less amortization add $15m after tax, so pro forma income is $450m and EPS is $3.333 on 135m shares, 11.11% above $3.00.",
        },
        {
          id: "ma-9-q10", kind: "model", concepts: ["ma-modeling", "ma-accretion", "ma-consideration", "ma-synergies"], difficulty: "interview",
          context: "Buyer net income is $300m with 100m shares. A $1,200m target contributes $70m net income. Consideration is $800m stock at $50 and $400m debt at 7%. Synergies are $30m and amortization is $10m, both pre-tax. Tax is 25%.", prompt: "Complete the transaction and EPS model.",
          sections: [
            { id: "funding", title: "Funding", lines: [
              { id: "advanced-new-shares", label: "New shares issued", response: "value", answer: 16, unit: "m shares" },
              { id: "advanced-interest", label: "Pre-tax interest expense", response: "value", answer: 28, unit: "$m" },
            ] },
            { id: "earnings", title: "Pro Forma Earnings", lines: [
              { id: "advanced-net-adjustment", label: "After-tax transaction adjustment", response: "value", answer: -6, unit: "$m" },
              { id: "advanced-pf-income", label: "Pro forma net income", response: "value", answer: 364, unit: "$m" },
              { id: "advanced-pf-shares", label: "Pro forma shares", response: "value", answer: 116, unit: "m shares" },
              { id: "advanced-pf-eps", label: "Pro forma EPS", response: "value", answer: 3.138, tolerance: 0.01, unit: "$" },
              { id: "advanced-accretion", label: "EPS accretion", response: "value", answer: 4.6, tolerance: 0.08, unit: "%" },
            ] },
          ],
          hint: "Decide whether shares or value are fixed. That determines who bears the price move.",
          explanation: "Stock consideration adds 16m shares, while synergies less interest and amortization reduce earnings by $6m after tax. Pro forma EPS is about $3.138, producing roughly 4.6% accretion.",
        },
      ],
    },
    {
      id: "ma-10", moduleId: "ma", index: 10, title: "Full Merger Model", summary: "Complete an integrated purchase price, PPA, earnings, and sensitivity case.", difficulty: "interview",
      questions: [
        {
          id: "ma-10-q1", kind: "choice", concepts: ["ma-modeling"], difficulty: "advanced",
          prompt: "What is the best build order for a fully linked merger model?",
          options: [
            { id: "a", text: "Purchase price, consideration and financing, purchase accounting, pro forma earnings, then accretion sensitivities" },
            { id: "b", text: "Accretion sensitivity first, then choose purchase price assumptions that support it", rebuttal: "Sensitivities must flow from independently established transaction assumptions, not determine those assumptions retroactively." },
            { id: "c", text: "Goodwill first, then derive the offer price from the residual", rebuttal: "Goodwill is the residual produced by purchase price allocation, so it cannot logically set consideration." },
          ],
          answerId: "a",
          explanation: "A merger model begins with the negotiated value and funding mechanics. Those schedules determine purchase accounting and recurring adjustments, which then produce EPS and the sensitivities used for decision-making.",
        },
        {
          id: "ma-10-q2", kind: "numeric", concepts: ["ma-transaction-value", "ma-modeling"], difficulty: "advanced",
          context: "The target has 60m basic shares and 5m options struck at $12. The offer price is $30.", prompt: "What is fully diluted equity purchase price under the treasury stock method?", answer: 1890, unit: "$m",
          explanation: "Option exercise adds 5m shares and $60m of proceeds, which repurchase 2m shares at $30. Diluted shares are 63m, and 63m times $30 equals $1,890m.",
        },
        {
          id: "ma-10-q3", kind: "numeric", concepts: ["ma-transaction-value", "ma-modeling"], difficulty: "advanced",
          context: "Equity purchase price is $1,890m. The target has $360m of debt and $90m of cash.", prompt: "Move from equity purchase price to transaction enterprise value. What is transaction enterprise value?", answer: 2160, unit: "$m",
          explanation: "Transaction enterprise value equals $1,890m plus $360m of debt less $90m of cash. The resulting $2,160m is the acquisition value attributable to operations. Assumed debt is a real cost to the buyer and acquired cash offsets the price, so enterprise value, not the equity cheque, is the figure that belongs in a purchase multiple.",
        },
        {
          id: "ma-10-q4", kind: "numeric", concepts: ["ma-consideration", "ma-modeling"], difficulty: "advanced",
          context: "Forty percent of the $1,890m equity purchase price is buyer stock. The buyer trades at $48.", prompt: "For the stock portion of the consideration, how many new shares are issued?", answer: 15.75, unit: "m shares",
          explanation: "Stock consideration is 40% of $1,890m, or $756m. Dividing $756m by the buyer's $48 share price produces 15.75m new shares. Fractional shares appear because the calculation is a ratio rather than a whole-share count, and carrying the decimal through matters once accretion is measured to the cent.",
        },
        {
          id: "ma-10-q5", kind: "numeric", concepts: ["ma-consideration", "ma-modeling"], difficulty: "advanced",
          context: "The remaining $1,134m of consideration is debt at 6%. Tax is 25%.", prompt: "What annual after-tax financing cost enters pro forma earnings?", answer: 51.03, unit: "$m",
          explanation: "Pre-tax interest equals $1,134m times 6%, or $68.04m. Applying the 25% tax shield leaves $51.03m of annual after-tax financing cost. That after-tax number is what reduces pro forma net income, and it is the hurdle the target's acquired earnings and synergies have to clear for the deal to be accretive.",
        },
        {
          id: "ma-10-q6", kind: "multi", concepts: ["ma-modeling"], difficulty: "interview",
          prompt: "Which checks should hold in a completed merger model?",
          options: [
            { id: "a", text: "Cash, debt, and stock consideration sum to equity purchase price" },
            { id: "b", text: "Purchase price equals identifiable net assets plus goodwill" },
            { id: "c", text: "Pro forma EPS reconciles to pro forma net income divided by pro forma shares" },
            { id: "d", text: "Changing the offer price leaves financing and goodwill unchanged", rebuttal: "A linked model must update consideration, funding requirements, purchase accounting, and usually EPS when price changes." },
          ],
          answerIds: ["a", "b", "c"],
          explanation: "The core schedules must reconcile internally and link to each other. A changed purchase price should flow through funding, goodwill, interest or issuance, and ultimately the accretion output.",
        },
        {
          id: "ma-10-q7", kind: "model", concepts: ["ma-transaction-value", "ma-consideration", "ma-modeling"], difficulty: "interview",
          context: "Use the case above: 60m basic target shares, 5m options at $12, $30 offer price, $360m debt, $90m cash, 40% stock at a $48 buyer price, and 60% debt.", prompt: "Complete the purchase price and consideration schedules.",
          sections: [
            { id: "purchase-price", title: "Purchase Price", lines: [
              { id: "case-diluted-shares", label: "Diluted target shares", response: "value", answer: 63, unit: "m shares" },
              { id: "case-equity-value", label: "Equity purchase price", response: "value", answer: 1890, unit: "$m" },
              { id: "case-enterprise-value", label: "Transaction enterprise value", response: "value", answer: 2160, unit: "$m" },
            ] },
            { id: "consideration", title: "Consideration", lines: [
              { id: "case-stock-consideration", label: "Stock consideration", response: "value", answer: 756, unit: "$m" },
              { id: "case-debt-consideration", label: "Debt consideration", response: "value", answer: 1134, unit: "$m" },
              { id: "case-issued-shares", label: "New shares issued", response: "value", answer: 15.75, unit: "m shares" },
            ] },
          ],
          explanation: "Treasury stock dilution produces 63m target shares and $1,890m of equity value. The 40% stock component is $756m, requiring 15.75m buyer shares, while debt funds $1,134m.",
        },
        {
          id: "ma-10-q8", kind: "model", concepts: ["ma-ppa", "ma-modeling"], difficulty: "interview", unit: "$m",
          context: "Equity purchase price is $1,890m. Target book equity is $700m. PP&E is written up $180m and intangibles $300m. Tax is 25% with no tax basis step-up.", prompt: "Complete the purchase price allocation.",
          sections: [
            { id: "assets", title: "Identifiable Net Assets", lines: [
              { id: "case-book-equity", label: "Target book equity", response: "value", answer: 700 },
              { id: "case-ppe-writeup", label: "PP&E write-up", response: "value", answer: 180 },
              { id: "case-intangible-writeup", label: "Intangible write-up", response: "value", answer: 300 },
              { id: "case-dtl", label: "Deferred tax liability", response: "value", answer: 120 },
            ] },
            { id: "goodwill", title: "Goodwill", lines: [
              { id: "case-goodwill", label: "Goodwill created", response: "value", answer: 830 },
            ] },
          ],
          explanation: "The $480m total book write-up creates a $120m deferred tax liability. Goodwill equals 1,890 - 700 - 180 - 300 + 120, producing $830m.",
        },
        {
          id: "ma-10-q9", kind: "model", concepts: ["ma-accretion", "ma-consideration", "ma-synergies", "ma-ppa", "ma-modeling"], difficulty: "interview",
          context: "Buyer net income is $420m with 140m shares. Target net income is $80m. Pre-tax synergies are $72m, debt interest is $68.04m, new amortization is $24m, and tax is 25%. New shares are 15.75m.", prompt: "Complete the pro forma earnings and EPS schedule.",
          sections: [
            { id: "earnings", title: "Earnings", lines: [
              { id: "case-combined-income", label: "Combined standalone net income", response: "value", answer: 500, unit: "$m" },
              { id: "case-net-pretax-adjustment", label: "Net pre-tax transaction adjustment", response: "value", answer: -20.04, unit: "$m" },
              { id: "case-net-aftertax-adjustment", label: "Net after-tax transaction adjustment", response: "value", answer: -15.03, unit: "$m" },
              { id: "case-pf-income", label: "Pro forma net income", response: "value", answer: 484.97, unit: "$m" },
            ] },
            { id: "eps", title: "EPS", lines: [
              { id: "case-pf-shares", label: "Pro forma shares", response: "value", answer: 155.75, unit: "m shares" },
              { id: "case-pf-eps", label: "Pro forma EPS", response: "value", answer: 3.114, tolerance: 0.01, unit: "$" },
              { id: "case-accretion", label: "EPS accretion", response: "value", answer: 3.8, tolerance: 0.08, unit: "%" },
            ] },
          ],
          explanation: "Synergies less interest and amortization equal negative $20.04m pre-tax and negative $15.03m after tax. Pro forma EPS is about $3.114 versus $3.00 standalone, yielding roughly 3.8% accretion.",
        },
        {
          id: "ma-10-q10", kind: "model", concepts: ["ma-accretion", "ma-synergies", "ma-modeling"], difficulty: "interview",
          context: "Use the full case above. Pro forma shares are 155.75m and buyer standalone EPS is $3.00. Test zero synergies and solve for break-even synergies.", prompt: "Complete the accretion sensitivity and break-even analysis.",
          sections: [
            { id: "no-synergies", title: "Zero Synergy Case", lines: [
              { id: "case-zero-synergy-income", label: "Pro forma net income", response: "value", answer: 430.97, unit: "$m" },
              { id: "case-zero-synergy-eps", label: "Pro forma EPS", response: "value", answer: 2.767, tolerance: 0.01, unit: "$" },
              { id: "case-zero-synergy-dilution", label: "EPS accretion / dilution", response: "value", answer: -7.77, tolerance: 0.08, unit: "%" },
            ] },
            { id: "break-even", title: "Break-Even and Expected Case", lines: [
              { id: "case-break-even-synergies", label: "Pre-tax break-even synergies", response: "value", answer: 48.37, tolerance: 0.05, unit: "$m" },
              { id: "case-expected-synergies", label: "Expected pre-tax synergies", response: "value", answer: 72, unit: "$m" },
              { id: "case-expected-accretion", label: "Expected EPS accretion", response: "value", answer: 3.8, tolerance: 0.08, unit: "%" },
            ] },
          ],
          hint: "Fix the share count and price once, then reuse them in every output.",
          explanation: "Without synergies, financing and amortization drive EPS to about $2.767, or 7.77% dilution. Roughly $48.37m of pre-tax synergies restores $3.00 EPS, while the $72m case produces 3.8% accretion.",
        },
      ],
    },
  ],
};
