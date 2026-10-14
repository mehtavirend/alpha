import type { Module } from "../../types";

/**
 * Early Accounting levels predate option-specific feedback. Keep their proven
 * prompts while ensuring every wrong choice still teaches the governing rule.
 * Newly authored questions continue to carry hand-written rebuttals inline.
 */
function completeLegacyChoiceFeedback(module: Module): Module {
  return {
    ...module,
    levels: module.levels.map((level) => ({
      ...level,
      questions: level.questions.map((question) => {
        if (question.kind !== "choice") return question;

        return {
          ...question,
          options: question.options.map((option) =>
            option.id === question.answerId || option.rebuttal
              ? option
              : {
                  ...option,
                  rebuttal: `“${option.text}” does not fit the facts in this question. ${question.explanation}`,
                },
          ),
        };
      }),
    })),
  };
}

const accountingDraft: Module = {
  id: "accounting",
  name: "Accounting",
  tagline: "Financial statements, accruals, working capital, taxes, and statement linkages",
  description:
    "Covers the Income Statement, Cash Flow Statement, Balance Sheet, accrual accounting, working capital, non-cash charges, taxes, equity accounts, and three-statement mechanics.",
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
            { id: "b", text: "To show the same information three different ways", rebuttal: "Each statement answers a different question. They are linked, not duplicates." },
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
          kind: "multi",
          concepts: ["acc-income-statement"],
          difficulty: "advanced",
          prompt: "Which items belong on the Income Statement rather than the Cash Flow Statement?",
          options: [
            { id: "a", text: "Capital Expenditures", rebuttal: "CapEx is an investing cash outflow; it only reaches the income statement later, as depreciation." },
            { id: "b", text: "Interest Expense" },
            { id: "c", text: "Cost of Goods Sold" },
            { id: "d", text: "Share Repurchases", rebuttal: "A repurchase is a financing cash flow and a reduction to equity, not an operating expense." },
          ],
          answerIds: ["b", "c"],
          explanation:
            "Interest expense and cost of goods sold reduce earnings on the Income Statement. Capital expenditures and share repurchases are cash-flow items whose accounting effects appear elsewhere.",
        },
        {
          id: "acc-1-q10",
          kind: "order",
          concepts: ["acc-income-statement", "acc-cash-flow", "acc-balance-sheet"],
          difficulty: "interview",
          prompt: "Order the statements for a linked interview walkthrough.",
          steps: [
            { id: "is", text: "Calculate the Income Statement effect and net income" },
            { id: "cfs", text: "Reconcile net income to the change in cash" },
            { id: "bs", text: "Update the Balance Sheet and confirm both sides balance" },
          ],
          explanation:
            "Net income feeds the Cash Flow Statement, and ending cash feeds the Balance Sheet. Following that dependency order gives you a final balance check.",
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
            { id: "c", text: "Wages Expense", rebuttal: "Wages are paid to employees in cash, so the expense is backed by a cash outflow." },
            { id: "d", text: "Interest Expense" },
          ],
          answerId: "b",
          explanation:
            "Depreciation allocates the cost of PP&E over time and never uses cash. Wages, interest, and most income tax are settled in cash, but depreciation is 100% non-cash.",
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
          prompt: "Which is a contra-asset account?",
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
          kind: "multi",
          concepts: ["acc-equity", "acc-balance-sheet"],
          difficulty: "advanced",
          prompt: "Which transactions leave total equity unchanged when first recorded?",
          options: [
            { id: "a", text: "Purchasing equipment with cash" },
            { id: "b", text: "Collecting an existing receivable" },
            { id: "c", text: "Paying a dividend", rebuttal: "A dividend reduces retained earnings and therefore total equity." },
            { id: "d", text: "Recognizing earned revenue", rebuttal: "Revenue raises net income, which increases retained earnings." },
          ],
          answerIds: ["a", "b"],
          explanation:
            "Buying equipment swaps one asset for another, and collecting a receivable converts one asset into cash. Neither transaction changes income or equity at that moment.",
        },
        {
          id: "acc-2-q10",
          kind: "impact",
          concepts: ["acc-working-capital", "acc-income-statement", "acc-balance-sheet"],
          difficulty: "interview",
          context: "A company increases its allowance for doubtful accounts by $5, recording bad-debt expense. Ignore taxes.",
          prompt: "Complete the immediate effects.",
          unit: "$",
          lines: [
            { id: "cash", label: "Cash", answer: 0 },
            { id: "ar", label: "Net accounts receivable", answer: -5 },
            { id: "ni", label: "Net income", answer: -5 },
          ],
          explanation:
            "The $5 bad-debt expense reduces net income. The allowance is a contra-asset, so net receivables fall $5. No cash changes hands: on the cash flow statement, the lower net income is offset by the $5 decline in net receivables.",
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
          kind: "numeric",
          concepts: ["acc-cash-flow", "acc-balance-sheet"],
          difficulty: "advanced",
          context: "A company issues $125 of debt and pays $3 of financing fees in cash.",
          prompt: "What is the immediate net increase in cash?",
          answer: 122,
          unit: "$",
          explanation:
            "The company receives $125 of proceeds and pays $3 of fees, so cash rises by $122. The debt balance and deferred financing cost are recorded separately.",
        },
        {
          id: "acc-3-q10",
          kind: "impact",
          concepts: ["acc-equity", "acc-cash-flow", "acc-balance-sheet"],
          difficulty: "interview",
          context: "A company repurchases $30 of shares for cash.",
          prompt: "Map the repurchase across cash and equity.",
          unit: "$",
          lines: [
            { id: "cash", label: "Cash", answer: -30 },
            { id: "treasury", label: "Treasury stock", answer: 30 },
            { id: "equity", label: "Total equity", answer: -30 },
          ],
          explanation:
            "The financing outflow reduces cash by $30. Treasury stock, a contra-equity account, increases by $30 and total equity falls by the same amount.",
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
            "A write-down reduces an asset's carrying value when it is overstated or impaired. It reduces net income.",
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
          kind: "impact",
          concepts: ["acc-accrual", "acc-balance-sheet", "acc-income-statement"],
          difficulty: "advanced",
          context: "A company earns $40 of revenue on account. Ignore taxes and costs.",
          prompt: "Complete the effects at recognition.",
          unit: "$",
          lines: [
            { id: "revenue", label: "Revenue", answer: 40 },
            { id: "ar", label: "Accounts receivable", answer: 40 },
            { id: "cash", label: "Cash", answer: 0 },
          ],
          explanation:
            "Accrual accounting records the $40 of revenue when earned and creates a $40 receivable. Cash remains unchanged until the customer pays.",
        },
        {
          id: "acc-4-q10",
          kind: "impact",
          concepts: ["acc-non-cash", "acc-income-statement"],
          difficulty: "interview",
          context: "A company records an additional $12 of depreciation to correct an understatement. Ignore taxes.",
          prompt: "Complete the correction effects.",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: -12 },
            { id: "ppe", label: "Net PP&E", answer: -12 },
            { id: "cash", label: "Cash", answer: 0 },
          ],
          explanation:
            "The additional depreciation reduces net income and net PP&E by $12. It is a non-cash charge, so cash is unchanged before any tax effect.",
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
            "A company sells equipment for $120 that had a $100 book value. Ignoring taxes, what is the impact?",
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
          kind: "impact",
          concepts: ["acc-working-capital", "acc-balance-sheet"],
          difficulty: "advanced",
          context: "A company prepays $18 of rent for future periods.",
          prompt: "Complete the immediate balance-sheet effects.",
          unit: "$",
          lines: [
            { id: "cash", label: "Cash", answer: -18 },
            { id: "prepaid", label: "Prepaid expenses", answer: 18 },
            { id: "assets", label: "Total assets", answer: 0 },
          ],
          explanation:
            "The company exchanges $18 of cash for an $18 prepaid asset. No expense is recorded yet, so total assets and equity are unchanged.",
        },
        {
          id: "acc-5-q10",
          kind: "multi",
          concepts: ["acc-balance-sheet", "acc-working-capital"],
          difficulty: "interview",
          prompt: "Which balance-sheet items are normally treated as financing or non-operating in an enterprise-value bridge?",
          options: [
            { id: "a", text: "Long-term debt" },
            { id: "b", text: "Excess cash" },
            { id: "c", text: "Accounts receivable", rebuttal: "Receivables arise from ordinary customer activity and are normally operating." },
            { id: "d", text: "Inventory", rebuttal: "Inventory is required to produce and deliver goods, so it is normally operating." },
          ],
          answerIds: ["a", "b"],
          explanation:
            "Debt is a financing claim and excess cash is a non-operating asset. Receivables and inventory support the operating business and remain inside enterprise value.",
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
            { id: "a", text: "Revenue ↑ $10, NI ↑ $6, Cash ↓ $4" },
            { id: "b", text: "Revenue ↓ $10, NI ↓ $6, Cash ↑ $10" },
            { id: "c", text: "No IS impact", rebuttal: "The whole point of the unwind is that revenue is finally recognized." },
            { id: "d", text: "Cash ↑ $10, RE ↑ $10" },
          ],
          answerId: "a",
          explanation:
            "Deferred Revenue decreasing means recognizing previously collected cash as revenue now (delivering the service). Income Statement: Revenue ↑$10 → NI ↑$6 (after 40% tax). Cash Flow: NI +$6, less the $10 decrease in Deferred Revenue → Cash ↓$4, the tax paid on revenue whose cash was collected earlier. Balance Sheet: Cash ↓$4, Deferred Revenue ↓$10, Retained Earnings ↑$6, so −4 = −10 + 6.",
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
            { id: "c", text: "It recorded a gain on the reversal", rebuttal: "A DTL reversal is a timing catch-up on taxes already expensed. No gain is recorded." },
            { id: "d", text: "It paid more cash taxes than book taxes" },
          ],
          answerId: "d",
          explanation:
            "DTL decrease means temporary differences are reversing. The company is now paying more in cash taxes than book tax expense (catching up on previously deferred taxes). Cash outflow exceeds book expense, reducing the DTL.",
        },
        {
          id: "acc-6-q9",
          kind: "numeric",
          concepts: ["acc-equity"],
          difficulty: "interview",
          context: "A company issues $140 of new stock and then repurchases $55 of shares.",
          prompt: "What is the net increase in total equity?",
          answer: 85,
          unit: "$",
          explanation:
            "Issuance raises contributed capital by $140, while the repurchase raises treasury stock and reduces total equity by $55. Net equity rises by $85.",
        },
        {
          id: "acc-6-q10",
          kind: "model",
          concepts: ["acc-non-cash", "acc-equity", "acc-linkages"],
          difficulty: "interview",
          context: "A firm records $24 of stock-based compensation at a 25% tax rate.",
          prompt: "Complete the linked statement model.",
          unit: "$",
          sections: [
            { id: "is", title: "Income Statement", lines: [{ id: "ni", label: "Net income", response: "delta", answer: -18 }] },
            { id: "cfs", title: "Cash Flow Statement", lines: [{ id: "addback", label: "Stock compensation add-back", response: "delta", answer: 24 }, { id: "cash", label: "Net change in cash", response: "delta", answer: 6 }] },
            { id: "bs", title: "Balance Sheet", lines: [{ id: "apic", label: "Additional paid-in capital", response: "delta", answer: 24 }, { id: "re", label: "Retained earnings", response: "delta", answer: -18 }, { id: "equity", label: "Total equity", response: "delta", answer: 6 }] },
          ],
          explanation:
            "The expense reduces net income by $18 after tax. Adding back the $24 non-cash charge leaves cash up $6 from the tax benefit. APIC rises $24 and retained earnings falls $18, so total equity rises $6 and balances the cash increase.",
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
          prompt: "Complete the immediate statement effects.",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: -75 },
            { id: "cash", label: "Cash at end of period", answer: 25 },
            { id: "inv", label: "Inventory", answer: -100 },
          ],
          explanation:
            "The $100 write-down is a pre-tax charge, so net income falls $75. It is non-cash, so it is added back in full on the cash flow statement: −75 + 100 = +25 of cash, which is the tax saved. Inventory drops $100. Assets fall 100 − 25 = 75, equity falls 75, and the balance sheet balances.",
          hint: "Any deductible non-cash write-down leaves you with exactly the tax shield in cash.",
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
        {
          id: "acc-7-q5",
          kind: "numeric",
          concepts: ["acc-deferred-tax"],
          difficulty: "advanced",
          context: "Book depreciation is $30 and tax depreciation is $50. The tax rate is 25%.",
          prompt: "By how much does the deferred tax liability increase?",
          answer: 5,
          unit: "$",
          explanation: "Tax depreciation exceeds book depreciation by $20, so taxable income is $20 lower than book income. The company defers $5 of tax, calculated as $20 times 25%, and records that amount as a deferred tax liability.",
        },
        {
          id: "acc-7-q6",
          kind: "multi",
          concepts: ["acc-non-cash"],
          difficulty: "advanced",
          prompt: "Which items are normally added back to net income in cash flow from operations?",
          options: [
            { id: "a", text: "Depreciation expense" },
            { id: "b", text: "Stock-based compensation" },
            { id: "c", text: "A gain on the sale of equipment", rebuttal: "A gain is subtracted from operating cash flow because the full sale proceeds belong in investing activities." },
            { id: "d", text: "Cash interest expense", rebuttal: "Cash interest is an actual operating cash outflow under the standard US presentation." },
          ],
          answerIds: ["a", "b"],
          explanation: "Depreciation and stock-based compensation reduce net income without using cash, so both are added back. A disposal gain is removed by subtracting it, while cash interest remains a cash expense.",
        },
        {
          id: "acc-7-q7",
          kind: "choice",
          concepts: ["acc-non-cash", "acc-balance-sheet"],
          difficulty: "advanced",
          prompt: "What distinguishes an impairment from ordinary depreciation?",
          options: [
            { id: "a", text: "An impairment reflects an unexpected decline in recoverable value" },
            { id: "b", text: "An impairment always creates an equal cash outflow", rebuttal: "The write-down itself is non-cash. Any cash consequences arise separately." },
            { id: "c", text: "An impairment increases the asset's useful life", rebuttal: "An impairment reduces carrying value because expected recovery deteriorated." },
            { id: "d", text: "An impairment is recorded only when an asset is sold", rebuttal: "Impairment is recognized while the asset is still held when its carrying value is no longer supportable." },
          ],
          answerId: "a",
          explanation: "Depreciation is a planned allocation of cost over useful life. An impairment is an unplanned reduction after evidence shows the asset will not recover its recorded carrying value.",
        },
        {
          id: "acc-7-q8",
          kind: "numeric",
          concepts: ["acc-non-cash", "acc-equity"],
          difficulty: "advanced",
          context: "A company records $60 of stock-based compensation at a 20% tax rate. Ignore vesting tax windfalls.",
          prompt: "What is the net increase in total shareholders' equity?",
          answer: 12,
          unit: "$",
          explanation: "Retained earnings falls by the $48 after-tax expense, while additional paid-in capital rises by $60. Total equity therefore increases by $12, matching the cash tax benefit.",
        },
        {
          id: "acc-7-q9",
          kind: "impact",
          concepts: ["acc-deferred-tax", "acc-linkages"],
          difficulty: "interview",
          context: "A $40 deferred tax liability reverses. Book tax expense is unchanged, and the company pays the additional cash tax.",
          prompt: "Complete the immediate balance-sheet changes.",
          unit: "$",
          lines: [
            { id: "cash", label: "Cash", answer: -40 },
            { id: "dtl", label: "Deferred tax liability", answer: -40 },
            { id: "equity", label: "Total equity", answer: 0 },
          ],
          explanation: "The reversal uses $40 of cash and removes $40 of deferred tax liability. Because book tax expense was already recognized in an earlier period, there is no current income-statement or equity effect.",
        },
        {
          id: "acc-7-q10",
          kind: "model",
          concepts: ["acc-non-cash", "acc-linkages", "acc-deferred-tax"],
          difficulty: "interview",
          context: "A company records a $60 deductible asset impairment at a 30% tax rate.",
          prompt: "Complete the impairment statement model.",
          unit: "$",
          sections: [
            { id: "is", title: "Income Statement", lines: [
              { id: "pretax", label: "Pre-tax income", response: "delta", answer: -60 },
              { id: "ni", label: "Net income", response: "delta", answer: -42 },
            ] },
            { id: "cfs", title: "Cash Flow Statement", lines: [
              { id: "addback", label: "Impairment add-back", response: "delta", answer: 60 },
              { id: "cash", label: "Net change in cash", response: "delta", answer: 18 },
            ] },
            { id: "bs", title: "Balance Sheet", lines: [
              { id: "asset", label: "Impaired asset", response: "delta", answer: -60 },
              { id: "assets", label: "Total assets", response: "delta", answer: -42 },
              { id: "re", label: "Retained earnings", response: "delta", answer: -42 },
            ] },
          ],
          hint: "The cash effect of a deductible non-cash charge is just its tax shield: the charge times the tax rate.",
          explanation: "The impairment reduces pre-tax income by $60 and net income by $42. Adding back the non-cash charge leaves cash up $18 from the tax shield. The asset falls $60, cash rises $18, and both total assets and retained earnings fall $42.",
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
            "Depreciation is 100 / 10 = 10 and interest is 10, so pre-tax income falls 20 and net income falls 15. On the cash flow statement: start at −15, add back 10 of depreciation for −5 of operating cash. Investing is −100 for the factory, financing is +100 from the debt, so those cancel. Net change in cash is −5: the 10 of interest paid, less the 5 of tax saved on the combined 20 of interest and depreciation.",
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
        {
          id: "acc-8-q5",
          kind: "impact",
          concepts: ["acc-linkages", "acc-balance-sheet"],
          difficulty: "interview",
          context: "Equipment with a $70 book value is sold for $90. Ignore taxes.",
          prompt: "Complete the equipment-sale effects.",
          unit: "$",
          lines: [
            { id: "gain", label: "Gain on sale", answer: 20 },
            { id: "cash", label: "Cash", answer: 90 },
            { id: "ppe", label: "Net PP&E", answer: -70 },
          ],
          explanation: "The company receives $90 of cash, removes the $70 carrying value, and records a $20 gain. Total assets rise $20 and retained earnings rises $20 through net income.",
        },
        {
          id: "acc-8-q6",
          kind: "order",
          concepts: ["acc-linkages"],
          difficulty: "interview",
          prompt: "Put the standard three-statement walkthrough in the order that lets you check the balance sheet at the end.",
          steps: [
            { id: "is", text: "Calculate the income-statement and net-income effect" },
            { id: "cfs", text: "Reconcile net income to the change in cash" },
            { id: "bs", text: "Update assets, liabilities, and equity" },
            { id: "check", text: "Confirm total assets equal liabilities plus equity" },
          ],
          explanation: "Net income feeds the cash flow statement and retained earnings, while ending cash feeds the balance sheet. Following that dependency order makes the final balance check meaningful.",
        },
        {
          id: "acc-8-q7",
          kind: "numeric",
          concepts: ["acc-working-capital", "acc-linkages"],
          difficulty: "interview",
          context: "Revenue is unchanged. Accounts receivable rises $35, inventory falls $12, and accounts payable rises $8.",
          prompt: "What is the net cash-flow effect from these working-capital changes?",
          answer: -15,
          unit: "$",
          explanation: "The receivables increase uses $35 of cash. Lower inventory releases $12 and higher payables provides $8. Net cash flow is negative $15.",
        },
        {
          id: "acc-8-q8",
          kind: "choice",
          concepts: ["acc-accrual", "acc-linkages"],
          difficulty: "interview",
          prompt: "A company pays wages that were accrued last quarter. What happens this quarter?",
          options: [
            { id: "a", text: "Cash and accrued liabilities both decrease" },
            { id: "b", text: "Wage expense and cash both decrease", rebuttal: "The expense was recognized when employees performed the work last quarter." },
            { id: "c", text: "Net income decreases again", rebuttal: "Recognizing the same wage expense twice would violate accrual accounting." },
            { id: "d", text: "Retained earnings increases", rebuttal: "Settling a recorded liability has no new income-statement or equity effect." },
          ],
          answerId: "a",
          explanation: "Payment settles the existing liability. Cash falls and accrued wages fall by the same amount, with no current-period expense or net-income effect.",
        },
        {
          id: "acc-8-q9",
          kind: "impact",
          concepts: ["acc-accrual", "acc-linkages"],
          difficulty: "interview",
          context: "A company recognizes $80 of revenue previously recorded as deferred revenue. The tax rate is 25%, and there is no new cash collection.",
          prompt: "Complete the current-period effects.",
          unit: "$",
          lines: [
            { id: "ni", label: "Net income", answer: 60 },
            { id: "cash", label: "Cash", answer: -20 },
            { id: "deferred", label: "Deferred revenue", answer: -80 },
          ],
          explanation: "Revenue and pre-tax income rise $80, so net income rises $60. Cash falls $20 for taxes because the customer paid earlier. Deferred revenue falls $80. Assets fall $20 while liabilities fall $80 and equity rises $60.",
        },
        {
          id: "acc-8-q10",
          kind: "model",
          concepts: ["acc-linkages", "acc-working-capital"],
          difficulty: "interview",
          context: "A company buys $50 of inventory on credit and later sells all of it for $90, also on credit. Ignore taxes.",
          prompt: "Complete the ending changes after both transactions.",
          unit: "$",
          sections: [
            { id: "is", title: "Income Statement", lines: [
              { id: "revenue", label: "Revenue", response: "delta", answer: 90 },
              { id: "cogs", label: "COGS", response: "delta", answer: 50 },
              { id: "ni", label: "Net income", response: "delta", answer: 40 },
            ] },
            { id: "cfs", title: "Cash Flow Statement", lines: [
              { id: "cfo", label: "Cash from operations", response: "delta", answer: 0 },
              { id: "cash", label: "Net change in cash", response: "delta", answer: 0 },
            ] },
            { id: "bs", title: "Balance Sheet", lines: [
              { id: "ar", label: "Accounts receivable", response: "delta", answer: 90 },
              { id: "inventory", label: "Inventory", response: "delta", answer: 0 },
              { id: "ap", label: "Accounts payable", response: "delta", answer: 50 },
              { id: "re", label: "Retained earnings", response: "delta", answer: 40 },
            ] },
          ],
          hint: "No cash changes hands in either step, so the profit has to show up in working capital.",
          explanation: "The credit purchase creates inventory and accounts payable. The sale removes the inventory, creates $90 of receivables, and earns a $40 profit. No cash changes. Assets rise $90, while liabilities rise $50 and equity rises $40.",
        },
      ],
    },
    {
      id: "acc-9",
      moduleId: "accounting",
      index: 9,
      title: "Complex Statement Linkages",
      summary: "Combine financing, operating, tax, and non-cash effects without losing the balance check.",
      difficulty: "advanced",
      questions: [
        { id: "acc-9-q1", kind: "numeric", concepts: ["acc-linkages", "acc-non-cash"], difficulty: "advanced", context: "Depreciation rises $16 at a 25% tax rate.", prompt: "What is the change in cash?", answer: 4, unit: "$", explanation: "Net income falls $12 and the $16 non-cash expense is added back, so cash rises $4 from the tax shield." },
        { id: "acc-9-q2", kind: "choice", concepts: ["acc-working-capital"], difficulty: "advanced", prompt: "Which operating change most directly signals customers are taking longer to pay?", options: [
          { id: "a", text: "Days sales outstanding increases" },
          { id: "b", text: "Inventory turns increase", rebuttal: "Inventory turns measure how quickly inventory is sold, not how quickly customers pay." },
          { id: "c", text: "Days payable outstanding decreases", rebuttal: "Days payable measures payment timing to suppliers." },
          { id: "d", text: "Gross margin expands", rebuttal: "Margin does not isolate collection timing." },
        ], answerId: "a", explanation: "Higher days sales outstanding means receivables remain unpaid for longer, tying up cash even if reported revenue is unchanged." },
        { id: "acc-9-q3", kind: "numeric", concepts: ["acc-accrual", "acc-linkages"], difficulty: "advanced", context: "A company books $120 of revenue on credit with $45 of cash COGS. The tax rate is 20%.", prompt: "What is the immediate change in cash?", answer: -60, unit: "$", explanation: "Net income rises $60 after tax. The $120 increase in receivables is subtracted in operating cash flow, leaving negative $60 of cash." },
        { id: "acc-9-q4", kind: "multi", concepts: ["acc-balance-sheet", "acc-equity"], difficulty: "advanced", prompt: "Which transactions reduce total shareholders' equity when recorded?", options: [
          { id: "a", text: "A cash dividend" }, { id: "b", text: "A share repurchase" },
          { id: "c", text: "Issuing common shares", rebuttal: "Issuing shares increases contributed capital and total equity." },
          { id: "d", text: "Buying equipment with cash", rebuttal: "This exchanges one asset for another without changing equity." },
        ], answerIds: ["a", "b"], explanation: "Dividends reduce retained earnings and repurchases increase treasury stock, a contra-equity account. Both reduce total equity." },
        { id: "acc-9-q5", kind: "impact", concepts: ["acc-linkages", "acc-equity"], difficulty: "advanced", context: "A company issues $70 of shares and uses $30 of the proceeds to repurchase stock.", prompt: "Complete the net changes.", unit: "$", lines: [
          { id: "cash", label: "Cash", answer: 40 }, { id: "equity", label: "Total equity", answer: 40 }, { id: "ni", label: "Net income", answer: 0 },
        ], explanation: "The issuance and repurchase are financing transactions. Cash and equity both rise by the net $40, while net income is unchanged." },
        { id: "acc-9-q6", kind: "numeric", concepts: ["acc-deferred-tax"], difficulty: "advanced", context: "A company has $100 of net operating losses and expects to use only $60. The tax rate is 25%.", prompt: "What deferred tax asset is supportable before other adjustments?", answer: 15, unit: "$", explanation: "Only the $60 expected to be used supports a recognized tax benefit. At 25%, the supportable deferred tax asset is $15." },
        { id: "acc-9-q7", kind: "order", concepts: ["acc-accrual", "acc-cash-flow"], difficulty: "advanced", prompt: "Order the accounting for a customer prepayment from receipt through delivery.", steps: [
          { id: "collect", text: "Collect cash in advance and record a deferred revenue liability" }, { id: "partial", text: "Deliver part of the contracted service" }, { id: "recognize", text: "Recognize revenue for the delivered portion and reduce the liability" }, { id: "complete", text: "Finish delivery and recognize the remaining revenue" },
        ], explanation: "Cash and the liability are recorded together when the prepayment arrives. Revenue is released from the liability only as the service is actually delivered." },
        { id: "acc-9-q8", kind: "impact", concepts: ["acc-non-cash", "acc-linkages"], difficulty: "advanced", context: "A company sells equipment for $55 with a $70 book value. The tax rate is 20%.", prompt: "Complete the effects, assuming the tax benefit is realized immediately.", unit: "$", lines: [
          { id: "ni", label: "Net income", answer: -12 }, { id: "cash", label: "Cash", answer: 58 }, { id: "ppe", label: "Net PP&E", answer: -70 },
        ], explanation: "The $15 loss reduces net income by $12 after tax. Cash receives $55 of proceeds plus a $3 tax benefit, for $58. Removing $70 of PP&E leaves total assets down $12, matching equity." },
        { id: "acc-9-q9", kind: "numeric", concepts: ["acc-working-capital", "acc-linkages"], difficulty: "interview", context: "Net income is $75, depreciation is $20, receivables rise $18, inventory rises $9, and payables rise $7.", prompt: "What is cash flow from operations?", answer: 75, unit: "$", explanation: "Start with $75, add $20 of depreciation, subtract $18 and $9 for asset increases, then add $7 for the payable increase. Cash flow from operations is $75." },
        { id: "acc-9-q10", kind: "model", concepts: ["acc-linkages", "acc-deferred-tax", "acc-non-cash"], difficulty: "interview", context: "Tax depreciation exceeds book depreciation by $40 at a 25% tax rate. No other items change.", prompt: "Complete the timing-difference model.", unit: "$", sections: [
          { id: "is", title: "Income Statement", lines: [{ id: "taxexpense", label: "Book tax expense", response: "delta", answer: 0 }, { id: "ni", label: "Net income", response: "delta", answer: 0 }] },
          { id: "cfs", title: "Cash Flow Statement", lines: [{ id: "cashtax", label: "Cash taxes", response: "delta", answer: -10 }, { id: "cash", label: "Cash", response: "delta", answer: 10 }] },
          { id: "bs", title: "Balance Sheet", lines: [{ id: "dtl", label: "Deferred tax liability", response: "delta", answer: 10 }, { id: "equity", label: "Equity", response: "delta", answer: 0 }] },
        ], explanation: "Book income and book tax expense do not change. The larger tax deduction reduces cash tax by $10, increasing cash and the deferred tax liability by the same amount." },
      ],
    },
    {
      id: "acc-10",
      moduleId: "accounting",
      index: 10,
      title: "Interview Statement Models",
      summary: "Finish complete linked-statement cases and use the balance sheet as the final error check.",
      difficulty: "interview",
      questions: [
        { id: "acc-10-q1", kind: "choice", concepts: ["acc-linkages"], difficulty: "interview", prompt: "Why should a three-statement answer normally end with a balance-sheet check?", options: [
          { id: "a", text: "It confirms every income, cash, asset, liability, and equity leg reconciles" },
          { id: "b", text: "It proves the transaction created cash", rebuttal: "Many valid transactions have no cash effect." },
          { id: "c", text: "It replaces the need to calculate taxes", rebuttal: "Taxes are often the reason a statement walkthrough fails to balance." },
          { id: "d", text: "It shows whether EBITDA increased", rebuttal: "A balance check tests accounting completeness, not one earnings metric." },
        ], answerId: "a", explanation: "The balance sheet is the final reconciliation of net income, cash flow, and account movements. A mismatch exposes an omitted or incorrectly signed leg." },
        { id: "acc-10-q2", kind: "numeric", concepts: ["acc-linkages", "acc-non-cash"], difficulty: "interview", context: "Depreciation rises $28 at a 30% tax rate.", prompt: "By how much do total assets decline?", answer: 19.6, tolerance: 0.01, unit: "$", explanation: "PP&E falls $28 and cash rises $8.4 from the tax shield, so total assets decline $19.6, equal to the decline in retained earnings." },
        { id: "acc-10-q3", kind: "impact", concepts: ["acc-linkages", "acc-accrual"], difficulty: "interview", context: "A company records $50 of accrued expense at a 20% tax rate and pays it next quarter.", prompt: "Complete the effects when the expense is first recorded.", unit: "$", lines: [{ id: "ni", label: "Net income", answer: -40 }, { id: "cash", label: "Cash", answer: 10 }, { id: "accrued", label: "Accrued liabilities", answer: 50 }], explanation: "The expense reduces net income by $40. Adding the $50 liability increase in operating cash flow leaves cash up $10 from the tax benefit. Liabilities rise $50 and equity falls $40, matching the $10 asset increase." },
        { id: "acc-10-q4", kind: "order", concepts: ["acc-linkages"], difficulty: "interview", prompt: "Order the dependencies in a full statement model.", steps: [{ id: "pretax", text: "Calculate the pre-tax income effect" }, { id: "tax", text: "Apply the tax effect and derive net income" }, { id: "cash", text: "Reconcile net income to ending cash" }, { id: "balance", text: "Update both sides of the balance sheet and check equality" }], explanation: "Each step supplies an output needed by the next. Following the dependency chain prevents circular or double-counted effects." },
        { id: "acc-10-q5", kind: "numeric", concepts: ["acc-working-capital", "acc-linkages"], difficulty: "interview", context: "A company collects $65 of old receivables and pays $25 of old payables.", prompt: "What is the net change in cash?", answer: 40, unit: "$", explanation: "Collections provide $65 and settling payables uses $25. Neither item affects current net income, so cash rises by the net $40." },
        { id: "acc-10-q6", kind: "multi", concepts: ["acc-linkages"], difficulty: "interview", prompt: "Which checks help diagnose a three-statement model that does not balance?", options: [
          { id: "a", text: "Compare the gap with the after-tax income effect" }, { id: "b", text: "Confirm every non-cash charge is reversed in operating cash flow" }, { id: "c", text: "Force cash to make the balance sheet equal", rebuttal: "A cash plug hides the missing accounting leg instead of diagnosing it." }, { id: "d", text: "Confirm financing proceeds and repayments use the correct signs" },
        ], answerIds: ["a", "b", "d"], explanation: "The size of the imbalance often identifies the missing leg. Net income, non-cash adjustments, working capital, and financing signs should all be checked before any output is trusted." },
        { id: "acc-10-q7", kind: "model", concepts: ["acc-linkages", "acc-non-cash"], difficulty: "interview", context: "Depreciation increases $20 at a 25% tax rate.", prompt: "Complete all three statements.", unit: "$", sections: [
          { id: "is", title: "Income Statement", lines: [{ id: "da", label: "D&A expense", response: "delta", answer: 20 }, { id: "pretax", label: "Pre-tax income", response: "delta", answer: -20 }, { id: "ni", label: "Net income", response: "delta", answer: -15 }] },
          { id: "cfs", title: "Cash Flow Statement", lines: [{ id: "addback", label: "D&A add-back", response: "delta", answer: 20 }, { id: "cash", label: "Net change in cash", response: "delta", answer: 5 }] },
          { id: "bs", title: "Balance Sheet", lines: [{ id: "ppe", label: "Net PP&E", response: "delta", answer: -20 }, { id: "assets", label: "Total assets", response: "delta", answer: -15 }, { id: "re", label: "Retained earnings", response: "delta", answer: -15 }] },
        ], explanation: "Net income falls $15 after tax. Adding back $20 of depreciation raises cash by $5. PP&E falls $20, so total assets fall $15, equal to the reduction in retained earnings." },
        { id: "acc-10-q8", kind: "model", concepts: ["acc-linkages", "acc-working-capital"], difficulty: "interview", context: "A company purchases $40 of inventory for cash. It has not sold any of it.", prompt: "Complete the immediate statement model.", unit: "$", sections: [
          { id: "is", title: "Income Statement", lines: [{ id: "ni", label: "Net income", response: "delta", answer: 0 }] },
          { id: "cfs", title: "Cash Flow Statement", lines: [{ id: "wc", label: "Working-capital adjustment", response: "delta", answer: -40 }, { id: "cash", label: "Net change in cash", response: "delta", answer: -40 }] },
          { id: "bs", title: "Balance Sheet", lines: [{ id: "cashbs", label: "Cash", response: "delta", answer: -40 }, { id: "inventory", label: "Inventory", response: "delta", answer: 40 }, { id: "assets", label: "Total assets", response: "delta", answer: 0 }] },
        ], explanation: "The purchase capitalizes inventory, so there is no expense or net-income effect. Cash falls $40 and inventory rises $40, leaving total assets and equity unchanged." },
        { id: "acc-10-q9", kind: "model", concepts: ["acc-linkages", "acc-equity"], difficulty: "interview", context: "A company issues $100 of debt, repays $35 of old debt, and pays a $15 dividend.", prompt: "Complete the financing model.", unit: "$", sections: [
          { id: "is", title: "Income Statement", lines: [{ id: "ni", label: "Net income", response: "delta", answer: 0 }] },
          { id: "cfs", title: "Cash Flow Statement", lines: [{ id: "financing", label: "Cash from financing", response: "delta", answer: 50 }, { id: "cash", label: "Net change in cash", response: "delta", answer: 50 }] },
          { id: "bs", title: "Balance Sheet", lines: [{ id: "debt", label: "Total debt", response: "delta", answer: 65 }, { id: "re", label: "Retained earnings", response: "delta", answer: -15 }, { id: "balance", label: "Liabilities plus equity", response: "delta", answer: 50 }] },
        ], explanation: "Financing cash is $100 minus $35 minus $15, or $50. Debt rises $65 and retained earnings falls $15, so liabilities plus equity rises $50 and balances the cash increase." },
        { id: "acc-10-q10", kind: "model", concepts: ["acc-linkages", "acc-non-cash", "acc-deferred-tax"], difficulty: "interview", context: "A company writes down $80 of inventory. The charge is deductible and the tax rate is 30%.", prompt: "Complete the full write-down model.", unit: "$", sections: [
          { id: "is", title: "Income Statement", lines: [{ id: "pretax", label: "Pre-tax income", response: "delta", answer: -80 }, { id: "ni", label: "Net income", response: "delta", answer: -56 }] },
          { id: "cfs", title: "Cash Flow Statement", lines: [{ id: "addback", label: "Write-down add-back", response: "delta", answer: 80 }, { id: "cash", label: "Net change in cash", response: "delta", answer: 24 }] },
          { id: "bs", title: "Balance Sheet", lines: [{ id: "inventory", label: "Inventory", response: "delta", answer: -80 }, { id: "assets", label: "Total assets", response: "delta", answer: -56 }, { id: "re", label: "Retained earnings", response: "delta", answer: -56 }] },
        ], explanation: "The $80 charge reduces net income by $56 after tax. The non-cash add-back leaves a $24 tax benefit in cash. Inventory falls $80, cash rises $24, and both total assets and retained earnings fall $56." },
      ],
    },
  ],
};

export const accounting = completeLegacyChoiceFeedback(accountingDraft);
