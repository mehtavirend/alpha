export interface OnePassAdvance {
  index: number;
  done: boolean;
}

/** Advance through the original question list without adding retry work. */
export function advanceOnePass(index: number, total: number): OnePassAdvance {
  const next = index + 1;
  return { index: next, done: next >= total };
}
