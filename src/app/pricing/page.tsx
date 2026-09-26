import Link from "next/link";
import { auth } from "@/auth";
import { MODULES } from "@/content";
import { PRICING } from "@/lib/plan";
import { ArrowRight, Button, Check } from "@/components/ui/primitives";
import { cx } from "@/lib/cx";
import { PricingNav } from "@/components/pricing/PricingNav";
import { AppShell, Container } from "@/components/shell/AppShell";
import { ReviewPlanAction } from "@/components/pricing/ReviewPlanAction";
import { UpgradeAction } from "@/components/pricing/UpgradeAction";
import { cookies } from "next/headers";
import {
  REVIEW_ACCESS_COOKIE,
  resolveEffectivePlan,
  reviewAccessEnabled,
} from "@/lib/review-access";

export const metadata = {
  title: "Pricing · Alpha",
  description:
    "Accounting is free on every account. Pro unlocks valuation, DCF, M&A, LBO and restructuring at $20 a month billed annually, or $35 a month.",
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const session = await auth();
  const cookieStore = await cookies();
  const plan = resolveEffectivePlan(
    session?.user?.plan ?? "free",
    cookieStore.get(REVIEW_ACCESS_COOKIE)?.value === "1",
    reviewAccessEnabled(process.env.NODE_ENV, process.env.ENABLE_REVIEW_ACCESS),
  );
  const signedIn = Boolean(session?.user);
  const paidModules = MODULES.filter((m) => m.id !== "accounting");
  const { tier: requestedTierRaw } = await searchParams;
  // Set after a signed-out visitor picks a paid tier and is sent to sign in
  // first: carries the choice back so checkout can continue without a second
  // click. Anything else is ignored rather than trusted.
  const requestedTier =
    requestedTierRaw === "annual" || requestedTierRaw === "monthly" ? requestedTierRaw : null;

  const body = (
      <div className="mx-auto max-w-[1080px]">
        <div className="text-center">
          <h1 className="serif text-[36px] leading-[1.15] md:text-[46px]">
            One product, priced on how long you need it.
          </h1>
          <p className="mx-auto mt-4 max-w-[560px] text-[15.5px] leading-[1.7] text-[var(--ink-2)]">
            Accounting stays free on every account, because you should be able to judge
            the questions and the adaptive model before you pay for anything. The paid
            plan opens the remaining four modules.
          </p>
        </div>

        {plan === "pro" ? (
          <div className="sheet mx-auto mt-10 max-w-[560px] px-6 py-5 text-center">
            <p className="text-[14.5px] text-[var(--ink-2)]">
              Every module is already unlocked for your account.
            </p>
            <Link href="/learn">
              <Button className="mt-4">
                Back to learning
                <ArrowRight />
              </Button>
            </Link>
          </div>
        ) : null}

        <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
          {PRICING.map((tier) => {
            /*
             * The recommended tier inverts to navy so the choice is obvious at a
             * glance, and its badge picks up brass rather than another blue.
             */
            const featured = Boolean(tier.featured);
            return (
              <div
                key={tier.id}
                className={cx(
                  "flex h-full flex-col rounded-[var(--radius)] border px-6 py-7 transition-all duration-300",
                  featured
                    ? "border-[var(--navy)] bg-[var(--navy)] text-white shadow-[var(--shadow-raise)] lg:-my-3 lg:py-10"
                    : "border-[var(--rule)] bg-[var(--sheet)] shadow-[var(--shadow-sheet)] hover:-translate-y-1 hover:shadow-[var(--shadow-raise)]",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="serif text-[22px]">{tier.name}</h2>
                  {featured ? (
                    <span className="mono rounded-full bg-[#e0b155] px-2.5 py-1 text-[11px] text-[var(--navy)]">
                      Best value
                    </span>
                  ) : null}
                </div>

                <p
                  className={cx(
                    "mt-3 min-h-[62px] text-[14px] leading-[1.6]",
                    featured ? "text-white/75" : "text-[var(--ink-2)]",
                  )}
                >
                  {tier.id === "free"
                    ? "The full accounting module, with the same adaptive model and drills as the paid plan."
                    : tier.summary}
                </p>

                <div className="mt-5 flex items-baseline gap-2">
                  <span
                    className={cx(
                      "mono font-medium leading-none tracking-[-0.02em]",
                      featured ? "text-[46px]" : "text-[38px]",
                    )}
                  >
                    {tier.price}
                  </span>
                  {tier.cadence ? (
                    <span
                      className={cx(
                        "text-[14px]",
                        featured ? "text-white/65" : "text-[var(--ink-3)]",
                      )}
                    >
                      {tier.cadence}
                    </span>
                  ) : null}
                </div>
                <p
                  className={cx(
                    "mono mt-2 min-h-[18px] text-[11.5px]",
                    featured ? "text-white/60" : "text-[var(--ink-3)]",
                  )}
                >
                  {tier.billingNote ?? ""}
                </p>

                <div className="mt-6">
                  {signedIn ? (
                    tier.id === "free" ? (
                      <ReviewPlanAction label="Continue with this plan" featured={featured} />
                    ) : (
                      <UpgradeAction
                        tier={tier.id}
                        label={tier.cta}
                        featured={featured}
                        autoStart={requestedTier === tier.id}
                      />
                    )
                  ) : tier.id === "free" ? (
                    <Link href="/signin">
                      <Button variant="outline" className="w-full">
                        {tier.cta}
                      </Button>
                    </Link>
                  ) : (
                    <Link
                      href={`/signin?callbackUrl=${encodeURIComponent(`/pricing?tier=${tier.id}`)}`}
                    >
                      <Button
                        variant={featured ? "inverse" : "outline"}
                        className="w-full"
                      >
                        {tier.cta}
                      </Button>
                    </Link>
                  )}
                </div>

                <ul
                  className={cx(
                    "mt-6 space-y-2.5 border-t pt-5",
                    featured ? "border-white/15" : "border-[var(--rule)]",
                  )}
                >
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className={cx(
                          "mt-[3px] h-3.5 w-3.5 shrink-0",
                          featured ? "text-[#e0b155]" : "text-[var(--linked)]",
                        )}
                      />
                      <span
                        className={cx(
                          "text-[13.5px] leading-[1.55]",
                          featured ? "text-white/85" : "text-[var(--ink-2)]",
                        )}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* What the paid plan unlocks, module by module. */}
        <section className="mt-20">
          <div className="text-center">
            <h2 className="serif text-[28px] leading-[1.2] md:text-[34px]">
              What Pro unlocks
            </h2>
            <p className="mx-auto mt-3 max-w-[620px] text-[15px] leading-[1.65] text-[var(--ink-2)]">
              Five modules covering the rest of the technical syllabus, each one scored
              and drilled the same way accounting already is.
            </p>
          </div>

          <ul className="mt-9 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {paidModules.map((mod) => (
              <li
                key={mod.id}
                className="sheet flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-raise)]"
              >
                <span
                  className="block h-[3px] w-full"
                  style={{ background: mod.accent }}
                  aria-hidden
                />
                <div className="flex flex-1 flex-col px-5 py-5">
                  <h3 className="serif text-[20px]">{mod.name}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.55] text-[var(--ink-2)]">
                    {mod.tagline}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-[var(--rule)] pt-4">
                    {mod.concepts.slice(0, 4).map((concept) => (
                      <li
                        key={concept.id}
                        className="flex items-start gap-2 text-[13px] leading-[1.5] text-[var(--ink-2)]"
                      >
                        <span
                          className="mt-[7px] h-1 w-1 shrink-0 rounded-full"
                          style={{ background: mod.accent }}
                          aria-hidden
                        />
                        {concept.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
  );

  /*
   * Signed in, pricing is another view of the same app rather than a place you
   * navigate away to, so it renders inside the usual shell with the usual
   * header. Signed out, it stands on its own with the marketing header.
   */
  if (signedIn) {
    return (
      <AppShell>
        <Container className="pt-10 md:pt-12">{body}</Container>
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PricingNav signedIn={false} />
      <main className="flex-1 px-5 py-16 md:px-10">{body}</main>
      <footer className="border-t border-[var(--rule)] px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-[1080px] items-center justify-end">
          <div className="mono flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-[var(--ink-3)]">
            <Link href="/terms" className="hover:text-[var(--ink)]">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[var(--ink)]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
