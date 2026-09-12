/**
 * Jargon the lessons lean on.
 *
 * A concept's own name is never marked: its heading and its definition sit
 * inches apart, so a tooltip repeating the definition is noise. What a student
 * actually stalls on is the vocabulary *inside* that definition, the MoIC in
 * "Returns sensitivities" or the WACC in "Terminal value". Those are the terms
 * here, each written to be understood without any of the others.
 *
 * Only the first use of a term in a lesson page is marked, so this list can be
 * generous without turning a page into a field of underlines.
 */
export const JARGON: Record<string, string> = {
  EBITDA:
    "Earnings before interest, taxes, depreciation and amortization. A rough proxy for operating cash earnings that ignores capital structure and accounting depreciation policy, which is why it is used to compare businesses financed differently.",
  EBIT:
    "Earnings before interest and taxes, also called operating profit. It is EBITDA after depreciation and amortization, so unlike EBITDA it charges the business for the assets it consumes.",
  "Net Income":
    "The profit left for common shareholders after every cost, including interest to lenders and tax to the government. It is the bottom line of the Income Statement and the starting point of the Cash Flow Statement.",
  "Enterprise Value":
    "What the whole operating business is worth to everyone who funded it, debt and equity together. Equity Value plus debt and other senior claims, minus cash and other non-operating assets.",
  "Equity Value":
    "What the common shares are worth in total: share price times fully diluted shares. It is the residual left after every claim ahead of shareholders has been settled.",
  "unlevered free cash flow":
    "Cash the operating business generates for all capital providers before any interest is paid. After-tax operating profit, plus non-cash charges, less capital expenditure and the increase in working capital.",
  "free cash flow":
    "Cash left after a business pays for the operations and reinvestment needed to keep running. It is what is actually available to repay debt, pay dividends, or fund acquisitions.",
  WACC:
    "Weighted average cost of capital: the blended return debt and equity investors require, weighted by the market value of each. It is the discount rate for cash flows that belong to both groups.",
  CAPM:
    "The capital asset pricing model, used to estimate the cost of equity: the risk-free rate plus beta times the equity risk premium. It prices only the risk an investor cannot diversify away.",
  beta:
    "How much a stock moves relative to the wider market. A beta of 1.2 means the shares tend to move 20% more than the market in both directions, which implies a higher required return.",
  "equity risk premium":
    "The extra annual return investors demand for holding stocks instead of government bonds. Typically estimated at 4% to 6% and applied to every company through its beta.",
  "risk-free rate":
    "The return on a government bond of comparable duration, used as the floor return in a cost of equity. It represents what an investor could earn taking no credit risk at all.",
  "cost of equity":
    "The annual return shareholders require to hold the stock, given its risk. It is always higher than the cost of debt, because equity is paid last and its return is not contractual.",
  "terminal value":
    "The value of every cash flow beyond the explicit forecast, captured in a single figure at the end of the final year. In most discounted cash flow models it is the majority of the answer.",
  "perpetuity growth":
    "The rate at which final-year cash flow is assumed to grow forever. It must sit below long-run economic growth, because a business growing faster than the economy forever would eventually become the economy.",
  "exit multiple":
    "A valuation multiple applied to final-year earnings to estimate terminal value or a sale price. Holding it flat against the entry multiple isolates operating performance from market movement.",
  LTM: "Last twelve months. Actual reported results for the most recent four quarters, used when a multiple should reflect what a business has genuinely delivered rather than what it is forecast to deliver.",
  NTM: "Next twelve months. Forecast results for the coming four quarters, used when the current period is unrepresentative and the market is already pricing the recovery.",
  "treasury stock method":
    "The standard way to count option dilution. Assume in-the-money options are exercised, then assume the company uses the exercise proceeds to buy back shares at the current price, and add only the net new shares.",
  accretion:
    "An increase in the acquirer's earnings per share caused by a transaction. It happens when the earnings acquired exceed the after-tax cost of the cash, debt, or shares used to pay for them.",
  dilution:
    "A decrease in earnings per share, either because a transaction costs more than the earnings it adds, or because new shares spread the same earnings across a larger count.",
  goodwill:
    "The accounting plug in an acquisition: what the buyer paid above the fair value of the identifiable assets acquired. It is not amortized, but it must be tested for impairment.",
  "purchase accounting":
    "The rules for recording an acquisition, which restate the target's assets and liabilities to fair value, create new intangibles and deferred taxes, and leave goodwill as the balancing figure.",
  synergies:
    "The value a buyer expects to create that neither company could achieve alone, usually cost savings from removing duplication and sometimes revenue gains from cross-selling.",
  "dis-synergies":
    "Value lost because of a transaction: customers who will not buy from the combined company, employees who leave, or contracts renegotiated on worse terms. Real, and routinely left out of a buyer's own numbers.",
  "control premium":
    "The extra amount paid above an undisturbed share price to acquire an entire company rather than a minority stake. It buys the right to direct strategy, capital, and management.",
  "undisturbed share price":
    "A company's share price before any leak, rumour, or announcement of a deal moved it. Premiums are measured against this price, because the post-leak price already contains part of the offer.",
  "capital expenditure":
    "Cash spent on long-lived assets such as property, plant, and equipment. It never touches the Income Statement directly; it appears as an investing outflow and is expensed later through depreciation.",
  "working capital":
    "The short-term operating assets and liabilities a business needs to run, mainly receivables, inventory, and payables. Growth in it consumes cash even when the business is profitable.",
  "deferred revenue":
    "Cash collected before the service is delivered. It is a liability, not revenue, and it becomes revenue only as the company performs the work it has already been paid for.",
  "contra-asset":
    "An account that sits against an asset and reduces it, such as accumulated depreciation against gross fixed assets. It records value consumed without erasing the original cost.",
  "noncontrolling interests":
    "The portion of a consolidated subsidiary the parent does not own. Because consolidated earnings include all of that subsidiary, its outside share must be removed when bridging from enterprise to equity value.",
  "retained earnings":
    "Cumulative profit the company has kept rather than paid out. Net Income adds to it every period and dividends subtract from it, which is how the Income Statement reaches the Balance Sheet.",
  "diluted shares":
    "The share count including everything that could reasonably become a share: in-the-money options, restricted awards, and convertible securities. Per-share values are computed on this count, not the basic one.",
  MoIC: "Multiple on invested capital: total proceeds divided by the equity invested. A 2.5x MoIC means every dollar came back as two and a half, and it says nothing at all about how long that took.",
  IRR: "Internal rate of return: the annualized return that sets the present value of all cash flows to zero. Unlike MoIC it is highly sensitive to timing, so the same multiple earned faster is a higher IRR.",
  "sponsor equity":
    "The cash a private equity firm puts into a buyout from its fund. In a sources and uses schedule it is solved as the balancing figure, not chosen: it is whatever the other sources do not cover.",
  "rollover equity":
    "Value that existing owners or management leave in the deal instead of taking out in cash. It reduces the sponsor's cheque and keeps the people running the business invested in the outcome.",
  revolver:
    "A revolving credit facility a company can draw on and repay as needed, like a corporate credit card. It is usually undrawn at close and exists to cover working capital swings and short-term liquidity.",
  "cash sweep":
    "A requirement to use a fixed share of surplus free cash flow to repay debt early. It accelerates deleveraging, which is one of the main ways a sponsor creates equity value.",
  PIK: "Payment in kind. Interest that accrues onto the principal balance instead of being paid in cash, preserving near-term liquidity while the debt owed grows every period.",
  covenant:
    "A contractual test a borrower must keep passing, such as a maximum leverage ratio or minimum interest coverage. Breaching one hands the lenders leverage long before any payment is actually missed.",
  "basis points":
    "Hundredths of a percentage point. A margin of 375 basis points is 3.75%, and the unit exists because in credit and rates a tenth of a percent is a real amount of money.",
  SOFR: "The secured overnight financing rate, the benchmark most floating-rate loans are priced against. A loan at SOFR plus 375 basis points costs the benchmark plus 3.75%, so its cost moves with rates.",
  leverage:
    "How much debt a business carries, usually quoted as total debt divided by EBITDA. Six turns of leverage means debt equal to six years of operating earnings before interest, taxes and depreciation.",
  "interest coverage":
    "EBITDA or EBIT divided by cash interest. It answers how many times over the company's earnings cover the cost of its debt, and below roughly 1.5x there is very little room to absorb a bad year.",
  "fixed-charge coverage":
    "A stricter coverage test that charges the company for everything it cannot avoid: interest, mandatory debt repayment, and often maintenance capital expenditure. Below 1.0x the business cannot fund itself.",
  "structural subordination":
    "Being behind other creditors because of which entity you lent to, not what the document says. Debt at a holding company is paid only from what is left after the operating subsidiary's own lenders are satisfied.",
  waterfall:
    "The order in which value is distributed in a restructuring: administrative costs, then secured, unsecured, subordinated, and finally equity. Each class is paid in full before the next receives anything.",
  "fulcrum security":
    "The class of debt where value runs out, so it is paid partly and no more. It is the claim that converts into the equity of the reorganized company and therefore controls the negotiation.",
  "DIP financing":
    "Debtor-in-possession financing: new money lent to a company already in bankruptcy, granted priority ahead of existing claims by the court so that someone is willing to lend at all.",
  priming:
    "Placing new debt ahead of existing secured lenders in priority. It rescues the company's liquidity by taking value directly from the creditors who thought they were first in line.",
  "going concern":
    "Valuing a business on the assumption it keeps operating. The alternative is liquidation value, and the gap between the two is the value that only exists while the business stays alive.",
  "liquidation value":
    "What the assets would fetch sold off individually, net of the costs of selling them. It is the floor under a distressed valuation and the test of whether continuing to operate is worth anything.",
  "add-back":
    "An expense removed from reported earnings on the grounds it will not recur. Every add-back raises the multiple's denominator and therefore the price, so each one has to survive the question of whether it is genuinely one-time.",
};

export const JARGON_TERMS = Object.entries(JARGON).map(([term, definition]) => ({
  term,
  definition,
}));
