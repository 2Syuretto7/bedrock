/**
 * Slips a learner would see on the page, caught before a lesson goes live
 * (docs/lesson-checklist.md):
 *
 * - a backslash lost from a string, so that `"\times"` shows as a tab and
 *   "imes" and `"\square"` as the word "square";
 * - a formula, in a lesson or a question, that KaTeX cannot typeset;
 * - a count that disagrees with its noun ("1 places", "1 hours"), a word
 *   written twice ("the the"), or a value that never arrived ("undefined").
 *
 * Generated questions are made from many seeds, since a slip such as
 * "1 places" shows only when the number drawn is 1.
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { isValidElement, type ReactNode } from "react";
import katex from "katex";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { Tex, TexBlock } from "@/components/maths/tex";
import { BANKS } from "@/content/bank";
import { BODIES } from "@/content/lessons/bodies";
import { seeded } from "@/engine/review/random";

/** How many seeds of each generator to read: enough to draw the small numbers that show a slip. */
const SEEDS = 40;

/** Typesets as the app does, but throws where the app would show the source in the error colour. */
function typesetError(tex: string, displayMode: boolean): string | null {
  try {
    katex.renderToString(tex, { displayMode, throwOnError: true, strict: "ignore", trust: false, maxSize: 20 });
    return null;
  } catch (error) {
    return (error as Error).message;
  }
}

/** A character a formula never holds on purpose: what "\t", "\b", "\f", "\v" or "\r" leave of \times, \beta, \frac, \vec or \rightarrow. */
const CONTROL = /[\t\b\f\v\r]/;

describe("no string loses a backslash", () => {
  // In a JavaScript string "\times" is a tab and "imes", "\frac" a form feed and "rac", and
  // "\square", "\;" or "\{" lose the backslash outright. Maths needs "\\times", or String.raw.
  const files = execFileSync("git", ["ls-files", "content", "components", "lib", "engine", "app"], { encoding: "utf8" })
    .split("\n")
    .filter((file) => /\.tsx?$/.test(file));
  // Escapes a JavaScript string keeps, unless a TeX command follows (see below).
  const MEANT = new Set(["n", "r", "t", "b", "f", "v", "0", "x", "u", "'", '"', "\\", "`", "$", "\n"]);
  const TEX_AFTER: Record<string, RegExp> = {
    t: /^[a-z]/,
    b: /^[a-z]/,
    f: /^[a-z]/,
    v: /^[a-z]/,
    r: /^[a-z]/,
    n: /^(eq|abla|otin|ot\b|eg\b|mid|leq|geq|subset|exists|ewline)/,
    0: /^[0-9]/,
  };

  it.each(files)("%s", (file) => {
    const source = readFileSync(file, "utf8");
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const lost: string[] = [];
    const visit = (node: ts.Node) => {
      // String.raw`...` keeps every backslash, and a JSX attribute's string has no escapes.
      if (ts.isTaggedTemplateExpression(node) || ts.isJsxAttribute(node)) return;
      if (
        ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node)
      ) {
        const raw = node.getText(tree);
        for (const match of raw.matchAll(/\\([\s\S])/g)) {
          const [, c] = match;
          const after = raw.slice(match.index + 2, match.index + 8);
          if (!MEANT.has(c) || TEX_AFTER[c]?.test(after)) {
            const line = tree.getLineAndCharacterOfPosition(node.getStart()).line + 1;
            lost.push(`line ${line}: \\${c}${after}`);
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
    expect(lost, "write \\\\ for a backslash the text should keep").toEqual([]);
  });
});

/** Every formula on a lesson's page, found in its element tree. */
function formulasIn(node: unknown, found: { tex: string; display: boolean }[] = []) {
  if (Array.isArray(node)) {
    for (const child of node) formulasIn(child, found);
    return found;
  }
  if (!isValidElement(node)) return found;
  const props = node.props as Record<string, unknown>;
  if (node.type === Tex || node.type === TexBlock) {
    found.push({ tex: String(props.children), display: node.type === TexBlock });
  }
  for (const value of Object.values(props)) formulasIn(value, found);
  return found;
}

describe.each(Object.entries(BODIES))("the formulas of %s", (id, body) => {
  it("all typeset, with nothing lost from them", () => {
    const formulas = formulasIn((body as () => ReactNode)());
    for (const { tex, display } of formulas) {
      expect(CONTROL.test(tex), `${id}: ${JSON.stringify(tex)}`).toBe(false);
      expect(typesetError(tex, display), `${id}: ${tex}`).toBeNull();
    }
  });
});

/** The words of a question a learner reads: its prompt, explanation, hints and worked solution. */
function wordsOf(item: Record<string, unknown>): string[] {
  const hints = Array.isArray(item.hints) ? (item.hints as unknown[]) : [];
  // A program's model answer is code, not words.
  const program = (item.question as { kind?: string } | undefined)?.kind === "code";
  return [item.prompt, item.explanation, program ? null : item.solution, ...hints].filter(
    (t): t is string => typeof t === "string",
  );
}

/** Prose with code taken out, since code may say `word word` or `1 items` on purpose. */
const prose = (text: string) => text.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, "CODE");

const NOUNS = [
  "place",
  "digit",
  "bit",
  "byte",
  "pattern",
  "item",
  "number",
  "integer",
  "line",
  "step",
  "day",
  "hour",
  "minute",
  "second",
  "week",
  "month",
  "year",
  "way",
  "question",
  "letter",
  "character",
  "code",
  "word",
  "term",
  "value",
  "element",
  "row",
  "column",
  "node",
  "edge",
  "call",
  "part",
  "piece",
  "degree",
  "metre",
  "kilometre",
  "litre",
  "gram",
  "kilogram",
  "rupee",
  "unit",
  "key",
  "entry",
  "file",
  "test",
  "error",
  "round",
  "swap",
  "comparison",
  "level",
  "layer",
  "outcome",
  "choice",
  "child",
  "person",
];
const PLURAL = (noun: string) =>
  noun === "child" ? "children" : noun === "person" ? "people" : noun === "entry" ? "entries" : `${noun}s`;

const SLIPS: [string, RegExp][] = [
  // "1 places", but not "0.1 places", "1,000 places" or "n − 1 places".
  ["a count of one with a plural noun", new RegExp(`(?<![\\d.,−+×-] ?)\\b1 (${NOUNS.map(PLURAL).join("|")})\\b`)],
  ["a word written twice", /\b(the|a|an|of|to|in|is|it|that|this|with|for|on|at|by|be|as|from|into|than)\s+\1\b/i],
  ["a value that never arrived", /\bundefined\b|\bNaN\b|\[object /],
  ["a fraction over 1 for a whole number of times", /\b\d+\/1 times\b/],
];

describe.each(Object.entries(BANKS))("the questions of %s", (lesson, bank) => {
  it("typeset every formula, with nothing lost from them", () => {
    for (const template of bank) {
      for (let seed = 1; seed <= (template.fixed ? 1 : SEEDS); seed++) {
        const item = template.make(seeded(seed)) as unknown as Record<string, unknown>;
        for (const text of wordsOf(item)) {
          const words = prose(text);
          expect(CONTROL.test(words), `${template.id}: ${JSON.stringify(words)}`).toBe(false);
          for (const maths of words.match(/\$\$[^$]+\$\$|\$[^$]+\$/g) ?? []) {
            const display = maths.startsWith("$$");
            expect(
              typesetError(maths.slice(display ? 2 : 1, display ? -2 : -1), display),
              `${template.id}: ${maths}`,
            ).toBeNull();
          }
        }
      }
    }
  });

  it("say counts with the right noun, and no word twice", () => {
    const found: string[] = [];
    for (const template of bank) {
      for (let seed = 1; seed <= (template.fixed ? 1 : SEEDS); seed++) {
        const item = template.make(seeded(seed)) as unknown as Record<string, unknown>;
        for (const text of wordsOf(item)) {
          const words = prose(text);
          for (const [slip, pattern] of SLIPS) {
            const match = pattern.exec(words);
            if (match)
              found.push(
                `${template.id}, seed ${seed}: ${slip}: "${words.slice(Math.max(0, match.index - 40), match.index + 40)}"`,
              );
          }
        }
      }
    }
    const slips = [...new Set(found.map((f) => f.replace(/, seed \d+/, "")))];
    if (slips.length) console.log(slips.join("\n"));
    expect(slips).toEqual([]);
  });
});
