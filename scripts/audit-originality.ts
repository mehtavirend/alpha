import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { ALL_QUESTIONS } from "../src/content";

const guidePath = process.argv[2];
const NGRAM_SIZE = 8;

if (!guidePath || !existsSync(guidePath)) {
  throw new Error("Pass the source guide path: npm run audit:originality -- /absolute/path/guide.docx");
}

function decodeXml(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9%$]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function ngrams(words: string[]) {
  const values: string[] = [];
  for (let index = 0; index <= words.length - NGRAM_SIZE; index += 1) {
    values.push(words.slice(index, index + NGRAM_SIZE).join(" "));
  }
  return values;
}

function questionText(question: (typeof ALL_QUESTIONS)[number]) {
  const text = [question.context, question.prompt, question.explanation, question.hint];
  if (question.kind === "choice" || question.kind === "multi") {
    for (const option of question.options) text.push(option.text, option.rebuttal);
  } else if (question.kind === "order") {
    for (const step of question.steps) text.push(step.text);
  } else if (question.kind === "impact") {
    for (const line of question.lines) text.push(line.label);
  } else if (question.kind === "model") {
    for (const section of question.sections) {
      text.push(section.title, section.note);
      for (const line of section.lines) text.push(line.label);
    }
  }
  return text.filter((value): value is string => Boolean(value)).join(" ");
}

const xml = execFileSync("unzip", ["-p", guidePath, "word/document.xml"], {
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});
const guideText = decodeXml(
  xml
    .replace(/<w:tab\/?\s*>/g, " ")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, " "),
);
const sourceNgrams = new Set(ngrams(normalize(guideText)));
const matches: { questionId: string; phrase: string }[] = [];

for (const question of ALL_QUESTIONS) {
  const seen = new Set<string>();
  for (const phrase of ngrams(normalize(questionText(question)))) {
    if (sourceNgrams.has(phrase) && !seen.has(phrase)) {
      matches.push({ questionId: question.id, phrase });
      seen.add(phrase);
    }
  }
}

if (matches.length > 0) {
  console.error(`Found ${matches.length} exact ${NGRAM_SIZE}-word overlaps with the reference guide.`);
  for (const match of matches) console.error(`${match.questionId}: ${match.phrase}`);
  process.exitCode = 1;
} else {
  console.log(`No exact ${NGRAM_SIZE}-word overlaps found across ${ALL_QUESTIONS.length} questions.`);
}
