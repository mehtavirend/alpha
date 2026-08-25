import type { Module } from "../types";

export const ma: Module = {
  id: "ma",
  name: "M&A",
  tagline: "Accretion, dilution, synergies",
  description:
    "Deal math and deal logic. Accretion/dilution is the mental arithmetic bankers do in meetings, and interviewers know it.",
  accent: "#a78bfa",
  icon: "◐",
  concepts: [
    {
      id: "ma-accretion",
      moduleId: "ma",
      name: "Accretion / Dilution",
      blurb: "Whether a deal raises or lowers the acquirer's EPS.",
    },
    {
      id: "ma-consideration",
      moduleId: "ma",
      name: "Cash vs. Stock vs. Debt",
      blurb: "How the funding mix drives the EPS outcome.",
    },
    {
      id: "ma-synergies",
      moduleId: "ma",
      name: "Synergies",
      blurb: "Cost versus revenue synergies and who captures them.",
    },
    {
      id: "ma-ppa",
      moduleId: "ma",
      name: "Purchase Price Allocation",
      blurb: "Goodwill, asset write-ups, and the deferred tax that follows.",
    },
    {
      id: "ma-process",
      moduleId: "ma",
      name: "Deal Process",
      blurb: "Auctions, negotiated deals, and the banker's role.",
    },
  ],
  levels: [
    {
      id: "ma-1",
      moduleId: "ma",
      index: 1,
      title: "Accretion / Dilution Basics",
      summary: "The shortcut rule and the arithmetic behind it.",
      difficulty: "fundamentals",
      questions: [
        {
          id: "ma-1-q1",
          kind: "choice",
          concepts: ["ma-accretion"],
          difficulty: "fundamentals",
          prompt:
            "In an all-stock deal with no synergies, when is the transaction accretive to the acquirer's EPS?",
          options: [
            {
              id: "a",
              text: "When the acquirer's P/E is higher than the P/E it pays for the target",
            },
            {
              id: "b",
              text: "When the target is larger than the acquirer",
              rebuttal:
                "Relative size affects the magnitude of the impact, not its direction. A tiny deal at a punitive multiple is still dilutive.",
            },
            {
              id: "c",
              text: "When the acquirer has more cash than debt",
              rebuttal:
                "Balance sheet strength is irrelevant in an all-stock deal, where no cash changes hands.",
            },
          ],
          answerId: "a",
          explanation:
            "In an all-stock deal you are trading your own earnings stream for the target's. If your stock is valued at 20x and you buy earnings at 15x, you acquire more earnings than you give up, so EPS rises. The intuition: buy earnings more cheaply than the market values yours.",
        },
        {
          id: "ma-1-q2",
          kind: "numeric",
          concepts: ["ma-accretion", "ma-consideration"],
          difficulty: "core",
          context:
            "Acquirer: net income $100m, 50m shares, share price $40. Target: net income $30m, purchase equity value $450m. All-stock deal, no synergies, no transaction fees.",
          prompt: "What is the combined pro forma EPS?",
          answer: 2.12,
          tolerance: 0.02,
          unit: "$",
          explanation:
            "Shares issued = 450 / 40 = 11.25m, so pro forma shares are 61.25m. Combined net income = 100 + 30 = 130. Pro forma EPS = 130 / 61.25 = $2.12 versus standalone $2.00 — about 6% accretive. Sense-check with the rule: acquirer P/E is 20x, target is bought at 450/30 = 15x, so accretion was expected.",
          hint: "New shares = purchase price divided by the acquirer's share price.",
        },
        {
          id: "ma-1-q3",
          kind: "numeric",
          concepts: ["ma-accretion", "ma-consideration"],
          difficulty: "core",
          context:
            "Same deal: acquirer net income $100m, 50m shares. Target net income $30m, price $450m. Now funded entirely with cash earning 3% pre-tax interest. Tax rate 25%.",
          prompt: "What is pro forma EPS?",
          answer: 2.4,
          tolerance: 0.02,
          unit: "$",
          explanation:
            "Forgone interest = 450 × 3% = 13.5 pre-tax, or 10.125 after tax. Combined net income = 100 + 30 − 10.125 = 119.875. Share count is unchanged at 50m, so EPS = $2.40 — about 20% accretive. Cash deals are usually the most accretive because idle cash earns almost nothing relative to the target's earnings yield.",
          hint: "The only cost of a cash deal is the after-tax interest you stop earning.",
        },
        {
          id: "ma-1-q4",
          kind: "order",
          concepts: ["ma-consideration"],
          difficulty: "core",
          prompt:
            "Rank the three funding methods from MOST to LEAST accretive, in the typical rate environment.",
          steps: [
            { id: "s1", text: "Cash — you give up a low after-tax interest yield" },
            { id: "s2", text: "Debt — you pay a higher but still tax-deductible interest cost" },
            { id: "s3", text: "Stock — you give up equity valued at a high P/E, the most expensive currency" },
          ],
          explanation:
            "Compare the after-tax cost of each currency to the target's earnings yield (the inverse of the purchase P/E). Cash forgoes maybe 2-4% pre-tax, debt costs perhaps 6-8% pre-tax but is deductible, and stock costs the inverse of the acquirer's P/E — 5% at 20x. The ranking flips when rates are high or the acquirer's stock is expensive, and saying so shows you understand the mechanism rather than the mnemonic.",
        },
      ],
    },
    {
      id: "ma-2",
      moduleId: "ma",
      index: 2,
      title: "Synergies & Deal Rationale",
      summary: "What synergies actually are, who pays for them, and why deals fail.",
      difficulty: "core",
      questions: [
        {
          id: "ma-2-q1",
          kind: "choice",
          concepts: ["ma-synergies"],
          difficulty: "core",
          prompt:
            "Why do bankers and investors weight cost synergies more heavily than revenue synergies?",
          options: [
            {
              id: "a",
              text: "Cost synergies are within management's control and can be quantified line by line; revenue synergies depend on customer behavior and are rarely realized in full",
            },
            {
              id: "b",
              text: "Cost synergies are larger in dollar terms",
              rebuttal:
                "Projected revenue synergies are frequently the larger number. Credibility, not size, is the reason they are discounted.",
            },
            {
              id: "c",
              text: "Revenue synergies are not tax-deductible",
              rebuttal:
                "Both flow through the income statement normally. Deductibility is not the distinction.",
            },
          ],
          answerId: "a",
          explanation:
            "Closing a facility or removing duplicate corporate functions is a decision the acquirer makes unilaterally, with a named cost and a timeline. Cross-selling to the target's customers requires those customers to cooperate. In practice acquirers routinely hit cost targets and miss revenue targets, so the market gives roughly full credit to the former and heavy discount to the latter.",
        },
        {
          id: "ma-2-q2",
          kind: "numeric",
          concepts: ["ma-synergies", "ma-accretion"],
          difficulty: "advanced",
          context:
            "Acquirer net income $100m, 50m shares, price $40. Target net income $30m, price $450m, all stock. Now assume $20m of pre-tax annual cost synergies. Tax rate 25%.",
          prompt: "What is pro forma EPS with synergies?",
          answer: 2.37,
          tolerance: 0.02,
          unit: "$",
          explanation:
            "After-tax synergies = 20 × 0.75 = 15. Combined net income = 100 + 30 + 15 = 145. Shares = 50 + 11.25 = 61.25m. EPS = 145 / 61.25 = $2.37, about 18% accretive versus 6% without synergies. This is why the synergy number is the most negotiated line in a merger model — it is doing most of the work.",
        },
        {
          id: "ma-2-q3",
          kind: "choice",
          concepts: ["ma-synergies", "ma-process"],
          difficulty: "advanced",
          prompt:
            "An acquirer pays a 35% premium and credits the full value of synergies in its model. What is the concern?",
          options: [
            {
              id: "a",
              text: "The premium may have handed the entire synergy value to the target's shareholders, leaving the acquirer with the execution risk and none of the gain",
            },
            {
              id: "b",
              text: "A 35% premium is illegal without a fairness opinion",
              rebuttal:
                "Fairness opinions are standard practice for the board, but no premium level is prohibited.",
            },
            {
              id: "c",
              text: "Synergies cannot be included in a valuation model",
              rebuttal:
                "They routinely are. The question is who captures them and whether they are credible.",
            },
          ],
          answerId: "a",
          explanation:
            "Synergy value must be split. If the premium consumes all of it, the acquirer takes on integration risk for zero economic benefit — the pattern behind most value-destroying deals. The disciplined framing is that the maximum justifiable premium equals the acquirer's share of credible, risk-adjusted synergies.",
        },
        {
          id: "ma-2-q4",
          kind: "multi",
          concepts: ["ma-accretion"],
          difficulty: "advanced",
          prompt:
            "Which factors, on their own, tend to make a deal MORE dilutive?",
          options: [
            { id: "a", text: "Paying a higher premium" },
            { id: "b", text: "Funding with stock instead of cash" },
            { id: "c", text: "Large write-up of intangible assets that must be amortized" },
            { id: "d", text: "Higher interest rate on acquisition debt" },
            {
              id: "e",
              text: "The target having a lower P/E than the acquirer",
              rebuttal:
                "A cheaper target is accretive, not dilutive — you are buying earnings for less than the market pays for yours.",
            },
          ],
          answerIds: ["a", "b", "c", "d"],
          explanation:
            "Anything that raises the cost of the earnings you acquire hurts EPS: a bigger price, expensive stock currency, more interest, or new intangible amortization that suppresses reported net income. Note the last one is a non-cash accounting effect — deals that are GAAP-dilutive on amortization alone can still be excellent economically, which is why acquirers report cash EPS.",
        },
      ],
    },
    {
      id: "ma-3",
      moduleId: "ma",
      index: 3,
      title: "Purchase Price Allocation",
      summary: "Goodwill, write-ups, and the deferred tax liability that surprises people.",
      difficulty: "advanced",
      questions: [
        {
          id: "ma-3-q1",
          kind: "numeric",
          concepts: ["ma-ppa"],
          difficulty: "advanced",
          context:
            "Purchase equity price $1,000m. Target book value of equity $400m. Assets are written up by $200m. Tax rate 25%.",
          prompt: "How much goodwill is created, in millions?",
          answer: 450,
          unit: "$m",
          explanation:
            "The write-up creates a deferred tax liability of 200 × 25% = 50, because the step-up is not deductible for tax in a stock deal. Goodwill = 1,000 − 400 − 200 + 50 = 450. Candidates who forget the DTL get 400 and are wrong by exactly the tax on the write-up.",
          hint: "The asset write-up is not deductible for tax, which creates a liability that adds back to goodwill.",
        },
        {
          id: "ma-3-q2",
          kind: "choice",
          concepts: ["ma-ppa"],
          difficulty: "advanced",
          prompt: "Why does an asset write-up create a deferred tax liability in a stock deal?",
          options: [
            {
              id: "a",
              text: "Book depreciation rises on the written-up basis while the tax basis is unchanged, so future book taxes exceed cash taxes — a liability today",
            },
            {
              id: "b",
              text: "The acquirer owes tax immediately on the write-up",
              rebuttal:
                "No tax is due at close. The liability is a timing construct, not a current payable.",
            },
            {
              id: "c",
              text: "The seller's tax bill transfers to the buyer",
              rebuttal:
                "The seller's capital gains tax is the seller's. The DTL is about the buyer's future book-versus-tax depreciation gap.",
            },
          ],
          answerId: "a",
          explanation:
            "In a stock deal the tax basis carries over, so the extra depreciation from the write-up is a book expense with no tax deduction behind it. Book tax expense will exceed cash tax, and accounting records that future gap now as a deferred tax liability. In an asset deal the step-up IS deductible, no DTL arises, and the buyer gets a real cash tax shield — the reason buyers prefer asset deals and sellers resist them.",
        },
        {
          id: "ma-3-q3",
          kind: "choice",
          concepts: ["ma-ppa", "ma-accretion"],
          difficulty: "interview",
          prompt: "What does goodwill actually represent, and what happens to it after closing?",
          options: [
            {
              id: "a",
              text: "The premium paid above the fair value of identifiable net assets. It is not amortized, but it is tested for impairment at least annually",
            },
            {
              id: "b",
              text: "The value of the target's brand, amortized over 15 years",
              rebuttal:
                "Identifiable intangibles such as brands and customer relationships are separated out and amortized. Goodwill is the residual that remains after those are recognized.",
            },
            {
              id: "c",
              text: "The synergies expected from the deal, written off at closing",
              rebuttal:
                "Goodwill is capitalized on the balance sheet, not expensed at close, and it is a residual figure rather than a synergy estimate.",
            },
          ],
          answerId: "a",
          explanation:
            "Goodwill is a plug: purchase price less the fair value of identifiable net assets acquired. Under current US GAAP it is not amortized, so it sits on the balance sheet until an impairment test says the reporting unit is worth less than carrying value. A large goodwill impairment is the accounting system publicly conceding the acquirer overpaid.",
        },
      ],
    },
    {
      id: "ma-4",
      moduleId: "ma",
      index: 4,
      title: "Interview Drills: M&A",
      summary: "Break-even synergies, seller motivations, and defending a deal.",
      difficulty: "interview",
      questions: [
        {
          id: "ma-4-q1",
          kind: "numeric",
          concepts: ["ma-accretion", "ma-synergies"],
          difficulty: "interview",
          context:
            "An all-stock deal is dilutive by $9m of net income. Tax rate 25%.",
          prompt:
            "How much in PRE-TAX annual synergies is needed to break even, in millions?",
          answer: 12,
          unit: "$m",
          explanation:
            "You need $9m of after-tax benefit, so pre-tax synergies = 9 / (1 − 0.25) = $12m. Break-even synergies are a standard output of a merger model because they reframe the question usefully: instead of arguing about whether a deal is accretive, you ask whether management can credibly deliver $12m of cost savings.",
          hint: "Synergies are stated pre-tax but reach EPS after tax.",
        },
        {
          id: "ma-4-q2",
          kind: "choice",
          concepts: ["ma-accretion"],
          difficulty: "interview",
          prompt:
            "A deal is dilutive to EPS but the acquirer's stock rises on announcement. How is that possible?",
          options: [
            {
              id: "a",
              text: "The market values cash flows and strategic position, not accounting EPS — dilution driven by intangible amortization or by an accretive-to-value acquisition can be economically sound",
            },
            {
              id: "b",
              text: "The market made a mistake and will correct",
              rebuttal:
                "Possible but not the analytical answer. Assume the market has a reason and find it.",
            },
            {
              id: "c",
              text: "EPS dilution always causes the stock to fall, so the data must be wrong",
              rebuttal:
                "Empirically false. Plenty of dilutive deals are received well when the strategic logic is strong.",
            },
          ],
          answerId: "a",
          explanation:
            "EPS accretion is a crude screen, not a valuation. A deal can dilute reported EPS through non-cash intangible amortization while adding substantial free cash flow, or it can buy a strategic asset whose value the market recognizes immediately. The converse is more dangerous: an accretive deal can destroy value if the acquirer used overvalued stock or bought a declining business cheaply.",
        },
        {
          id: "ma-4-q3",
          kind: "multi",
          concepts: ["ma-process"],
          difficulty: "interview",
          prompt:
            "A seller chooses a negotiated one-on-one sale over a broad auction. What are plausible reasons?",
          options: [
            { id: "a", text: "Confidentiality — an auction leaks and unsettles customers and employees" },
            { id: "b", text: "Speed and deal certainty with a known, motivated buyer" },
            { id: "c", text: "A specific buyer has unique synergies and will pay above any market clearing price" },
            {
              id: "d",
              text: "It reliably produces a higher price than a competitive process",
              rebuttal:
                "Competition is the seller's main tool for price. Forgoing an auction usually costs price in exchange for speed or certainty.",
            },
          ],
          answerIds: ["a", "b", "c"],
          explanation:
            "Auctions maximize price through competitive tension but cost time, confidentiality, and certainty. Sellers go bilateral when disruption risk is high, when a strategic buyer has clearly differentiated synergies, or when management wants a specific outcome. As banker, your job is to name the trade-off explicitly rather than default to running a process.",
        },
      ],
    },
  ],
};
