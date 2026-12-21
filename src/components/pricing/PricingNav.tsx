import Link from "next/link";
import { Button } from "@/components/ui/primitives";

/**
 * Pricing is reachable from both sides of the paywall, so its header adapts:
 * a signed-in reader gets a way back into the app, everyone else gets the
 * marketing entry points.
 */
export function PricingNav({ signedIn }: { signedIn: boolean }) {
  return (
    <nav className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--desk)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-6 px-5 md:px-10">
        <Link href={signedIn ? "/learn" : "/"} aria-label="Alpha home">
          <span className="serif text-[22px] font-semibold tracking-[-0.02em]">Alpha</span>
        </Link>

        <div className="flex items-center gap-4">
          {signedIn ? (
            <Link href="/learn">
              <Button size="sm" variant="outline">
                Back to learning
              </Button>
            </Link>
          ) : (
            <>
              <Link
                href="/signin"
                className="text-[14px] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
              >
                Log in
              </Link>
              <Link href="/signup">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
