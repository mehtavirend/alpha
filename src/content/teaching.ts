export interface ConceptTeaching {
  definition: string;
  overview: string;
  mechanics: string;
  interviewUse: string;
  commonMistake: string;
  /**
   * A short numeric illustration. Concrete figures, then the line the figures
   * prove. A definition tells a student what a thing is; an example is where
   * they find out whether they can actually use it.
   */
  example: string;
}

type BaseTeaching = Omit<ConceptTeaching, "example">;

function teaching(
  definition: string,
  mechanics: string,
  interviewUse: string,
  commonMistake: string,
): BaseTeaching {
  return { definition, overview: definition, mechanics, interviewUse, commonMistake };
}

const BASE_TEACHING = {
  "acc-income-statement": teaching(
    "The Income Statement reports a company's revenue, expenses, and resulting profit over a defined period. It begins with revenue and moves through operating costs, interest, taxes, and other items to arrive at Net Income.",
    "Revenue is recognized when earned, then matched against the costs required to generate it. Operating expenses determine operating profit, while interest and taxes bridge operating profit to the earnings available to common shareholders.",
    "Interviewers expect you to know where an item belongs and whether it affects revenue, operating profit, pre-tax income, or Net Income. A strong answer also identifies the period in which the item should be recognized.",
    "Do not treat the Income Statement as a record of cash receipts and payments. Accrual accounting means profit can change even when no cash moves during the same period.",
  ),
  "acc-balance-sheet": teaching(
    "The Balance Sheet shows a company's assets, liabilities, and shareholders' equity at a specific point in time. Its governing equation is Assets equals Liabilities plus Equity, so every recorded transaction must preserve that equality.",
    "Assets represent resources the company controls, liabilities represent obligations to outside parties, and equity is the residual claim belonging to shareholders. Net Income increases retained earnings, while dividends and losses reduce it.",
    "In an interview, finish a transaction by updating every affected balance and confirming that both sides still balance. State whether each change is current or long term when that classification matters.",
    "Do not force the Balance Sheet to balance by inventing a plug. If the two sides differ, an earlier Income Statement or Cash Flow Statement effect has usually been omitted or signed incorrectly.",
  ),
  "acc-cash-flow": teaching(
    "The Cash Flow Statement explains how the company's cash balance changed during a period. It organizes cash movements into operating, investing, and financing activities, then reconciles beginning cash to ending cash.",
    "Under the indirect method, operating cash flow starts with Net Income, adds back non-cash expenses, and adjusts for working-capital timing differences. Investing captures purchases and sales of long-term assets, while financing captures debt and equity transactions.",
    "Interview questions often ask why profit and cash differ, so trace each non-cash charge and working-capital movement explicitly. Then carry the resulting net change in cash to the Balance Sheet.",
    "Do not add back every expense simply because it reduced Net Income. Only non-cash items and specified reconciliation adjustments are reversed in operating cash flow.",
  ),
  "acc-linkages": teaching(
    "Statement Linkages describe how one transaction moves through the Income Statement, Cash Flow Statement, and Balance Sheet. The statements are connected because Net Income feeds retained earnings and operating cash flow, while ending cash feeds the Balance Sheet.",
    "Work in sequence: calculate the after-tax Income Statement effect, reconcile that amount to cash, then update the closing Balance Sheet accounts. The final asset change must equal the combined change in liabilities and equity.",
    "Interviewers use linkage questions to test accounting logic rather than memorized facts. Explain each bridge aloud and finish with a balance check instead of listing disconnected line-item changes.",
    "Do not jump directly to the Balance Sheet or discuss all three statements at once. Losing the sequence makes it easy to double count cash or miss the retained-earnings effect.",
  ),
  "acc-working-capital": teaching(
    "Working Capital measures the short-term operating assets and liabilities required to run the business. In cash-flow analysis, the important measure is usually non-cash operating working capital, such as receivables, inventory, payables, and accrued expenses.",
    "An increase in an operating asset uses cash because the company has invested before collecting the benefit. An increase in an operating liability provides cash because payment has been deferred, with decreases producing the opposite effects.",
    "Interviewers expect you to translate a balance movement into a cash-flow direction and explain the business reason. Separate operating items from cash, debt, and other financing balances.",
    "Do not assume that higher working capital is always positive. Growth in receivables or inventory can support expansion while still consuming cash and weakening near-term liquidity.",
  ),
  "acc-non-cash": teaching(
    "Non-Cash Charges are expenses recognized on the Income Statement without an equal current-period cash payment. Common examples include depreciation, amortization, stock-based compensation, impairments, and some provisions.",
    "The expense reduces pre-tax income and usually creates a tax benefit, then it is added back in operating cash flow because the expense itself did not use cash. The related asset, contra-asset, liability, or equity account still changes on the Balance Sheet.",
    "A three-statement interview question requires both the after-tax earnings effect and the cash-flow add-back. Identify the Balance Sheet account that absorbs the other side of the entry.",
    "Do not say that a non-cash charge has no economic impact. It can signal asset consumption, dilution, impaired value, or a future cash obligation even when current cash is unchanged.",
  ),
  "acc-deferred-tax": teaching(
    "Deferred Taxes arise when accounting rules and tax rules recognize the same economic item in different periods. A deferred tax asset represents future tax benefits, while a deferred tax liability represents taxes expected to be paid later.",
    "Temporary differences reverse over time, so the deferred balance changes as book expense and cash tax deductions diverge and later converge. Permanent differences do not reverse and therefore do not create deferred tax balances.",
    "Interviewers commonly test accelerated tax depreciation, net operating losses, and purchase-accounting write-ups. State which tax is lower today, which will be higher later, and whether the result is an asset or liability.",
    "Do not describe every book-to-tax difference as deferred tax. First determine whether the difference is temporary and will reverse in a future period.",
  ),
  "acc-accrual": teaching(
    "Accrual Accounting records revenue when it is earned and expenses when they are incurred, regardless of when cash is collected or paid. Recognition rules therefore separate operating performance from the timing of cash settlement.",
    "A sale on credit increases revenue and accounts receivable before cash arrives. An accrued expense reduces profit and creates a liability before payment, while deferred revenue records cash received before the related revenue is earned.",
    "Interviewers ask which statement changes now and which balance carries the timing difference. Name the revenue or expense first, then identify the receivable, payable, prepaid asset, or deferred-revenue account.",
    "Do not use the invoice date or cash date as an automatic recognition rule. The controlling question is when the company delivered the good or service, or consumed the economic benefit.",
  ),
  "acc-equity": teaching(
    "Equity Accounts record the capital contributed by owners and the earnings retained in the business after distributions. Major accounts include common stock, additional paid-in capital, retained earnings, accumulated other comprehensive income, and treasury stock.",
    "Net Income increases retained earnings, dividends reduce retained earnings, new share issuance increases contributed capital, and repurchases create treasury stock that reduces total equity. Stock-based compensation commonly increases additional paid-in capital.",
    "Interview questions require you to distinguish transactions with shareholders from operating performance. Explain whether the change reaches equity through Net Income or through a direct financing entry.",
    "Do not treat all equity changes as Income Statement events. Issuing shares, repurchasing shares, and paying dividends change equity directly without being operating expenses.",
  ),

  "val-ev-eq": teaching(
    "Enterprise Value measures the market value of the operating business available to all capital providers. Equity Value is the residual value attributable to common shareholders after debt-like claims and non-operating assets are reflected.",
    "Move from Equity Value to Enterprise Value by adding debt and other senior claims, then subtracting excess cash and other qualifying non-operating assets. Reverse those adjustments when moving back to common equity.",
    "Interviewers expect a line-by-line bridge and a reason for every adjustment. State whether the item is an operating asset, a financing claim, or a non-operating asset before deciding its sign.",
    "Do not memorize a formula without understanding ownership. Items are added or subtracted because of who holds the claim and whether the associated earnings are included in the operating metric.",
  ),
  "val-multiples": teaching(
    "A valuation multiple compares a company's market value with a financial metric that helps explain that value. Enterprise multiples use operating metrics available before debt payments, while equity multiples use metrics available to common shareholders.",
    "The numerator and denominator must represent the same investor group and comparable time period. Forward multiples use forecast metrics, while trailing multiples use historical performance and may require normalization.",
    "Interviewers test why one multiple is appropriate, what differences distort peer comparisons, and how a change in the denominator affects interpretation. Explain both the calculation and the economic meaning.",
    "Do not conclude that the company with the lowest multiple is automatically undervalued. Growth, margins, risk, accounting policy, capital intensity, and cyclicality can justify different trading levels.",
  ),
  "val-comps": teaching(
    "Comparable Companies analysis values a business by observing how the market prices similar public companies. The method applies peer trading multiples to the subject company's relevant operating or equity metrics to produce an implied valuation range.",
    "Select peers using business model, customers, geography, growth, margins, and risk, then normalize financials and calculate consistent multiples. Use a defensible portion of the peer range rather than mechanically applying every observation.",
    "Interviewers expect you to defend the peer set and explain why the subject deserves a premium or discount. Discuss both operating differences and current market conditions.",
    "Do not select peers based only on industry labels or company size. A superficially similar company may have a materially different revenue model, margin profile, or exposure to economic cycles.",
  ),
  "val-precedents": teaching(
    "Precedent Transactions analysis values a company using prices paid for comparable acquired businesses. Because buyers purchase control and may expect synergies, transaction multiples often differ from unaffected public-market trading multiples.",
    "Screen transactions for business similarity, timing, deal structure, buyer type, and market conditions. Calculate consideration and Enterprise Value consistently, then apply relevant transaction multiples to the subject company's metrics.",
    "Interviewers ask why precedents can produce higher values and when old transactions become unreliable. Explain control, competitive tension, expected synergies, and changes in financing markets.",
    "Do not treat every acquisition premium as transferable to the subject company. Premiums depend on the unaffected share price, expected synergies, negotiation dynamics, and the target's strategic scarcity.",
  ),
  "val-methodologies": teaching(
    "Methodology Selection is the judgment of choosing valuation approaches that fit a company's economics and available evidence. No single method is universally correct, so bankers reconcile market-based and intrinsic perspectives into a defensible range.",
    "Public comps reflect current minority trading values, precedents reflect control transactions, and DCF reflects forecast cash generation. Other methods become useful when assets, leverage, or industry conventions make standard approaches less informative.",
    "Interviewers expect you to explain which methods deserve more weight and why. Tie the choice to profitability, forecast reliability, business maturity, capital structure, and the decision being made.",
    "Do not average every method mechanically. A method with poor inputs or a mismatched denominator should receive less weight even when its output happens to fall near the others.",
  ),
  "val-ebitda": teaching(
    "EBITDA is earnings before interest, taxes, depreciation, and amortization, and it is commonly used as a capital-structure-neutral measure of operating performance. It is not cash flow because it excludes capital expenditures, working-capital needs, taxes, and several other cash items.",
    "Start with reported operating results and adjust only for items that are genuinely non-recurring, non-operating, or needed for comparability. Sustainable expenses must remain in the normalized denominator.",
    "Interviewers test the bridge from reported to adjusted EBITDA and whether an add-back is defensible. Explain the recurrence, cash character, and future operating relevance of each adjustment.",
    "Do not add back an expense merely because management labels it unusual. Repeated restructuring, recurring stock compensation, or necessary operating costs may still belong in normalized performance.",
  ),
  "val-diluted": teaching(
    "Diluted Shares represent the common shares that would be outstanding after incorporating in-the-money options, restricted awards, and other potentially dilutive securities. The count converts aggregate Equity Value into a fully diluted per-share value.",
    "Apply the treasury-stock method to options and warrants by adding issued shares and subtracting shares hypothetically repurchased with exercise proceeds. Treat restricted shares and convertibles according to their economic and contractual terms.",
    "Interviewers often provide a share price, option count, and strike price, then ask for diluted shares or diluted Equity Value. Show each security class separately before summing the total.",
    "Do not add every option one-for-one. Out-of-the-money awards may be excluded, while in-the-money options contribute only their net incremental shares under the treasury-stock method.",
  ),

  "dcf-framework": teaching(
    "A DCF Framework values a business by discounting forecast free cash flows to their present value. The analysis combines an explicit operating forecast, a terminal value, a discount rate, and a bridge from the resulting value to the relevant investor claim.",
    "Forecast the correct cash flow, discount each period at a rate consistent with its risk and ownership, add discounted terminal value, and then complete the Enterprise Value or Equity Value bridge. Every component must use the same valuation date and units.",
    "Interviewers test the sequence, the difference between levered and unlevered approaches, and the checks used to validate the output. Explain the architecture before discussing individual formulas.",
    "Do not start with terminal value or WACC in isolation. A DCF is coherent only when cash flow definition, discount rate, terminal assumptions, and valuation output all refer to the same investors.",
  ),
  "dcf-ufcf": teaching(
    "Unlevered Free Cash Flow is the after-tax operating cash generated by a business before interest payments and debt repayment. It is available to debt and equity holders, so discounting it at WACC produces Enterprise Value.",
    "A standard build starts with EBIT, applies taxes as if the company had no debt, adds back non-cash charges, subtracts capital expenditures, and subtracts increases in net working capital. The calculation removes financing effects.",
    "Interviewers expect the formula and the logic behind every adjustment. Be ready to explain why depreciation is added back, why capital expenditures are subtracted, and why interest expense is excluded.",
    "Do not confuse EBITDA with free cash flow. EBITDA omits taxes, reinvestment, and working-capital funding, all of which can materially reduce cash available to capital providers.",
  ),
  "dcf-forecasting": teaching(
    "Operating Forecasts translate a company's business drivers into projected revenue, expenses, margins, investment, and cash flow. A credible forecast links assumptions to units, pricing, customer behavior, capacity, and operating constraints.",
    "Build revenue from the drivers that management can actually influence, then forecast costs according to fixed, variable, and step-function behavior. Connect capital expenditures and working capital to the operating assumptions that create them.",
    "Interviewers ask how you would forecast a specific company and which assumptions matter most. Start with the business model, identify two or three measurable drivers, and explain how they flow into margins and cash.",
    "Do not extend historical growth rates without a business explanation. Market size, competition, capacity, pricing, and reinvestment requirements determine whether past performance can continue.",
  ),
  "dcf-taxes": teaching(
    "Cash Taxes in a DCF represent the taxes paid on operating profit that are attributable to the cash flow being valued. In an unlevered DCF, the tax calculation excludes the interest tax shield because financing is reflected in WACC.",
    "Apply an appropriate normalized tax rate to EBIT, then consider operating tax attributes that genuinely affect future cash payments. Temporary differences can change timing without changing the long-run tax burden.",
    "Interviewers test why unlevered free cash flow uses taxes on EBIT and how net operating losses affect forecasts. Distinguish book tax expense from the actual cash tax schedule.",
    "Do not deduct interest before calculating taxes in an unlevered DCF. Doing so includes a financing benefit in cash flow and then captures debt financing again through the discount rate.",
  ),
  "dcf-wacc": teaching(
    "WACC is the weighted average return required by the providers of a company's permanent capital. It combines the cost of equity and after-tax cost of debt using market-value capital weights, and may include preferred equity when material.",
    "Estimate each component separately, apply target or current market-value weights that reflect a sustainable capital structure, and recognize the tax deductibility of interest in the debt component. The resulting rate discounts unlevered free cash flow.",
    "Interviewers expect the formula, the source of each input, and the direction in which risk or leverage changes WACC. Explain why book-value weights usually do not represent investors' current opportunity cost.",
    "Do not assume that adding debt always lowers WACC. Moderate debt can provide a tax benefit, but excessive leverage raises both debt and equity risk and can increase the overall required return.",
  ),
  "dcf-capm": teaching(
    "Cost of Equity is the return shareholders require for bearing the risk of owning the company's stock. CAPM estimates it as the risk-free rate plus beta multiplied by the equity risk premium.",
    "Beta measures sensitivity to market movements and is commonly estimated from comparable companies. Unlever peer betas to remove their financing choices, take a representative measure, then relever it using the subject company's target capital structure.",
    "Interviewers test the CAPM inputs and the unlevering and relevering logic. Explain why a higher beta or equity risk premium raises the required equity return and lowers present value.",
    "Do not treat beta as a complete measure of company risk or use one noisy observed beta without judgment. Peer selection, measurement period, leverage, and business mix can materially affect the estimate.",
  ),
  "dcf-terminal": teaching(
    "Terminal Value represents the value of cash flows expected after the explicit forecast period. It is commonly estimated with a perpetuity-growth formula or an exit multiple applied to a normalized final-year operating metric.",
    "The perpetuity method capitalizes next-period free cash flow at WACC minus long-term growth. The exit-multiple method applies a defensible market multiple, and both outputs must be discounted back to the valuation date.",
    "Interviewers test formula timing, sustainable growth, normalized margins, and why terminal value often dominates the DCF. Discuss both methods and use one as a check on the other.",
    "Do not apply a terminal growth rate that exceeds sustainable economic growth indefinitely. Also avoid using a peak-cycle final year that overstates the normalized cash flow or exit metric.",
  ),
  "dcf-discounting": teaching(
    "Discounting Conventions determine when forecast cash flows are assumed to occur and therefore how long each is discounted. End-year convention assumes receipt at year-end, while mid-year convention recognizes that cash is generated throughout the year.",
    "Choose timing exponents that match the valuation date, fiscal calendar, stub period, and cash-flow convention. Terminal value must be discounted from the point at which its underlying cash flow is measured.",
    "Interviewers often ask why mid-year convention increases value or how to handle a partial forecast year. Draw a timeline, label the cash-flow dates, and derive the exponents rather than memorizing them.",
    "Do not discount every forecast period by an integer when the valuation date falls between fiscal year-ends. Incorrect timing can shift both explicit cash flow and terminal value materially.",
  ),
  "dcf-bridge": teaching(
    "The Enterprise to Equity Bridge allocates operating value to common shareholders after accounting for financing claims and non-operating assets. It converts DCF Enterprise Value into Equity Value and ultimately into implied value per share.",
    "Subtract debt, preferred stock, noncontrolling interests, and other debt-like claims, then add cash and qualifying non-operating assets. Divide the resulting Equity Value by diluted shares outstanding.",
    "Interviewers test the sign and rationale for each adjustment, including leases, pensions, investments, and minority interests. Explain whether the claim is already represented in the cash flow and value being measured.",
    "Do not subtract every liability on the Balance Sheet. Operating liabilities are already reflected in free cash flow, while the bridge is reserved for financing claims and separately valued non-operating items.",
  ),
  "dcf-sensitivity": teaching(
    "Sensitivity and Judgment evaluate how a valuation changes when uncertain assumptions move. A sensitivity table does not replace a base case; it shows the range created by plausible combinations of operating, discount-rate, and terminal assumptions.",
    "Select variables that are both uncertain and economically important, hold the model internally consistent, and interpret the resulting valuation range. Reconcile extreme outputs with market evidence and business reality.",
    "Interviewers ask which assumptions matter most and how you would defend a valuation range. Discuss the causal link between the assumption and cash flow or discounting, not just the mechanical direction.",
    "Do not vary inputs independently when they are economically connected. Higher growth may require more investment, and higher leverage may alter both financing cost and risk.",
  ),

  "ma-rationale": teaching(
    "Deal Rationale explains why a buyer and seller may create more value together than apart. Valid rationales include strategic positioning, capabilities, market access, cost efficiencies, and capital allocation, but each must be supported by specific economics.",
    "Translate the strategic claim into measurable revenue, cost, investment, timing, and risk assumptions. Compare the value of those benefits with the premium paid and the execution costs required to realize them.",
    "Interviewers expect a company-specific rationale and a discussion of risks. Identify the buyer's objective, the target asset that enables it, and the evidence that the combination can earn an adequate return.",
    "Do not rely on vague claims such as scale or diversification. Scale only creates value when it improves unit economics, bargaining power, growth, or capital efficiency after integration costs.",
  ),
  "ma-transaction-value": teaching(
    "Transaction Value measures what an acquirer pays for a target and can refer to diluted Equity Value or Enterprise Value depending on context. The bridge starts with offer price times diluted shares, then incorporates assumed debt, cash, and other claims.",
    "Calculate the unaffected share-price premium, fully diluted equity purchase price, and transaction Enterprise Value using consistent dates and security counts. Include option proceeds and treatment of target debt according to the deal terms.",
    "Interviewers provide offer price, share count, options, debt, and cash, then expect a transparent bridge. Label every stage so the premium, equity purchase price, and total operating value are not confused.",
    "Do not multiply offer price by basic shares when in-the-money awards will be acquired. Also do not add debt without considering whether the quoted transaction value already includes it.",
  ),
  "ma-accretion": teaching(
    "Accretion or Dilution measures whether an acquisition increases or decreases the buyer's earnings per share after closing. It compares pro forma combined EPS with the buyer's standalone EPS for the same period.",
    "Combine buyer and target Net Income, include financing costs, foregone interest, purchase-accounting expenses, synergies, taxes, and the new diluted share count. Divide pro forma earnings by pro forma diluted shares before comparing results.",
    "Interviewers test the model bridge and the intuition behind different funding methods. Explain which adjustment changes earnings, which changes shares, and why the final percentage moves.",
    "Do not equate EPS accretion with value creation. Cheap debt or a high buyer multiple can create accounting accretion even when the buyer overpays or earns an inadequate return.",
  ),
  "ma-consideration": teaching(
    "Cash, Stock, and Debt are the principal forms of acquisition consideration and financing. Their mix determines ownership transfer, financing cost, leverage, liquidity use, and the buyer's pro forma earnings per share.",
    "Cash on hand creates foregone interest income, new debt creates after-tax interest expense, and stock creates new shares based on the exchange ratio. The funding mix also allocates transaction risk between buyer and seller.",
    "Interviewers ask which form is more accretive and why a buyer might prefer one despite the EPS result. Discuss cost, capacity, control, market valuation, balance-sheet flexibility, and seller preferences.",
    "Do not say that cash is free because it has no stated interest rate. Using cash sacrifices interest income and liquidity, while stock can be economically expensive when the buyer believes its shares are undervalued.",
  ),
  "ma-synergies": teaching(
    "Synergies are incremental benefits created by combining two businesses that neither would achieve independently. Cost synergies reduce overlapping expenses, revenue synergies increase sales or pricing, and dis-synergies capture losses or disruption caused by integration.",
    "Forecast the amount, timing, probability, implementation cost, and tax effect of each synergy. Discount delayed or uncertain benefits and distinguish run-rate savings from savings recognized in the first year.",
    "Interviewers test break-even synergy calculations and the credibility of management claims. Explain the operational action that creates each benefit and the period in which it reaches the Income Statement.",
    "Do not treat announced run-rate synergies as immediate cash flow. Integration costs, customer attrition, execution risk, and ramp timing can materially reduce the value actually realized.",
  ),
  "ma-ppa": teaching(
    "Purchase Price Allocation assigns the acquisition price to the target's identifiable assets and liabilities at fair value, with the residual recorded as goodwill. Write-ups can create new depreciation, amortization, and deferred tax effects after closing.",
    "Start with the target's book equity, adjust identifiable assets and liabilities to fair value, recognize related deferred taxes, and calculate goodwill as the remaining purchase premium. Link new expenses into pro forma earnings.",
    "Interviewers often test asset write-ups, deferred tax liabilities, and goodwill. Walk through the entry in order and explain which adjustments affect future EPS without changing the original purchase price.",
    "Do not treat goodwill as a cash expense or amortize it automatically under United States GAAP. The recurring earnings effects usually come from identifiable asset write-ups rather than goodwill itself.",
  ),
  "ma-structure": teaching(
    "Deal Structure defines the legal, tax, ownership, and contractual form of an acquisition. It includes asset versus stock purchase, merger mechanics, exchange ratios, closing conditions, representations, indemnities, and termination protections.",
    "The structure determines which assets and liabilities transfer, whether tax bases step up, how consideration is delivered, and which risks remain with each party. Public and private transactions use different protection mechanisms.",
    "Interviewers ask why a buyer or seller prefers a particular structure and how that choice affects taxes or execution. Compare the economic outcome for both sides rather than naming a form without consequences.",
    "Do not assume an asset purchase is always superior for the buyer. Transfer complexity, consents, taxes, liabilities, and the seller's tax burden can make a stock transaction more practical.",
  ),
  "ma-process": teaching(
    "Deal Process is the sequence through which a transaction is prepared, marketed, diligenced, negotiated, signed, approved, and closed. Bankers coordinate information, valuation, buyer outreach, bids, diligence, and negotiation support throughout that sequence.",
    "A sell-side auction moves from preparation and marketing materials to indications of interest, management access, final bids, documentation, and closing. A negotiated deal follows similar diligence and approval work with fewer bidders.",
    "Interviewers test process order, document purpose, and the banker's role at each stage. Explain who receives information, what decision is being made, and how competitive tension changes leverage.",
    "Do not treat signing and closing as the same event. Regulatory approvals, financing conditions, shareholder votes, and other closing requirements may remain after the agreement is signed.",
  ),
  "ma-modeling": teaching(
    "Merger Modeling links purchase price, financing, purchase accounting, synergies, and combined earnings into one transaction analysis. The model shows ownership, pro forma capital structure, EPS impact, and the assumptions driving accretion or dilution.",
    "Build the model in dependency order: transaction assumptions, purchase price, financing, purchase-price allocation, earnings adjustments, share count, and outputs. Use checks so sources equal uses and the pro forma Balance Sheet balances.",
    "Interviewers expect both mechanics and intuition. State which schedule produces each adjustment and identify the variables that most influence the result.",
    "Do not hardcode the final EPS impact or duplicate adjustments across schedules. A merger model must remain linked so changes in price, funding, or synergies flow through once.",
  ),

  "lbo-mechanics": teaching(
    "LBO Mechanics describe how a financial sponsor acquires a company using debt and equity, operates it for a holding period, and exits the investment. Sponsor returns depend on entry price, operating performance, debt paydown, and exit value.",
    "Build sources and uses, forecast cash flow available for debt repayment, roll the debt schedule, calculate exit Enterprise Value, subtract remaining net debt, and compare exit equity proceeds with the original sponsor investment.",
    "Interviewers test the full sequence and the direction of key drivers. Explain where leverage enters, how cash converts to debt reduction, and how exit equity value produces MoIC and IRR.",
    "Do not describe an LBO as value creation from leverage alone. Debt changes the distribution and timing of returns, but sustainable returns require sufficient cash flow and a credible exit value.",
  ),
  "lbo-candidates": teaching(
    "Strong LBO Candidates are businesses with predictable cash flow, defensible market positions, manageable investment needs, and clear opportunities for operational improvement. These qualities support debt service and reduce downside risk.",
    "Evaluate revenue stability, customer concentration, margins, capital expenditures, working capital, cyclicality, management, and exit options. The business must produce cash after necessary reinvestment, not merely report high EBITDA.",
    "Interviewers ask what makes a company suitable for an LBO and which industries are difficult. Connect each characteristic to debt capacity, downside protection, or future buyer interest.",
    "Do not identify a candidate solely because it has high margins or low current leverage. Volatile cash flow, large maintenance needs, disruption risk, or an unrealistic entry price can still make the investment unattractive.",
  ),
  "lbo-sources-uses": teaching(
    "Sources and Uses is the schedule that shows how an acquisition is funded and where the funds are spent. Uses include purchase price, refinanced debt, fees, and required cash, while sources include new debt, rollover equity, and sponsor equity.",
    "Calculate every use first, add committed debt and other non-sponsor sources, then solve sponsor equity as the balancing amount. Total sources must equal total uses exactly.",
    "Interviewers test what belongs in the schedule and how a change in purchase price or debt capacity affects the equity check. Explain the treatment of existing debt, cash, financing fees, and management rollover.",
    "Do not confuse debt assumed in Enterprise Value with debt that must be refinanced at closing. The transaction terms determine whether an obligation remains, is repaid, or is replaced.",
  ),
  "lbo-debt": teaching(
    "Debt Structure organizes the financing tranches used in an LBO by seniority, security, pricing, maturity, amortization, and repayment flexibility. Each tranche carries a different claim on cash flow and recovery value.",
    "Forecast mandatory amortization, optional cash sweeps, revolver draws, payment-in-kind interest, and refinancing constraints in contractual order. Interest expense should use the appropriate average or beginning balance convention.",
    "Interviewers ask why sponsors use multiple tranches and how debt paydown flows through returns. Discuss cost, capacity, covenants, maturity, security, and the order in which cash is applied.",
    "Do not repay junior debt before required senior amortization or assume every tranche can be prepaid freely. Contractual priority and call protection determine the actual debt schedule.",
  ),
  "lbo-operating-model": teaching(
    "The LBO Operating Model forecasts the revenue, profitability, taxes, investment, and working-capital needs that determine cash available for debt service. It connects the investment thesis to the debt schedule and return calculation.",
    "Build operating assumptions from business drivers, calculate EBITDA and cash taxes, subtract capital expenditures and working-capital investment, then include cash interest to reach cash available for optional repayment.",
    "Interviewers test the bridge from EBITDA to debt paydown and the assumptions that support leverage. Explain maintenance versus growth investment and distinguish accounting earnings from actual cash.",
    "Do not use EBITDA growth as a substitute for cash-flow analysis. A business can grow EBITDA while consuming cash through capital expenditures, working capital, taxes, or restructuring costs.",
  ),
  "lbo-returns": teaching(
    "Sponsor Returns measure the value earned on the equity invested in an LBO. MoIC compares total exit proceeds with invested equity, while IRR also reflects the timing and duration of those cash flows.",
    "Calculate exit Enterprise Value, subtract net debt and other claims, add interim sponsor distributions, and compare total proceeds with the original investment. IRR solves for the annualized rate that equates the dated cash flows.",
    "Interviewers test both formulas and the difference between them. Explain why the same MoIC produces a higher IRR over a shorter holding period and how dividend recapitalizations affect timing.",
    "Do not calculate returns from Enterprise Value alone. Sponsors receive equity value after debt and other claims are satisfied, and interim proceeds must be included on their actual dates.",
  ),
  "lbo-drivers": teaching(
    "LBO Value Creation comes from growth in operating earnings, repayment of debt, changes in the exit valuation multiple, and interim cash distributions. The first two are operational and financial improvements, while multiple expansion depends heavily on markets.",
    "Bridge entry equity to exit equity by isolating EBITDA growth, net debt reduction, and the effect of the exit multiple. This attribution shows which assumptions genuinely drive the investment result.",
    "Interviewers ask which driver is most defensible and how a sponsor improves returns. Prioritize operational performance and cash conversion before relying on a higher exit multiple.",
    "Do not present multiple expansion as a base-case operating strategy. It can increase returns, but it is generally less controllable than growth, margins, capital efficiency, and debt paydown.",
  ),
  "lbo-covenants": teaching(
    "Credit Protection consists of leverage limits, coverage tests, liquidity requirements, collateral, covenants, and structural terms that protect lenders from downside. These measures determine both debt capacity and the borrower's operating flexibility.",
    "Calculate leverage and coverage using the definitions in the credit agreement, then forecast headroom under base and downside cases. Monitor minimum liquidity, maturity walls, restricted payments, and the collateral supporting each claim.",
    "Interviewers test how lenders evaluate risk and what happens when performance weakens. Explain which metric deteriorates first and what operational or financing actions remain available.",
    "Do not use headline leverage without checking the agreement's EBITDA adjustments and debt definition. Aggressive add-backs can make reported covenant headroom look stronger than underlying credit quality.",
  ),
  "lbo-sensitivities": teaching(
    "Returns Sensitivities show how sponsor outcomes change when entry price, leverage, operating performance, interest rates, holding period, or exit value differs from the base case. They identify the assumptions with the greatest downside and upside impact.",
    "Vary economically connected inputs in a controlled table, recalculate debt paydown and exit equity, and present both MoIC and IRR. Use downside cases that remain operationally coherent rather than changing one number in isolation.",
    "Interviewers ask which variables matter most and how much downside the capital structure can absorb. Explain the transmission from each assumption to cash flow, debt, and exit proceeds.",
    "Do not use sensitivities to conceal an unrealistic base case. The central underwriting case must stand on its own, and the downside should reflect a plausible business scenario.",
  ),
  "lbo-sponsor-actions": teaching(
    "Sponsor Actions are financing and ownership decisions made during the holding period, including dividend recapitalizations, add-on acquisitions, management rollovers, refinancings, and partial exits. Each action changes risk, liquidity, or the timing of equity proceeds.",
    "Model the new sources and uses, fees, interest expense, ownership, and cash distributions created by the action. Recalculate leverage, covenant headroom, and sponsor returns after the transaction.",
    "Interviewers test why a sponsor would recapitalize or pursue an add-on and whether the action creates value. Separate earlier cash realization from true improvement in total enterprise value.",
    "Do not assume a dividend recapitalization creates operating value. It returns capital earlier and can increase IRR, but it also raises leverage and reduces downside protection.",
  ),

  "rx-distress": teaching(
    "Distress Diagnosis determines whether a company's problem comes primarily from weak operations, an unsustainable capital structure, a temporary liquidity shortage, or a combination of all three. The diagnosis drives which restructuring tools are feasible.",
    "Bridge revenue and EBITDA to free cash flow, map debt service and maturities, and compare enterprise value with funded obligations. Separate short-term cash timing from a permanent inability to support the debt load.",
    "Interviewers expect a structured assessment of business viability, liquidity, and solvency. Explain whether the company needs time, new money, debt reduction, operational change, or an in-court process.",
    "Do not label a company distressed simply because its bond price fell or leverage is high. The critical questions are whether it can meet obligations and whether the underlying business can generate sustainable value.",
  ),
  "rx-seniority": teaching(
    "Seniority determines the order in which creditor claims receive value in a restructuring or liquidation. Priority depends on contractual ranking, collateral, guarantees, legal entity, and structural position, not only on an instrument's name.",
    "Map each debt claim to its borrower, guarantors, collateral, liens, and contractual subordination. Apply value first where it legally resides, then move through the waterfall according to enforceable priority.",
    "Interviewers test structural subordination and why similarly named securities can have different recoveries. Draw the legal entities and identify which assets support each claim.",
    "Do not assume all secured debt ranks together or that holding-company debt shares in subsidiary value equally. Collateral packages, guarantees, and entity boundaries can materially change recovery.",
  ),
  "rx-liquidity": teaching(
    "Liquidity is the cash and immediately available funding a company can use to meet obligations as they come due. Liquidity runway measures how long those resources can cover cash burn, interest, maturities, and operating needs.",
    "Start with unrestricted cash, add available revolver capacity and credible inflows, then subtract operating burn, required payments, minimum cash, and near-term maturities. Timing within the forecast matters.",
    "Interviewers ask how long the company has and which action buys the most time. State the assumptions behind availability, cash burn, covenant access, and minimum operating cash.",
    "Do not treat gross cash or an undrawn revolver as fully available without restrictions. Trapped cash, borrowing-base limits, covenants, and minimum liquidity can reduce usable resources.",
  ),
  "rx-credit-metrics": teaching(
    "Credit Metrics measure a borrower's ability to support and repay debt. Leverage compares debt with earnings, while interest and fixed-charge coverage compare recurring cash generation with required payments.",
    "Calculate metrics using definitions consistent with the debt documents and normalize both debt and EBITDA. Analyze trends, cash conversion, maturity timing, and downside performance rather than relying on one ratio.",
    "Interviewers test which metric best explains a credit and how deterioration appears. Connect operating changes to leverage, coverage, liquidity, covenant headroom, and refinancing capacity.",
    "Do not treat adjusted EBITDA as cash or compare inconsistent leverage definitions. Capital expenditures, working capital, taxes, and aggressive add-backs can make headline ratios misleading.",
  ),
  "rx-debt-returns": teaching(
    "Debt Returns combine contractual coupon, purchase price, repayment timing, and expected recovery to measure the return earned by a creditor. In distress, expected value and downside recovery often matter more than stated yield.",
    "Model cash interest, payment-in-kind interest, amortization, maturity proceeds, and scenario-weighted recovery on actual dates. Compare yield to maturity with expected return when default or restructuring is possible.",
    "Interviewers ask why a high-yielding bond may still be unattractive and how price affects return. Explain the probability and timing of each recovery outcome, not only the promised coupon.",
    "Do not use yield to maturity as an expected return when full repayment is unlikely. A mathematically high yield can simply reflect a market price that anticipates significant loss.",
  ),
  "rx-alternatives": teaching(
    "Restructuring Alternatives are the operational and financial actions available to address liquidity or solvency problems. They include amendments, maturity extensions, exchange offers, asset sales, new money, liability management, and formal court processes.",
    "Evaluate each alternative against the amount of relief needed, stakeholder consent, timing, cost, business disruption, and resulting capital structure. The chosen solution must address the actual diagnosis rather than only delay it.",
    "Interviewers expect you to compare out-of-court and in-court options and identify required stakeholder support. Explain what each option changes in cash, debt, priority, and control.",
    "Do not recommend the least disruptive option if it leaves leverage or liquidity unsustainable. A short extension can destroy value when the business needs a comprehensive balance-sheet reset.",
  ),
  "rx-negotiations": teaching(
    "Creditor Negotiations reflect the competing economic and legal incentives of lenders, bondholders, sponsors, shareholders, and other stakeholders. Each group evaluates recoveries, priority, timing, control, and the alternatives available if no agreement is reached.",
    "Estimate each group's recovery under realistic outcomes, identify consent thresholds and blocking positions, and determine which parties can provide new money or delay a transaction. Negotiating leverage comes from credible alternatives.",
    "Interviewers ask who controls the process and why stakeholders may accept less than their contractual claim. Discuss value break, execution risk, cost, and the consequences of forcing a formal process.",
    "Do not assume creditors within one class have identical objectives. Purchase price, hedging, investment mandate, liquidity needs, and ownership of other securities can change incentives.",
  ),
  "rx-rescue-financing": teaching(
    "Rescue Financing provides new capital to a distressed company so it can continue operating or complete a restructuring. The financing often receives enhanced priority, collateral, pricing, or governance rights because existing risk is high.",
    "Model the amount needed, cash runway created, fees, interest, maturity, collateral, and repayment priority. Test whether the business can support the financing and whether existing creditors are primed or diluted.",
    "Interviewers test why anyone would lend into distress and what protections make the investment viable. Explain the source of repayment and the legal or contractual priority supporting recovery.",
    "Do not treat new money as a solution by itself. If the operating business or post-transaction capital structure remains unsustainable, rescue financing only postpones the problem.",
  ),
  "rx-distressed-valuation": teaching(
    "Distressed Valuation estimates enterprise value when cash flow, capital structure, and going-concern status are uncertain. It uses normalized operating cases, market evidence, asset values, and scenario analysis to determine how much value is available for stakeholders.",
    "Develop base, downside, and recovery cases, choose methods appropriate to the business, and adjust for liquidity, execution, and restructuring costs. Compare going-concern value with liquidation or asset-sale outcomes when relevant.",
    "Interviewers ask why standard valuation methods become less reliable in distress. Explain how forecast risk, cyclicality, constrained liquidity, and the valuation date affect the range.",
    "Do not apply healthy-company peer multiples without adjusting for lower earnings quality, financing constraints, and failure risk. The output must reflect the company's actual path to realizing value.",
  ),
  "rx-recovery": teaching(
    "Recovery Outcomes allocate the available enterprise or collateral value among creditor and equity classes according to priority. A recovery waterfall shows where value is sufficient to repay a class and where the value breaks.",
    "Start with distributable value after administrative and priority costs, then apply it through secured, unsecured, subordinated, and equity claims in legal order. Divide each class's distribution by its allowed claim.",
    "Interviewers test fulcrum security identification and changes in recovery as enterprise value moves. Show both the dollar allocation and percentage recovery for every class.",
    "Do not distribute value pro rata across the entire capital structure. Priority, collateral, guarantees, and entity location determine which claims receive value first.",
  ),
} satisfies Record<string, BaseTeaching>;

/**
 * Worked examples are keyed separately so a missing one is a compile error
 * rather than a concept that quietly teaches without ever showing a number.
 */
const EXAMPLES: Record<keyof typeof BASE_TEACHING, string> = {
  "acc-income-statement":
    "A software company bills $1,000 of subscriptions, records $400 of cost of revenue and $300 of operating expenses, pays $50 of interest, and faces a 25% tax rate. Operating profit is $300, pre-tax income is $250, tax is $63, and Net Income is $187. Every line answers a different question: $300 is what the business earns from operations, and $187 is what is left for common shareholders after lenders and the government are paid.",
  "acc-balance-sheet":
    "A company holds $200 of cash, $150 of receivables and $650 of fixed assets, against $300 of debt, $100 of payables and $600 of equity. Assets of $1,000 equal liabilities of $400 plus equity of $600. Buy $50 of equipment with cash and the totals do not move at all: cash falls $50, fixed assets rise $50, and both sides stay at $1,000, because the company swapped one asset for another rather than creating value.",
  "acc-cash-flow":
    "Net Income is $187, depreciation is $80, receivables rise $40 and payables rise $15. Operating cash flow is 187 + 80 - 40 + 15 = $242. The company earned $187 of profit but collected $242 of cash, because depreciation cost it nothing this period and its suppliers funded part of the quarter. Profit and cash separate the moment accrual timing differs from settlement timing.",
  "acc-linkages":
    "Depreciation rises $100 at a 25% tax rate. On the Income Statement, pre-tax income falls $100 and Net Income falls $75. Cash flow then starts from that lower $75, adds the full $100 straight back because no cash moved, and ends $25 higher. On the Balance Sheet, cash is up $25, net fixed assets are down $100, and retained earnings are down $75. Assets fall $75 and equity falls $75, so the statements still balance.",
  "acc-working-capital":
    "Revenue grows 40% and receivables climb from $100 to $180 while payables move from $60 to $75. Working capital consumes 80 - 15 = $65 of cash in the period. The company is more profitable and less liquid at the same time, which is exactly how a fast-growing business runs out of cash while reporting record earnings.",
  "acc-non-cash":
    "A company books a $200 impairment at a 25% tax rate. Pre-tax income falls $200, Net Income falls $150, and the full $200 is added back in operating cash flow, so cash actually rises $50 from the tax saving. The asset is written down $200 and retained earnings fall $150. No cash left the business, but $200 of asset value was permanently destroyed.",
  "acc-deferred-tax":
    "Book depreciation is $100 while tax depreciation is $160, at a 25% rate. The company pays cash tax on $60 less income, saving $15 today, and records a $15 deferred tax liability. In later years tax depreciation falls below book depreciation, the difference reverses, and the liability unwinds as the company pays the $15 back. The total tax over the asset's life is identical; only its timing moved.",
  "acc-accrual":
    "A company signs a $1,200 annual contract on 1 January and collects the full amount up front. In the first quarter it recognizes $300 of revenue and carries $900 as deferred revenue, a liability. Cash rose $1,200 on day one, but only $300 has been earned. The $900 is an obligation to deliver service, not profit, which is why cash collection alone never tells you how a company performed.",
  "acc-equity":
    "A company opens with $500 of common stock and paid-in capital and $300 of retained earnings. It earns $187, pays $50 of dividends, records $40 of stock compensation, and repurchases $100 of shares. Retained earnings become 300 + 187 - 50 = $437, paid-in capital rises to $540, and treasury stock of $100 sits as a contra-equity account. Total equity is 540 + 437 - 100 = $877.",
  "val-ev-eq":
    "A company trades at $30 with 40 million diluted shares, so Equity Value is $1,200 million. It carries $400 million of debt and $150 million of cash. Enterprise Value is 1,200 + 400 - 150 = $1,450 million. If a buyer acquired the whole business, it would pay $1,200 million to shareholders, assume $400 million owed to lenders, and immediately get $150 million of cash back, so the operating business costs $1,450 million.",
  "val-multiples":
    "The same company posts $200 million of EBITDA and $120 million of Net Income. EV / EBITDA is 1,450 / 200 = 7.3x and P / E is 1,200 / 120 = 10.0x. Both are correct because each pairs the right numerator with the right denominator. Dividing Enterprise Value by Net Income would give 12.1x, a figure that compares a whole-company value with an equity-only earnings stream and therefore means nothing.",
  "val-comps":
    "Five peers trade at 6.4x, 6.9x, 7.3x, 8.1x and 9.6x EBITDA, with a median of 7.3x. Applying a 7.0x to 8.0x range to $200 million of EBITDA gives an Enterprise Value of $1,400 million to $1,600 million, or roughly $28.75 to $33.75 per share after the debt and cash bridge. The 9.6x peer is excluded from the range as an outlier growing twice as fast, and the reason is stated rather than hidden in a median.",
  "val-precedents":
    "A target trades at $40 undisturbed and is acquired for $52 per share, a 30% premium, at 9.5x EBITDA against a trading comps median of 7.3x. The 2.2 turn gap is what the buyer paid for control and expected synergies. That is why precedent multiples price a sale of the company while comps price a share of it, and why the two sets rarely agree.",
  "val-methodologies":
    "One company values at $1,400 to $1,600 million on comps, $1,600 to $1,900 million on precedents, and $1,500 to $1,750 million on a DCF. The right answer is not the $1,625 million average. It is that a minority stake is worth roughly $1,500 million while control is worth closer to $1,800 million, and that the DCF sits between them because its growth assumptions already embed part of the improvement a buyer would pay for.",
  "val-ebitda":
    "Reported EBITDA is $180 million, including a $15 million legal settlement and $5 million of severance from a completed restructuring, and excluding $10 million of run-rate rent on a facility just added. Adjusted EBITDA is 180 + 15 + 5 - 10 = $190 million. At 7.5x, those adjustments move Enterprise Value by $75 million, which is why every add-back has to survive the question of whether it will genuinely not recur.",
  "val-diluted":
    "A company has 40 million basic shares, 4 million options at a $20 strike, and a $30 share price. Exercise brings in $80 million, which repurchases 80 / 30 = 2.7 million shares, so 1.3 million net new shares are added and the diluted count is 41.3 million. At a $1,239 million equity value the share price is $30.00 on a diluted basis rather than $30.98 on basic, and the difference is real money in a per-share negotiation.",
  "dcf-framework":
    "A business generates unlevered free cash flows of $80, $90, $100, $110 and $120 million over five years, discounted at a 9% WACC, with a terminal value of $2,000 million. The forecast cash flows are worth about $383 million today and the discounted terminal value about $1,300 million, so Enterprise Value is roughly $1,683 million. Terminal value is 77% of the answer, which is the first thing to say out loud before anyone asks.",
  "dcf-ufcf":
    "Start from EBIT of $250 million at a 25% tax rate: after-tax EBIT is $187.5 million. Add $80 million of depreciation and amortization, subtract $70 million of capital expenditure and a $15 million increase in working capital. Unlevered free cash flow is 187.5 + 80 - 70 - 15 = $182.5 million. Interest never appears, because this cash flow belongs to lenders and shareholders together and the discount rate already prices the debt.",
  "dcf-forecasting":
    "Revenue of $1,000 million grows 8% then decelerates by a point a year to 4% by year five. EBITDA margin expands from 20.0% to 22.0% as fixed costs are spread, capital expenditure runs at 6% of revenue, and working capital absorbs 12% of each year's revenue growth. Year five revenue is about $1,320 million and EBITDA about $290 million. Every one of those figures is a claim someone can challenge, which is the point of building it driver by driver.",
  "dcf-taxes":
    "EBIT is $250 million and the marginal rate is 25%, so operating taxes in the model are $62.5 million. The company's reported effective rate is 19% because of a one-time foreign benefit and interest deductions. Using 19% would add roughly $15 million a year of cash flow and about $150 million of value, all of it borrowed from financing and non-recurring items rather than from the operating business.",
  "dcf-wacc":
    "Equity is worth $1,200 million at a 10.5% cost of equity, and $400 million of debt costs 6.0% pre-tax, or 4.5% after a 25% tax rate. Weights are 75% equity and 25% debt, so WACC is 0.75 x 10.5% + 0.25 x 4.5% = 9.0%. Book values of debt and equity are not used, because the discount rate has to reflect what investors require on the market value they hold today.",
  "dcf-capm":
    "With a 4.0% risk-free rate, a 5.5% equity risk premium, and a levered beta of 1.18, the cost of equity is 4.0% + 1.18 x 5.5% = 10.5%. That 1.18 comes from unlevering peer betas to a median asset beta of 0.95 and relevering at the target's own 33% debt-to-equity ratio, so the figure reflects this company's capital structure rather than the average of its peers'.",
  "dcf-terminal":
    "Final-year unlevered free cash flow is $190 million. At a 9.0% WACC and 2.5% perpetuity growth, terminal value is 190 x 1.025 / (0.09 - 0.025) = $2,995 million. The exit-multiple method applies 8.0x to $290 million of terminal EBITDA for $2,320 million. The gap of $675 million is the honest range, and reconciling the two is more informative than defending either.",
  "dcf-discounting":
    "Year-three cash flow of $100 million at a 9% WACC is worth 100 / 1.09^3 = $77.2 million on an end-year convention and 100 / 1.09^2.5 = $80.6 million on a mid-year convention. The 4% difference exists because a business collects cash across the year rather than in a lump on 31 December. Whichever convention you choose, the terminal value has to be discounted on the same one.",
  "dcf-bridge":
    "Enterprise Value is $1,683 million. Subtract $400 million of debt, add $150 million of cash, and subtract $60 million of noncontrolling interests: Equity Value is $1,373 million. Divided by 41.3 million diluted shares, that is $33.25 per share. Each adjustment answers one question, which is whether the item is a claim ahead of common shareholders or an asset the operating forecast never counted.",
  "dcf-sensitivity":
    "Flexing WACC from 8.5% to 9.5% and perpetuity growth from 2.0% to 3.0% moves the value per share from $28.10 to $40.60. A 100 basis point move in a discount rate is worth more than a full turn of EBITDA margin here. Stating that ordering is the answer to \"what drives your valuation\", not reciting the base case to two decimal places.",
  "ma-rationale":
    "An acquirer buys a competitor for $1,800 million, expecting $60 million of annual run-rate cost synergies. Capitalized at the acquirer's 8.0x multiple, those savings are worth about $480 million against a $400 million control premium, so the deal creates roughly $80 million of value before integration costs. If the synergies are worth less than the premium, the strategic story does not survive contact with arithmetic.",
  "ma-transaction-value":
    "A target trades at $40 undisturbed with 30 million diluted shares. At a $52 offer, diluted equity value is $1,560 million. Add $350 million of debt, subtract $110 million of cash, and Transaction Value is $1,800 million. The premium is 30%, and the multiple of 9.5x is computed on the $1,800 million, not on the undisturbed $1,200 million, because that is what the buyer actually commits.",
  "ma-accretion":
    "The acquirer earns $300 million with 100 million shares, so EPS is $3.00. It buys a target earning $80 million for $1,560 million, funded with debt at 6% pre-tax, or 4.5% after tax. Foregone earnings are 1,560 x 4.5% = $70 million, so combined Net Income is 300 + 80 - 70 = $310 million on the same 100 million shares. EPS is $3.10, or 3.3% accretive, entirely because the target's earnings yield exceeds the after-tax cost of the debt.",
  "ma-consideration":
    "That same deal funded entirely in stock at a $60 acquirer share price issues 26 million shares. Combined Net Income is $380 million over 126 million shares, giving EPS of $3.02, barely accretive. Debt funding is cheaper because 4.5% after-tax debt costs less than the acquirer's 6.0% earnings yield at 16.7x. Cash and stock are not two payment methods, they are two different prices.",
  "ma-synergies":
    "Management guides to $60 million of run-rate cost synergies, phased 40% in year one and 100% by year three, against $90 million of one-time integration costs and $10 million of revenue dis-synergies from overlapping accounts. Net run-rate benefit is $50 million, and the deal pays back its integration cost in under two years. Break-even is the level of synergies at which EPS is unchanged, which here is about $22 million.",
  "ma-ppa":
    "A buyer pays $1,560 million for equity with a $600 million book value, including $400 million of identifiable intangibles written up at a 25% tax rate. That write-up creates a $100 million deferred tax liability. Goodwill is 1,560 - 600 - 400 + 100 = $660 million. The intangibles amortize over 10 years, adding $40 million of pre-tax expense and $30 million after tax, which is dilution created purely by accounting rather than by cash.",
  "ma-structure":
    "In a stock deal, the acquirer trading at $60 offers $52 per target share, an exchange ratio of 0.867. A fixed exchange ratio hands the target's shareholders the acquirer's price risk between signing and closing; a fixed value deal keeps the $52 and hands that risk to the acquirer. Add a collar and both sides share it inside a band. The structure decides who owns the gap, before anyone argues about price.",
  "ma-process":
    "A broad auction runs 40 outreaches to 12 first-round bids at $46 to $55 per share, then 4 parties into management meetings and confirmatory diligence, then a signed merger agreement at $52 and closing four months later after antitrust clearance. Price discovery happens in the first round, but value protection happens in diligence and the agreement, which is where a $52 headline either survives or is renegotiated.",
  "ma-modeling":
    "The model links a $1,560 million purchase price to $1,300 million of new debt and $260 million of cash, runs $400 million of intangible write-ups through purchase accounting, then builds combined EPS: $300 million plus $80 million of target earnings, less $59 million of after-tax interest, less $30 million of after-tax new amortization, plus $38 million of phased after-tax synergies. Combined Net Income is $329 million, EPS is $3.29, and every one of those five schedules feeds the next.",
  "lbo-mechanics":
    "A sponsor buys a business at 8.0x $150 million of EBITDA, or $1,200 million, funding it with $600 million of debt and $600 million of equity. Five years later EBITDA is $200 million, the exit is at the same 8.0x for $1,600 million, and debt has been paid down to $300 million. Exit equity is $1,300 million against $600 million invested, a 2.2x return. Nothing in that sentence required the multiple to rise.",
  "lbo-candidates":
    "Two businesses each earn $150 million of EBITDA. One converts 80% of EBITDA to free cash flow with 5% maintenance capital expenditure and contracted revenue; the other converts 35% with cyclical volumes and heavy reinvestment. The first can service six turns of leverage through a downturn, the second cannot safely carry three. Leverage capacity is a property of the cash flow, not of the earnings headline.",
  "lbo-sources-uses":
    "Uses are a $1,200 million purchase price, $150 million of refinanced target debt, $45 million of financing and advisory fees, and $15 million of cash to the balance sheet, so $1,410 million in total. Sources are $700 million of new term debt, $120 million of management rollover, and $30 million of cash on hand, leaving sponsor equity of 1,410 - 850 = $560 million. The plug is solved, never assumed, and both sides must total $1,410 million exactly.",
  "lbo-debt":
    "The stack is a $75 million undrawn revolver, a $500 million term loan at SOFR plus 375 basis points amortizing 1% a year, and $200 million of unsecured notes at 8.5% bullet. At a 5% base rate, cash interest is roughly $43 million on the loan and $17 million on the notes. A 75% cash sweep applies free cash flow after the mandatory $5 million amortization, so the term loan repays years ahead of schedule while the notes sit untouched until maturity.",
  "lbo-operating-model":
    "EBITDA of $150 million less $60 million of cash interest, $12 million of capital expenditure, $8 million of working capital and $18 million of cash taxes leaves $52 million of free cash flow before debt repayment. After $5 million of mandatory amortization, the 75% sweep repays another $35 million, so closing debt falls from $700 million to $660 million and next year opens with lower interest. That feedback loop is the entire model.",
  "lbo-returns":
    "A sponsor invests $560 million and exits at $1,300 million after five years. MoIC is 1,300 / 560 = 2.3x, and the IRR is 2.3^(1/5) - 1, or about 18.4%. Achieve the same 2.3x in three years and the IRR jumps to roughly 32%; take seven years and it falls to about 12.6%. The multiple is the same number in all three cases, which is why an IRR without a holding period is not an answer.",
  "lbo-drivers":
    "Entry equity is $560 million and exit equity is $1,300 million, a gain of $740 million. EBITDA growth from $150 million to $200 million at the entry multiple contributes $400 million, debt paydown from $700 million to $460 million contributes $240 million, and half a turn of multiple expansion contributes $100 million. Two thirds of the return came from operations and the balance sheet, and the sponsor controls both.",
  "lbo-covenants":
    "Debt of $700 million against $150 million of EBITDA is 4.7x, with EBITDA of $150 million over $60 million of cash interest giving 2.5x coverage, against a 6.0x leverage covenant and a 2.0x coverage floor. EBITDA can fall to $117 million before the leverage test trips and to $120 million before coverage does, so the company has roughly 20% of headroom. Covenants convert a forecast into a deadline.",
  "lbo-sensitivities":
    "Base case returns are 2.3x and 18.4%. Paying half a turn more at entry cuts them to 2.1x and 16.0%. Exiting half a turn lower cuts them to 2.0x and 15.0%. Missing the EBITDA plan by 10% cuts them to 1.9x and 13.7%. Doing all three together produces 1.5x and 8.4%, which is the number the investment committee actually wants to hear.",
  "lbo-sponsor-actions":
    "Two years in, the company has delevered to 3.2x and the market will support 4.5x. The sponsor raises $190 million of incremental debt and pays itself a dividend, returning a third of its $560 million before any exit. MoIC on the remaining stake barely moves, but the IRR rises sharply because $190 million came back early. The trade is return timing for a thinner cushion if the plan slips.",
  "rx-distress":
    "A company earns $120 million of EBITDA against $900 million of debt, or 7.5x, with $95 million of cash interest and covenants set at 6.0x. Margins are flat and volumes are stable. This is not a business problem, it is a balance sheet carrying twice the debt the business can service, and the remedy is a capital structure solution rather than a cost programme.",
  "rx-seniority":
    "Value of $700 million is available against $500 million of first-lien debt, $250 million of second-lien, and $300 million of unsecured notes issued at the holding company. First lien recovers 100%, second lien recovers 200 / 250 = 80%, and the holdco notes recover nothing, because they sit behind every claim at the operating subsidiary that actually owns the assets. Structural subordination is a matter of which entity signed, not of what the document is called.",
  "rx-liquidity":
    "The company holds $40 million of cash and $60 million of undrawn revolver, against a burn of $12 million a month, a $25 million interest payment due in 90 days, and a $150 million maturity in 14 months. Runway is 100 / 12 = 8.3 months, and the interest payment cuts it to about 6 months. The real deadline is not the maturity a year out, it is the coupon one quarter out.",
  "rx-credit-metrics":
    "Debt of $900 million over $120 million of EBITDA is 7.5x gross and 7.2x net of $40 million of cash. Interest coverage is 120 / 95 = 1.3x, and after $30 million of capital expenditure and $10 million of amortization, fixed-charge coverage is 90 / 135 = 0.7x. The company covers its interest on paper and cannot fund itself in practice, which is why coverage below one on a fixed-charge basis is the metric that matters.",
  "rx-debt-returns":
    "Unsecured notes with a 7% coupon trade at 55 cents on the dollar with three years to maturity, a current yield of 12.7% and a yield to maturity near 30%. If the restructuring delivers a 65% recovery in 18 months, the return is roughly 18% annualized. If it delivers 40%, the position loses about 27%. The price is only a bet on where value breaks in the stack.",
  "rx-alternatives":
    "Facing a $150 million maturity, the company can amend and extend at a 200 basis point higher coupon and a $6 million fee, exchange into new second-lien paper at 70 cents to cut debt by $45 million, sell a division for $200 million at 6.0x, or raise $100 million of new money ahead of everyone. The amendment buys time, the exchange cuts debt, the sale cuts both debt and earnings, and only one of them fixes 7.5x leverage.",
  "rx-negotiations":
    "First-lien lenders expect a full recovery and want a quick sale. Second-lien lenders at an 80% recovery want more time for value to rebuild. Unsecured holders recovering nothing want to litigate valuation, because their entire outcome depends on the enterprise being worth more than $750 million. The sponsor, out of the money, will trade new equity for a release. Every position follows directly from where each party sits in the waterfall.",
  "rx-rescue-financing":
    "A $100 million new-money facility priced at 12% with a 3% fee, secured by unencumbered assets and priming existing liens, buys eight months of runway at a $12 million monthly burn. It works only if the eight months produce a restructuring or a sale that repays it. If leverage is still 7.5x when the money runs out, the facility has converted an existing creditor's recovery into a new creditor's claim.",
  "rx-distressed-valuation":
    "Going-concern value at 6.0x a normalized $120 million of EBITDA is $720 million, against a downside case at 5.0x $95 million, or $475 million, and a liquidation estimate of $400 million net of costs. Value breaks in the second lien in the base case and in the first lien in the downside. The range is not a rounding matter here, it decides which class controls the outcome.",
  "rx-recovery":
    "Distributable value is $700 million after $30 million of administrative costs. First-lien claims of $500 million recover in full, second-lien claims of $250 million receive the remaining $200 million for an 80% recovery, and $300 million of unsecured claims recover nothing. The second lien is the fulcrum, so it takes the equity in the reorganized company and controls the plan, while a $50 million move in value changes its recovery by 20 points.",
};

export const CONCEPT_TEACHING: Record<string, ConceptTeaching> = Object.fromEntries(
  Object.entries(BASE_TEACHING).map(([id, base]) => [
    id,
    { ...base, example: EXAMPLES[id as keyof typeof BASE_TEACHING] },
  ]),
);

export function getConceptTeaching(conceptId: string): ConceptTeaching {
  const entry = CONCEPT_TEACHING[conceptId];
  if (!entry) throw new Error(`Missing teaching content for ${conceptId}`);
  return entry;
}

