import type { Module } from "../../types";

export const accounting: Module = {
  id: "accounting",
  name: "Accounting",
  tagline: "The three statements, cold",
  description:
    "Every technical interview starts here. If you cannot link the statements without hesitating, nothing downstream holds up.",
  accent: "#0e7a52",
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
    {
      id: "acc-accrual",
      moduleId: "accounting",
      name: "Accrual & Recognition",
      blurb: "Revenue when earned, expense when incurred, not when cash moves.",
    },
    {
      id: "acc-equity",
      moduleId: "accounting",
      name: "Equity Accounts",
      blurb: "Retained earnings, paid-in capital, treasury stock and dividends.",
    },
  ],
  levels: [
    /* ------------------------------------------------------------ level 1 */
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
          prompt: "Which statement shows a company's profitability over a period of time?",
          options: [
            { id: "a", text: "Cash Flow Statement", rebuttal: "It covers a period, but it tracks cash movement, not profitability." },
            { id: "b", text: "Income Statement" },
            { id: "c", text: "Balance Sheet", rebuttal: "A snapshot dated 'as of' a single day, not 'for the year ended'." },
            { id: "d", text: "Retained Earnings Statement" },
          ],
          answerId: "b",
          explanation:
            "The Income Statement reports revenues, expenses, and profit (or loss) over a specific period like a quarter or year. The Balance Sheet is a snapshot at a point in time, while the Cash Flow Statement shows cash movements, not profitability.",
        },
        {
          id: "acc-1-q2",
          kind: "choice",
          concepts: ["acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt: "What does the Balance Sheet show?",
          options: [
            { id: "a", text: "Profits over a year", rebuttal: "That is the income statement. The balance sheet has no period." },
            { id: "b", text: "Cash inflows and outflows" },
            { id: "c", text: "Assets, Liabilities, and Equity at a point in time" },
            { id: "d", text: "Only cash balances" },
          ],
          answerId: "c",
          explanation:
            "The Balance Sheet is a snapshot on a specific date showing what a company owns (assets), owes (liabilities), and the residual value to shareholders (equity). It doesn't show performance over time.",
        },
        {
          id: "acc-1-q3",
          kind: "choice",
          concepts: ["acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt: "Which equation must always hold true?",
          options: [
            { id: "a", text: "Assets = Revenue – Expenses" },
            { id: "b", text: "Assets = Liabilities – Equity", rebuttal: "Sign error. Debt and equity both finance assets, so they add." },
            { id: "c", text: "Assets = Cash + Equity" },
            { id: "d", text: "Assets = Liabilities + Equity" },
          ],
          answerId: "d",
          explanation:
            "This is the fundamental accounting equation. Assets (what you own) are always financed by either debt (liabilities) or ownership (equity). The equation always balances.",
        },
        {
          id: "acc-1-q4",
          kind: "choice",
          concepts: ["acc-linkages", "acc-cash-flow"],
          difficulty: "fundamentals",
          prompt: "Why do companies need three financial statements instead of one?",
          options: [
            { id: "a", text: "To hide accounting complexity" },
            { id: "b", text: "To compute book value" },
            { id: "c", text: "To reconcile profit with cash flow" },
            { id: "d", text: "To report dividends separately" },
          ],
          answerId: "c",
          explanation:
            "Companies need three statements because profit ≠ cash. The Income Statement shows profitability, the Cash Flow Statement shows actual cash movements, and the Balance Sheet shows financial position. Together they reconcile accrual accounting with cash reality.",
        },
        {
          id: "acc-1-q5",
          kind: "choice",
          concepts: ["acc-cash-flow"],
          difficulty: "fundamentals",
          prompt: "Which statement adjusts Net Income for non-cash and timing differences?",
          options: [
            { id: "a", text: "Balance Sheet" },
            { id: "b", text: "Income Statement", rebuttal: "Net income is the input to that reconciliation, not the place it happens." },
            { id: "c", text: "Statement of Shareholders' Equity" },
            { id: "d", text: "Cash Flow Statement" },
          ],
          answerId: "d",
          explanation:
            "The Cash Flow Statement starts with Net Income and adjusts for non-cash items (depreciation, stock-based compensation) and timing differences (working capital changes) to show actual cash generated or used.",
        },
        {
          id: "acc-1-q6",
          kind: "choice",
          concepts: ["acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt: "Which of the following is not a current asset?",
          options: [
            { id: "a", text: "Cash" },
            { id: "b", text: "Accounts Receivable" },
            { id: "c", text: "Inventory" },
            { id: "d", text: "Goodwill" },
          ],
          answerId: "d",
          explanation:
            "Current assets convert to cash within one year and include cash, A/R, inventory, and prepaid expenses. Goodwill is a long-term intangible asset from acquisitions that doesn't convert to cash.",
        },
        {
          id: "acc-1-q7",
          kind: "choice",
          concepts: ["acc-working-capital"],
          difficulty: "fundamentals",
          prompt: "What happens when Accounts Payable increases?",
          options: [
            { id: "a", text: "Cash decreases", rebuttal: "Backwards, you have taken the goods and not yet paid, so you are holding the cash." },
            { id: "b", text: "Revenue decreases" },
            { id: "c", text: "Cash increases" },
            { id: "d", text: "Equity decreases" },
          ],
          answerId: "c",
          explanation:
            "When Accounts Payable increases, the company has received goods/services but hasn't paid yet. Delaying payment means keeping cash longer, so cash increases (or doesn't decrease as much).",
          hint: "A liability going up is a source of cash.",
        },
        {
          id: "acc-1-q8",
          kind: "choice",
          concepts: ["acc-income-statement"],
          difficulty: "fundamentals",
          prompt: "What is the \"bottom line\" of the Income Statement?",
          options: [
            { id: "a", text: "Operating Income" },
            { id: "b", text: "EBITDA", rebuttal: "EBITDA is not even a GAAP line, it sits above interest and taxes." },
            { id: "c", text: "Net Income" },
            { id: "d", text: "Retained Earnings", rebuttal: "That is a balance sheet account net income flows into." },
          ],
          answerId: "c",
          explanation:
            "Net Income is the final line (\"bottom line\") of the Income Statement after all revenues, expenses, interest, and taxes. It represents profit available to shareholders and flows to Retained Earnings on the Balance Sheet.",
        },
        {
          id: "acc-1-q9",
          kind: "choice",
          concepts: ["acc-income-statement"],
          difficulty: "fundamentals",
          prompt: "Which of the following items always appears on the Income Statement?",
          options: [
            { id: "a", text: "Capital Expenditures", rebuttal: "CapEx is an investing cash outflow; it only reaches the income statement later, as depreciation." },
            { id: "b", text: "Share Repurchases" },
            { id: "c", text: "Issuing Debt" },
            { id: "d", text: "Interest Expense" },
          ],
          answerId: "d",
          explanation:
            "Interest Expense always appears on the Income Statement as a cost of borrowing. CapEx appears on the Cash Flow Statement (investing), while share repurchases and debt issuance are financing activities.",
        },
        {
          id: "acc-1-q10",
          kind: "choice",
          concepts: ["acc-income-statement", "acc-equity"],
          difficulty: "fundamentals",
          prompt: "Which of the following never appears on the Income Statement?",
          options: [
            { id: "a", text: "Depreciation" },
            { id: "b", text: "COGS" },
            { id: "c", text: "Dividends" },
            { id: "d", text: "Taxes" },
          ],
          answerId: "c",
          explanation:
            "Dividends are a distribution of profits to shareholders, not an expense. They appear on the Cash Flow Statement (financing section) and reduce Retained Earnings, but never hit the Income Statement.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 2 */
    {
      id: "acc-2",
      moduleId: "accounting",
      index: 2,
      title: "Accrual Accounting Basics",
      summary: "Recognition, contra-accounts, and the first real nuances.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "acc-2-q1",
          kind: "choice",
          concepts: ["acc-accrual"],
          difficulty: "fundamentals",
          prompt: "Which best describes accrual accounting?",
          options: [
            { id: "a", text: "Recording revenue only when cash is received", rebuttal: "That is cash-basis accounting, which almost no public company uses." },
            { id: "b", text: "Recording expenses only when cash is paid" },
            { id: "c", text: "Recording revenue when earned and expenses when incurred" },
            { id: "d", text: "Recording items when invoices are sent" },
          ],
          answerId: "c",
          explanation:
            "Accrual accounting recognizes revenue when earned (even if not yet collected) and expenses when incurred (even if unpaid), giving a more accurate view of operations.",
        },
        {
          id: "acc-2-q2",
          kind: "choice",
          concepts: ["acc-non-cash"],
          difficulty: "fundamentals",
          prompt: "Which item is always a non-cash expense?",
          options: [
            { id: "a", text: "Income Tax Expense", rebuttal: "Most of it is paid in cash; only the deferred portion is non-cash." },
            { id: "b", text: "Depreciation Expense" },
            { id: "c", text: "Inventory Write-Off" },
            { id: "d", text: "Interest Expense" },
          ],
          answerId: "b",
          explanation:
            "Depreciation allocates the cost of PP&E over time and never uses cash. Write-offs can represent losses of cash value, but depreciation is 100% non-cash.",
        },
        {
          id: "acc-2-q3",
          kind: "choice",
          concepts: ["acc-income-statement", "acc-linkages"],
          difficulty: "fundamentals",
          prompt: "Which event affects the Income Statement immediately?",
          options: [
            { id: "a", text: "Paying a supplier early", rebuttal: "The expense was already recorded; paying it only moves cash and A/P." },
            { id: "b", text: "Recording depreciation" },
            { id: "c", text: "Issuing common stock" },
            { id: "d", text: "Borrowing from a bank" },
          ],
          answerId: "b",
          explanation:
            "Depreciation is an expense that reduces net income. Issuing stock or borrowing debt affects only the Balance Sheet and Cash Flow Statement.",
        },
        {
          id: "acc-2-q4",
          kind: "choice",
          concepts: ["acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt: "Which account is contra-to-asset?",
          options: [
            { id: "a", text: "Retained Earnings" },
            { id: "b", text: "Inventory" },
            { id: "c", text: "Accumulated Depreciation" },
            { id: "d", text: "Accounts Payable", rebuttal: "A/P is a liability in its own right, not a reduction of an asset." },
          ],
          answerId: "c",
          explanation:
            "Accumulated Depreciation reduces the asset value of PP&E. Contra-accounts decrease the value of the associated main account.",
        },
        {
          id: "acc-2-q5",
          kind: "choice",
          concepts: ["acc-accrual", "acc-working-capital"],
          difficulty: "fundamentals",
          prompt: "What happens when unearned (deferred) revenue is recognized?",
          options: [
            { id: "a", text: "Cash increases", rebuttal: "The cash arrived earlier, when the customer prepaid. Recognition moves no cash." },
            { id: "b", text: "Cash decreases" },
            { id: "c", text: "A liability decreases" },
            { id: "d", text: "Equity decreases" },
          ],
          answerId: "c",
          explanation:
            "The liability \"Deferred Revenue\" decreases as you fulfill the service, and revenue increases on the Income Statement. Cash does not change at that moment.",
        },
        {
          id: "acc-2-q6",
          kind: "choice",
          concepts: ["acc-accrual"],
          difficulty: "fundamentals",
          prompt:
            "A company pays employees next quarter for work done this quarter. What happens now?",
          options: [
            { id: "a", text: "Cash goes down", rebuttal: "No cash moves until next quarter, that is the whole point of the accrual." },
            { id: "b", text: "A liability is created" },
            { id: "c", text: "Revenue decreases" },
            { id: "d", text: "Nothing happens" },
          ],
          answerId: "b",
          explanation:
            "If work was performed but not yet paid, you record Accrued Expenses (a liability) for the obligation.",
        },
        {
          id: "acc-2-q7",
          kind: "choice",
          concepts: ["acc-equity"],
          difficulty: "fundamentals",
          prompt: "Which of the following increases Retained Earnings?",
          options: [
            { id: "a", text: "Declaring a dividend", rebuttal: "Dividends reduce retained earnings, they are a distribution of past profit." },
            { id: "b", text: "Issuing stock", rebuttal: "That raises common stock and APIC, not retained earnings." },
            { id: "c", text: "Net Income" },
            { id: "d", text: "Treasury stock purchase" },
          ],
          answerId: "c",
          explanation:
            "Retained Earnings = Beginning RE + Net Income – Dividends. Only net income increases Retained Earnings.",
        },
        {
          id: "acc-2-q8",
          kind: "choice",
          concepts: ["acc-accrual", "acc-working-capital"],
          difficulty: "fundamentals",
          prompt: "When prepaid rent is expensed over time, the immediate effect is:",
          options: [
            { id: "a", text: "Cash increases" },
            { id: "b", text: "A liability increases" },
            { id: "c", text: "An asset decreases" },
            { id: "d", text: "Equity increases" },
          ],
          answerId: "c",
          explanation:
            "Prepaid rent (an asset) is consumed, reducing the asset and creating Rent Expense on the Income Statement.",
        },
        {
          id: "acc-2-q9",
          kind: "choice",
          concepts: ["acc-equity", "acc-balance-sheet"],
          difficulty: "fundamentals",
          prompt: "Which of the following transactions does not affect equity?",
          options: [
            { id: "a", text: "Generating revenue" },
            { id: "b", text: "Paying dividends" },
            { id: "c", text: "Recording net income" },
            { id: "d", text: "Purchasing equipment with cash" },
          ],
          answerId: "d",
          explanation:
            "Buying equipment swaps one asset (cash) for another (PP&E). No equity changes.",
        },
        {
          id: "acc-2-q10",
          kind: "choice",
          concepts: ["acc-working-capital", "acc-income-statement"],
          difficulty: "fundamentals",
          prompt: "A company writes off $5 of old Accounts Receivable. What happens?",
          options: [
            { id: "a", text: "Cash decreases", rebuttal: "No cash moves, you were never going to collect it in the first place." },
            { id: "b", text: "Revenue decreases", rebuttal: "Revenue was recognized in an earlier period and is not reversed; the hit lands in bad debt expense." },
            { id: "c", text: "Net income decreases" },
            { id: "d", text: "Inventory decreases" },
          ],
          answerId: "c",
          explanation:
            "Writing off A/R creates a bad debt expense on the Income Statement, reducing net income. Cash does not move because you weren't collecting anyway.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 3 */
    {
      id: "acc-3",
      moduleId: "accounting",
      index: 3,
      title: "Core Mechanics",
      summary: "Non-cash charges, working capital, and financing entries.",
      difficulty: "core",
      questions: [
        {
          id: "acc-3-q1",
          kind: "choice",
          concepts: ["acc-working-capital", "acc-cash-flow"],
          difficulty: "core",
          prompt: "What happens when Inventory decreases?",
          options: [
            { id: "a", text: "Cash decreases", rebuttal: "An asset shrinking is a source of cash, not a use." },
            { id: "b", text: "Liabilities increase" },
            { id: "c", text: "Revenue decreases" },
            { id: "d", text: "Cash increases" },
          ],
          answerId: "d",
          explanation:
            "When Inventory decreases, you've sold goods. Assuming collection occurs, cash from sales comes in, increasing cash. On the Cash Flow Statement, decreasing inventory is a source of cash (less cash tied up in inventory).",
        },
        {
          id: "acc-3-q2",
          kind: "choice",
          concepts: ["acc-non-cash"],
          difficulty: "core",
          prompt: "Which is a non-cash expense that reduces taxes?",
          options: [
            { id: "a", text: "Rent" },
            { id: "b", text: "Depreciation" },
            { id: "c", text: "Salaries" },
            { id: "d", text: "Dividends", rebuttal: "Dividends are not an expense at all, so they never reduce taxable income." },
          ],
          answerId: "b",
          explanation:
            "Depreciation is a non-cash expense that reduces taxable income, thus reducing taxes paid. It's added back in the Cash Flow Statement because no cash actually left the company. Rent and salaries involve cash outflows.",
        },
        {
          id: "acc-3-q3",
          kind: "choice",
          concepts: ["acc-non-cash", "acc-linkages"],
          difficulty: "core",
          prompt: "If Depreciation increases by $10 and the tax rate is 40%, Net Income:",
          options: [
            { id: "a", text: "Falls by $10", rebuttal: "You forgot the tax shield, the deduction saves $4 of cash tax." },
            { id: "b", text: "Falls by $6" },
            { id: "c", text: "Rises by $4" },
            { id: "d", text: "Stays the same" },
          ],
          answerId: "b",
          explanation:
            "Depreciation ↑$10 → Pre-tax income ↓$10 → Tax savings +$4 (40% × $10) → Net Income ↓$6 ($10 expense - $4 tax benefit = $6 net decrease).",
          hint: "Every pre-tax charge lands on net income at (1 − tax rate).",
        },
        {
          id: "acc-3-q4",
          kind: "choice",
          concepts: ["acc-non-cash"],
          difficulty: "core",
          prompt: "Stock-based compensation:",
          options: [
            { id: "a", text: "Increases Net Income" },
            { id: "b", text: "Reduces Net Income but doesn't use cash" },
            { id: "c", text: "Doesn't affect any statement" },
            { id: "d", text: "Increases cash flow and taxes" },
          ],
          answerId: "b",
          explanation:
            "Stock-based compensation (SBC) is an expense that reduces Net Income but involves no cash outflow, employees receive stock, not cash. It's added back in the Cash Flow Statement as a non-cash expense.",
        },
        {
          id: "acc-3-q5",
          kind: "choice",
          concepts: ["acc-non-cash", "acc-balance-sheet"],
          difficulty: "core",
          prompt: "Amortization is associated with which account?",
          options: [
            { id: "a", text: "PP&E", rebuttal: "Tangible PP&E is depreciated. Amortization is the intangible equivalent." },
            { id: "b", text: "Other Intangible Assets" },
            { id: "c", text: "Accounts Payable" },
            { id: "d", text: "Inventory" },
          ],
          answerId: "b",
          explanation:
            "Amortization applies to intangible assets like patents, trademarks, and acquired intangibles. Depreciation applies to tangible PP&E (Property, Plant & Equipment). Both are non-cash charges that allocate cost over time.",
        },
        {
          id: "acc-3-q6",
          kind: "choice",
          concepts: ["acc-working-capital"],
          difficulty: "core",
          prompt: "An increase in Prepaid Expenses means:",
          options: [
            { id: "a", text: "Cash flow decreases" },
            { id: "b", text: "Cash flow increases", rebuttal: "An operating asset growing consumes cash, you paid up front." },
            { id: "c", text: "Revenue increases" },
            { id: "d", text: "Liabilities increase" },
          ],
          answerId: "a",
          explanation:
            "Prepaid Expenses mean you paid cash upfront for future benefits (like prepaying rent). Cash out immediately, so cash flow decreases. The expense is recognized later as the benefit is consumed.",
        },
        {
          id: "acc-3-q7",
          kind: "choice",
          concepts: ["acc-accrual", "acc-working-capital"],
          difficulty: "core",
          prompt: "Deferred Revenue increases when:",
          options: [
            { id: "a", text: "Cash is collected before delivery" },
            { id: "b", text: "Cash is collected after delivery", rebuttal: "That is a receivable being collected, which reduces A/R." },
            { id: "c", text: "Inventory is sold" },
            { id: "d", text: "An expense is incurred" },
          ],
          answerId: "a",
          explanation:
            "Deferred Revenue (unearned revenue) is a liability representing cash received before earning it, like subscription prepayments or advance deposits. Revenue is recognized later when the service is delivered or product shipped.",
        },
        {
          id: "acc-3-q8",
          kind: "choice",
          concepts: ["acc-cash-flow"],
          difficulty: "core",
          prompt: "Which section of the Cash Flow Statement shows capital expenditures?",
          options: [
            { id: "a", text: "Operating Activities" },
            { id: "b", text: "Investing Activities" },
            { id: "c", text: "Financing Activities" },
            { id: "d", text: "Retained Earnings" },
          ],
          answerId: "b",
          explanation:
            "Capital Expenditures (CapEx) for purchasing PP&E appear in the Investing Activities section of the Cash Flow Statement. Operating activities include core business operations; financing includes debt and equity transactions.",
        },
        {
          id: "acc-3-q9",
          kind: "choice",
          concepts: ["acc-cash-flow", "acc-balance-sheet"],
          difficulty: "core",
          prompt: "When a company issues $100 of debt, what happens to cash?",
          options: [
            { id: "a", text: "Decreases by $100" },
            { id: "b", text: "Increases by $100" },
            { id: "c", text: "No change" },
            { id: "d", text: "Increases by $50" },
          ],
          answerId: "b",
          explanation:
            "Issuing debt brings in $100 cash from lenders. It's a financing activity that increases both cash (asset) and debt (liability). The company receives proceeds and owes repayment in the future.",
        },
        {
          id: "acc-3-q10",
          kind: "choice",
          concepts: ["acc-equity"],
          difficulty: "core",
          prompt: "When a company repurchases shares, which account changes?",
          options: [
            { id: "a", text: "Accounts Receivable" },
            { id: "b", text: "Retained Earnings", rebuttal: "Buybacks sit in treasury stock; only dividends draw down retained earnings." },
            { id: "c", text: "Treasury Stock" },
            { id: "d", text: "Deferred Revenue" },
          ],
          answerId: "c",
          explanation:
            "Share repurchases are recorded as Treasury Stock, a contra-equity account that reduces total shareholders' equity. Cash decreases (financing outflow), and Treasury Stock increases, lowering net equity.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 4 */
    {
      id: "acc-4",
      moduleId: "accounting",
      index: 4,
      title: "Judgment Calls",
      summary:
        "Capitalizing versus expensing, credit terms, write-downs, and corrections.",
      difficulty: "core",
      questions: [
        {
          id: "acc-4-q1",
          kind: "choice",
          concepts: ["acc-accrual", "acc-working-capital"],
          difficulty: "core",
          prompt: "A company collects payment for a sale made last quarter. What happens now?",
          options: [
            { id: "a", text: "Revenue increases", rebuttal: "Revenue was already recognized last quarter, when the sale was earned." },
            { id: "b", text: "Cash increases; A/R decreases" },
            { id: "c", text: "Cash decreases; A/P decreases" },
            { id: "d", text: "Net income increases" },
          ],
          answerId: "b",
          explanation:
            "Revenue was recognized earlier under accrual accounting. Now you simply convert A/R to cash.",
        },
        {
          id: "acc-4-q2",
          kind: "choice",
          concepts: ["acc-non-cash", "acc-income-statement"],
          difficulty: "core",
          prompt:
            "A company capitalizes a $50 software purchase instead of expensing it. In the current period:",
          options: [
            { id: "a", text: "Net Income is lower", rebuttal: "Capitalizing keeps the cost off the income statement today, that is why it flatters current earnings." },
            { id: "b", text: "Net Income is higher" },
            { id: "c", text: "Cash increases" },
            { id: "d", text: "Equity decreases" },
          ],
          answerId: "b",
          explanation:
            "Capitalizing puts it on the Balance Sheet as an asset. Expensing would reduce net income today. Capitalizing defers expense recognition (via amortization).",
          hint: "Cash is identical either way. Only the timing of the expense changes.",
        },
        {
          id: "acc-4-q3",
          kind: "choice",
          concepts: ["acc-working-capital"],
          difficulty: "core",
          prompt:
            "What happens when a company extends more credit to customers (looser payment terms)?",
          options: [
            { id: "a", text: "Cash increases and A/R decreases" },
            { id: "b", text: "Cash decreases and A/R increases" },
            { id: "c", text: "Net income decreases", rebuttal: "Revenue is still recognized; the damage shows up in cash, not earnings." },
            { id: "d", text: "Liabilities increase" },
          ],
          answerId: "b",
          explanation:
            "More credit = more sales on account, so receivables increase and cash is temporarily lower.",
        },
        {
          id: "acc-4-q4",
          kind: "choice",
          concepts: ["acc-accrual", "acc-working-capital"],
          difficulty: "core",
          prompt: "If wages payable decrease, what most likely occurred?",
          options: [
            { id: "a", text: "The company paid employees for prior work" },
            { id: "b", text: "Employees performed unpaid labor" },
            { id: "c", text: "Expenses decrease", rebuttal: "The expense was booked when the work was done; settling it is purely a cash event." },
            { id: "d", text: "Cash increased" },
          ],
          answerId: "a",
          explanation:
            "Paying down accrued wages reduces the liability. The expense was recorded earlier, this is only a cash outflow.",
        },
        {
          id: "acc-4-q5",
          kind: "choice",
          concepts: ["acc-non-cash"],
          difficulty: "core",
          prompt: "Which describes a \"write-down\"?",
          options: [
            { id: "a", text: "Increasing an asset's book value" },
            { id: "b", text: "Reducing an asset's book value due to impairment" },
            { id: "c", text: "Reversing accumulated depreciation" },
            { id: "d", text: "Increasing inventory due to purchases" },
          ],
          answerId: "b",
          explanation:
            "A write-down permanently reduces an asset's value due to overstatement or impairment. It reduces net income.",
        },
        {
          id: "acc-4-q6",
          kind: "choice",
          concepts: ["acc-balance-sheet"],
          difficulty: "core",
          prompt: "A company reclassifies short-term debt to long-term. What changes?",
          options: [
            { id: "a", text: "Total liabilities decrease", rebuttal: "Nothing was repaid. The obligation is identical, only its bucket changed." },
            { id: "b", text: "Cash increases" },
            { id: "c", text: "Only the timing classification changes" },
            { id: "d", text: "Equity increases" },
          ],
          answerId: "c",
          explanation:
            "Reclassification changes current vs. long-term liability split. Total liabilities, cash, and equity stay the same.",
        },
        {
          id: "acc-4-q7",
          kind: "choice",
          concepts: ["acc-income-statement", "acc-working-capital"],
          difficulty: "core",
          prompt: "A company overestimates bad debt expense this year. What happens?",
          options: [
            { id: "a", text: "Net income is overstated", rebuttal: "An expense that is too big pushes earnings down, not up." },
            { id: "b", text: "Assets are overstated" },
            { id: "c", text: "Net income is understated" },
            { id: "d", text: "Cash decreases" },
          ],
          answerId: "c",
          explanation:
            "Overestimating bad debt means recording an unnecessary expense → understates net income.",
        },
        {
          id: "acc-4-q8",
          kind: "choice",
          concepts: ["acc-equity"],
          difficulty: "core",
          prompt: "Which account is directly affected when dividends are declared (not yet paid)?",
          options: [
            { id: "a", text: "Cash", rebuttal: "Cash moves on the payment date, not the declaration date." },
            { id: "b", text: "Dividends Payable" },
            { id: "c", text: "Inventory" },
            { id: "d", text: "Common Stock" },
          ],
          answerId: "b",
          explanation:
            "Declaring creates a liability (Dividends Payable) and reduces Retained Earnings. Cash is unaffected until payment.",
        },
        {
          id: "acc-4-q9",
          kind: "choice",
          concepts: ["acc-accrual", "acc-balance-sheet"],
          difficulty: "core",
          prompt: "A company records accrued revenue. What occurs on the Balance Sheet?",
          options: [
            { id: "a", text: "Liabilities increase", rebuttal: "That is deferred revenue, the opposite case, where cash arrives before the work." },
            { id: "b", text: "Equity decreases" },
            { id: "c", text: "Assets increase" },
            { id: "d", text: "Cash increases" },
          ],
          answerId: "c",
          explanation:
            "Accrued revenue creates Accounts Receivable (asset) and increases equity via net income.",
        },
        {
          id: "acc-4-q10",
          kind: "choice",
          concepts: ["acc-non-cash", "acc-income-statement"],
          difficulty: "core",
          prompt:
            "A company's depreciation expense was too low in prior periods. If corrected today:",
          options: [
            { id: "a", text: "Assets increase" },
            { id: "b", text: "Net income increases" },
            { id: "c", text: "Net income decreases" },
            { id: "d", text: "Cash decreases", rebuttal: "Depreciation never moves cash directly; only the tax effect does." },
          ],
          answerId: "c",
          explanation:
            "Increasing depreciation (to fix the understatement) increases expenses → reduces net income. Cash is unaffected (non-cash expense).",
        },
      ],
    },

    /* ------------------------------------------------------------ level 5 */
    {
      id: "acc-5",
      moduleId: "accounting",
      index: 5,
      title: "Analytical Linkages",
      summary: "Tracing single transactions through the accounts.",
      difficulty: "advanced",
      questions: [
        {
          id: "acc-5-q1",
          kind: "choice",
          concepts: ["acc-working-capital", "acc-cash-flow"],
          difficulty: "advanced",
          prompt: "When Accounts Receivable increases by $50, what happens?",
          options: [
            { id: "a", text: "Cash increases by $50", rebuttal: "You booked the revenue but have not been paid, cash is worse off, not better." },
            { id: "b", text: "Cash decreases by $50" },
            { id: "c", text: "Net Income decreases by $50" },
            { id: "d", text: "Liabilities increase by $50" },
          ],
          answerId: "b",
          explanation:
            "A/R increasing means you made a sale (revenue recognized) but haven't collected cash yet. Revenue is on the Income Statement, but cash hasn't come in, so cash effectively decreases relative to what it would have been if collected immediately.",
        },
        {
          id: "acc-5-q2",
          kind: "choice",
          concepts: ["acc-working-capital"],
          difficulty: "advanced",
          prompt: "If a company pays off $20 of Accounts Payable, cash:",
          options: [
            { id: "a", text: "Increases by $20" },
            { id: "b", text: "Decreases by $20" },
            { id: "c", text: "Unchanged" },
            { id: "d", text: "Increases by $10" },
          ],
          answerId: "b",
          explanation:
            "Paying Accounts Payable uses $20 cash to settle obligations to suppliers. Cash decreases by $20 (operating outflow), and A/P decreases by $20 on the Balance Sheet.",
        },
        {
          id: "acc-5-q3",
          kind: "choice",
          concepts: ["acc-working-capital", "acc-cash-flow"],
          difficulty: "advanced",
          prompt: "If Inventory increases by $30, assuming no sale, what happens?",
          options: [
            { id: "a", text: "Cash decreases $30" },
            { id: "b", text: "Cash increases $30" },
            { id: "c", text: "Net Income decreases $30", rebuttal: "Nothing is sold, so nothing hits COGS. This is a balance sheet event." },
            { id: "d", text: "Equity decreases $30" },
          ],
          answerId: "a",
          explanation:
            "Inventory increasing means you bought inventory. If paid immediately (or if considering the cash flow impact), cash decreases by $30. On the Cash Flow Statement, increasing inventory is a use of cash.",
        },
        {
          id: "acc-5-q4",
          kind: "choice",
          concepts: ["acc-deferred-tax"],
          difficulty: "advanced",
          prompt: "Deferred Tax Liabilities arise because:",
          options: [
            { id: "a", text: "A firm pays less tax now than it owes later" },
            { id: "b", text: "A firm pays more tax now than owed later", rebuttal: "Overpaying today creates a deferred tax asset, not a liability." },
            { id: "c", text: "Taxes are entirely non-cash" },
            { id: "d", text: "Taxes are prepaid" },
          ],
          answerId: "a",
          explanation:
            "DTLs arise from temporary timing differences where book income > taxable income (e.g., accelerated depreciation for taxes). The company pays less in cash taxes now but owes more later when differences reverse.",
        },
        {
          id: "acc-5-q5",
          kind: "choice",
          concepts: ["acc-linkages", "acc-non-cash"],
          difficulty: "advanced",
          prompt: "Which two accounts are linked when Depreciation rises?",
          options: [
            { id: "a", text: "PP&E and Cash", rebuttal: "Depreciation itself moves no cash; only the tax shield does." },
            { id: "b", text: "PP&E and Retained Earnings" },
            { id: "c", text: "PP&E and Accounts Payable" },
            { id: "d", text: "PP&E and Deferred Revenue" },
          ],
          answerId: "b",
          explanation:
            "Depreciation reduces PP&E (via accumulated depreciation) on the Balance Sheet and reduces Net Income on the Income Statement, which flows to Retained Earnings. PP&E decreases, Retained Earnings decrease.",
        },
        {
          id: "acc-5-q6",
          kind: "choice",
          concepts: ["acc-equity"],
          difficulty: "advanced",
          prompt: "If a company issues $100 of new equity, which changes occur?",
          options: [
            { id: "a", text: "Cash ↓ $100, Retained Earnings ↓ $100" },
            { id: "b", text: "Cash ↑ $50, Debt ↑ $50" },
            { id: "c", text: "Cash ↑ $100, Common Stock & APIC ↑ $100" },
            { id: "d", text: "No changes" },
          ],
          answerId: "c",
          explanation:
            "Issuing equity brings in $100 cash (asset increase) and increases equity accounts: Common Stock (par value) and Additional Paid-In Capital (APIC) by the total $100. This is a financing cash inflow.",
        },
        {
          id: "acc-5-q7",
          kind: "choice",
          concepts: ["acc-linkages", "acc-cash-flow"],
          difficulty: "advanced",
          prompt:
            "A company sells equipment for $120 that had a $100 book value. What is the impact?",
          options: [
            { id: "a", text: "Gain of $20 on IS; Cash ↑ $20", rebuttal: "The full $120 of proceeds hits cash. The $20 is only the accounting gain." },
            { id: "b", text: "Loss of $20 on IS; Cash ↓ $120" },
            { id: "c", text: "Gain of $20 on IS; Cash ↑ $120" },
            { id: "d", text: "No change in Cash" },
          ],
          answerId: "c",
          explanation:
            "Selling for $120 with book value $100 creates a $20 gain on the Income Statement. Full $120 proceeds increase cash (investing inflow). The $20 gain is removed in Cash Flow Statement adjustments since it's non-operating.",
          hint: "Separate the proceeds from the gain. They are different numbers on different statements.",
        },
        {
          id: "acc-5-q8",
          kind: "choice",
          concepts: ["acc-equity"],
          difficulty: "advanced",
          prompt: "Paying a $5 dividend affects which accounts?",
          options: [
            { id: "a", text: "Cash ↑ $5; Retained Earnings ↑ $5" },
            { id: "b", text: "Cash ↓ $5; Deferred Revenue ↓ $5" },
            { id: "c", text: "Cash ↓ $5; Retained Earnings ↓ $5" },
            { id: "d", text: "Cash ↑ $5; AP ↑ $5" },
          ],
          answerId: "c",
          explanation:
            "Dividends reduce cash (financing outflow) and Retained Earnings (distribution of profits). Dividends never hit the Income Statement, they're a distribution to shareholders, not an expense.",
        },
        {
          id: "acc-5-q9",
          kind: "choice",
          concepts: ["acc-working-capital"],
          difficulty: "advanced",
          prompt: "A company prepays $10 in rent. Immediate cash effect?",
          options: [
            { id: "a", text: "Cash decreases $10" },
            { id: "b", text: "Cash increases $10" },
            { id: "c", text: "No effect" },
            { id: "d", text: "Cash decreases $5" },
          ],
          answerId: "a",
          explanation:
            "Prepaying rent means paying cash now for future benefit. Cash decreases by $10 immediately. The expense is recognized later over the rental period as the prepaid asset is consumed.",
        },
        {
          id: "acc-5-q10",
          kind: "choice",
          concepts: ["acc-balance-sheet", "acc-working-capital"],
          difficulty: "advanced",
          prompt: "Which item is non-operational on the Balance Sheet?",
          options: [
            { id: "a", text: "Accounts Receivable" },
            { id: "b", text: "Inventory" },
            { id: "c", text: "Deferred Revenue" },
            { id: "d", text: "Long-Term Debt" },
          ],
          answerId: "d",
          explanation:
            "Long-term debt is a financing item, not related to core business operations. A/R, Inventory, and Deferred Revenue are all operational items tied to the company's revenue-generating activities.",
          hint: "This distinction is exactly what enterprise value is built on.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 6 */
    {
      id: "acc-6",
      moduleId: "accounting",
      index: 6,
      title: "Full Three-Statement Impacts",
      summary:
        "The interview format: one transaction, all three statements, after tax.",
      difficulty: "interview",
      questions: [
        {
          id: "acc-6-q1",
          kind: "choice",
          concepts: ["acc-linkages", "acc-non-cash"],
          difficulty: "interview",
          context: "Tax rate is 40%.",
          prompt: "Depreciation increases by $10. What is the full three-statement impact?",
          options: [
            { id: "a", text: "NI ↓ $6, Cash ↑ $4, PP&E ↓ $10, RE ↓ $6" },
            { id: "b", text: "NI ↑ $6, Cash ↓ $4, PP&E ↑ $10" },
            { id: "c", text: "NI ↓ $10, Cash ↓ $10, PP&E ↓ $10", rebuttal: "Depreciation is non-cash, it is added straight back on the cash flow statement." },
            { id: "d", text: "NI ↓ $4, Cash ↑ $6" },
          ],
          answerId: "a",
          explanation:
            "Income Statement: Depreciation ↑$10 → Pre-tax income ↓$10 → Tax benefit +$4 → NI ↓$6. Cash Flow: NI down $6, add back depreciation $10 → Cash ↑$4. Balance Sheet: PP&E ↓$10 (accumulated depreciation), Cash ↑$4, Retained Earnings ↓$6.",
          hint: "Assets change by −10 + 4 = −6, equity by −6. That is how you know it balances.",
        },
        {
          id: "acc-6-q2",
          kind: "choice",
          concepts: ["acc-working-capital", "acc-linkages"],
          difficulty: "interview",
          prompt: "Accounts Receivable decreases by $20. What happens?",
          options: [
            { id: "a", text: "Cash ↑ $20; AR ↓ $20" },
            { id: "b", text: "Cash ↓ $20; AR ↑ $20" },
            { id: "c", text: "NI ↓ $20; RE ↓ $20", rebuttal: "Revenue was recognized when the sale happened. Collection touches no income statement line." },
            { id: "d", text: "Cash unchanged" },
          ],
          answerId: "a",
          explanation:
            "A/R decreasing means collecting cash from customers who owed money. Cash increases by $20 (customers paying), and A/R decreases by $20 on the Balance Sheet. This is a source of operating cash flow.",
        },
        {
          id: "acc-6-q3",
          kind: "choice",
          concepts: ["acc-linkages", "acc-cash-flow"],
          difficulty: "interview",
          prompt:
            "Which of the following impacts only the Cash Flow Statement and Balance Sheet?",
          options: [
            { id: "a", text: "CapEx purchase" },
            { id: "b", text: "Interest expense", rebuttal: "Interest is an income statement line before it is anything else." },
            { id: "c", text: "Depreciation expense" },
            { id: "d", text: "Revenue increase" },
          ],
          answerId: "a",
          explanation:
            "CapEx (buying PP&E) is a cash outflow on the Cash Flow Statement (investing) and increases PP&E on the Balance Sheet. It doesn't hit the Income Statement until depreciation begins. Interest and depreciation affect the IS; revenue affects all three.",
        },
        {
          id: "acc-6-q4",
          kind: "choice",
          concepts: ["acc-accrual", "acc-linkages"],
          difficulty: "interview",
          context: "Tax rate is 40%.",
          prompt: "When Deferred Revenue decreases by $10, what occurs?",
          options: [
            { id: "a", text: "Revenue ↑ $10, NI ↑ $6, Cash ↓ $10" },
            { id: "b", text: "Revenue ↓ $10, NI ↓ $6, Cash ↑ $10" },
            { id: "c", text: "No IS impact", rebuttal: "The whole point of the unwind is that revenue is finally recognized." },
            { id: "d", text: "Cash ↑ $10, RE ↑ $10" },
          ],
          answerId: "a",
          explanation:
            "Deferred Revenue decreasing means recognizing previously collected cash as revenue now (delivering the service). Income Statement: Revenue ↑$10 → NI ↑$6 (after 40% tax). No new cash flow, as cash was collected earlier. Balance Sheet: Deferred Revenue ↓$10, Retained Earnings ↑$6.",
        },
        {
          id: "acc-6-q5",
          kind: "choice",
          concepts: ["acc-balance-sheet", "acc-linkages"],
          difficulty: "interview",
          prompt: "A company buys equipment for $100 using debt. Immediate impact?",
          options: [
            { id: "a", text: "PP&E ↑ $100; Debt ↑ $100" },
            { id: "b", text: "PP&E ↓ $100; Debt ↑ $100" },
            { id: "c", text: "PP&E ↑ $100; Equity ↑ $100" },
            { id: "d", text: "Cash ↓ $100; RE ↓ $100", rebuttal: "No cash is used, the lender funds it, and nothing has hit the income statement yet." },
          ],
          answerId: "a",
          explanation:
            "Buying equipment with debt increases PP&E (asset) by $100 and increases Debt (liability) by $100. No immediate cash movement, the company finances the purchase with borrowed funds. Balance Sheet stays balanced.",
        },
        {
          id: "acc-6-q6",
          kind: "choice",
          concepts: ["acc-linkages", "acc-non-cash"],
          difficulty: "interview",
          context:
            "The $100 of equipment from the prior question, one year later: 10% interest, $20 principal repayment, $10 of depreciation, 40% tax.",
          prompt: "What happens to Net Income?",
          options: [
            { id: "a", text: "Increases by $12" },
            { id: "b", text: "Unchanged" },
            { id: "c", text: "Decreases by $12" },
            { id: "d", text: "Increases by $4" },
          ],
          answerId: "c",
          explanation:
            "Interest expense: $100 × 10% = $10 (reduces NI by $6 after-tax). Depreciation: $10 (saves $4 tax, reduces NI by $6). Total NI impact: -$6 (interest after-tax) - $6 (depreciation after-tax) = -$12.",
          hint: "Principal repayment is a financing cash flow. It never touches net income.",
        },
        {
          id: "acc-6-q7",
          kind: "choice",
          concepts: ["acc-cash-flow"],
          difficulty: "interview",
          prompt:
            "A company raises $100 in debt and immediately repays $30 in old debt. What's the net cash impact?",
          options: [
            { id: "a", text: "+$70" },
            { id: "b", text: "+$100" },
            { id: "c", text: "–$30" },
            { id: "d", text: "0" },
          ],
          answerId: "a",
          explanation:
            "Raise $100 new debt = +$100 cash inflow. Repay $30 old debt = -$30 cash outflow. Net cash impact = +$100 - $30 = +$70. Both are financing activities on the Cash Flow Statement.",
        },
        {
          id: "acc-6-q8",
          kind: "choice",
          concepts: ["acc-deferred-tax"],
          difficulty: "interview",
          prompt: "If a company's Deferred Tax Liability decreases, what does that imply?",
          options: [
            { id: "a", text: "It paid less cash tax than book tax", rebuttal: "That is what builds a DTL up. A decrease means the reverse is happening." },
            { id: "b", text: "It has higher future tax payments" },
            { id: "c", text: "It reduced cash" },
            { id: "d", text: "It paid more cash taxes than book taxes" },
          ],
          answerId: "d",
          explanation:
            "DTL decrease means temporary differences are reversing. The company is now paying more in cash taxes than book tax expense (catching up on previously deferred taxes). Cash outflow exceeds book expense, reducing the DTL.",
        },
        {
          id: "acc-6-q9",
          kind: "choice",
          concepts: ["acc-equity"],
          difficulty: "interview",
          prompt:
            "A company issues $100 in new stock, then repurchases $60. Net effect on Equity?",
          options: [
            { id: "a", text: "+$60" },
            { id: "b", text: "0" },
            { id: "c", text: "–$40" },
            { id: "d", text: "+$40" },
          ],
          answerId: "d",
          explanation:
            "Issue $100 stock: Equity ↑$100. Repurchase $60: Treasury Stock increases (contra-equity), reducing total equity by $60. Net effect: +$100 - $60 = +$40 increase in total shareholders' equity.",
        },
        {
          id: "acc-6-q10",
          kind: "choice",
          concepts: ["acc-non-cash", "acc-equity", "acc-linkages"],
          difficulty: "interview",
          context: "Tax rate is 40%.",
          prompt: "A firm records $10 in stock-based compensation. What happens overall?",
          options: [
            { id: "a", text: "NI ↑ $10; Cash ↑ $10" },
            { id: "b", text: "NI ↓ $10; Cash ↓ $10", rebuttal: "No cash leaves the company, and the charge lands after tax at $6." },
            { id: "c", text: "No change to Cash or Equity" },
            {
              id: "d",
              text: "NI ↓ $6; Cash ↑ $4; Equity ↑ via APIC; dilution increases",
            },
          ],
          answerId: "d",
          explanation:
            "SBC: $10 expense → NI ↓$6 (after $4 tax savings). Cash Flow: Add back $10 non-cash expense → Cash ↑$4. Balance Sheet: APIC ↑$10 (equity issued), shares outstanding increase (dilution). This is a non-cash expense that increases equity.",
          hint: "Stock comp hits equity twice, down through retained earnings, up through paid-in capital.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 7 */
    {
      id: "acc-7",
      moduleId: "accounting",
      index: 7,
      title: "Non-Cash Items & Deferred Taxes",
      summary:
        "Stock comp, write-downs, and the book-versus-tax differences interviewers use to separate candidates.",
      difficulty: "advanced",
      questions: [
        {
          id: "acc-7-q1",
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
          id: "acc-7-q2",
          kind: "choice",
          concepts: ["acc-deferred-tax"],
          difficulty: "advanced",
          prompt:
            "A company uses straight-line depreciation for book purposes and accelerated depreciation for tax. What does this create in the early years of an asset's life?",
          options: [
            {
              id: "a",
              text: "A deferred tax liability, cash taxes paid are lower than the book tax provision",
            },
            {
              id: "b",
              text: "A deferred tax asset, the company overpays tax today",
              rebuttal:
                "Accelerated depreciation means larger deductions on the tax return early, so cash taxes are lower than book taxes. That underpayment reverses later, which is a liability.",
            },
            {
              id: "c",
              text: "No deferred item, depreciation method is a presentation choice only",
              rebuttal:
                "Book and tax depreciation genuinely diverge, and that timing difference is precisely what deferred taxes exist to record.",
            },
          ],
          answerId: "a",
          explanation:
            "Accelerated tax depreciation front-loads deductions, so the tax return shows lower income than the books. The company pays less cash tax now and more later, and the shortfall is recorded as a deferred tax liability. It unwinds over the asset's life, the total deduction is identical, only the timing differs.",
        },
        {
          id: "acc-7-q3",
          kind: "choice",
          concepts: ["acc-non-cash"],
          difficulty: "advanced",
          prompt:
            "Why do many investors argue stock-based compensation should NOT be added back when calculating free cash flow?",
          options: [
            {
              id: "a",
              text: "It is a real economic cost, shareholders are diluted, which transfers value even though no cash leaves the company",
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
          id: "acc-7-q4",
          kind: "impact",
          concepts: ["acc-linkages", "acc-non-cash", "acc-equity"],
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
            "Net income falls $70 after tax. Stock comp is non-cash, so adding back the full $100 leaves cash up $30. Equity is the interesting line: retained earnings fall $70, but additional paid-in capital rises $100, for a net $30 increase, which exactly matches the cash increase, so the balance sheet balances. Candidates who forget the APIC leg get this wrong.",
          hint: "Stock comp hits equity twice: once through retained earnings, once through paid-in capital.",
        },
      ],
    },

    /* ------------------------------------------------------------ level 8 */
    {
      id: "acc-8",
      moduleId: "accounting",
      index: 8,
      title: "Interview Drills: Statement Impacts",
      summary:
        "Rapid-fire 'what happens to the three statements' questions at real interview difficulty.",
      difficulty: "interview",
      questions: [
        {
          id: "acc-8-q1",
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
          id: "acc-8-q2",
          kind: "impact",
          concepts: ["acc-linkages", "acc-working-capital", "acc-accrual"],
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
            "No revenue is recognized because nothing has been delivered, so net income is unchanged. Cash rises $200 and deferred revenue, a liability representing the obligation to perform, rises $200. The balance sheet balances with no equity movement at all. Next year, as the service is delivered, deferred revenue unwinds into revenue with no cash effect.",
        },
        {
          id: "acc-8-q3",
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
          id: "acc-8-q4",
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
