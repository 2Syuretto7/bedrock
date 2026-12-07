/**
 * Short ways to write bank generators, so each one is its question and
 * little else, by System, as Arnav set them:
 *
 * - System 1, quick and timed: quick() for a fluency question, served as a
 *   choice of four, and short() for a reasoning one, served as a short typed
 *   answer.
 * - System 2, slow and untimed: slow() for a program or a Fitch-style
 *   proof, and proof(), argument() and objection() for written answers
 *   graded against their rubrics, written once with written().
 *
 * Then builders for each kind of answer. The content tests check every
 * generator against real Python, and every shell session against real bash
 * and Git (tests/unit/bank.test.ts).
 */
import { normaliseRule, type ProofLine, type Rule } from "@/engine/assess/logic/fitch";
import { CRITERIA, type Genre } from "@/engine/assess/rubric";
import type { Anchor, CodeItem, FitchItem, Generator, QuickItem, RubricLine, WrittenItem } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import type { CodeContext, ReviewRun } from "@/engine/review/types";
import type { Form } from "@/engine/assess/expression-forms";

type Base = { id: string; concept: string; slot: string; difficulty?: number; version?: string };

/** A quick question, System 1: fluency, served as a choice of four, timed against a target, 45 seconds unless said otherwise. */
export function quick(b: Base & { seconds?: number; make: (rng: Rng) => QuickItem }): Generator {
  return { mode: "fluency", difficulty: 0, seconds: 45, version: "1", ...b };
}

/**
 * A short answer, System 1: reasoning, typed, and timed against its target,
 * which says how long a learner who knows the idea takes to work it out and
 * type it, as a short answer takes longer than a choice.
 */
export function short(b: Base & { seconds: number; make: (rng: Rng) => QuickItem }): Generator {
  return { mode: "reasoning", difficulty: 0.5, version: "1", ...b };
}

/** A long answer, System 2: a program or a Fitch-style proof, reasoning, untimed. */
export function slow(b: Base & { make: (rng: Rng) => CodeItem | FitchItem }): Generator {
  return { mode: "reasoning", difficulty: 0.5, version: "1", ...b };
}

/** Why the answer is right, and up to three hints that never give it away. */
type Words = { explanation: string; hints: string[] };
/**
 * How a question about code is checked, and what the code is: Python unless
 * `lang` is "shell", a terminal session run by bash; `command` is the
 * command line a Python program is run with, which sets sys.argv.
 */
type Checked = { code?: string; run?: ReviewRun; check?: string } & CodeContext;

const extras = ({ run, check }: Checked) => ({ ...(run ? { run } : {}), ...(check ? { check } : {}) });
const context = ({ lang, command }: CodeContext) => ({ ...(lang ? { lang } : {}), ...(command ? { command } : {}) });

/** Read the code and type exactly what it prints. */
export function output(
  code: string,
  expected: string,
  w: Words & CodeContext,
  prompt = "What does this program print?",
): QuickItem {
  const { lang, command, ...words } = w;
  return {
    prompt,
    question: { kind: "output", code, ...context({ lang, command }) },
    key: { kind: "output", expected },
    ...words,
  };
}

/** Read a terminal session and type exactly what it prints: checked against real bash and Git. */
export function shell(script: string, expected: string, w: Words, prompt = "What does this session print?"): QuickItem {
  return output(script, expected, { ...w, lang: "shell" }, prompt);
}

/** A number for an answer; with code, `run` says how a real run checks it, and otherwise `check` works it out another way. */
export function number(prompt: string, value: number, w: Words & Checked): QuickItem {
  const { code, run, check, explanation, hints } = w;
  return {
    prompt,
    question: code ? { kind: "number", code, ...context(w) } : { kind: "number" },
    key: { kind: "number", value },
    explanation,
    hints,
    ...extras({ run, check }),
  };
}

/**
 * A word or a name for an answer, typed: the error a program stops with,
 * or the law a step uses. `accept` lists other ways of writing it that are
 * just as right; case, quotes, a full stop and a leading "the" never
 * matter. With code, `run` says how a real run checks it: "error" for the
 * error it stops with, "stdout" for what it prints.
 */
export function word(prompt: string, expected: string, w: Words & Checked & { accept?: string[] }): QuickItem {
  const { code, run, check, accept, explanation, hints } = w;
  return {
    prompt,
    question: code ? { kind: "word", code, ...context(w) } : { kind: "word" },
    key: accept?.length ? { kind: "word", expected, accept } : { kind: "word", expected },
    explanation,
    hints,
    ...extras({ run, check }),
  };
}

/** One right option among two or three wrong ones, in a random order. Options are plain text with `code`. */
export function choice(rng: Rng, prompt: string, right: string, wrong: string[], w: Words & Checked): QuickItem {
  const others = [...new Set(wrong.filter((o) => o !== right))].slice(0, 3);
  if (others.length < 2) throw new Error(`A choice needs two wrong options besides ${right}`);
  const options = rng.shuffle([right, ...others]);
  const { code, run, check, explanation, hints } = w;
  return {
    prompt,
    question: code ? { kind: "choice", options, code, ...context(w) } : { kind: "choice", options },
    key: { kind: "choice", correct: options.indexOf(right), options: options.length },
    explanation,
    hints,
    ...extras({ run, check }),
  };
}

/**
 * A maths answer, typed in the maths field and compared as an expression.
 * `check` is a Python expression for it: a number, or for algebra the same
 * expression in its single-letter unknowns, which the tests compare at
 * several points. `form` says how it must be written, such as "expanded".
 */
export function expression(prompt: string, expected: string, w: Words & { check?: string; form?: Form }): QuickItem {
  const { check, form, explanation, hints } = w;
  return {
    prompt,
    question: { kind: "expression" },
    key: form ? { kind: "expression", expected, form } : { kind: "expression", expected },
    explanation,
    hints,
    ...extras({ check }),
  };
}

/** A position in words for a prompt: 1st, 2nd, 3rd, 4th, 11th, 21st and so on. */
export function nth(k: number): string {
  const tens = k % 100;
  if (tens >= 11 && tens <= 13) return `${k}th`;
  return `${k}${["th", "st", "nd", "rd"][k % 10] ?? "th"}`;
}

/** A linear expression for LaTeX, such as 3x-12 or -x+5, with terms that are 0 left out. */
export function linear(coefficient: number, unknown: string, constant: number): string {
  const lead =
    coefficient === 0
      ? ""
      : coefficient === 1
        ? unknown
        : coefficient === -1
          ? `-${unknown}`
          : `${coefficient}${unknown}`;
  if (constant === 0) return lead || "0";
  if (!lead) return String(constant);
  return `${lead}${constant < 0 ? "-" : "+"}${Math.abs(constant)}`;
}

/** A program to write, marked by its tests in the browser. */
export function program(
  prompt: string,
  task: { fileName: string; starterCode: string; tests: string },
  solution: string,
  hints: string[],
): CodeItem {
  return { prompt, question: { kind: "code", ...task }, solution, hints };
}

type WrittenParts = {
  rubric: RubricLine[];
  solution: string;
  alternatives?: string[];
  anchors: Anchor[];
  hints: string[];
};

function writtenAnswer(genre: Genre, prompt: string, p: WrittenParts): WrittenItem {
  return {
    prompt,
    question: {
      kind: "written",
      genre,
      criteria: p.rubric.map((r) => CRITERIA[genre][r.criterion]?.label ?? r.criterion),
    },
    rubric: p.rubric,
    solution: p.solution,
    alternatives: p.alternatives ?? [],
    anchors: p.anchors,
    hints: p.hints,
  };
}

/**
 * A proof to write, graded against its rubric by the AI grader, as in Axiom.
 * The rubric picks two to six of the shared criteria (engine/assess/rubric.ts)
 * and says what full marks look like on this question; the learner sees only
 * the criteria's names. The anchors are example answers with the marks they
 * should get, never shown to the grader.
 */
export function proof(prompt: string, p: WrittenParts): WrittenItem {
  return writtenAnswer("proof", prompt, p);
}

/**
 * An argument to set out, as in Axiom: its premises explicit and numbered,
 * any it hides brought to the surface, and its conclusion following by a
 * valid form, graded against a rubric from the argument criteria.
 */
export function argument(prompt: string, p: WrittenParts): WrittenItem {
  return writtenAnswer("argument", prompt, p);
}

/**
 * An objection to an argument, with a reply, as in Axiom: aimed at one
 * premise or inference, graded against a rubric from the objection
 * criteria.
 */
export function objection(prompt: string, p: WrittenParts): WrittenItem {
  return writtenAnswer("objection", prompt, p);
}

/** Fill in a sentence's column of its truth table, row by row: a short answer, System 1, marked by code. */
export function truthTable(prompt: string, formula: string, w: Words): QuickItem {
  return { prompt, question: { kind: "truth-table", formula }, key: { kind: "truth-table", formula }, ...w };
}

/** Say whether an argument is valid and, if it is not, give a row that shows it: a short answer, System 1, marked by code. */
export function validity(prompt: string, premises: string[], conclusion: string, w: Words): QuickItem {
  return {
    prompt,
    question: { kind: "validity", premises, conclusion },
    key: { kind: "validity", premises, conclusion },
    ...w,
  };
}

/**
 * A proof's lines, written one a line as "sentence ; rule cites", with a
 * "| " in front for each subproof the line sits in:
 *
 *     P -> Q ; PR
 *     | P ; AS
 *     | Q ; ->E 1, 2
 *     P -> Q ; ->I 2-3
 */
export function proofLines(text: string): ProofLine[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const bars = /^(\|\s*)*/.exec(line)![0];
      const depth = (bars.match(/\|/g) ?? []).length;
      const [formula, justification = ""] = line.slice(bars.length).split(";");
      const [rule = "", ...cites] = justification.trim().split(/\s+/);
      // The rule as the checker names it, so "->E" shows as "→E".
      return { depth, formula: formula.trim(), rule: normaliseRule(rule) ?? rule, cites: cites.join(" ") };
    });
}

/**
 * A Fitch-style proof to write, as in Axiom: a long answer, System 2,
 * checked line by line by code, so any correct proof is right. The model
 * proof is written with proofLines' notation; `rules` keeps the proof to
 * some rules only.
 */
export function fitch(
  prompt: string,
  task: { premises: string[]; goal: string; rules?: Rule[] },
  solution: string,
  hints: string[],
): FitchItem {
  return {
    prompt,
    question: { kind: "fitch", premises: task.premises, goal: task.goal, ...(task.rules ? { rules: task.rules } : {}) },
    solution: proofLines(solution),
    hints,
  };
}

/**
 * The tests of a question that asks for tests, run by pytest in the
 * harness (run_pytest in runners/python/harness.ts): the learner's file
 * must hold at least `atLeast` tests, all of which pass with the right
 * function put in place, and for each wrong one, some test must fail.
 * Each wrong function says how it is wrong in `why`, which names the test
 * that looks for it, such as "leaves letters lower case". `right` and each
 * wrong function are written as a def of `name`. With `parametrized`, at
 * least `atLeast` of the tests must be cases of a parametrized test, whose
 * names pytest writes with their values in brackets.
 */
export function pytestCatches(
  name: string,
  right: string,
  wrong: { why: string; code: string }[],
  atLeast = 3,
  { parametrized = false }: { parametrized?: boolean } = {},
): string {
  const renamed = (label: string, code: string) => code.replace(new RegExp(`^def ${name}\\(`, "m"), `def ${label}(`);
  const standIns = wrong.map((w, k) => renamed(`wrong_${k + 1}`, w.code)).join("\n\n\n");
  const checks = wrong
    .map(
      (w, k) => `def test_they_catch_${name}_that_${w.why.replace(/\W+/g, "_")}():
    outcomes = run_pytest(swap={"${name}": wrong_${k + 1}}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when ${name} ${w.why}")`,
    )
    .join("\n\n\n");
  return `import pytest


${renamed("right", right)}


${standIns}


def test_at_least_${atLeast}_tests():
    outcomes = run_pytest()
    expect_equal(len(outcomes) >= ${atLeast}, True, f"pytest found {len(outcomes)} tests")


${
  parametrized
    ? `def test_at_least_${atLeast}_cases_come_from_parametrize():
    outcomes = run_pytest(show=False)
    cases = [n for n in outcomes if "[" in n]
    expect_equal(len(cases) >= ${atLeast}, True, f"{len(cases)} of the tests come from pytest.mark.parametrize")


`
    : ""
}def test_they_pass_on_the_right_${name}():
    outcomes = run_pytest(swap={"${name}": right}, show=False)
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})


${checks}
`;
}
