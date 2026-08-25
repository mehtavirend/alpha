import type { Module } from "../types";

export const accounting: Module = {
  id: "accounting",
  name: "Accounting",
  tagline: "The three statements, cold",
  description:
    "Every technical interview starts here. If you cannot link the statements without hesitating, nothing downstream holds up.",
  accent: "#4ade80",
  icon: "◵",
  concepts: [
    {
      id: "acc-income-statement",
      moduleId: "accounting",
      name: "Income Statement",
      blurb: "Revenue to net income, and what belongs on each line.",
    },
    {
      id: "acc-balance-sheet",
      moduleId: "accounting",
      name: "Balance Sheet",
      blurb: "Assets = Liabilities + Equity, at a point in time.",
    },
    {
      id: "acc-cash-flow",
      moduleId: "accounting",
      name: "Cash Flow Statement",
      blurb: "Reconciling accrual net income back to actual cash.",
    },
    {
      id: "acc-linkages",
      moduleId: "accounting",
      name: "Statement Linkages",
      blurb: "How a change in one statement propagates through the other two.",
    },
    {
      id: "acc-working-capital",
      moduleId: "accounting",
      name: "Working Capital",
      blurb: "Why growing receivables burn cash and payables release it.",
    },
    {
      id: "acc-non-cash",
      moduleId: "accounting",
      name: "Non-Cash Charges",
      blurb: "D&A, stock comp, impairments, and the tax shield they create.",
    },
    {
      id: "acc-deferred-tax",
      moduleId: "accounting",
      name: "Deferred Taxes",
      blurb: "Book vs. tax timing differences and where they sit on the balance sheet.",
    },
  ],
  levels: [
    {
      id: "acc-1",
      moduleId: "accounting",
      index: 1,
      title: "The Three Statements",
      summary: "What each statement measures and what lives on it.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "acc-1-q1",
          kind: "choice",
          concepts: ["acc-income-statement", "acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt:
            "Which statement measures performance over a period of time rather than position at a single date?",
          options: [
            { id: "a", text: "Income statement" },
            {
              id: "b",
              text: "Balance sheet",
              rebuttal:
                "The balance sheet is a snapshot — it is dated 'as of' a single day, not 'for the year ended'.",
            },
            {
              id: "c",
              text: "Statement of stockholders' equity only",
              rebuttal:
                "It does cover a period, but it is not the primary performance statement and is rarely what interviewers mean.",
            },
          ],
          answerId: "a",
          explanation:
            "The income statement and cash flow statement both cover a period ('for the year ended'). The balance sheet is a point-in-time snapshot ('as of December 31'). This distinction is why you cannot simply add two balance sheets together, but you can add four quarters of revenue.",
        },
        {
          id: "acc-1-q2",
          kind: "order",
          concepts: ["acc-income-statement"],
          difficulty: "fundamentals",
          prompt: "Put the income statement in order, top to bottom.",
          steps: [
            { id: "s1", text: "Revenue" },
            { id: "s2", text: "Cost of goods sold" },
            { id: "s3", text: "Gross profit" },
            { id: "s4", text: "Operating expenses (SG&A, R&D, D&A)" },
            { id: "s5", text: "Operating income (EBIT)" },
            { id: "s6", text: "Interest expense" },
            { id: "s7", text: "Pre-tax income" },
            { id: "s8", text: "Taxes" },
            { id: "s9", text: "Net income" },
          ],
          explanation:
            "Revenue less COGS gives gross profit. Less operating expenses gives EBIT — the last line before capital structure enters. Interest is the capital structure line, which is exactly why EBIT and EBITDA are capital-structure-neutral and net income is not.",
        },
        {
          id: "acc-1-q3",
          kind: "multi",
          concepts: ["acc-non-cash", "acc-cash-flow"],
          difficulty: "fundamentals",
          prompt: "Select every item that is a non-cash charge.",
          options: [
            { id: "a", text: "Depreciation & amortization" },
            { id: "b", text: "Stock-based compensation" },
            { id: "c", text: "Goodwill impairment" },
            {
              id: "d",
              text: "Cash interest expense",
              rebuttal:
                "Cash interest is a real cash outflow — it reduces net income and cash by the same pre-tax amount.",
            },
            {
              id: "e",
              text: "Capital expenditures",
              rebuttal:
                "Capex is very much cash — it just never touches the income statement directly. It hits the balance sheet as PP&E and bleeds through the income statement later as depreciation.",
            },
          ],
          answerIds: ["a", "b", "c"],
          explanation:
            "Non-cash charges reduce net income without moving cash, so the cash flow statement adds them back. D&A, stock comp, and impairments all qualify. Capex is the mirror image: all cash, no income statement line.",
          hint: "Ask yourself: did money actually leave the company this period?",
        },
        {
          id: "acc-1-q4",
          kind: "numeric",
          concepts: ["acc-income-statement"],
          difficulty: "fundamentals",
          context:
            "Revenue $1,000. COGS $600. SG&A $150. D&A $50. Interest expense $40. Tax rate 25%.",
          prompt: "What is net income?",
          answer: 120,
          unit: "$",
          format: "$ in millions",
          explanation:
            "Gross profit = 1,000 − 600 = 400. EBIT = 400 − 150 − 50 = 200. Pre-tax income = 200 − 40 = 160. Taxes = 160 × 25% = 40. Net income = 120. Note that EBITDA here is 250 — EBIT plus the $50 of D&A.",
          hint: "Work down one line at a time. Taxes apply to pre-tax income, not to EBIT.",
        },
        {
          id: "acc-1-q5",
          kind: "choice",
          concepts: ["acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt:
            "A company records $50 of revenue on credit. Before any cash is collected, what does the balance sheet look like?",
          options: [
            {
              id: "a",
              text: "Accounts receivable +$50, retained earnings +$50 (pre-tax)",
            },
            {
              id: "b",
              text: "Cash +$50, retained earnings +$50",
              rebuttal:
                "No cash has been collected yet. That is the entire point of accrual accounting — revenue is recognized when earned, not when paid.",
            },
            {
              id: "c",
              text: "Accounts receivable +$50, accounts payable +$50",
              rebuttal:
                "Payables are what you owe suppliers. Earning revenue increases equity through retained earnings, not liabilities.",
            },
          ],
          answerId: "a",
          explanation:
            "Under accrual accounting the sale is recognized immediately: an asset (receivable) is created and equity rises through net income into retained earnings. The balance sheet stays balanced because both sides move by the same amount. Cash only shows up when the customer actually pays, which converts AR into cash with no income statement effect.",
        },
      ],
    },
    {
      id: "acc-2",
      moduleId: "accounting",
      index: 2,
      title: "How the Statements Link",
      summary:
        "Walking a change from the income statement through cash flow to the balance sheet.",
      difficulty: "core",
      questions: [
        {
          id: "acc-2-q1",
          kind: "order",
          concepts: ["acc-linkages"],
          difficulty: "core",
          prompt:
            "You are asked to link the three statements. Put the walk in the order an interviewer expects.",
          steps: [
            { id: "s1", text: "Net income flows from the income statement to the top of the cash flow statement" },
            { id: "s2", text: "Add back non-cash charges such as D&A" },
            { id: "s3", text: "Adjust for changes in working capital" },
            { id: "s4", text: "Subtract capex and other investing flows" },
            { id: "s5", text: "Add or subtract financing flows: debt, equity, dividends" },
            { id: "s6", text: "The resulting change in cash updates the cash line on the balance sheet" },
            { id: "s7", text: "Net income less dividends updates retained earnings" },
          ],
          explanation:
            "This is the single most-asked accounting question. The discipline that separates a good answer from a mediocre one is finishing the loop: you must land back on the balance sheet through both cash and retained earnings, then assert that the balance sheet balances.",
        },
        {
          id: "acc-2-q2",
          kind: "impact",
          concepts: ["acc-linkages", "acc-non-cash"],
          difficulty: "core",
          context: "Depreciation increases by $10. Tax rate is 40%.",
          prompt: "What happens to each line?",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: -6 },
            { id: "cash", label: "Cash at end of period", answer: 4 },
            { id: "ppe", label: "Net PP&E", answer: -10 },
          ],
          explanation:
            "Pre-tax income falls $10, so net income falls $6 after a 40% tax shield. On the cash flow statement you start at −6 and add back the full $10 of non-cash depreciation, so cash rises $4 — exactly the tax saved. PP&E falls by the full $10. Assets are down 10 − 4 = 6 net, equity is down 6 through retained earnings, and the balance sheet balances.",
          hint: "The cash benefit of a non-cash charge is always the charge times the tax rate.",
        },
        {
          id: "acc-2-q3",
          kind: "impact",
          concepts: ["acc-linkages", "acc-working-capital"],
          difficulty: "core",
          context:
            "A company buys $100 of inventory using cash. Nothing has been sold yet.",
          prompt: "What happens to each line?",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: 0 },
            { id: "cash", label: "Cash at end of period", answer: -100 },
            { id: "inv", label: "Inventory", answer: 100 },
          ],
          explanation:
            "Buying inventory is an asset swap: cash down 100, inventory up 100, no income statement effect. Nothing hits net income until the inventory is sold and the cost moves to COGS. On the cash flow statement, the $100 build in inventory is a use of cash in working capital.",
        },
        {
          id: "acc-2-q4",
          kind: "choice",
          concepts: ["acc-linkages"],
          difficulty: "core",
          prompt:
            "If you could pick only one statement to evaluate a company, which should you choose and why?",
          options: [
            {
              id: "a",
              text: "Cash flow statement — it shows actual cash generated, which is what ultimately services debt and funds returns",
            },
            {
              id: "b",
              text: "Income statement — profitability is what drives valuation multiples",
              rebuttal:
                "Net income is an accrual figure loaded with non-cash items and management judgment. Profitable companies go bankrupt when they cannot convert earnings into cash.",
            },
            {
              id: "c",
              text: "Balance sheet — leverage and liquidity determine survival",
              rebuttal:
                "A strong argument, but a balance sheet is one snapshot. It tells you the position without telling you whether the business is generating or burning cash.",
            },
          ],
          answerId: "a",
          explanation:
            "The standard answer is the cash flow statement, because it reconciles accrual earnings to cash and reveals both capex intensity and working capital behavior. The better answer adds the caveat: it is the best single statement precisely because it borrows from the other two — it starts at net income and its subtotals are balance sheet deltas.",
        },
        {
          id: "acc-2-q5",
          kind: "numeric",
          concepts: ["acc-cash-flow", "acc-linkages"],
          difficulty: "core",
          context:
            "Net income $200. D&A $60. Stock comp $25. Accounts receivable increased $40. Accounts payable increased $15. Capex $90.",
          prompt: "What is free cash flow, defined as cash from operations less capex?",
          answer: 170,
          unit: "$",
          explanation:
            "Cash from operations = 200 + 60 + 25 − 40 + 15 = 260. Free cash flow = 260 − 90 = 170. Watch the working capital signs: a receivable build is a use of cash because you booked revenue you have not collected, while a payable build is a source because you have expenses you have not yet paid.",
          hint: "Asset increases use cash. Liability increases provide cash.",
        },
      ],
    },
    {
      id: "acc-3",
      moduleId: "accounting",
      index: 3,
      title: "Working Capital & Cash Conversion",
      summary: "Why profitable, fast-growing companies still run out of cash.",
      difficulty: "core",
      questions: [
        {
          id: "acc-3-q1",
          kind: "choice",
          concepts: ["acc-working-capital"],
          difficulty: "core",
          prompt:
            "A company's accounts receivable balance grows faster than revenue. What is the most likely read?",
          options: [
            {
              id: "a",
              text: "Collections are deteriorating or the company is loosening credit terms to push sales",
            },
            {
              id: "b",
              text: "The company is collecting cash faster than before",
              rebuttal:
                "Faster collection shrinks receivables relative to revenue. Growing AR means cash is sitting with customers, not with the company.",
            },
            {
              id: "c",
              text: "Revenue recognition has become more conservative",
              rebuttal:
                "More conservative recognition would generally slow revenue and receivables together, not push receivables ahead.",
            },
          ],
          answerId: "a",
          explanation:
            "Receivables growing faster than revenue means days sales outstanding is rising. Either collections are slipping or the company is buying revenue with generous terms — both are cash drains and both are common red flags in diligence.",
        },
        {
          id: "acc-3-q2",
          kind: "numeric",
          concepts: ["acc-working-capital"],
          difficulty: "core",
          context:
            "Days sales outstanding 60. Days inventory outstanding 75. Days payable outstanding 45.",
          prompt: "What is the cash conversion cycle, in days?",
          answer: 90,
          unit: "days",
          explanation:
            "Cash conversion cycle = DSO + DIO − DPO = 60 + 75 − 45 = 90 days. The company funds roughly three months of operations before cash comes back. Businesses with negative cycles — think subscription software or a grocery chain that sells before it pays suppliers — get free financing from working capital as they grow.",
        },
        {
          id: "acc-3-q3",
          kind: "multi",
          concepts: ["acc-working-capital", "acc-cash-flow"],
          difficulty: "core",
          prompt: "Which changes are a SOURCE of cash this period?",
          options: [
            { id: "a", text: "Accounts payable increases $30" },
            { id: "b", text: "Inventory decreases $20" },
            { id: "c", text: "Deferred revenue increases $50" },
            {
              id: "d",
              text: "Accounts receivable increases $25",
              rebuttal:
                "A receivable build means revenue was recognized without cash coming in — a use of cash.",
            },
            {
              id: "e",
              text: "Prepaid expenses increase $10",
              rebuttal:
                "Prepaids are an asset. Paying cash today for a future expense increases the asset and consumes cash now.",
            },
          ],
          answerIds: ["a", "b", "c"],
          explanation:
            "The rule is mechanical: assets up is a use of cash, liabilities up is a source. Deferred revenue is the friendliest line on the balance sheet — customers hand you cash before you deliver, which is why software companies can grow with negative working capital.",
        },
        {
          id: "acc-3-q4",
          kind: "choice",
          concepts: ["acc-working-capital", "acc-cash-flow"],
          difficulty: "advanced",
          prompt:
            "A company reports growing net income every year but negative cash from operations. What is the most common explanation?",
          options: [
            {
              id: "a",
              text: "Working capital is building faster than earnings — receivables and inventory are absorbing all the profit",
            },
            {
              id: "b",
              text: "Depreciation is too high",
              rebuttal:
                "Depreciation is added back on the cash flow statement, so heavy depreciation pushes cash from operations above net income, not below it.",
            },
            {
              id: "c",
              text: "The company is paying large dividends",
              rebuttal:
                "Dividends are a financing outflow. They never touch cash from operations.",
            },
          ],
          answerId: "a",
          explanation:
            "This is the classic accrual-versus-cash divergence and a favorite trap question. Either the company is growing so fast that working capital consumes the earnings, or revenue recognition is aggressive and the receivables are not collectible. Both deserve scrutiny; the second is how accounting frauds usually look on the surface.",
        },
      ],
    },
    {
      id: "acc-4",
      moduleId: "accounting",
      index: 4,
      title: "Non-Cash Items & Deferred Taxes",
      summary:
        "Stock comp, write-downs, and the book-versus-tax differences interviewers use to separate candidates.",
      difficulty: "advanced",
      questions: [
        {
          id: "acc-4-q1",
          kind: "impact",
          concepts: ["acc-non-cash", "acc-linkages"],
          difficulty: "advanced",
          context: "A company writes down $100 of inventory. Tax rate is 25%.",
          prompt: "What happens to each line?",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: -75 },
            { id: "cash", label: "Cash at end of period", answer: 25 },
            { id: "inv", label: "Inventory", answer: -100 },
          ],
          explanation:
            "The $100 write-down is a pre-tax charge, so net income falls $75. It is non-cash, so it is added back in full on the cash flow statement: −75 + 100 = +25 of cash, which is the tax saved. Inventory drops $100. Assets fall 100 − 25 = 75, equity falls 75, and the balance sheet balances.",
          hint: "Any non-cash write-down leaves you with exactly the tax shield in cash.",
        },
        {
          id: "acc-4-q2",
          kind: "choice",
          concepts: ["acc-deferred-tax"],
          difficulty: "advanced",
          prompt:
            "A company uses straight-line depreciation for book purposes and accelerated depreciation for tax. What does this create in the early years of an asset's life?",
          options: [
            {
              id: "a",
              text: "A deferred tax liability — cash taxes paid are lower than the book tax provision",
            },
            {
              id: "b",
              text: "A deferred tax asset — the company overpays tax today",
              rebuttal:
                "Accelerated depreciation means larger deductions on the tax return early, so cash taxes are lower than book taxes. That underpayment reverses later, which is a liability.",
            },
            {
              id: "c",
              text: "No deferred item — depreciation method is a presentation choice only",
              rebuttal:
                "Book and tax depreciation genuinely diverge, and that timing difference is precisely what deferred taxes exist to record.",
            },
          ],
          answerId: "a",
          explanation:
            "Accelerated tax depreciation front-loads deductions, so the tax return shows lower income than the books. The company pays less cash tax now and more later, and the shortfall is recorded as a deferred tax liability. It unwinds over the asset's life — the total deduction is identical, only the timing differs.",
        },
        {
          id: "acc-4-q3",
          kind: "choice",
          concepts: ["acc-non-cash"],
          difficulty: "advanced",
          prompt:
            "Why do many investors argue stock-based compensation should NOT be added back when calculating free cash flow?",
          options: [
            {
              id: "a",
              text: "It is a real economic cost — shareholders are diluted, which transfers value even though no cash leaves the company",
            },
            {
              id: "b",
              text: "Stock comp is actually a cash expense settled in the following period",
              rebuttal:
                "It is settled in shares, not cash. The objection is about dilution, not about timing of a cash payment.",
            },
            {
              id: "c",
              text: "It is tax-deductible, so it belongs below the operating line",
              rebuttal:
                "Deductibility is not the argument. The argument is that compensation paid in equity is still compensation.",
            },
          ],
          answerId: "a",
          explanation:
            "Stock comp is non-cash in a narrow accounting sense, but the company is paying employees with ownership. If you add it back and value the resulting cash flow against today's share count, you are double-counting: you ignored the cost and then ignored the dilution. The defensible treatments are to leave it as an expense or to add it back and explicitly model share count growth.",
        },
        {
          id: "acc-4-q4",
          kind: "impact",
          concepts: ["acc-linkages", "acc-non-cash"],
          difficulty: "interview",
          context:
            "A company issues $100 of stock-based compensation. Tax rate is 30%. Ignore any tax windfall from vesting.",
          prompt: "What happens to each line?",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: -70 },
            { id: "cash", label: "Cash at end of period", answer: 30 },
            { id: "equity", label: "Total shareholders' equity", answer: 30 },
          ],
          explanation:
            "Net income falls $70 after tax. Stock comp is non-cash, so adding back the full $100 leaves cash up $30. Equity is the interesting line: retained earnings fall $70, but additional paid-in capital rises $100, for a net $30 increase — which exactly matches the cash increase, so the balance sheet balances. Candidates who forget the APIC leg get this wrong.",
          hint: "Stock comp hits equity twice: once through retained earnings, once through paid-in capital.",
        },
      ],
    },
    {
      id: "acc-5",
      moduleId: "accounting",
      index: 5,
      title: "Interview Drills: Statement Impacts",
      summary:
        "Rapid-fire 'what happens to the three statements' questions at real interview difficulty.",
      difficulty: "interview",
      questions: [
        {
          id: "acc-5-q1",
          kind: "impact",
          concepts: ["acc-linkages"],
          difficulty: "interview",
          context:
            "A company buys a $100 factory funded entirely with new debt at 10% interest. Show the FIRST YEAR impact, assuming the asset depreciates over 10 years, a full year of interest, and a 25% tax rate.",
          prompt: "What happens to each line in year one?",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: -15 },
            { id: "cash", label: "Cash at end of period", answer: -5 },
          ],
          explanation:
            "Depreciation is 100 / 10 = 10 and interest is 10, so pre-tax income falls 20 and net income falls 15. On the cash flow statement: start at −15, add back 10 of depreciation for −5 of operating cash. Investing is −100 for the factory, financing is +100 from the debt, so those cancel. Net change in cash is −5, which is the after-tax interest.",
          hint: "The debt raise and the purchase offset each other. What is left is the real cost of carrying the asset.",
        },
        {
          id: "acc-5-q2",
          kind: "impact",
          concepts: ["acc-linkages", "acc-working-capital"],
          difficulty: "interview",
          context:
            "A customer prepays $200 for a service the company will deliver next year. Tax rate 25%. Assume no tax is owed on the deferred amount.",
          prompt: "What happens to each line today?",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: 0 },
            { id: "cash", label: "Cash at end of period", answer: 200 },
            { id: "dr", label: "Deferred revenue (liability)", answer: 200 },
          ],
          explanation:
            "No revenue is recognized because nothing has been delivered, so net income is unchanged. Cash rises $200 and deferred revenue — a liability representing the obligation to perform — rises $200. The balance sheet balances with no equity movement at all. Next year, as the service is delivered, deferred revenue unwinds into revenue with no cash effect.",
        },
        {
          id: "acc-5-q3",
          kind: "choice",
          concepts: ["acc-linkages", "acc-balance-sheet"],
          difficulty: "interview",
          prompt:
            "You walk through a scenario and the balance sheet is off by exactly the amount of the after-tax charge. What did you most likely forget?",
          options: [
            {
              id: "a",
              text: "To flow net income into retained earnings",
            },
            {
              id: "b",
              text: "To add back the non-cash charge on the cash flow statement",
              rebuttal:
                "Forgetting the add-back would leave you off by the pre-tax charge on the cash side, not by the after-tax amount on the equity side.",
            },
            {
              id: "c",
              text: "To reduce the asset that was written down",
              rebuttal:
                "That error breaks the balance by the full pre-tax amount of the write-down, not the after-tax figure.",
            },
          ],
          answerId: "a",
          explanation:
            "The after-tax charge is precisely the net income figure, and net income's balance sheet home is retained earnings. When your imbalance equals the after-tax number, the equity side is the place to look. Diagnosing an imbalance by the size of the gap is a genuinely useful habit in both interviews and real modeling.",
        },
        {
          id: "acc-5-q4",
          kind: "numeric",
          concepts: ["acc-linkages", "acc-non-cash"],
          difficulty: "interview",
          context:
            "A company takes a $500 goodwill impairment. The impairment is NOT tax deductible. Tax rate is 25%.",
          prompt: "By how much does cash change? Enter a signed number.",
          answer: 0,
          unit: "$",
          explanation:
            "Zero. A non-deductible impairment reduces net income by the full $500 with no tax benefit, and the entire $500 is added back as non-cash. The two cancel exactly. This is the trick: the cash benefit of a non-cash charge comes only from the tax shield, and here there is none. Compare with a deductible write-down of $500, which would have produced $125 of cash.",
          hint: "Cash benefit equals charge times tax rate. What is the tax rate on a non-deductible item?",
        },
      ],
    },
  ],
};
