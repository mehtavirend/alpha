import type { LessonDiagram } from "./lessons";

/**
 * Per-level teaching.
 *
 * The module guide sets the shared frame, but a student opening level 9 should
 * not read the same foundation paragraph they read in level 1. Each entry
 * teaches the specific mechanism that level tests, works one example with real
 * figures, and lists the steps the level's own questions reward.
 *
 * `lens` is authored for advanced and interview levels and renders as a third
 * lesson page. It names what an interviewer is actually probing and the mistake
 * that most often ends the conversation.
 */
export interface LevelLens {
  probe: string;
  trap: string;
  drill: string[];
}

export interface LevelGuide {
  focus: string;
  worked: string;
  steps: string[];
  diagram: LessonDiagram;
  lens?: LevelLens;
}

export const LEVEL_GUIDES: Record<string, LevelGuide> = {
  /* ------------------------------------------------------------ accounting */
  "acc-1": {
    focus:
      "Each statement answers a different question, and confusing them is the fastest way to lose an interviewer. The Income Statement measures performance across a period. The Balance Sheet is a photograph taken on one date. The Cash Flow Statement explains why the cash line on that photograph moved. Whenever you are asked where an item belongs, decide first whether the question is about a period or a moment.",
    worked:
      "A company sells $500 of goods that cost $300 and collects nothing yet. Revenue of $500 and cost of $300 both belong to the period, so gross profit of $200 appears on the Income Statement. Cash has not moved, so the Cash Flow Statement shows the $500 sitting in receivables instead. On the Balance Sheet, receivables rise $500, inventory falls $300, and equity rises by the $200 of profit.",
    steps: [
      "Ask whether the item measures a period or a single date.",
      "Place revenue and expenses on the Income Statement, balances on the Balance Sheet.",
      "Decide whether cash actually moved, and if it did not, name the balance that absorbed the difference.",
      "Confirm that assets still equal liabilities plus equity.",
    ],
    diagram: {
      caption: "One transaction, three different questions answered.",
      nodes: ["Period performance", "Cash movement", "Closing position"],
    },
  },
  "acc-2": {
    focus:
      "Accrual accounting decides timing. Revenue is recorded when it is earned and expense when it is incurred, which means the cash date is almost never the recognition date. Every timing gap parks itself in a balance: a receivable when you earned before collecting, deferred revenue when you collected before earning, a prepaid when you paid before consuming, and an accrual when you consumed before paying.",
    worked:
      "A customer pays $1,200 in December for twelve months of service starting in January. December revenue is zero because nothing has been delivered. Cash rises $1,200 and deferred revenue, a liability, rises $1,200. Each month the company earns $100, so revenue rises $100 and the liability falls $100, with no cash moving at all after the original payment.",
    steps: [
      "Identify the moment the good or service was actually delivered or consumed.",
      "Record the revenue or expense in that period regardless of the cash date.",
      "Name the balance sheet account that carries the timing difference.",
      "Check the direction: assets for paid or earned early, liabilities for collected or owed early.",
    ],
    diagram: {
      caption: "The gap between earning and collecting always lands in a balance.",
      nodes: ["Earned or incurred", "Timing account", "Cash settled"],
    },
  },
  "acc-3": {
    focus:
      "This level covers the three mechanics that move cash away from profit. Non-cash charges reduce earnings without spending cash. Working capital consumes or releases cash as operating balances grow and shrink. Financing entries move cash without touching the Income Statement at all. Knowing which category an item falls into tells you immediately which statements it hits.",
    worked:
      "Depreciation rises $40 at a 25% tax rate. Pre-tax income falls $40, tax falls $10, and Net Income falls $30. On the Cash Flow Statement you begin at negative $30 and add the full $40 back, leaving cash $10 higher. That $10 is exactly the tax saved. On the Balance Sheet, net PP&E falls $40, cash rises $10, and retained earnings fall $30, so both sides fall $30.",
    steps: [
      "Classify the item as non-cash, working capital, or financing.",
      "Take the after-tax hit to Net Income for anything that runs through earnings.",
      "Add back non-cash charges in full and adjust for the working capital movement.",
      "Record financing entries as cash and balance sheet changes only.",
      "Balance the sheet before you speak again.",
    ],
    diagram: {
      caption: "Three separate reasons profit and cash disagree.",
      nodes: ["Non-cash charges", "Working capital", "Financing"],
    },
  },
  "acc-4": {
    focus:
      "Judgment questions test whether you understand that accounting choices move earnings without moving cash. Capitalizing spreads a cost over future periods while expensing takes it now. Extending credit lifts reported revenue while draining cash. A write-down admits an asset is worth less than its carrying value. In every case, ask what changed economically and what only changed in presentation.",
    worked:
      "A company capitalizes $50 of software instead of expensing it, then amortizes it over five years. This year the Income Statement carries $10 of amortization rather than $50 of expense, so pre-tax income is $40 higher. Cash is identical under both treatments because the $50 was spent either way. Only the timing of the charge, and therefore the tax paid this year, has changed.",
    steps: [
      "Separate the economic event from the accounting treatment.",
      "Ask whether cash moved, and by how much, before discussing earnings.",
      "Trace the earnings effect across periods rather than only the current one.",
      "Say plainly which choice flatters near-term profit and why.",
    ],
    diagram: {
      caption: "The same cash outflow, two very different earnings profiles.",
      nodes: ["Cash spent", "Capitalize or expense", "Reported earnings"],
    },
  },
  "acc-5": {
    focus:
      "Linkage questions are sequencing exercises. The reason candidates get lost is that they jump to the Balance Sheet before finishing the Income Statement. Net Income is the hinge: it sets retained earnings and it opens the Cash Flow Statement. Work in order and the balance check becomes a confirmation rather than a hope.",
    worked:
      "A company sells equipment with a $100 book value for $120. The $20 gain lifts pre-tax income, but the full $120 of proceeds is an investing inflow. On the Cash Flow Statement the $20 gain is removed from operating cash so it is not counted twice, and $120 appears in investing. On the Balance Sheet, PP&E falls $100, cash rises $120, and equity rises by the after-tax gain.",
    steps: [
      "Calculate the pre-tax then after-tax Income Statement effect.",
      "Open the Cash Flow Statement with Net Income and reverse anything non-operating or non-cash.",
      "Place investing and financing flows in their own sections.",
      "Carry ending cash to the Balance Sheet and update every other account touched.",
      "Prove that assets equal liabilities plus equity.",
    ],
    diagram: {
      caption: "Net Income is the hinge every linkage question turns on.",
      nodes: ["After-tax effect", "Cash reconciliation", "Balance check"],
    },
    lens: {
      probe:
        "The interviewer is watching whether you keep the sequence under pressure. They want to hear the after-tax number, then the cash reconciliation, then the balance check, spoken in that order without prompting.",
      trap:
        "Counting the same item twice. A gain on sale flows through Net Income and then appears again inside investing proceeds unless you explicitly remove it from operating cash flow.",
      drill: [
        "State the tax rate you are using before you calculate anything.",
        "Say the words 'add back' or 'remove' whenever an item is non-cash or non-operating.",
        "Finish with the balance check out loud, even when nobody asks for it.",
      ],
    },
  },
  "acc-6": {
    focus:
      "This is the format interviewers use most: one transaction, all three statements, after tax. The discipline is to give the same four numbers every time. The pre-tax charge, the after-tax effect on Net Income, the net change in cash, and the proof that the Balance Sheet still balances. Candidates who answer in that shape sound trained rather than lucky.",
    worked:
      "Inventory is written down $100 at a 25% tax rate. Pre-tax income falls $100 and Net Income falls $75. The write-down is non-cash, so adding the full $100 back leaves cash $25 higher, which is the tax saved. Inventory falls $100 and cash rises $25, so assets fall $75, matching the $75 fall in retained earnings.",
    steps: [
      "Name the pre-tax charge.",
      "Apply the tax rate and state the change in Net Income.",
      "Add back the non-cash portion and state the net change in cash.",
      "List each Balance Sheet account that moved.",
      "Confirm both sides moved by the same amount.",
    ],
    diagram: {
      caption: "The four numbers every three-statement answer must contain.",
      nodes: ["Pre-tax charge", "After-tax income", "Cash and balance"],
    },
    lens: {
      probe:
        "Whether you can produce a complete answer without being walked through it. The interviewer is timing how long it takes you to reach the balance check.",
      trap:
        "Forgetting that the cash benefit of any non-cash charge is only the tax shield. If the charge is not deductible, cash does not move at all.",
      drill: [
        "Rehearse the four-number shape until it is automatic.",
        "Ask whether the charge is tax deductible before claiming a cash benefit.",
        "Keep the tax rate visible in your working so the interviewer can follow.",
      ],
    },
  },
  "acc-7": {
    focus:
      "Stock compensation and deferred taxes separate prepared candidates from the rest. Stock comp reduces earnings but adds to paid-in capital, so equity moves twice. Deferred taxes arise when the books and the tax return recognize the same item in different periods, which means one of them is temporarily paying less than the other.",
    worked:
      "A company records $100 of stock compensation at a 30% tax rate. Net Income falls $70. The charge is non-cash, so adding $100 back leaves cash $30 higher. Equity is the interesting part: retained earnings fall $70 while additional paid-in capital rises $100, a net increase of $30 that matches the cash increase exactly.",
    steps: [
      "Take the after-tax earnings hit first.",
      "Add the non-cash charge back in full.",
      "Ask which equity or balance account absorbs the other side of the entry.",
      "For tax questions, state which set of books is paying less today and which pays more later.",
    ],
    diagram: {
      caption: "Stock compensation moves equity in two directions at once.",
      nodes: ["Retained earnings down", "Paid-in capital up", "Net equity up"],
    },
    lens: {
      probe:
        "Whether you can defend stock compensation as a real cost. Interviewers often ask whether it should be added back in free cash flow, and they are testing judgment rather than mechanics.",
      trap:
        "Forgetting the paid-in capital leg. Candidates reduce retained earnings, ignore the credit to equity, and then cannot make the balance sheet balance.",
      drill: [
        "Say out loud that the company paid employees in ownership rather than cash.",
        "For deferred taxes, name the temporary difference and the period it reverses.",
        "Check equity twice whenever share-based compensation appears.",
      ],
    },
  },
  "acc-8": {
    focus:
      "Rapid-fire drills reward a fixed method, not speed. Each question gives you a transaction and expects the three-statement walk in under a minute. The way to go faster is to remove decisions: always start pre-tax, always tax it, always ask whether cash moved, always balance. Speed comes from the routine, not from skipping steps.",
    worked:
      "A customer prepays $200 for a service to be delivered next year. Nothing is earned, so Net Income is unchanged. Cash rises $200 and deferred revenue rises $200. Assets and liabilities both rise $200 and equity does not move, so the sheet balances with no Income Statement effect at all. Recognizing that a transaction misses the Income Statement entirely is itself a scoring answer.",
    steps: [
      "Decide immediately whether the Income Statement is involved at all.",
      "If it is, run pre-tax to after-tax without pausing.",
      "State the cash movement and its section.",
      "Name the two or three balances that moved and confirm the balance.",
    ],
    diagram: {
      caption: "Not every transaction touches earnings.",
      nodes: ["Earnings effect?", "Cash effect", "Balance effect"],
    },
    lens: {
      probe:
        "Consistency across several questions in a row. One clean answer can be luck, and four in the same shape cannot.",
      trap:
        "Assuming every transaction hits the Income Statement. Prepayments, debt raises, and share issuances do not, and saying so quickly signals real understanding.",
      drill: [
        "Answer the earnings question first, even when the answer is zero.",
        "Do not slow down to reconsider the method mid-question.",
        "Keep every answer to the same four beats.",
      ],
    },
  },
  "acc-9": {
    focus:
      "Complex linkages combine financing, operating, tax, and non-cash effects in a single transaction. The difficulty is not any one leg, it is holding several at once. Break the transaction into its component entries, run each through the standard sequence, then sum them before you balance.",
    worked:
      "A company buys a $100 asset funded entirely with debt at 10%, depreciated over ten years, with a 25% tax rate. Year one carries $10 of depreciation and $10 of interest, so pre-tax income falls $20 and Net Income falls $15. Operating cash flow is negative $15 plus $10 of depreciation, or negative $5. Investing is negative $100 and financing is positive $100, so cash falls $5, which is the after-tax interest.",
    steps: [
      "Split the transaction into its separate entries.",
      "Run each entry through the pre-tax, after-tax, cash, balance sequence.",
      "Combine the effects before touching the Balance Sheet.",
      "Watch for financing and investing flows that offset each other.",
      "Balance once at the end rather than after each leg.",
    ],
    diagram: {
      caption: "Offsetting flows can hide the real cash cost.",
      nodes: ["Purchase and funding", "Operating drag", "Net cash effect"],
    },
    lens: {
      probe:
        "Whether you can hold several moving parts without dropping one. The interviewer will add a leg mid-answer to see whether the structure survives.",
      trap:
        "Netting the debt raise against the asset purchase and forgetting that the ongoing interest and depreciation are what actually change value.",
      drill: [
        "Say which legs offset and which persist into future periods.",
        "Keep investing and financing separate even when they cancel.",
        "Name the residual cash effect and explain what it represents.",
      ],
    },
  },
  "acc-10": {
    focus:
      "The closing level asks for complete cases. You are given a scenario and expected to produce the full set of linked outputs rather than a single figure. The Balance Sheet is no longer the last step, it is the error check: if it fails, one of the earlier numbers is wrong and you should say so before the interviewer does.",
    worked:
      "Depreciation rises $28 at a 30% tax rate. Pre-tax income falls $28, tax falls $8.4, and Net Income falls $19.6. Adding the $28 back leaves cash $8.4 higher. Net PP&E falls $28 and cash rises $8.4, so total assets fall $19.6, exactly matching retained earnings. The balance check confirms every intermediate number in one move.",
    steps: [
      "Produce every requested line rather than the headline number.",
      "Keep signs consistent so the grouped answer reads as one model.",
      "Use the balance check to validate the earlier lines.",
      "If the sheet does not balance, name the likely broken step immediately.",
    ],
    diagram: {
      caption: "The balance check validates every number that came before it.",
      nodes: ["Income effect", "Cash effect", "Balance proof"],
    },
    lens: {
      probe:
        "Whether you can finish a case without supervision, and whether you notice your own errors before they are pointed out.",
      trap:
        "Reporting a balanced sheet that only balances because an error was plugged. Interviewers ask you to show the arithmetic precisely to catch this.",
      drill: [
        "State the balance check as a number, not as a claim.",
        "If two sides disagree, name the size of the gap and what it points to.",
        "Treat an imbalance equal to the after-tax charge as a missing retained earnings entry.",
      ],
    },
  },

  /* ------------------------------------------------------------- valuation */
  "val-b1": {
    focus:
      "Every valuation question begins with a question about ownership. Enterprise Value is the value of the operating business to everyone who funded it. Equity Value is what is left for common shareholders once lenders and other senior claims are settled. Adjustments are added or subtracted because of who holds the claim, not because a formula says so.",
    worked:
      "A company trades at $22 with 45 million diluted shares, so equity value is $990 million. Adding $260 million of debt and subtracting $70 million of cash gives an enterprise value of $1,180 million. Running it backwards from enterprise value, you subtract debt and add cash to return to the same $990 million.",
    steps: [
      "State which value the question gives you and which it wants.",
      "Add claims that rank ahead of common equity.",
      "Subtract non-operating assets that a buyer effectively receives back.",
      "Sanity check the direction by asking who owns each item.",
    ],
    diagram: {
      caption: "Claims and non-operating assets sit between the two values.",
      nodes: ["Equity value", "Debt and cash", "Enterprise value"],
    },
  },
  "val-b2": {
    focus:
      "Diluted share count decides value per share, and it is where careless answers lose money. Options and awards that are in the money will convert, so they belong in the count. The treasury stock method assumes the proceeds from exercise are used to buy back shares, which softens but does not eliminate the dilution.",
    worked:
      "A company has 100 million basic shares and 8 million options struck at $20 while the stock trades at $40. Exercise raises $160 million, which buys back 4 million shares at the market price. Net new shares are 8 million less 4 million, or 4 million, so diluted shares are 104 million rather than 108 million.",
    steps: [
      "Include only instruments that are in the money.",
      "Calculate the proceeds the company would receive on exercise.",
      "Divide those proceeds by the current share price to find shares repurchased.",
      "Add the net new shares to the basic count.",
    ],
    diagram: {
      caption: "Exercise proceeds buy back part of the dilution.",
      nodes: ["Options in the money", "Treasury repurchase", "Net new shares"],
    },
  },
  "val-b3": {
    focus:
      "A multiple is only as good as the earnings underneath it. Normalizing means removing what will not repeat and adding back what was understated, so the figure represents ongoing performance. The judgment is deciding which adjustments are genuinely non-recurring and which are a management team dressing up a bad year.",
    worked:
      "Reported EBITDA is $72 million including a $5 million one-time remediation cost and $3 million of owner compensation above market. Adding back the remediation and the excess compensation gives $80 million of normalized EBITDA. A restructuring charge appearing for the fourth consecutive year would not qualify, because a recurring cost is simply a cost.",
    steps: [
      "List every adjustment management proposes.",
      "Ask whether each item will plausibly recur.",
      "Add back genuine one-time costs and remove one-time gains.",
      "Adjust for below-market or above-market related-party items.",
    ],
    diagram: {
      caption: "Normalization separates the run rate from the noise.",
      nodes: ["Reported EBITDA", "Recurring test", "Normalized EBITDA"],
    },
  },
  "val-b4": {
    focus:
      "A multiple pairs a value with the earnings available to the same investors. Enterprise Value pairs with EBITDA, EBIT, or revenue because those are pre-interest. Equity Value pairs with Net Income or EPS because those are post-interest. Mixing the two produces a number that means nothing, and interviewers test it constantly.",
    worked:
      "A company has enterprise value of $500 million and EBITDA of $50 million, so it trades at 10.0x. If net debt is $100 million, equity value is $400 million, and with net income of $30 million the P/E is 13.3x. The two multiples describe the same company from two different seats in the capital structure.",
    steps: [
      "Identify whether the numerator is enterprise or equity value.",
      "Choose a denominator available to the same claimants.",
      "Calculate the multiple and state what it prices.",
      "Cross check the implied multiple from the other seat.",
    ],
    diagram: {
      caption: "The numerator and denominator must serve the same investors.",
      nodes: ["Who owns the value", "Matching metric", "Interpretable multiple"],
    },
  },
  "val-b5": {
    focus:
      "Trading comparables price a company against what the public market pays for similar businesses today. The work is in peer selection and in the bridge from a chosen multiple back to a share price. A tight peer set with a defensible median beats a long list assembled by industry code.",
    worked:
      "The peer median is 10.5x forward EBITDA and the target earns $80 million, implying an enterprise value of $840 million. Subtracting $200 million of net debt gives $640 million of equity value, and across 40 million diluted shares that is $16.00 per share.",
    steps: [
      "Select peers on business model, size, growth, and margin rather than sector label.",
      "Calculate the range and choose a defensible point within it.",
      "Apply the multiple to the matching target metric.",
      "Bridge to equity value and divide by diluted shares.",
    ],
    diagram: {
      caption: "From peer evidence to an implied share price.",
      nodes: ["Peer multiple", "Enterprise value", "Price per share"],
    },
  },
  "val-b6": {
    focus:
      "Precedent transactions price control. They run higher than trading comparables because a buyer pays a premium for the right to direct the business and often for synergies. The analytical task is separating what the target was worth standalone from what a particular buyer was willing to pay.",
    worked:
      "The precedent median is 11.0x trailing EBITDA and the target earns $70 million, implying $770 million of enterprise value. If trading comparables imply 9.0x, or $630 million, the $140 million difference is the control and synergy premium embedded in the transaction evidence.",
    steps: [
      "Screen transactions on date, size, and deal rationale.",
      "Note whether each deal was competitive or negotiated.",
      "Separate standalone value from the premium paid.",
      "State whether the synergies in those deals apply to your buyer.",
    ],
    diagram: {
      caption: "Transaction evidence carries a control premium that trading evidence does not.",
      nodes: ["Standalone value", "Control premium", "Transaction value"],
    },
    lens: {
      probe:
        "Whether you understand why precedents sit above comparables, and whether you can say when that premium is not transferable.",
      trap:
        "Applying a precedent multiple struck in a competitive auction at a market peak to a bilateral deal in a weak market, without adjusting or flagging it.",
      drill: [
        "Say when the transactions occurred and what the market was doing.",
        "Separate the premium into control and synergy components.",
        "Explain which buyer could realistically pay the same price today.",
      ],
    },
  },
  "val-b7": {
    focus:
      "A football field is a recommendation, not a chart. Each method produces a range and the ranges overlap imperfectly. Your job is to explain why the methods disagree, weight them by reliability for this specific business, and land on a defensible conclusion rather than an average.",
    worked:
      "Trading comparables imply $600 to $700 million, precedents imply $750 to $900 million, and the discounted cash flow implies $650 to $820 million. The overlap sits around $700 to $800 million. For a control sale you would weight precedents more heavily, while for a minority stake the trading range carries more weight.",
    steps: [
      "Lay out each method's range and the assumption driving it.",
      "Explain why they differ rather than averaging them.",
      "Weight by reliability for this company and this transaction type.",
      "State a conclusion and the assumption most likely to change it.",
    ],
    diagram: {
      caption: "Overlapping evidence narrows to a defensible conclusion.",
      nodes: ["Method ranges", "Weighting", "Recommendation"],
    },
    lens: {
      probe:
        "Whether you can commit to a number and defend it. Interviewers push back specifically to see whether the conclusion survives challenge.",
      trap:
        "Averaging the midpoints of every method and presenting the result as analysis. It hides the disagreement instead of explaining it.",
      drill: [
        "Name the method you trust most and why, before giving the range.",
        "Identify the single assumption that would move your answer most.",
        "Hold your conclusion under one round of pushback, then adjust only for a real argument.",
      ],
    },
  },
  "val-b8": {
    focus:
      "Some sectors break the standard toolkit. Banks are valued on equity metrics because debt is raw material rather than financing. Real estate uses funds from operations because depreciation misstates economics. Unprofitable software is valued on revenue and retention because earnings do not exist yet. Each exception has a reason, and knowing the reason is the answer.",
    worked:
      "For a bank, enterprise value is not meaningful because deposits and borrowings are operating inputs. You value the equity directly using price to book and price to earnings, and you check the return on equity against the cost of equity to judge whether a premium to book is justified.",
    steps: [
      "Ask whether debt is financing or raw material for this business.",
      "Choose equity metrics when the capital structure is part of operations.",
      "Adjust for non-cash charges that misstate economics, such as property depreciation.",
      "For pre-profit companies, value revenue quality rather than absent earnings.",
    ],
    diagram: {
      caption: "The metric follows the business model.",
      nodes: ["Business model", "Appropriate metric", "Valuation approach"],
    },
    lens: {
      probe:
        "Whether you can explain why the standard approach fails, rather than reciting that banks use price to book.",
      trap:
        "Quoting an enterprise value multiple for a financial institution. It signals that the toolkit was memorized without understanding.",
      drill: [
        "State what role debt plays in the business before choosing a metric.",
        "Name the specific distortion the standard metric would create.",
        "Give the metric you would use and what a fair level looks like.",
      ],
    },
  },
  "val-b9": {
    focus:
      "Synthesis questions chain several steps and then apply pressure. You may be asked to normalize earnings, apply a multiple, bridge to equity, and then defend the result against a follow-up. The scoring is in the transitions, because each step feeds the next and one wrong hand-off invalidates everything after it.",
    worked:
      "Normalized EBITDA is $80 million and the chosen multiple is 9.5x, giving $760 million of enterprise value. Debt of $240 million and cash of $40 million produce $560 million of equity value. Across 35 million diluted shares that is $16.00 per share. If the interviewer then raises the multiple to 10.5x, the answer moves to $18.29 without redoing the bridge.",
    steps: [
      "Normalize the metric before applying any multiple.",
      "Apply the multiple and state the resulting enterprise value.",
      "Run the bridge to equity value in full.",
      "Divide by diluted shares, not basic.",
      "Keep the chain intact so a changed assumption only moves one step.",
    ],
    diagram: {
      caption: "Each step feeds the next, so the hand-offs are what get graded.",
      nodes: ["Normalized metric", "Enterprise value", "Value per share"],
    },
    lens: {
      probe:
        "Whether your chain survives a changed assumption. The follow-up almost always alters one input to see whether you rebuild from scratch or adjust cleanly.",
      trap:
        "Using basic shares at the final step after doing the rest of the work correctly. It is the single most common late-stage error.",
      drill: [
        "Keep each intermediate figure stated so you can re-enter the chain anywhere.",
        "Use diluted shares every time, and say the word diluted.",
        "When an input changes, name which step it touches before recalculating.",
      ],
    },
  },
  "val-b10": {
    focus:
      "The closing level is a full case delivered as grouped outputs. You are given a company and asked for normalized earnings, a multiple-based range, a bridge, and a per-share conclusion together. Consistency across the group matters as much as any individual figure, because the grader is checking that the pieces describe one company.",
    worked:
      "Reported EBITDA of $95 million normalizes to $100 million after removing a one-time charge. At 9.0x that is $900 million of enterprise value. Net debt of $260 million leaves $640 million of equity value, and across 40 million diluted shares the conclusion is $16.00 per share. Every figure in the group traces back to the same normalized starting point.",
    steps: [
      "Normalize first and use that figure everywhere.",
      "Apply the multiple range rather than a single point.",
      "Bridge consistently to equity value.",
      "Express the conclusion per diluted share.",
      "Check that no output in the group contradicts another.",
    ],
    diagram: {
      caption: "One normalized starting point feeds every output in the group.",
      nodes: ["Normalized earnings", "Value range", "Per-share conclusion"],
    },
    lens: {
      probe:
        "Whether the outputs are internally consistent. Interviewers scan grouped answers for a figure that could not coexist with the others.",
      trap:
        "Normalizing EBITDA for the multiple but using reported EBITDA elsewhere in the same case, so the group quietly describes two different companies.",
      drill: [
        "Write the normalized figure down once and refer back to it.",
        "Re-derive one output from another as a self check.",
        "State the range before the point estimate.",
      ],
    },
  },
  /* ------------------------------------------------------------------- dcf */
  "dcf-1": {
    focus:
      "A discounted cash flow values a business by the cash it will produce, discounted for risk and time. The architecture matters more than the arithmetic: unlevered cash flow is discounted at WACC and produces enterprise value, while levered cash flow is discounted at the cost of equity and produces equity value directly. Mixing the two is the error that ends DCF questions early.",
    worked:
      "Unlevered free cash flow excludes interest, so it belongs to lenders and shareholders together. Discounting it at WACC, the blended cost of both, gives enterprise value. If you instead discounted cash flow after interest at WACC, you would be charging the business for debt twice, once in the cash flow and again in the rate.",
    steps: [
      "Decide whose cash flow you are valuing before anything else.",
      "Match unlevered cash flow with WACC and levered cash flow with cost of equity.",
      "Forecast the explicit period, then value the period beyond it.",
      "Discount both pieces and sum them into enterprise value.",
    ],
    diagram: {
      caption: "The cash flow and the discount rate must serve the same investors.",
      nodes: ["Cash flow definition", "Matching discount rate", "Value produced"],
    },
  },
  "dcf-2": {
    focus:
      "Free cash flow is operating profit converted into cash the business can actually distribute. Start at EBIT, tax it as if the company had no debt, add back non-cash charges, then subtract the reinvestment the business requires. Capital expenditure and working capital are investments, not expenses, which is why they sit below the tax line.",
    worked:
      "EBITDA is $260, D&A is $45, tax is 25%, capex is $70, and working capital rises $18. EBIT is $215 and tax-effected EBIT is $161.25. Adding back $45 of D&A gives $206.25, then subtracting $70 of capex and $18 of working capital leaves $118.25 of unlevered free cash flow.",
    steps: [
      "Start from EBIT, not EBITDA, so depreciation shields tax correctly.",
      "Apply the unlevered tax rate.",
      "Add back non-cash charges in full.",
      "Subtract capital expenditure and the increase in working capital.",
    ],
    diagram: {
      caption: "Tax is applied before non-cash charges are added back.",
      nodes: ["EBIT", "Tax-effected EBIT", "Free cash flow"],
    },
  },
  "dcf-3": {
    focus:
      "A forecast is a set of drivers, not a growth rate. Revenue should build from volume and price or from customers and spend per customer. Margins should move for a stated reason. The terminal year matters most because it seeds the perpetuity, so it must represent a sustainable state rather than the best year in the plan.",
    worked:
      "If revenue grows 12%, 10%, 8%, 6%, then 4%, the fade toward a long-run rate is doing real work. A terminal year growing at 4% with margins at a defensible steady level can be capitalized. A terminal year still growing at 12% cannot, because it assumes the company outgrows the economy forever.",
    steps: [
      "Build revenue from drivers you can name.",
      "Move margins only for a stated operating reason.",
      "Fade growth toward a sustainable long-run rate.",
      "Check that terminal-year reinvestment supports terminal-year growth.",
    ],
    diagram: {
      caption: "The forecast must arrive somewhere that can be capitalized.",
      nodes: ["Drivers", "Fade period", "Sustainable terminal year"],
    },
  },
  "dcf-4": {
    focus:
      "WACC is the blended return the providers of capital require. Weights are market values, not book values, because that is what investors could sell for today. The cost of debt is taken after tax because interest is deductible, while the cost of equity comes from CAPM and carries no such shield.",
    worked:
      "With $600 of equity at 12%, $350 of debt at 7%, and $50 of preferred at 9%, total capital is $1,000. The equity contributes 0.60 times 12%, the debt contributes 0.35 times 7% times 0.75 after a 25% tax rate, and the preferred contributes 0.05 times 9%. The sum is 7.2% plus 1.8375% plus 0.45%, or roughly 9.5%.",
    steps: [
      "Use market-value weights for every source of capital.",
      "Tax-effect the cost of debt and only the cost of debt.",
      "Include preferred stock at its own required return.",
      "Confirm the weights sum to one before multiplying.",
    ],
    diagram: {
      caption: "Each source contributes its cost at its market weight.",
      nodes: ["Market weights", "After-tax costs", "Blended WACC"],
    },
  },
  "dcf-5": {
    focus:
      "Beta measures how a business moves with the market, but observed beta also reflects the leverage of the company you observed it in. Unlevering strips the financing effect out to isolate business risk, and relevering applies your target structure. Without that round trip you import someone else's balance sheet into your valuation.",
    worked:
      "A peer has a levered beta of 1.4 with debt to equity of 0.5 and a 25% tax rate. Unlevered beta is 1.4 divided by one plus 0.75 times 0.5, or 1.4 divided by 1.375, which is 1.018. Relevering at a target debt to equity of 0.25 gives 1.018 times one plus 0.75 times 0.25, or about 1.21.",
    steps: [
      "Collect levered betas and each peer's capital structure.",
      "Unlever each beta using its own leverage and tax rate.",
      "Take a median or mean of the unlevered betas.",
      "Relever at your target structure before using CAPM.",
    ],
    diagram: {
      caption: "Strip out the peer's leverage before applying your own.",
      nodes: ["Levered peer beta", "Unlevered business risk", "Relevered target beta"],
    },
    lens: {
      probe:
        "Whether you know why the round trip exists. Interviewers ask what beta measures and then whether a company can change it by refinancing.",
      trap:
        "Using a peer's levered beta directly because it was easy to find. It silently assumes your company carries the peer's leverage.",
      drill: [
        "Say that observed beta contains financing risk before you unlever.",
        "Use each peer's own leverage when unlevering, not an average.",
        "State the target structure you relever into and why it is realistic.",
      ],
    },
  },
  "dcf-6": {
    focus:
      "Terminal value usually carries most of the answer, so it deserves the most scrutiny. The perpetuity growth method capitalizes a sustainable cash flow at the spread between the discount rate and growth. The exit multiple method applies a market multiple to a terminal metric. The two should be reconciled: each implies the other.",
    worked:
      "Terminal year cash flow is $130 at 2.0% growth and a 10% discount rate. Terminal value is 130 times 1.02 divided by 0.08, or $1,657.5. If a comparable exit multiple would instead imply $2,000, the difference tells you the growth assumption embedded in that multiple is higher than 2.0%, and you should say which you find more defensible.",
    steps: [
      "Confirm the terminal year is sustainable before capitalizing it.",
      "Apply the perpetuity formula with growth below long-run economic growth.",
      "Cross check with an exit multiple on a terminal metric.",
      "Reconcile the two and state which you rely on.",
    ],
    diagram: {
      caption: "Each terminal method implies the other.",
      nodes: ["Sustainable cash flow", "Perpetuity or multiple", "Cross check"],
    },
    lens: {
      probe:
        "Whether you can state the implied growth inside an exit multiple, or the implied multiple inside a growth rate. That reconciliation is the level's whole point.",
      trap:
        "Setting perpetuity growth near or above the discount rate, or above long-run GDP growth, which produces a value that is arithmetically large and economically meaningless.",
      drill: [
        "Quote terminal value as a percentage of enterprise value without being asked.",
        "Keep perpetuity growth in a defensible band and say why.",
        "Convert between the two methods to test your own assumption.",
      ],
    },
  },
  "dcf-7": {
    focus:
      "Discounting conventions decide where each cash flow sits in time. Year-end discounting assumes money arrives on the final day of the period. The mid-year convention assumes it arrives evenly through the year, which shortens the effective horizon and raises value. A stub period handles the partial year between today and the next year end.",
    worked:
      "A cash flow of $100 discounted one full year at 10% is worth $90.91. Under the mid-year convention the same flow is discounted at 0.5 years, giving $95.35. Nothing about the business changed, only the assumed timing, which is why the convention must be stated rather than assumed.",
    steps: [
      "State the convention before discounting anything.",
      "Use half-period exponents for mid-year treatment.",
      "Handle any stub period as a fraction of the first year.",
      "Apply the same convention to terminal value as to the forecast.",
    ],
    diagram: {
      caption: "The convention changes the exponent, not the cash flow.",
      nodes: ["Cash flow timing", "Discount exponent", "Present value"],
    },
    lens: {
      probe:
        "Whether you apply the convention consistently. A common test is whether you also shift the terminal value discount period.",
      trap:
        "Using mid-year discounting on the forecast but full-year discounting on terminal value, which quietly misprices the largest component.",
      drill: [
        "Announce the convention as your first sentence.",
        "Apply the same offset to terminal value.",
        "Quantify roughly how much the convention adds, usually a few percent.",
      ],
    },
  },
  "dcf-8": {
    focus:
      "The bridge converts enterprise value into a share price. Add non-operating assets the buyer receives, subtract every claim ranking ahead of common equity, then divide by diluted shares. Each item is added or subtracted because of ownership, and saying that reason aloud is what distinguishes a trained answer.",
    worked:
      "Enterprise value is $2,400. Add $150 of cash and $40 of investments, then subtract $600 of debt, $80 of lease liabilities, and $70 of noncontrolling interest. Common equity value is $1,840. Across 92 million diluted shares that is $20.00 per share.",
    steps: [
      "Add non-operating assets not already in the cash flow.",
      "Subtract debt, leases, preferred stock, and noncontrolling interest.",
      "Reach common equity value.",
      "Divide by fully diluted shares.",
    ],
    diagram: {
      caption: "Ownership decides the sign of every bridge item.",
      nodes: ["Enterprise value", "Claims and assets", "Value per share"],
    },
    lens: {
      probe:
        "Whether you can justify each line by who owns it, particularly noncontrolling interest and leases.",
      trap:
        "Forgetting noncontrolling interest when the cash flow being valued consolidates a subsidiary the company does not fully own.",
      drill: [
        "For each item, say whether it is an asset you receive or a claim you assume.",
        "Check whether consolidated cash flow requires a minority interest deduction.",
        "Always finish per diluted share.",
      ],
    },
  },
  "dcf-9": {
    focus:
      "Sensitivity tests how fragile the answer is, and special situations test whether the method still applies. A grid across the discount rate and the terminal assumption shows the two levers that move value most. Private and cyclical businesses need adjustments before any of that, because the inputs themselves are unreliable.",
    worked:
      "With terminal cash flow of $130 and 2.0% growth, terminal value is $2,210 at an 8% discount rate and $1,657.5 at 10%. A two-point move removes $552.5, a quarter of the value. Presenting that range is more honest than a single point, and it tells the reader which assumption to argue about.",
    steps: [
      "Put the discount rate and terminal assumption on the axes.",
      "Report the range rather than the midpoint.",
      "For private companies, add size and marketability adjustments to the discount rate.",
      "For cyclical companies, normalize the terminal year across the cycle.",
    ],
    diagram: {
      caption: "The grid shows which assumption the conclusion depends on.",
      nodes: ["Discount rate", "Terminal assumption", "Value range"],
    },
    lens: {
      probe:
        "Whether you volunteer the range and name the assumption that matters most, instead of defending a single number.",
      trap:
        "Capitalizing a peak or trough year for a cyclical business, which embeds one point in the cycle into perpetuity.",
      drill: [
        "Give the range before the point estimate.",
        "Name the input that moves the answer most and by how much.",
        "For private companies, say which premium you added and why.",
      ],
    },
  },
  "dcf-10": {
    focus:
      "The closing level runs the whole valuation end to end. Cash flow build, discount rate, terminal value, discounting, bridge, and share price, delivered as one connected case. The grader is checking that every figure descends from the one before it and that you can state the terminal share of value without being asked.",
    worked:
      "Cash flows of $150, $165, and $180 discount at 10% to $408. Terminal value of $2,460 discounts to $1,848.2, so enterprise value is $2,256.2 and the terminal period is 81.9% of it. After a bridge of plus $140 cash and minus $740 of claims, equity value is $1,656, or $18.00 across 92 million diluted shares.",
    steps: [
      "Build cash flow, then rate, then terminal value, in that order.",
      "Discount both components with the same convention.",
      "State the terminal share of enterprise value.",
      "Bridge to equity and finish per diluted share.",
      "Sensitize the two assumptions that matter most.",
    ],
    diagram: {
      caption: "One connected chain from cash flow to share price.",
      nodes: ["Cash flow and rate", "Enterprise value", "Value per share"],
    },
    lens: {
      probe:
        "Whether you can run the full case unaided and re-enter it cleanly when an assumption is changed mid-answer.",
      trap:
        "Rebuilding from scratch when the interviewer changes WACC. A prepared candidate identifies the affected step and adjusts only that.",
      drill: [
        "Keep every intermediate figure available to quote.",
        "Say the terminal share out loud as a credibility signal.",
        "When an input changes, name the step it touches before recalculating.",
      ],
    },
  },

  /* -------------------------------------------------------------------- ma */
  "ma-1": {
    focus:
      "Acquisitions happen for reasons that can be named. Scale lowers unit cost, adjacency buys capability faster than building it, and consolidation removes duplicate cost. The strategic rationale determines which synergies are credible, which determines what a buyer can pay without destroying value.",
    worked:
      "A buyer paying a 30% premium needs the target to be worth 30% more inside its business than outside it. That extra value comes from cost synergies, revenue synergies, or tax structure. If none of those are credible, the premium is a transfer from the buyer's shareholders to the target's.",
    steps: [
      "State the strategic rationale in one sentence.",
      "Identify which synergies that rationale makes credible.",
      "Ask whether the premium is justified by those synergies.",
      "Separate value created from value transferred.",
    ],
    diagram: {
      caption: "The rationale determines which synergies are believable.",
      nodes: ["Deal rationale", "Credible synergies", "Justifiable premium"],
    },
  },
  "ma-2": {
    focus:
      "Purchase price has two forms and they are not interchangeable. Equity purchase price is what target shareholders receive. Transaction enterprise value adds assumed debt and subtracts acquired cash, and it is the figure that belongs in a purchase multiple because it matches the target's operating earnings.",
    worked:
      "A buyer offers $30 per share for 60 million diluted shares, or $1,800 million of equity purchase price. The target carries $400 million of debt and $100 million of cash, so transaction enterprise value is $2,100 million. Against $200 million of EBITDA the deal prices at 10.5x, using enterprise value rather than the equity cheque.",
    steps: [
      "Multiply offer price by fully diluted shares for equity purchase price.",
      "Add assumed debt and subtract acquired cash.",
      "Use enterprise value for any operating multiple.",
      "Express the premium against the undisturbed share price.",
    ],
    diagram: {
      caption: "The multiple uses enterprise value, not the equity cheque.",
      nodes: ["Offer per share", "Equity purchase price", "Transaction enterprise value"],
    },
  },
  "ma-3": {
    focus:
      "Consideration decides who bears risk and what the deal costs. Cash spends balance sheet capacity or forgone interest. Debt adds after-tax interest expense. Stock issues shares and dilutes ownership, and it hands part of the integration risk to target shareholders. The cheapest form on paper is rarely the cheapest in practice.",
    worked:
      "Funding $720 million with cash earning 3% pre-tax costs $21.6 million of forgone interest, or $16.2 million after a 25% tax rate. Funding it with debt at 6% costs $43.2 million pre-tax, or $32.4 million after tax. Funding it with stock at $45 issues 16 million shares, which dilutes every existing holder instead.",
    steps: [
      "Price the after-tax cost of each funding form.",
      "For stock, calculate shares issued at the buyer's price.",
      "Compare the earnings cost against the earnings acquired.",
      "Note who carries the risk under each structure.",
    ],
    diagram: {
      caption: "Every funding form has a different earnings cost.",
      nodes: ["Cash forgone interest", "Debt after-tax interest", "Stock dilution"],
    },
  },
  "ma-4": {
    focus:
      "Accretion and dilution asks one question: does pro forma EPS rise or fall. Combine the two net income figures, adjust for the after-tax cost of financing, then divide by the new share count. The result is arithmetic, but the interpretation is judgment, because accretion is not the same as value creation.",
    worked:
      "Buyer net income is $300 million on 100 million shares, so EPS is $3.00. The target adds $60 million of net income and is funded with $720 million of debt at 6%, costing $32.4 million after tax. Pro forma net income is $327.6 million on the same 100 million shares, so EPS is $3.276 and the deal is 9.2% accretive.",
    steps: [
      "Combine both net income figures.",
      "Subtract the after-tax cost of the financing used.",
      "Adjust the share count only if stock was issued.",
      "Divide and compare against standalone EPS.",
    ],
    diagram: {
      caption: "Earnings acquired against the after-tax cost of buying them.",
      nodes: ["Combined earnings", "Financing cost", "Pro forma EPS"],
    },
  },
  "ma-5": {
    focus:
      "Synergies are the justification for the premium, so they receive the most scrutiny. Cost synergies are more credible because they are within the buyer's control. Revenue synergies depend on customer behavior and are routinely overstated. Break-even analysis asks the honest question: how much synergy is required before the deal stops destroying value.",
    worked:
      "A deal is $20 million dilutive before synergies at a 25% tax rate. Reaching break-even requires enough pre-tax synergy that the after-tax amount covers the gap, so $20 million divided by 0.75, or $26.7 million of pre-tax synergies. Whether that figure is achievable is the real question.",
    steps: [
      "Separate cost synergies from revenue synergies.",
      "Apply the tax rate to convert pre-tax synergies to earnings.",
      "Solve for the synergy level that reaches break-even.",
      "Judge whether that level is realistic and when it arrives.",
    ],
    diagram: {
      caption: "Break-even converts a dilution gap into a required synergy.",
      nodes: ["Dilution gap", "Tax adjustment", "Required synergies"],
    },
    lens: {
      probe:
        "Whether you challenge the synergy assumption rather than accepting it. Interviewers respect a candidate who says which half of the synergies they believe.",
      trap:
        "Treating pre-tax and after-tax synergies interchangeably, which understates the required amount by the tax rate.",
      drill: [
        "State cost and revenue synergies separately with different confidence.",
        "Always convert to after-tax before comparing with earnings.",
        "Mention the timing and the cost to achieve them.",
      ],
    },
  },
  "ma-6": {
    focus:
      "Purchase price allocation explains where the premium goes. The excess over book value is assigned to identifiable assets that get written up, which creates new amortization and usually a deferred tax liability. Whatever cannot be assigned becomes goodwill, which is not amortized but is tested for impairment.",
    worked:
      "A buyer pays $1,000 for a target with $400 of book equity. Of the $600 excess, $200 is allocated to customer relationships and $100 to technology. A deferred tax liability of $75 arises at a 25% rate on the $300 written up. Goodwill absorbs the remainder, or $600 less $300 plus $75, which is $375.",
    steps: [
      "Calculate the excess of price over book equity.",
      "Allocate to identifiable intangibles and asset write-ups.",
      "Record a deferred tax liability on the write-ups.",
      "Assign the residual to goodwill.",
    ],
    diagram: {
      caption: "The premium is allocated before the residual becomes goodwill.",
      nodes: ["Excess over book", "Identifiable write-ups", "Goodwill residual"],
    },
    lens: {
      probe:
        "Whether you remember the deferred tax liability. It is the step most candidates skip, and it changes goodwill.",
      trap:
        "Allocating the full premium to intangibles without the offsetting deferred tax liability, which understates goodwill and misstates the balance sheet.",
      drill: [
        "Write the deferred tax liability as its own line before solving for goodwill.",
        "State the amortization period for each intangible.",
        "Say that goodwill is tested rather than amortized.",
      ],
    },
  },
  "ma-7": {
    focus:
      "Pro forma adjustments assemble the combined company. Financing adds interest, purchase accounting adds amortization, and synergies add earnings. Each must be taken after tax before it touches net income, and each has a different level of certainty, which is worth saying aloud.",
    worked:
      "A $180 million customer relationship intangible amortized over nine years creates $20 million of annual amortization. After a 25% tax rate that reduces net income by $15 million every year. The charge is non-cash, so cash flow is untouched, which is why buyers often present adjusted earnings that exclude it.",
    steps: [
      "List each adjustment: financing, purchase accounting, synergies.",
      "Convert every pre-tax figure to after-tax.",
      "Apply them to combined net income in one pass.",
      "Separate cash effects from non-cash effects.",
    ],
    diagram: {
      caption: "Three adjustment families, all applied after tax.",
      nodes: ["Financing", "Purchase accounting", "Synergies"],
    },
    lens: {
      probe:
        "Whether you can distinguish the adjustments that consume cash from those that only reduce reported earnings.",
      trap:
        "Treating new intangible amortization as a cash cost, which understates the deal's cash returns and confuses the accretion story.",
      drill: [
        "Tag each adjustment as cash or non-cash as you list it.",
        "Take everything after tax before combining.",
        "Explain why adjusted earnings exclude deal amortization.",
      ],
    },
  },
  "ma-8": {
    focus:
      "Process questions test commercial awareness. A broad auction maximizes price but leaks information. A bilateral negotiation protects confidentiality but weakens tension. Between signing and closing sit conditions, regulatory approval, and the protections each side negotiated for the period when the deal exists on paper but not in fact.",
    worked:
      "A break fee compensates a target if the buyer walks, while a reverse break fee compensates the target if financing or regulatory approval fails. A material adverse change clause lets a buyer exit for a serious deterioration, but it is drafted narrowly and rarely succeeds, which is why buyers rely on conditions instead.",
    steps: [
      "Identify whether the process is an auction or a bilateral deal.",
      "Name the main conditions between signing and closing.",
      "Identify who bears financing and regulatory risk.",
      "Explain the protection each side negotiated for that risk.",
    ],
    diagram: {
      caption: "Risk between signing and closing is allocated by contract.",
      nodes: ["Process choice", "Conditions", "Risk allocation"],
    },
    lens: {
      probe:
        "Whether you understand who carries deal risk, not just what the terms are called.",
      trap:
        "Describing a material adverse change clause as an easy exit. Courts set a high bar and buyers know it.",
      drill: [
        "For each protection, say who it protects and against what.",
        "Distinguish a break fee from a reverse break fee.",
        "Name the condition most likely to delay this particular deal.",
      ],
    },
  },
  "ma-9": {
    focus:
      "Advanced structuring trades ownership against earnings. An exchange ratio fixes shares rather than value, so the consideration floats with the buyer's price. Tax form decides whether target shareholders pay tax now, which changes the price they will accept. Each choice moves value between the parties without changing the business.",
    worked:
      "A fixed exchange ratio of 0.40 buyer shares per target share is worth $30 when the buyer trades at $75 and $28 when it trades at $70. The target bears that market risk between signing and closing, which is why collars are negotiated to cap the range on both sides.",
    steps: [
      "Determine whether consideration is fixed in value or in shares.",
      "Identify which party carries price movement before closing.",
      "Assess the tax treatment for target shareholders.",
      "Convert structure into pro forma ownership and EPS.",
    ],
    diagram: {
      caption: "Structure decides who carries price risk before closing.",
      nodes: ["Fixed value or shares", "Risk allocation", "Pro forma ownership"],
    },
    lens: {
      probe:
        "Whether you can explain who bears risk under a fixed exchange ratio, and why a collar exists.",
      trap:
        "Treating a fixed exchange ratio as a fixed price. The value moves with the buyer's shares and that is the entire point of the structure.",
      drill: [
        "State whether shares or value are fixed before calculating.",
        "Name the party exposed to the buyer's share price.",
        "Connect tax treatment to the price the seller will accept.",
      ],
    },
  },
  "ma-10": {
    focus:
      "The full merger model connects everything: purchase price, funding, purchase accounting, financing cost, synergies, and the resulting EPS. Grouped outputs are graded for internal consistency, so a share count used in one section must match the one used in another.",
    worked:
      "Equity purchase price of $1,890 million with $360 million of debt and $90 million of cash gives transaction enterprise value of $2,160 million. Forty percent of the equity price funded in stock at $48 issues 15.75 million shares, and the remaining $1,134 million of debt at 6% costs $51.03 million after a 25% tax rate.",
    steps: [
      "Build purchase price and enterprise value first.",
      "Split the funding and price each component after tax.",
      "Run purchase accounting and the resulting amortization.",
      "Combine into pro forma earnings and per-share figures.",
      "Check every output against the same share count and price.",
    ],
    diagram: {
      caption: "Each block feeds the next, and the outputs must agree.",
      nodes: ["Price and funding", "Purchase accounting", "Pro forma EPS"],
    },
    lens: {
      probe:
        "Whether the grouped outputs describe one coherent deal. Graders look for a share count or price that could not coexist with the rest.",
      trap:
        "Using the equity purchase price where enterprise value belongs, which corrupts the multiple and everything derived from it.",
      drill: [
        "Fix the share count once and reuse it everywhere.",
        "Re-derive one output from another as a self check.",
        "Keep pre-tax and after-tax figures clearly labeled.",
      ],
    },
  },

  /* ------------------------------------------------------------------- lbo */
  "lbo-1": {
    focus:
      "A leveraged buyout uses debt to buy a company, repays that debt with the company's own cash, and returns the remaining equity to the sponsor at exit. The ideal target therefore has predictable cash flow, modest reinvestment needs, defensible market position, and assets or contracts that lenders will support.",
    worked:
      "Two companies both earn $100 million of EBITDA. One is a subscription business with 90% recurring revenue and low capex. The other is a cyclical manufacturer with heavy capex. The first supports far more leverage, because lenders price the certainty of the cash that will repay them, not the size of the earnings.",
    steps: [
      "Assess cash flow predictability before anything else.",
      "Check reinvestment needs, since capex competes with debt service.",
      "Consider what lenders can secure against.",
      "Identify a realistic exit route and buyer.",
    ],
    diagram: {
      caption: "Lenders fund predictability, not simply size.",
      nodes: ["Cash predictability", "Debt capacity", "Sponsor equity"],
    },
  },
  "lbo-2": {
    focus:
      "Sources and uses is the opening table of every LBO. Uses list everything the transaction must pay for, including the purchase price, refinanced debt, and fees. Sources list the funding, and sponsor equity is the plug that makes the two sides equal. Solving for that plug is the point of the exercise.",
    worked:
      "Uses are a $1,000 million purchase price plus $30 million of fees, or $1,030 million. Sources are $600 million of debt and $30 million of cash from the balance sheet, or $630 million. Sponsor equity is therefore $400 million, and every return figure later in the model depends on that number being right.",
    steps: [
      "List every use, including fees and refinanced debt.",
      "List committed sources of funding.",
      "Solve for sponsor equity as the balancing figure.",
      "Confirm both sides are equal before continuing.",
    ],
    diagram: {
      caption: "Sponsor equity is whatever the other sources do not cover.",
      nodes: ["Total uses", "Debt and cash sources", "Sponsor equity"],
    },
  },
  "lbo-3": {
    focus:
      "The capital stack determines cost, flexibility, and repayment order. Senior secured debt is cheapest and most restrictive, with required amortization and a cash sweep. Subordinated and mezzanine debt cost more and repay later. Interest reduces the cash available to repay principal, so the structure directly shapes deleveraging.",
    worked:
      "With $600 million of debt at a blended 7%, cash interest is $42 million each year. If the business generates $90 million of cash before debt service, $48 million remains to amortize principal. A one-point increase in the blended rate removes $6 million from that repayment, slowing deleveraging across the whole hold.",
    steps: [
      "Lay out each tranche with its rate and priority.",
      "Calculate total cash interest.",
      "Apply required amortization first, then the cash sweep.",
      "Track the closing balance of each tranche each year.",
    ],
    diagram: {
      caption: "Interest is paid before principal can be repaid.",
      nodes: ["Cash generated", "Interest paid", "Debt repaid"],
    },
  },
  "lbo-4": {
    focus:
      "The operating case exists to answer one question: how much cash is available to service debt. Start at EBITDA, subtract cash interest, cash taxes, capital expenditure, and working capital investment. What remains repays debt. Every operating assumption should be judged by its effect on that residual.",
    worked:
      "EBITDA of $150 million less $42 million of interest, $20 million of taxes, $35 million of capex, and $8 million of working capital leaves $45 million of free cash flow for debt repayment. Improving margins by one point adds roughly $10 million of EBITDA and, after tax, most of that reaches the debt balance.",
    steps: [
      "Forecast EBITDA from stated operating drivers.",
      "Subtract cash interest and cash taxes.",
      "Subtract capital expenditure and working capital investment.",
      "Carry the residual to the debt schedule.",
    ],
    diagram: {
      caption: "Everything above the line competes for the cash that repays debt.",
      nodes: ["EBITDA", "Cash costs", "Free cash flow"],
    },
  },
  "lbo-5": {
    focus:
      "MoIC and IRR measure different things. MoIC is total value returned divided by equity invested and ignores time. IRR is the annualized rate and is highly sensitive to the hold period. A 3.0x return over three years is excellent, while the same 3.0x over eight years is ordinary.",
    worked:
      "A sponsor invests $400 million and receives $1,200 million after five years, so MoIC is 3.0x. The IRR is the fifth root of 3.0 less one, or about 24.6%. Achieving the same 3.0x in three years would lift the IRR to roughly 44%, with no change in the amount of value created.",
    steps: [
      "Calculate exit enterprise value from exit EBITDA and multiple.",
      "Subtract remaining net debt to reach exit equity.",
      "Divide by sponsor equity for MoIC.",
      "Annualize across the hold period for IRR.",
    ],
    diagram: {
      caption: "The same multiple produces very different rates over time.",
      nodes: ["Exit equity", "MoIC", "IRR over hold"],
    },
    lens: {
      probe:
        "Whether you can move between MoIC and IRR quickly and explain which one the question actually cares about.",
      trap:
        "Quoting IRR without stating the hold period, which makes the figure impossible to interpret.",
      drill: [
        "Memorize a few anchors, such as 2.0x over three years being roughly 26%.",
        "Always pair an IRR with its holding period.",
        "Say which lever changed when returns move.",
      ],
    },
  },
  "lbo-6": {
    focus:
      "Sponsor returns come from three sources and interviewers expect you to separate them. Operating improvement grows EBITDA. Deleveraging converts cash flow into equity by shrinking debt. Multiple expansion is market movement the sponsor does not control, and a case that depends on it is a weak case.",
    worked:
      "Entry is $100 million of EBITDA at 10.0x, or $1,000 million, with $600 million of debt and $400 million of equity. If EBITDA reaches $130 million, the multiple holds at 10.0x, and debt falls to $350 million, exit equity is $1,300 million less $350 million, or $950 million. Of the $550 million gained, growth contributed $300 million and deleveraging $250 million.",
    steps: [
      "Hold the exit multiple flat to isolate operating gains.",
      "Measure debt reduction across the hold.",
      "Attribute any remainder to multiple movement.",
      "State which driver carries the case.",
    ],
    diagram: {
      caption: "Three drivers, only two of which the sponsor controls.",
      nodes: ["EBITDA growth", "Deleveraging", "Multiple change"],
    },
    lens: {
      probe:
        "Whether you can decompose returns unprompted. It is the fastest way to show you understand what a sponsor actually does.",
      trap:
        "Building a case that only works with multiple expansion, then presenting it as an operating thesis.",
      drill: [
        "Default to a flat exit multiple unless there is a reason otherwise.",
        "Quantify each driver in dollars, not adjectives.",
        "Say which driver is most at risk in a downside.",
      ],
    },
  },
  "lbo-7": {
    focus:
      "Downside work asks whether the structure survives a bad year. Falling EBITDA raises leverage and squeezes coverage at the same time, which is what triggers covenants. The questions to answer are how much cushion exists, when it runs out, and what the sponsor and lenders would do about it.",
    worked:
      "EBITDA of $150 million against $42 million of interest gives 3.6x coverage. If EBITDA falls 25% to $112.5 million, coverage drops to 2.7x while leverage rises from 4.0x to 5.3x. A covenant set at 2.5x coverage is suddenly close, and the discussion moves from returns to amendments.",
    steps: [
      "Stress EBITDA and hold the cost structure honest.",
      "Recalculate leverage and coverage together.",
      "Compare against covenant levels and find the breach point.",
      "Identify the liquidity available to bridge the gap.",
    ],
    diagram: {
      caption: "One earnings decline moves both leverage and coverage against you.",
      nodes: ["EBITDA decline", "Metric deterioration", "Covenant headroom"],
    },
    lens: {
      probe:
        "Whether you quantify the breach point rather than describing the risk qualitatively.",
      trap:
        "Stressing revenue while leaving fixed costs to flex freely, which understates the earnings decline and hides the covenant risk.",
      drill: [
        "State the percentage EBITDA decline that breaches the covenant.",
        "Keep fixed costs fixed in a downside case.",
        "Name the remedy: equity cure, amendment, or asset sale.",
      ],
    },
  },
  "lbo-8": {
    focus:
      "Sponsors have levers beyond operating the business. A dividend recapitalization returns capital early by adding debt. Management rollover aligns incentives and reduces the cheque. PIK debt defers cash interest at a higher cost. Add-on acquisitions buy earnings at lower multiples than the platform.",
    worked:
      "A dividend recap that returns $200 million on a $400 million investment locks in 0.5x of MoIC immediately and shortens the effective duration of the remaining capital, which raises IRR. It also raises leverage, so the same action increases returns and increases the risk of the downside case.",
    steps: [
      "Identify what the action does to sponsor cash timing.",
      "Trace the effect on leverage and coverage.",
      "Separate the IRR effect from the MoIC effect.",
      "State the risk the action introduces.",
    ],
    diagram: {
      caption: "Every sponsor lever trades risk against return timing.",
      nodes: ["Sponsor action", "Leverage effect", "Return effect"],
    },
    lens: {
      probe:
        "Whether you can say why a recap raises IRR more than MoIC, and what it costs in resilience.",
      trap:
        "Presenting a dividend recap as free value creation. It moves cash forward and adds risk rather than improving the business.",
      drill: [
        "Distinguish timing effects from value effects.",
        "Quantify the leverage increase alongside the return increase.",
        "Say what happens to the recap case in a downside year.",
      ],
    },
  },
  "lbo-9": {
    focus:
      "A paper LBO is done without a spreadsheet in a few minutes. Round the numbers, keep the structure simple, and move in a fixed order: entry price, funding, cash generation, debt paydown, exit value, returns. The interviewer is testing whether the sequence is automatic, not whether you can carry decimals.",
    worked:
      "Entry at 8.0x on $50 million of EBITDA is $400 million, funded with $240 million of debt and $160 million of equity. If EBITDA reaches $65 million and $80 million of debt is repaid, exit at 8.0x is $520 million less $160 million of debt, or $360 million of equity. That is 2.25x on the original $160 million.",
    steps: [
      "Calculate entry enterprise value and sponsor equity.",
      "Project EBITDA growth and cumulative debt paydown.",
      "Apply the exit multiple, usually the entry multiple.",
      "Subtract remaining debt and divide by equity invested.",
      "Convert to IRR using the hold period.",
    ],
    diagram: {
      caption: "Five steps, done in order, without a spreadsheet.",
      nodes: ["Entry and funding", "Cash and paydown", "Exit and returns"],
    },
    lens: {
      probe:
        "Speed and structure under time pressure. The interviewer is listening for the order more than the precision.",
      trap:
        "Expanding the exit multiple to make the returns work. Assume a flat multiple unless told otherwise and say that you are doing so.",
      drill: [
        "Round aggressively and say that you are rounding.",
        "Hold the exit multiple flat by default.",
        "Give MoIC first, then convert to IRR.",
      ],
    },
  },
  "lbo-10": {
    focus:
      "Integrated models connect the operating case, the debt schedule, the returns, and the downside into one grouped answer. The debt schedule is the spine: cash flow feeds it, and it determines the equity value available at exit. Consistency across the grouped outputs is what is being graded.",
    worked:
      "If free cash flow of $45 million repays debt each year for five years, closing debt falls $225 million from opening. Exit enterprise value at a flat multiple less that lower debt balance produces the equity proceeds, and dividing by the sponsor's original equity gives MoIC. Every figure traces back to the same cash flow line.",
    steps: [
      "Build the operating case through to free cash flow.",
      "Run the debt schedule year by year.",
      "Calculate exit value and subtract closing net debt.",
      "Produce MoIC and IRR from the same equity figure.",
      "Re-run the chain under the downside case.",
    ],
    diagram: {
      caption: "The debt schedule is the spine connecting operations to returns.",
      nodes: ["Operating case", "Debt schedule", "Sponsor returns"],
    },
    lens: {
      probe:
        "Whether the grouped outputs are consistent, and whether the downside case uses the same structure as the base case.",
      trap:
        "Repaying more debt than the cash flow supports, which inflates exit equity and every return figure derived from it.",
      drill: [
        "Cap annual repayment at the cash actually generated.",
        "Carry closing debt from one year into the next explicitly.",
        "Re-use the same equity figure in every return calculation.",
      ],
    },
  },
};
