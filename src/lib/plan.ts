import type { ModuleId } from "@/content/types";

/**
 * Entitlements.
 *
 * Accounting is open to every account because it is the module every interview
 * starts with, and it is the only honest way to let someone judge the product
 * before paying for it. Everything after it belongs to Pro.
 */
export type Plan = "free" | "pro";

export const FREE_MODULES: ModuleId[] = ["accounting"];

export function isModuleUnlocked(plan: Plan, moduleId: ModuleId): boolean {
  return plan === "pro" || FREE_MODULES.includes(moduleId);
}

export function unlockedModuleIds(plan: Plan, all: ModuleId[]): Set<ModuleId> {
  return new Set(all.filter((id) => isModuleUnlocked(plan, id)));
}

export interface PricingTier {
  id: "free" | "annual" | "monthly";
  name: string;
  /** Headline price, already expressed per month. */
  price: string;
  cadence: string;
  /** Second line for annual, which bills as one payment. */
  billingNote?: string;
  summary: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

/**
 * Two paid options at the same product, priced on commitment rather than
 * features: recruiting runs in a season, so the annual price is set for someone
 * preparing across a full cycle and the monthly price for someone with a
 * superday in three weeks.
 */
export const PRICING: PricingTier[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    cadence: "",
    summary:
      "The full accounting module, with the same adaptive model and drills that Pro accounts use.",
    features: [
      "The complete accounting module",
      "Concept scoring and weakness review",
      "Progress, streak and mastery tracking",
      "Correct answers after every question",
    ],
    cta: "Create an account",
  },
  {
    id: "annual",
    name: "Annual",
    price: "$20",
    cadence: "per month",
    summary:
      "Built for a full recruiting cycle, from first-round prep through to superdays.",
    features: [
      "Everything in Free",
      "Valuation, DCF, M&A, LBO and Restructuring unlocked",
      "The full curriculum, and everything added to it",
      "Drills that pull across every module",
      "Detailed explanations and misconception breakdowns",
      "Saves 43 percent against monthly",
    ],
    cta: "Choose annual",
    featured: true,
  },
  {
    id: "monthly",
    name: "Monthly",
    price: "$35",
    cadence: "per month",
    billingNote: "Cancel any time",
    summary:
      "For a short, intense run at a specific process. Same access, no commitment.",
    features: [
      "Everything in Free",
      "Valuation, DCF, M&A, LBO and Restructuring unlocked",
      "The full curriculum, and everything added to it",
      "Drills that pull across every module",
      "Detailed explanations and misconception breakdowns",
    ],
    cta: "Choose monthly",
  },
];
