import { FootballField, Grade, Tag } from "@/components/ui/primitives";

/**
 * Scenery for the sign-in page: real product surfaces, shown at rest.
 *
 * These are the same components the app renders, not screenshots, so the rail
 * cannot drift away from what a new account actually opens into. It is inert
 * and hidden from assistive tech, the sign-in form is the page's only content.
 */
export function PreviewRail() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex select-none items-center px-10 py-10 xl:px-14"
      aria-hidden
    >
      <div className="flex w-full flex-col gap-4">
        {/* A question, mid-session. */}
        <div className="sheet px-6 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="quiet">Statement impact</Tag>
            <Tag tone="neutral">Statement Linkages</Tag>
            <Tag tone="brass">Interview</Tag>
          </div>
          <p className="serif mt-4 text-[21px] leading-[1.3]">
            A company buys a $100 factory funded entirely with new debt at 10%. What
            happens in year one?
          </p>
          <div className="mt-5 border-t border-[var(--rule)]">
            <ImpactRow label="Net income" direction="down" value="15" />
            <ImpactRow label="Cash at end of period" direction="down" value="5" />
          </div>
        </div>

        {/* The mastery model, which is the actual product. */}
        <div className="sheet px-6 py-5">
          <p className="label">Where you stand</p>
          <div className="mt-3">
            <FootballField
              rows={[
                { id: "a", label: "Deferred Taxes", value: 0.33, confidence: 0.35 },
                { id: "b", label: "Working Capital", value: 0.48, confidence: 0.6 },
                { id: "c", label: "Statement Linkages", value: 0.64, confidence: 0.82 },
                { id: "d", label: "Income Statement", value: 0.88, confidence: 0.95 },
              ]}
            />
          </div>
        </div>

        {/* Where that leaves you on the path. */}
        <div className="sheet overflow-hidden">
          <div className="h-[3px] w-full bg-[#0e7a52]" />
          <div className="flex items-center justify-between gap-6 px-6 py-4">
            <div>
              <p className="mono text-[11px] text-[var(--ink-3)]">Accounting · Level 06</p>
              <p className="serif mt-1 text-[17px]">Full Three-Statement Impacts</p>
            </div>
            <Grade count={2} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ImpactRow({
  label,
  direction,
  value,
}: {
  label: string;
  direction: "up" | "down";
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 border-b border-[var(--rule)] py-3">
      <span className="flex-1 text-[14px]">{label}</span>
      <span className="flex overflow-hidden rounded-[6px] border border-[var(--rule-2)]">
        <span className="flex h-8 w-9 items-center justify-center text-[13px] text-[var(--ink-3)]">
          ↑
        </span>
        <span className="flex h-8 w-9 items-center justify-center border-l border-[var(--rule-2)] text-[13px] text-[var(--ink-3)]">
          –
        </span>
        <span
          className={
            direction === "down"
              ? "flex h-8 w-9 items-center justify-center border-l border-[var(--rule-2)] bg-[var(--input)] text-[13px] text-white"
              : "flex h-8 w-9 items-center justify-center border-l border-[var(--rule-2)] text-[13px] text-[var(--ink-3)]"
          }
        >
          ↓
        </span>
      </span>
      <span className="mono w-20 rounded-[6px] border border-[var(--rule-2)] bg-[var(--sheet)] px-3 py-1.5 text-right text-[14px] text-[var(--input)]">
        {value}
      </span>
    </div>
  );
}
