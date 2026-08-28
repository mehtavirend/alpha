import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MODULES } from "@/content";
import {
  ArrowRight,
  Button,
  FootballField,
  Label,
  Tag,
} from "@/components/ui/primitives";
import { Reveal } from "@/components/marketing/Reveal";
import { TypedHeadline } from "@/components/marketing/TypedHeadline";
import { AnchorScroll } from "@/components/marketing/AnchorScroll";
import { HeroPreview } from "@/components/marketing/HeroPreview";

export const metadata = {
  title: "Alpha · Finance technicals, in the order they get asked",
  description:
    "Adaptive practice for investment banking technicals. Alpha scores every concept as you answer and builds each drill from whatever you are weakest on.",
};

export default async function HomePage() {
  // Someone already signed in has no use for the pitch.
  const session = await auth();
  if (session?.user) redirect("/learn");

  return (
    <div className="min-h-screen">
      <AnchorScroll />
      <Announcement />
      <SiteNav />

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
              <Link href="/signin" className="group w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  Start learning now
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

      <Divider />

      {/* ------------------------------------------- what it actually does */}
      <Section id="weakness">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-stretch lg:gap-16">
          <Reveal className="flex h-full flex-col justify-center">
            <h2 className="serif mt-4 text-[28px] leading-[1.2] md:text-[36px]">
              Preparation fails on blind
              <br className="hidden sm:block" /> spots, not on effort.
            </h2>
            <p className="mt-6 text-[16px] leading-[1.7] text-[var(--ink-2)]">
              Alpha holds a live read on every concept in the curriculum, scored from how
              you answer rather than from how much you have covered. Interview-level
              questions carry more weight than recall, early answers move an estimate
              further than later ones, and anything you stop practising drifts back
              toward uncertainty on its own.
            </p>
            <p className="mt-5 text-[16px] leading-[1.7] text-[var(--ink-2)]">
              Your next drill comes straight off the bottom of that list. Alpha takes the
              concepts you are weakest on, skips whatever you have already proved this
              week, and hands you a short set aimed only at what is still open.
            </p>
          </Reveal>

          <Reveal delay={260} className="h-full">
            <div className="flex h-full flex-col gap-4">
              <figure className="sheet flex-1 overflow-hidden border-t-[3px] border-t-[var(--navy)]">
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
              </figure>

              <div className="sheet border-t-[3px] border-t-[var(--navy)] px-6 py-4 transition-shadow duration-300 hover:shadow-[var(--shadow-raise)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Label>So your next drill is</Label>
                  <span className="mono text-[11.5px] text-[var(--ink-3)]">
                    8 questions
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Tag tone="input">Deferred Taxes</Tag>
                  <Tag tone="input">WACC</Tag>
                  <Tag tone="input">Working Capital</Tag>
                </div>
                <p className="mt-3 text-[13px] leading-[1.55] text-[var(--ink-2)]">
                  Assembled from the three concepts sitting lowest in that table, with
                  anything you answered correctly in the last few days excluded.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      <Divider />

      {/* -------------------------------------------------------- how */}
      <Section id="how">
        <Reveal>
          <h2 className="serif mt-4 max-w-[720px] text-[28px] leading-[1.2] md:text-[36px]">
            Technical preparation is the part of recruiting you can systematise.
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {POINTS.map((point, i) => (
            <Reveal key={point.index} delay={i * 90}>
              <Point {...point} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Divider />

      {/* ----------------------------------------------------- modules */}
      <Section id="modules">
        <Reveal>
          <h2 className="serif mt-4 max-w-[620px] text-[28px] leading-[1.2] md:text-[36px]">
            Five modules, in the order they build on each other.
          </h2>
        </Reveal>

        <ul className="mt-8">
          {MODULES.map((mod, i) => (
            <Reveal as="li" key={mod.id} delay={i * 60}>
              <div className="group flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-[var(--rule)] py-5 transition-colors first:border-t hover:bg-[var(--sheet)]">
                <span className="mono text-[11.5px] text-[var(--ink-3)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px] transition-transform duration-200 group-hover:scale-125"
                  style={{ background: mod.accent }}
                  aria-hidden
                />
                <h3 className="serif text-[21px]">{mod.name}</h3>
                <p className="basis-full text-[14px] leading-[1.55] text-[var(--ink-2)] sm:min-w-[220px] sm:flex-1 sm:basis-auto">
                  {mod.tagline}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Divider />

      {/* --------------------------------------------------------- cta */}
      <Section>
        <Reveal>
          <div className="sheet flex flex-col items-start gap-6 border-t-[3px] border-t-[var(--navy)] px-6 py-8 transition-shadow duration-300 hover:shadow-[var(--shadow-raise)] md:flex-row md:items-center md:justify-between md:px-10 md:py-10">
            <div className="max-w-[520px]">
              <h2 className="serif text-[26px] leading-[1.2] md:text-[32px]">
                Start where every interview starts.
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
                The first level covers the three statements and takes about eight minutes.
                Accounting is free on every account, with no card required to begin.
              </p>
            </div>
            <Link href="/signin" className="group w-full md:w-auto">
              <Button size="lg" className="w-full md:w-auto">
                Create a free account
                <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </div>
        </Reveal>
      </Section>

      <footer className="border-t border-[var(--rule)] px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-[980px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="mono flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-[var(--ink-3)]">
            <Link href="/signin" className="hover:text-[var(--ink)]">
              Sign in
            </Link>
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

/** One rhythm for every section, and one place to change it. */
function Section({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <section className="px-5 py-16 md:px-10 md:py-20">
      <div id={id} className="mx-auto max-w-[980px] scroll-mt-[92px]">
        {children}
      </div>
    </section>
  );
}

function Divider() {
  return (
    <div className="px-5 md:px-10" aria-hidden>
      <div className="mx-auto flex max-w-[980px] items-center gap-4">
        <span className="h-px flex-1 bg-[var(--rule)]" />
        <span className="h-[5px] w-[5px] rotate-45 bg-[var(--rule-2)]" />
        <span className="h-px flex-1 bg-[var(--rule)]" />
      </div>
    </div>
  );
}

function Announcement() {
  return (
    <div className="border-b border-[var(--rule)] bg-[var(--sheet)]">
      <Link
        href="/signin"
        className="group mx-auto flex max-w-[1180px] items-center justify-center gap-2.5 px-5 py-2.5 text-[13px] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)] md:px-10"
      >
        <Tag tone="linked">Free</Tag>
        <span>The full accounting module is free on every account</span>
        <ArrowRight className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

function SiteNav() {
  return (
    <nav className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--desk)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-6 px-5 md:px-10">
        <Link href="/" aria-label="Alpha home">
          <span className="serif text-[22px] font-semibold tracking-[-0.02em]">Alpha</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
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
          <Link href="/signin">
            <Button size="sm" variant="outline">
              Log in
            </Button>
          </Link>
          <Link href="/signin">
            <Button size="sm">Get started</Button>
          </Link>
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
    <div className="sheet h-full border-t-[3px] border-t-[var(--navy)] px-5 py-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--navy)] hover:shadow-[var(--shadow-raise)]">
      <span className="mono flex h-[26px] w-[26px] items-center justify-center rounded-[6px] bg-[var(--navy-soft)] text-[11.5px] text-[var(--navy)]">
        {index}
      </span>
      <h3 className="serif mt-3.5 text-[20px] leading-[1.25]">{title}</h3>
      <p className="mt-2.5 text-[14px] leading-[1.65] text-[var(--ink-2)]">{body}</p>
    </div>
  );
}
