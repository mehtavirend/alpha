import type { Concept, Level, Module, ModuleId } from "./types";
import { getConceptTeaching } from "./teaching";
import { JARGON_TERMS } from "./glossary";
import { LEVEL_GUIDES } from "./levelGuides";

export interface LessonTerm {
  term: string;
  definition: string;
}

export interface LessonDiagram {
  caption: string;
  nodes: string[];
  /** The module's own colour, so the figure is identifiable as its module. */
  accent?: string;
}

export interface LessonBlock {
  label: string;
  text: string;
}

export interface LessonConceptSection {
  term: LessonTerm;
  /** Ordered teaching blocks, rendered as labelled paragraphs. */
  blocks: LessonBlock[];
  /**
   * Every block joined. Term annotation and the originality audit both read a
   * concept section as one body of prose, so the joined form stays authoritative
   * and the blocks are only how it is laid out.
   */
  explanation: string;
}

export interface LessonExample {
  id: string;
  label: string;
  question: string;
  response: string;
}

export interface LessonPage {
  id: "fundamentals" | "applications";
  label: string;
  title: string;
  lead?: string;
  paragraphs: string[];
  terms: LessonTerm[];
  conceptSections?: LessonConceptSection[];
  examples?: LessonExample[];
  /**
   * Only the opening level of a module carries a diagram. The picture is worth
   * drawing once, where the module's pieces are introduced; repeating it on
   * every level would make it wallpaper.
   */
  diagram?: LessonDiagram;
}

export interface LevelLesson {
  /** Two teaching sections always precede the quiz. */
  pages: LessonPage[];
}

interface ModuleTeachingGuide {
  foundation: string;
  application: string;
  interviewMethod: string[];
  diagram: LessonDiagram;
}

const GUIDES: Record<ModuleId, ModuleTeachingGuide> = {
  accounting: {
    foundation:
      "The three financial statements answer different questions. The Income Statement measures profit over a period. The Cash Flow Statement explains how cash changed during that period. The Balance Sheet shows what the company owns and owes at the end of it. Most accounting interview questions test whether you can trace one event through all three without losing the connection between profit, cash, and the closing balances.",
    application:
      "For a linked accounting question, work in statement order. Calculate the Income Statement impact first because Net Income feeds the Cash Flow Statement and Retained Earnings. Then reconcile Net Income to cash. Finish with the Balance Sheet and verify that total assets still equal total liabilities plus shareholders' equity.",
    interviewMethod: [
      "Identify the transaction and the first financial statement it affects.",
      "Calculate the pre-tax and after-tax Income Statement impact.",
      "Start the Cash Flow Statement with Net Income, reverse non-cash items, and include any cash timing change.",
      "Update the Balance Sheet using the new cash balance and every affected asset, liability, and equity account.",
      "Confirm that assets equal liabilities plus shareholders' equity.",
    ],
    diagram: {
      caption: "Net Income connects the Income Statement to both cash flow and retained earnings.",
      nodes: ["Income Statement", "Cash Flow Statement", "Balance Sheet"],
    },
  },
  valuation: {
    foundation:
      "Valuation starts by deciding which group of investors a value belongs to. Enterprise Value measures the operating business for all capital providers. Equity Value is the portion attributable to common shareholders after debt-like claims and non-operating assets are reflected. Multiples, valuation methods, and per-share calculations only work when that distinction stays consistent.",
    application:
      "Begin every valuation problem by labeling the value you have and the value you need. Build the Enterprise Value to Equity Value bridge line by line, then pair each value with the earnings or cash flow available to the same investors. State a range and explain the assumptions supporting it instead of presenting a single figure as certain.",
    interviewMethod: [
      "Define whether the question asks for Enterprise Value, Equity Value, or per-share value.",
      "Match the valuation numerator with a financially consistent denominator.",
      "Build any debt, cash, preferred stock, minority interest, or diluted-share adjustments explicitly.",
      "Calculate the range and identify which operating or market assumption moves it most.",
      "Close by explaining why the selected method is appropriate for this company.",
    ],
    diagram: {
      caption: "Financing claims and non-operating assets connect operating value to common equity value.",
      nodes: ["Operating metrics", "Enterprise Value", "Equity Value"],
    },
  },
  dcf: {
    foundation:
      "A discounted cash flow analysis values a business from the cash it can generate in the future. The forecast converts revenue, margins, taxes, investment, and working capital into free cash flow. The discount rate reflects the return investors require for taking risk, while terminal value captures cash flows beyond the explicit forecast period.",
    application:
      "A reliable DCF answer keeps the cash flow, discount rate, and valuation output consistent. Unlevered Free Cash Flow is discounted at WACC to produce Enterprise Value. Levered cash flow would use the cost of equity and produce Equity Value. After calculating present value, test the result against changes in WACC, terminal growth, exit multiples, and operating assumptions.",
    interviewMethod: [
      "Define the cash flow being valued and the investors entitled to it.",
      "Forecast revenue and operating costs, then bridge operating profit to free cash flow.",
      "Select a consistent discount rate and explain its components.",
      "Calculate terminal value using a perpetuity-growth or exit-multiple method.",
      "Discount the forecast and terminal value, then run sensitivities on the assumptions that matter most.",
    ],
    diagram: {
      caption: "Forecast free cash flow and terminal value are discounted to the valuation date.",
      nodes: ["Free cash flow forecast", "Present value", "Enterprise Value"],
    },
  },
  ma: {
    foundation:
      "An acquisition model measures what the buyer pays, how the purchase is financed, and how the transaction changes the buyer's earnings. Purchase price affects goodwill and purchase accounting. Cash, debt, and stock consideration affect interest expense and share count. Synergies and new expenses determine the earnings of the combined company.",
    application:
      "For an accretion and dilution question, establish the purchase price and consideration mix before touching EPS. Combine the buyer and target income statements, include financing and purchase-accounting adjustments, add credible synergies, and divide pro forma Net Income by the new diluted share count. Then compare that result with the buyer's standalone EPS.",
    interviewMethod: [
      "Calculate purchase price and the mix of cash, debt, and stock consideration.",
      "Build the acquisition accounting adjustments, including write-ups, deferred taxes, and goodwill.",
      "Combine earnings and include financing costs, lost interest income, new amortization, and synergies.",
      "Calculate pro forma diluted shares and pro forma EPS.",
      "Explain the source of accretion or dilution and whether it represents genuine value creation.",
    ],
    diagram: {
      caption: "Deal terms and operating assumptions flow into the combined per-share result.",
      nodes: ["Purchase price", "Pro forma earnings", "Accretion or dilution"],
    },
  },
  lbo: {
    foundation:
      "A leveraged buyout model calculates the return earned by a sponsor that funds an acquisition with debt and equity. Sources and uses determine the opening sponsor investment. The operating forecast determines how much cash can repay debt. At exit, Enterprise Value less remaining net debt produces the equity value returned to the sponsor.",
    application:
      "LBO interview questions usually move in a fixed order: purchase price, financing, cash generation, debt paydown, exit value, and sponsor returns. Keep MoIC and IRR separate. MoIC measures total value created relative to invested equity, while IRR also reflects how long the investment was held.",
    interviewMethod: [
      "Build sources and uses and solve for the sponsor equity contribution.",
      "Forecast EBITDA, taxes, capital expenditures, working capital, and cash interest.",
      "Apply available cash to the debt schedule in the required repayment order.",
      "Calculate exit Enterprise Value and subtract remaining net debt.",
      "Calculate MoIC and IRR, then test entry price, leverage, growth, margins, and exit multiple.",
    ],
    diagram: {
      caption: "Operating cash flow reduces debt, which increases the equity value available at exit.",
      nodes: ["Sources and uses", "Debt paydown", "Sponsor returns"],
    },
  },
  restructuring: {
    foundation:
      "Restructuring analysis asks whether a company has enough liquidity to keep operating and enough value to support its obligations. Liquidity determines how much time the company has. Enterprise Value determines where value ends in the capital structure. Priority and collateral determine how that value is distributed among creditors and shareholders.",
    application:
      "Start a distress question with the business, then move to cash. Bridge EBITDA to actual free cash flow, map available liquidity and maturities, and compare Enterprise Value with each layer of debt. The result identifies the fulcrum security, expected recoveries, and the parties with negotiating leverage.",
    interviewMethod: [
      "Separate operating weakness from an unsustainable capital structure.",
      "Build the liquidity runway using cash, revolver availability, cash burn, and near-term obligations.",
      "Estimate Enterprise Value under realistic base and downside cases.",
      "Apply value through the priority waterfall and calculate recovery by creditor class.",
      "Explain the feasible out-of-court and in-court solutions and who is likely to control the process.",
    ],
    diagram: {
      caption: "Liquidity sets the timeline, while value and priority determine recoveries.",
      nodes: ["Liquidity runway", "Enterprise Value", "Creditor recoveries"],
    },
  },
};

/**
 * Lessons are assembled from the same authored explanations that grade the
 * level. This gives every concept real teaching depth and keeps the lesson from
 * drifting away when curriculum questions change.
 */
export function buildLevelLesson(level: Level, mod: Module): LevelLesson {
  const moduleGuide = GUIDES[level.moduleId];
  const levelGuide = LEVEL_GUIDES[level.id];
  const concepts = conceptsForLevel(level, mod);
  const conceptSections = concepts.map((concept) => buildConceptSection(concept));

  // The module guide sets the shared frame. A level guide, where authored,
  // replaces the generic paragraphs with teaching specific to this level.
  const foundation = levelGuide?.focus ?? moduleGuide.foundation;
  const worked = splitWorkedExample(levelGuide?.worked);
  const method = levelGuide?.steps ?? moduleGuide.interviewMethod;
  const examples = buildExamples(
    level,
    concepts.map((concept) => concept.name),
    foundation,
    worked,
    method,
  );

  const pages: LessonPage[] = [
    {
      id: "fundamentals",
      label: "Fundamental concepts",
      title: "Fundamental concepts",
      paragraphs: [],
      terms: jargonFor(
        conceptSections.map((section) => section.explanation),
        concepts,
      ),
      diagram:
        level.index === 1 ? { ...moduleGuide.diagram, accent: mod.accent } : undefined,
      conceptSections,
    },
    {
      id: "applications",
      label: "Interview applications",
      title: "Interview applications",
      paragraphs: [],
      terms: jargonFor(
        examples.flatMap((example) => [example.question, example.response]),
        concepts,
      ),
      examples,
    },
  ];

  return { pages };
}

const BLOCK_LABELS = {
  definition: "What it is",
  mechanics: "How it works",
  interviewUse: "In an interview",
  example: "Worked example",
  commonMistake: "Watch for",
} as const;

/** One concept, taught the way a person would teach it rather than defined once. */
function buildConceptSection(concept: Concept): LessonConceptSection {
  const teaching = getConceptTeaching(concept.id);
  const blocks: LessonBlock[] = [
    { label: BLOCK_LABELS.definition, text: teaching.definition },
    { label: BLOCK_LABELS.mechanics, text: teaching.mechanics },
    { label: BLOCK_LABELS.interviewUse, text: teaching.interviewUse },
    { label: BLOCK_LABELS.example, text: teaching.example },
    { label: BLOCK_LABELS.commonMistake, text: teaching.commonMistake },
  ];
  return {
    term: { term: concept.name, definition: teaching.definition },
    blocks,
    explanation: blocks.map((block) => block.text).join(" "),
  };
}

/**
 * The jargon a page actually uses, minus anything the level already teaches by
 * name. Marking "Equity Value" inside the Enterprise vs. Equity Value card
 * would point a student at a tooltip repeating the heading above it; marking
 * MoIC inside Returns sensitivities tells them something they did not know.
 */
function jargonFor(textBlocks: string[], concepts: Concept[]): LessonTerm[] {
  const body = textBlocks.join(" ").toLowerCase();
  const taught = concepts.map((concept) => concept.name.toLowerCase());
  return JARGON_TERMS.filter((entry) => {
    const term = entry.term.toLowerCase();
    if (!new RegExp(`(?<![a-z0-9])${escapeRegExp(term)}(?![a-z0-9])`).test(body)) return false;
    return !taught.some((name) => name.includes(term));
  });
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function conceptsForLevel(level: Level, mod: Module): Concept[] {
  const ids = new Set(level.questions.flatMap((question) => question.concepts));
  return mod.concepts.filter((concept) => ids.has(concept.id));
}

function firstSentence(value: string): string {
  return value.match(/^[^.!?]+[.!?]/)?.[0] ?? value;
}

function splitWorkedExample(worked?: string): { question: string; response: string } {
  if (!worked) {
    return {
      question: "How would you apply this level's concepts to a practical interview scenario?",
      response: "Define the relevant measure, calculate each step in order, state the units and signs, and finish with a consistency check.",
    };
  }

  const scenario = firstSentence(worked);
  const response = worked.slice(scenario.length).trim();
  return {
    question: `${scenario} Walk through the complete analysis.`,
    response: response || worked,
  };
}

function buildExamples(
  level: Level,
  conceptNames: string[],
  foundation: string,
  worked: { question: string; response: string },
  method: string[],
): LessonExample[] {
  // The two generated answers split the method rather than sharing it, so the
  // follow-up and the pressure test do not recite the same steps back to back.
  const methodResponse = proseSequence(method.slice(0, Math.max(2, method.length - 2)));
  const checkResponse = proseSequence(method.slice(Math.max(2, method.length - 2)));
  // The level title is a display heading, not a noun phrase, so it is quoted
  // rather than dropped into the sentence where it would read ungrammatically.
  const topic = `"${level.title}"`;
  return [
    {
      id: `${level.id}-worked`,
      label: "Worked case",
      question: worked.question,
      response: `${worked.response} ${closingCheck(method)}`,
    },
    {
      id: `${level.id}-follow-up`,
      label: "Follow-up",
      question: `The interviewer moves to ${topic} and asks you to explain the underlying logic before using any figures. How do you structure the answer?`,
      response: `${foundation} I would then make the reasoning explicit in this order. ${methodResponse}`,
    },
    {
      id: `${level.id}-pressure`,
      label: "Pressure test",
      question: `You have just given that answer. The interviewer asks how you would verify it and rule out a mechanical mistake. What do you say?`,
      response: `I would keep the units, signs, and relevant assumptions visible, then reconnect the result to the concepts being tested rather than treating the output as an isolated number. ${checkResponse} That final check confirms the answer holds against ${conceptList(conceptNames)}.`,
    },
  ];
}

/** A worked example ends on the same discipline the level is graded on. */
function closingCheck(method: string[]): string {
  const last = method[method.length - 1]?.trim().replace(/[.!?]+$/, "");
  if (!last) return "Before moving on, restate the result with its units and confirm it is internally consistent.";
  return `Before moving on, ${last.charAt(0).toLowerCase()}${last.slice(1)}.`;
}

/** Names what the check is measured against instead of counting concepts. */
function conceptList(names: string[]): string {
  if (names.length === 0) return "the concepts this level tests";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function proseSequence(steps: string[]): string {
  const transitions = ["First", "Next", "Then", "After that", "Finally"];
  return steps
    .map((step, index) => {
      const clean = step.trim().replace(/[.!?]+$/, "");
      return `${transitions[Math.min(index, transitions.length - 1)]}, ${clean.charAt(0).toLowerCase()}${clean.slice(1)}.`;
    })
    .join(" ");
}
