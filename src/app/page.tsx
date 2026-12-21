import Link from "next/link";
import { auth } from "@/auth";
import { MODULES } from "@/content";
import type { Module } from "@/content/types";
import { FREE_MODULES } from "@/lib/plan";
import {
  ArrowRight,
  Button,
  FootballField,
  Label,
  Tag,
} from "@/components/ui/primitives";
// Straight from the module, never the re-export: a plain function exported
// from a "use client" file is a client reference and throws when this server
// component calls it.
import { cx } from "@/lib/cx";
import { Reveal } from "@/components/marketing/Reveal";
import { TypedHeadline } from "@/components/marketing/TypedHeadline";
import { AnchorScroll } from "@/components/marketing/AnchorScroll";
import { HeroPreview } from "@/components/marketing/HeroPreview";

export const metadata = {
  title: "Alpha · Finance technicals, in the order they get asked",
  description:
    "Adaptive practice for investment banking technicals. Alpha scores every concept as you answer and builds each drill from whatever you are weakest on.",
};

/**
 * The marketing page stays reachable while signed in, because the wordmark in
 * the app header points here. Every call to action then addresses the account
 * that already exists instead of asking it to sign up again.
 */
export default async function HomePage() {
  const session = await auth();
  const signedIn = !!session?.user;
  const primaryHref = signedIn ? "/learn" : "/signup";

  return (
    <div className="min-h-screen">
      <AnchorScroll />
      <Announcement signedIn={signedIn} />
      <SiteNav signedIn={signedIn} />

      {/* ---------------------------------------------------------- hero */}
      <header className="overflow-hidden px-5 pt-[9vh] md:px-10 md:pt-[10vh]">
        <div className="mx-auto w-full max-w-[880px] text-center">
          <TypedHeadline
            text={"A smarter way to master\nfinance technicals."}
            className="serif text-[38px] leading-[1.1] tracking-[-0.02em] sm:text-[54px] md:text-[68px]"
          />

          <Reveal delay={120}>
            <p className="mx-auto mt-6 max-w-[560px] text-[16px] leading-[1.65] text-[var(--ink-2)]">
              Alpha builds your understanding concept by concept, tracks where your
              knowledge is weakest, and uses that record to guide what you should
              practice next.
            </p>
          </Reveal>

          <Reveal delay={200}>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href={primaryHref} className="group w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  {signedIn ? "Continue learning" : "Start learning now"}
                  <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="#how" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  How it works
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>

        <Reveal delay={360}>
          <HeroPreview />
        </Reveal>
      </header>

      {/* ------------------------------------------- what it actually does */}
      <Section id="weakness">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
          <Reveal>
            <SectionHead
              eyebrow="What it does"
              title="Preparation fails on blind spots, not on effort."
              deck="Alpha holds a live read on every concept in the curriculum, scored from how you answer rather than from how much you have covered."
            />

            <dl className="mt-8 space-y-5">
              {ESTIMATE_RULES.map((rule) => (
                <div key={rule.term} className="border-l-2 border-[var(--rule-2)] pl-4">
                  <dt className="text-[14.5px] font-semibold text-[var(--ink)]">
                    {rule.term}
                  </dt>
                  <dd className="mt-1 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
                    {rule.gloss}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {/*
            One object, not two. The drill is the consequence of the table
            above it, so it sits inside the same sheet under a rule rather than
            floating beside it as a second card of equal weight.
          */}
          <Reveal delay={260}>
            <figure className="sheet overflow-hidden border-t-[3px] border-t-[var(--navy)]">
              <figcaption className="border-b border-[var(--rule)] px-6 py-3.5">
                <Label>Where you stand right now</Label>
              </figcaption>
              <div className="px-6 py-4">
                <FootballField
                  className="[&>li]:py-2"
                  header={{
                    label: "Concept",
                    note: "Right",
                    value: "How well you know it",
                  }}
                  rows={[
                    { id: "a", label: "Deferred Taxes", value: 0.33, confidence: 0.3, note: "1 / 3" },
                    { id: "b", label: "WACC", value: 0.41, confidence: 0.45, note: "2 / 5" },
                    { id: "c", label: "Working Capital", value: 0.56, confidence: 0.7, note: "5 / 8" },
                    { id: "d", label: "Statement Linkages", value: 0.71, confidence: 0.85, note: "9 / 12" },
                    { id: "e", label: "Income Statement", value: 0.9, confidence: 0.96, note: "17 / 18" },
                  ]}
                />
              </div>
              <p className="border-t border-[var(--rule)] bg-[var(--sheet-2)] px-6 py-3.5 text-[13px] leading-[1.55] text-[var(--ink-2)]">
                The mark is the current estimate for that concept. The band around it
                shows how much evidence sits behind the estimate, so it is wide after a
                couple of questions and narrow once you have answered ten.
              </p>

              <div className="border-t border-[var(--rule)] px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Label>So your next drill is</Label>
                  <span className="mono text-[11.5px] text-[var(--ink-3)]">
                    12 questions
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Tag tone="input" font="sans">Deferred Taxes</Tag>
                  <Tag tone="input" font="sans">WACC</Tag>
                  <Tag tone="input" font="sans">Working Capital</Tag>
                </div>
                <p className="mt-3 text-[13px] leading-[1.55] text-[var(--ink-2)]">
                  Assembled from the three concepts sitting lowest in that table, with
                  anything you answered correctly in the last few days excluded.
                </p>
              </div>
            </figure>
          </Reveal>
        </div>
      </Section>

      {/* -------------------------------------------------------- how */}
      <Section id="how" tone="sheet">
        <Reveal>
          <SectionHead
            eyebrow="How it works"
            title="Build the knowledge first, then practice it under pressure."
          />
        </Reveal>

        {/*
          A sequence, not three parallel claims. The connector between the
          number chips is the same device the Learn page uses down its stacked
          level rows, and the white band is the surface, so no card is needed.
        */}
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {POINTS.map((point, i) => (
            <Reveal as="li" key={point.index} delay={i * 90}>
              <Point {...point} />
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* ----------------------------------------------------- modules */}
      <Section id="modules">
        <Reveal>
          <SectionHead
            eyebrow="Modules"
            title="Six modules, in the order they build on each other."
            deck="Accounting first because everything leans on it, then the methods that build on top of it. Restructuring sits last because it applies valuation and capital structure after the original financing stops working."
          />
        </Reveal>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod, i) => (
            <Reveal as="li" key={mod.id} delay={i * 60} className="h-full">
              <ModuleCard module={mod} index={i} />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/*
        The closing action inverts to navy, the same rule the Learn page's
        "Up next" follows: the page is content on paper, so the one thing
        worth doing is the one thing that is not.
      */}
      <section className="bg-[var(--navy)] px-5 py-16 text-white md:px-10 md:py-20">
        <Reveal>
          <div className="mx-auto flex max-w-[1120px] flex-col items-start gap-8 md:flex-row md:items-center md:justify-between md:gap-16">
            <div className="max-w-[560px]">
              <p className="text-[13px] font-medium tracking-[0.01em] text-white/75">
                Start here
              </p>
              <h2 className="serif mt-2.5 text-[30px] leading-[1.15] md:text-[40px]">
                Start where every interview starts.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-white/80">
                The first level covers the three statements and takes about eight minutes.
                Accounting is free on every account, with no card required to begin.
              </p>
            </div>
            <Link href={primaryHref} className="group w-full shrink-0 md:w-auto">
              <Button variant="inverse" size="lg" className="w-full md:w-auto">
                {signedIn ? "Go to your path" : "Create a free account"}
                <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-[var(--rule)] px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="serif text-[18px] font-semibold tracking-[-0.02em]">Alpha</span>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-[var(--ink-3)]">
            <Link href={primaryHref} className="transition-colors hover:text-[var(--ink)]">
              {signedIn ? "Your path" : "Sign in"}
            </Link>
            <Link href="/pricing" className="transition-colors hover:text-[var(--ink)]">
              Pricing
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[var(--ink)]">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-[var(--ink)]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** The rules that actually govern the estimate, stated as rules. */
const ESTIMATE_RULES = [
  {
    term: "Difficulty is weighted",
    gloss: "Clearing an interview-level question is stronger evidence than clearing a recall one, and the estimate moves accordingly.",
  },
  {
    term: "Early answers move it further",
    gloss: "The first few answers on a concept swing the estimate hard. Later ones refine a reading that already has history behind it.",
  },
  {
    term: "Unused knowledge decays",
    gloss: "Anything you stop practising drifts back toward uncertainty on its own, so the table stays honest about what you could defend today.",
  },
];

const POINTS = [
  {
    index: "01",
    title: "A curriculum, not a question bank",
    body: "Each module is a sequence of levels, and every level covers a single idea across a short run of questions. Levels open in order, so material arrives in the sequence interviewers build on rather than at random.",
  },
  {
    index: "02",
    title: "Scoring at the concept level",
    body: "Each answer updates the concept it tests, weighted by the difficulty of the question and by how much history the estimate already carries. Early answers move an estimate sharply; later ones refine it.",
  },
  {
    index: "03",
    title: "Drills drawn from your own record",
    body: "Practice sets are assembled from the concepts sitting lowest in your table, with recently answered material excluded so a session cannot be spent confirming what you already know.",
  },
];

/**
 * One rhythm for every section, and one place to change it.
 *
 * `tone` is how the page is paced. A full-bleed white band between two desk
 * sections divides them better than any drawn rule, which is why there is no
 * longer a divider component here.
 */
function Section({
  id,
  tone = "desk",
  children,
}: {
  id?: string;
  tone?: "desk" | "sheet";
  children: React.ReactNode;
}) {
  return (
    <section
      className={cx(
        "px-5 py-16 md:px-10 md:py-20",
        tone === "sheet" &&
          "border-y border-[var(--rule)] bg-[var(--sheet)]",
      )}
    >
      <div id={id} className="mx-auto max-w-[1120px] scroll-mt-[92px]">
        {children}
      </div>
    </section>
  );
}

/**
 * Every section announces itself with the same words the nav uses, so the two
 * read as one page rather than as a menu pointing at unrelated headings.
 */
function SectionHead({
  eyebrow,
  title,
  deck,
}: {
  eyebrow: string;
  title: React.ReactNode;
  deck?: string;
}) {
  return (
    <div>
      <p className="label">{eyebrow}</p>
      {/* The title takes the full measure so a line that fits stays on one
          line; only the deck is held to a reading width. */}
      <h2 className="serif mt-3 text-[28px] leading-[1.18] text-balance md:text-[38px]">
        {title}
      </h2>
      {deck ? (
        <p className="mt-4 text-[15.5px] leading-[1.7] text-[var(--ink-2)]">
          {deck}
        </p>
      ) : null}
    </div>
  );
}

function ModuleCard({ module: mod, index }: { module: Module; index: number }) {
  const free = FREE_MODULES.includes(mod.id);

  return (
    <div className="sheet group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-raise)]">
      <span className="h-[3px] w-full" style={{ background: mod.accent }} aria-hidden />

      <div className="flex flex-1 flex-col px-5 py-5">
        <div className="flex items-center gap-3">
          <span className="mono text-[11px] text-[var(--ink-3)]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="serif text-[21px] leading-none">{mod.name}</h3>
          {free ? (
            <Tag tone="linked" font="sans" className="ml-auto">
              Free
            </Tag>
          ) : null}
        </div>

        {/* No counts here: they move as the curriculum grows, and a number
            that goes stale on a marketing page is worse than no number. */}
        <p className="mt-3 flex-1 text-[14px] leading-[1.6] text-[var(--ink-2)]">
          {mod.tagline}
        </p>
      </div>
    </div>
  );
}

function Announcement({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="border-b border-[var(--rule)] bg-[var(--sheet)]">
      <Link
        href={signedIn ? "/learn" : "/signup"}
        className="group mx-auto flex max-w-[1180px] items-center justify-center gap-2.5 px-5 py-2.5 text-[13px] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)] md:px-10"
      >
        <Tag tone="linked">Free</Tag>
        <span>The full accounting module is free on every account</span>
        <ArrowRight className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

function SiteNav({ signedIn }: { signedIn: boolean }) {
  return (
    <nav className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--desk)]/90 backdrop-blur-md">
      <div className="relative mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-6 px-5 md:px-10">
        <Link href="/" aria-label="Alpha home">
          <span className="serif text-[22px] font-semibold tracking-[-0.02em]">Alpha</span>
        </Link>

        {/* Centred on the page, not between the wordmark and the buttons, so it
            lines up with the hero headline directly beneath it. */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="relative text-[14px] text-[var(--ink-2)] transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-[var(--navy)] after:transition-all after:duration-200 hover:text-[var(--ink)] hover:after:w-full"
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {signedIn ? (
            <>
              <Link href="/pricing" className="hidden sm:block">
                <Button size="sm" variant="outline">
                  Pricing
                </Button>
              </Link>
              <Link href="/learn">
                <Button size="sm">Go to Learn</Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/signin">
                <Button size="sm" variant="outline">
                  Log in
                </Button>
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

const NAV_LINKS = [
  { href: "#weakness", label: "What it does" },
  { href: "#how", label: "How it works" },
  { href: "#modules", label: "Modules" },
];


function Point({
  index,
  title,
  body,
}: {
  index: string;
  title: string;
  body: string;
}) {
  return (
    <div className="h-full">
      {/* The rule runs on from the chip toward the next step, so the three
          points read in order rather than as a set. */}
      <div className="flex items-center gap-4">
        <span className="mono flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[var(--navy)] text-[11.5px] text-white">
          {index}
        </span>
        <span aria-hidden className="hidden h-px flex-1 bg-[var(--rule)] md:block" />
      </div>

      <h3 className="serif mt-5 text-[21px] leading-[1.25]">{title}</h3>
      <p className="mt-3 max-w-[380px] text-[14.5px] leading-[1.7] text-[var(--ink-2)]">
        {body}
      </p>
    </div>
  );
}
