import { getConceptTeaching } from "./teaching";

/**
 * Closing-question hints.
 *
 * Every level ends on its hardest question, and each one carries a hint that
 * points at the method the lesson taught rather than at the answer. Hints are
 * attached during curriculum assembly so they apply regardless of how a module
 * authors its questions.
 */
export const LEVEL_HINTS: Record<string, string> = {
  "acc-1": "Decide first whether the item measures a period or a single date, then place it.",
  "acc-2": "Find the moment delivery happened. The balance that carries the gap follows from that.",
  "acc-3": "Classify the item as non-cash, working capital, or financing before touching any statement.",
  "acc-4": "Ask what cash actually did. If cash is unchanged, only the timing of the charge moved.",
  "acc-5": "Run pre-tax, after-tax, cash, then balance. Remove anything counted in two places.",
  "acc-6": "Give four numbers: pre-tax charge, after-tax income, net cash change, and the balance proof.",
  "acc-7": "Stock compensation moves equity twice. Check paid-in capital as well as retained earnings.",
  "acc-8": "Ask whether the Income Statement is involved at all before calculating anything.",
  "acc-9": "Split the transaction into separate entries, run each one, then combine before balancing.",
  "acc-10": "Use the balance check to test the earlier lines. A gap equal to the after-tax charge points at retained earnings.",
  "val-b1": "Decide who owns each item. Ownership sets the sign before any arithmetic.",
  "val-b2": "Only in-the-money instruments count, and exercise proceeds buy some of the dilution back.",
  "val-b3": "Ask whether each adjustment will plausibly recur. A recurring cost is simply a cost.",
  "val-b4": "Match the numerator and denominator to the same investors before dividing.",
  "val-b5": "Apply the multiple to the matching metric, then bridge to equity and divide by diluted shares.",
  "val-b6": "Transaction evidence carries a control premium. Separate standalone value from what a buyer paid.",
  "val-b7": "Explain why the methods disagree rather than averaging them, then weight by reliability.",
  "val-b8": "Ask whether debt is financing or raw material for this business, then pick the metric.",
  "val-b9": "Keep each intermediate figure stated so a changed assumption moves only one step.",
  "val-b10": "Normalize once and reuse that figure everywhere, then check the outputs agree.",
  "dcf-1": "Match the cash flow to its claimant. Unlevered pairs with WACC, levered pairs with cost of equity.",
  "dcf-2": "Start at EBIT so depreciation shields tax, then add non-cash charges back after taxing.",
  "dcf-3": "Check that the terminal year is sustainable before anything is capitalized.",
  "dcf-4": "Use market-value weights, and tax-effect the cost of debt only.",
  "dcf-5": "Unlever with each peer's own leverage, then relever at your target structure.",
  "dcf-6": "Each terminal method implies the other. Convert between them to test your assumption.",
  "dcf-7": "State the convention first, then apply the same offset to terminal value.",
  "dcf-8": "For each bridge item, ask whether it is an asset you receive or a claim you assume.",
  "dcf-9": "Report the range before the point, and name the assumption that moves it most.",
  "dcf-10": "Build cash flow, then rate, then terminal value. Quote the terminal share before bridging.",
  "ma-1": "A premium has to be paid for with synergies or it is a transfer, not value creation.",
  "ma-2": "Multiples use transaction enterprise value, not the equity cheque.",
  "ma-3": "Price every funding form after tax before comparing them.",
  "ma-4": "Combine both earnings streams, subtract the after-tax financing cost, then adjust shares only if stock was issued.",
  "ma-5": "Convert synergies to after-tax before comparing them with the dilution gap.",
  "ma-6": "Write the deferred tax liability on the write-ups before solving for goodwill.",
  "ma-7": "Tag each adjustment as cash or non-cash, and take everything after tax.",
  "ma-8": "Ask who carries the risk between signing and closing, then name the protection for it.",
  "ma-9": "Decide whether shares or value are fixed. That determines who bears the price move.",
  "ma-10": "Fix the share count and price once, then reuse them in every output.",
  "lbo-1": "Lenders fund predictability of cash, not the size of earnings.",
  "lbo-2": "List every use including fees, then solve for sponsor equity as the balancing figure.",
  "lbo-3": "Interest is paid before principal, so calculate cash interest before any repayment.",
  "lbo-4": "Everything above the line competes for the cash that repays debt.",
  "lbo-5": "MoIC ignores time and IRR does not. Pair any IRR with its holding period.",
  "lbo-6": "Hold the exit multiple flat to isolate operating gains from market movement.",
  "lbo-7": "Keep fixed costs fixed in the downside, then find the point where the covenant breaks.",
  "lbo-8": "Separate the timing effect on IRR from the value effect on MoIC.",
  "lbo-9": "Round aggressively, hold the exit multiple flat, give MoIC first and then IRR.",
  "lbo-10": "Cap repayment at the cash actually generated and carry closing debt into the next year.",
  "rx-1": "Separate an operating problem from a capital structure problem before proposing anything.",
  "rx-2": "Trace collateral and entity location before assigning any recovery.",
  "rx-3": "Translate the operating figures into leverage, coverage, and months of runway.",
  "rx-4": "Connect price to yield through the recovery you expect in default.",
  "rx-5": "Ask whether the problem is liquidity or solvency. That decides which remedy fits.",
  "rx-6": "Find where value breaks in the stack. That class controls the negotiation.",
  "rx-7": "Decide whether new money bridges a timing gap or funds an unsustainable structure.",
  "rx-8": "Value the business under going concern and liquidation, then compare against the claims.",
  "rx-9": "Work down the waterfall in priority order and stop where value runs out.",
  "rx-10": "Start with liquidity, then value, then the waterfall. Keep the same figures across outputs.",
};

/**
 * The hint a student can ask for while the question is still open.
 *
 * An authored level hint always wins, because it was written against that
 * level's closing question. Everything else falls back to the first mechanic of
 * the primary concept: the rule that decides the answer, stated without naming
 * it. The concept's common mistake was tried here first and read as a warning
 * about a different question, because a misconception is not a method.
 */
export function hintFor(question: {
  hint?: string;
  concepts: string[];
}): string | undefined {
  if (question.hint) return question.hint;
  const primary = question.concepts[0];
  if (!primary) return undefined;
  const mechanics = getConceptTeaching(primary).mechanics;
  return firstSentence(mechanics);
}

function firstSentence(value: string): string {
  return value.match(/^[^.!?]+[.!?]/)?.[0]?.trim() ?? value;
}
