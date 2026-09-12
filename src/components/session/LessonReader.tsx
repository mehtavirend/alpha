"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { LessonBlock, LevelLesson, LessonDiagram, LessonPage, LessonTerm } from "@/content/lessons";
import { cx } from "@/components/ui/primitives";
import { annotateFirstTerms, type LessonTextToken } from "./lessonTerms";

export function LessonArticle({ lesson, pageIndex }: { lesson: LevelLesson; pageIndex: number }) {
  const page = lesson.pages[pageIndex];
  const annotated = annotatePage(page);
  return (
    <motion.article key={page.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="mx-auto max-w-[840px] rounded-[18px] border border-[var(--rule)] bg-white px-6 py-8 shadow-[var(--shadow-sheet)] md:px-12 md:py-12">
      <header tabIndex={-1} data-lesson-heading className="scroll-mt-24 outline-none">
        <h2 className="serif text-[30px] leading-[1.12] text-[var(--ink)] md:text-[38px]">{page.title}</h2>
      </header>

      {page.diagram ? <Diagram diagram={page.diagram} /> : null}

      {page.conceptSections?.length ? (
        <div className="mt-8 space-y-3">
          {page.conceptSections.map((section, sectionIndex) => (
            <ConceptCard
              key={section.term.term}
              name={section.term.term}
              blocks={section.blocks}
              tokens={annotated.sections[sectionIndex]}
            />
          ))}
        </div>
      ) : null}

      {page.examples?.length ? (
        <div className="mt-8 space-y-6">
          {page.examples.map((example, exampleIndex) => (
            <section key={example.id} className="rounded-[16px] border border-[var(--rule-2)] bg-white shadow-[0_12px_30px_rgba(16,23,32,0.045)]">
              <div className="rounded-t-[15px] bg-[var(--navy)] px-5 py-5 text-white md:px-8 md:py-7">
                <RichText dark tokens={annotated.examples[exampleIndex].question} className="serif text-[23px] leading-[1.4] text-white" />
              </div>
              <div className="px-5 py-6 md:px-8 md:py-7">
                <RichText
                  lead="Sample Response:"
                  tokens={annotated.examples[exampleIndex].response}
                  className="text-[16px] leading-[1.78] text-[var(--ink)]"
                />
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </motion.article>
  );
}

/**
 * A lesson diagram is a structural claim, not decoration: it exists only where
 * the level's material is about how named pieces connect, and it names the
 * same pieces the questions grade.
 */
/**
 * One concept, collapsed to its name and definition.
 *
 * A level testing five concepts used to open as twenty-five blocks of prose
 * with no way to see what the level covered without scrolling past all of it.
 * The preview is the "What it is" block, so expanding adds the four blocks the
 * student has not already read rather than repeating the first one.
 */
function ConceptCard({
  name,
  blocks,
  tokens,
}: {
  name: string;
  blocks: LessonBlock[];
  tokens: LessonTextToken[][];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  // blocks[0] is the preview, rendered from its annotated tokens above.
  const rest = blocks.slice(1);

  return (
    <section className="group overflow-hidden rounded-[14px] border border-[var(--rule-2)] bg-[var(--sheet)]">
      {/*
        The preview sits outside the button, not inside it. A marked term is
        itself a button, and a button inside a button is invalid HTML that the
        parser rewrites, which breaks hydration.
      */}
      <div className="px-5 pt-6 md:px-9 md:pt-7">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full cursor-pointer items-center gap-4 text-left"
        >
          <span className="serif min-w-0 flex-1 text-[25px] leading-[1.2] text-[var(--ink)]">
            {name}
          </span>
          <span
            className={cx(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--rule-2)] text-[var(--ink-3)] transition-all duration-200",
              open ? "rotate-180 border-[var(--navy)] text-[var(--navy)]" : "group-hover:border-[var(--ink-3)]",
            )}
          >
            <Chevron />
          </span>
        </button>

        <RichText
          tokens={tokens[0]}
          className="mt-2.5 max-w-[680px] pb-6 text-[15.5px] leading-[1.72] text-[var(--ink-2)] md:pb-7"
        />
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-[var(--rule)] px-5 py-6 md:px-9 md:py-7">
              {rest.map((block, index) => {
                // The worked example is already set apart by its panel, so it
                // keeps the quiet label. The prose blocks earn a real heading.
                const worked = block.label === "Worked example";
                return (
                  <div
                    key={block.label}
                    className={worked ? "rounded-[10px] border border-[var(--rule-2)] bg-[var(--sheet-2)] px-4 py-4 md:px-5" : undefined}
                  >
                    {worked ? (
                      <p className="label">{block.label}</p>
                    ) : (
                      <h4 className="serif inline-block border-b border-[var(--rule-2)] pb-1 text-[17px] leading-none text-[var(--ink)]">
                        {block.label}
                      </h4>
                    )}
                    <RichText
                      tokens={tokens[index + 1]}
                      className={cx(
                        "max-w-[680px] text-[15.5px] leading-[1.72] text-[var(--ink)]",
                        worked ? "mt-1.5" : "mt-3",
                      )}
                    />
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M3.5 5.25 7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Diagram({ diagram }: { diagram: LessonDiagram }) {
  const accent = diagram.accent ?? "var(--navy)";

  return (
    <figure className="mt-8 rounded-[14px] border border-[var(--rule-2)] bg-[var(--sheet-2)] px-5 py-6 md:px-8 md:py-7">
      <figcaption className="label">How the pieces connect</figcaption>

      <div className="mt-5 flex flex-col items-stretch gap-3 md:flex-row md:items-stretch md:gap-0">
        {diagram.nodes.map((node, index) => (
          <div key={node} className="contents">
            <div
              className="flex flex-1 flex-col justify-center rounded-[10px] border bg-white px-4 py-3.5 text-center shadow-[0_6px_16px_rgba(16,23,32,0.05)]"
              style={{ borderColor: `color-mix(in srgb, ${accent} 45%, var(--rule-2))` }}
            >
              <span
                className="mono text-[10.5px]"
                style={{ color: `color-mix(in srgb, ${accent} 72%, var(--ink-3))` }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-1 text-[13.5px] font-medium leading-tight text-[var(--ink)]">
                {node}
              </span>
            </div>

            {index < diagram.nodes.length - 1 ? (
              <span
                aria-hidden
                className="mx-auto flex shrink-0 items-center justify-center md:mx-3"
                style={{ color: `color-mix(in srgb, ${accent} 60%, var(--ink-3))` }}
              >
                <Arrow direction="down" className="md:hidden" />
                <Arrow direction="right" className="hidden md:block" />
              </span>
            ) : null}
          </div>
        ))}
      </div>

      {/* The caption is the sentence that explains the picture, so it is not
          the faintest thing in the panel. */}
      <p className="mt-5 text-[14.5px] font-medium leading-[1.6] text-[var(--ink)]">
        {diagram.caption}
      </p>
    </figure>
  );
}

/**
 * Both head strokes run back from the tip. Drawing one forward and one back is
 * what made the old arrow render as a tick.
 */
function Arrow({ direction, className }: { direction: "down" | "right"; className: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className={className}>
      <path
        d={
          direction === "down"
            ? "M11 3.5v15M11 18.5l-4.2-4.2M11 18.5l4.2-4.2"
            : "M3.5 11h15M18.5 11l-4.2-4.2M18.5 11l-4.2 4.2"
        }
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function annotatePage(page: LessonPage) {
  const sections = page.conceptSections ?? [];
  const examples = page.examples ?? [];
  const blocks = [
    ...sections.flatMap((section) => section.blocks.map((block) => block.text)),
    ...examples.flatMap((example) => [example.question, example.response]),
  ];
  const tokens = annotateFirstTerms(blocks, page.terms);
  let cursor = 0;
  const annotatedSections = sections.map((section) => section.blocks.map(() => tokens[cursor++]));
  const annotatedExamples = examples.map(() => ({ question: tokens[cursor++], response: tokens[cursor++] }));
  return { sections: annotatedSections, examples: annotatedExamples };
}

function RichText({
  tokens,
  className,
  dark,
  lead,
}: {
  tokens: LessonTextToken[];
  className: string;
  dark?: boolean;
  lead?: string;
}) {
  return (
    <p className={className}>
      {lead ? <strong className="font-semibold">{lead} </strong> : null}
      {tokens.map((token, index) =>
        token.term ? (
          <DefinedTerm key={`${token.text}-${index}`} term={token.term} text={token.text} dark={dark} />
        ) : (
          token.text
        ),
      )}
    </p>
  );
}

/**
 * The term keeps its own ground's ink. On the navy prompt band a dark
 * underline and dark type would disappear, so the marking inverts rather than
 * staying "correct" and unreadable.
 */
function DefinedTerm({ term, text, dark }: { term: LessonTerm; text: string; dark?: boolean }) {
  const id = useId();
  return (
    <span className="group/term relative inline">
      <button
        type="button"
        aria-describedby={id}
        className={
          dark
            ? "inline cursor-help font-semibold text-white underline decoration-white/55 decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            : "inline cursor-help font-semibold text-[var(--ink)] underline decoration-[var(--input-line)] decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--input)]"
        }
      >
        {text}
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute left-0 top-[calc(100%+9px)] z-20 hidden w-[min(320px,78vw)] rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--ink)] px-4 py-3 text-left text-[12.5px] font-normal leading-[1.55] text-white shadow-[var(--shadow-raise)] group-hover/term:block group-focus-within/term:block"
      >
        {term.definition}
      </span>
    </span>
  );
}
