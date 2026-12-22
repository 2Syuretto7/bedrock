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
 * generator against real Python, every shell session against real bash and
 * Git, every TypeScript program against the compiler and Node.js, and every
 * SQL script against the SQLite the editor runs and against Postgres
 * (tests/unit/bank.test.ts).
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
 * `lang` is "shell", a terminal session run by bash, "c", a C program
 * compiled by gcc, "cpp", a C++ program compiled by g++, "ts", a
 * TypeScript program checked by its compiler and run by Node.js, "sql", a
 * script run by SQLite, or "sessions", two connections to one Postgres
 * database; `command`
 * is the command line a Python program is run with, which sets sys.argv.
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

/**
 * Read a C program and type exactly what it prints: checked by compiling it
 * with gcc for 64-bit Linux, with the sanitisers that stop a program the
 * moment it does something C leaves undefined, and running it. The editor
 * runs Python only, so a C program is answered by reading it.
 */
export function cProgram(
  code: string,
  expected: string,
  w: Words,
  prompt = "What does this C program print?",
): QuickItem {
  return output(code, expected, { ...w, lang: "c" }, prompt);
}

/**
 * Read a C++ program and type exactly what it prints: checked by compiling
 * it with g++ for 64-bit Linux as C++20, every warning an error, with the
 * sanitisers that stop a program the moment it does something C++ leaves
 * undefined, and running it. The editor runs Python only, so a C++ program
 * is answered by reading it.
 */
export function cppProgram(
  code: string,
  expected: string,
  w: Words,
  prompt = "What does this C++ program print?",
): QuickItem {
  return output(code, expected, { ...w, lang: "cpp" }, prompt);
}

/**
 * The line of a C++ program that g++ refuses, or, when it compiles, the
 * line the sanitiser's report names as it runs: a number, checked by
 * compiling and running it for real. Lines count from 1, as the program is
 * shown.
 */
export function cppLine(prompt: string, code: string, line: number, w: Words): QuickItem {
  return number(prompt, line, { ...w, code, lang: "cpp", run: "line" });
}

/**
 * The error a C++ program stops with, as the sanitiser's report names it,
 * such as "signed integer overflow" or "heap-use-after-free": checked by
 * running it with AddressSanitizer and UndefinedBehaviorSanitizer on.
 */
export function cppError(prompt: string, code: string, error: string, w: Words & { accept?: string[] }): QuickItem {
  return word(prompt, error, { ...w, code, lang: "cpp", run: "error" });
}

/**
 * Read a TypeScript program and type exactly what it prints: checked by the
 * TypeScript compiler, as `tsc --strict` would, which must find nothing
 * wrong, and run as the editor runs it, formatted as Node.js prints.
 */
export function tsProgram(
  code: string,
  expected: string,
  w: Words,
  prompt = "What does this TypeScript program print?",
): QuickItem {
  return output(code, expected, { ...w, lang: "ts" }, prompt);
}

/** The line of the first error TypeScript reports in a program: a number, checked by the compiler itself. */
export function tsLine(prompt: string, code: string, line: number, w: Words): QuickItem {
  return number(prompt, line, { ...w, code, lang: "ts", run: { typecheck: "line" } });
}

/** How many errors TypeScript reports in a program, which may be none: a number, checked by the compiler itself. */
export function tsCount(prompt: string, code: string, count: number, w: Words): QuickItem {
  return number(prompt, count, { ...w, code, lang: "ts", run: { typecheck: "count" } });
}

/**
 * The type TypeScript works out for the name that `^?`, in a comment on the
 * line below it, points up at, as the TypeScript playground shows it:
 * typed, and checked by the compiler itself.
 */
export function tsType(prompt: string, code: string, type: string, w: Words & { accept?: string[] }): QuickItem {
  return word(prompt, type, { ...w, code, lang: "ts", run: { typecheck: "reveal" } });
}

/**
 * Tests of a TypeScript function: one for each call, which gives the value
 * written beside it, both as TypeScript source. `throws` names the error a
 * call throws instead.
 */
export function tsCases(cases: { call: string; gives?: string; throws?: string; name?: string }[]): string {
  return cases
    .map(({ call, gives, throws, name }) => {
      const title = JSON.stringify(name ?? (throws ? `${call} throws` : call));
      return throws
        ? `test(${title}, () => {\n  expectThrows(() => ${call}, ${throws});\n});\n`
        : `test(${title}, () => {\n  expectEqual(${call}, ${gives});\n});\n`;
    })
    .join("\n");
}

/**
 * Where a program's gap is: what a gap question's options, or its typed
 * number, fill. A program with a gap cannot be run as it is shown, so a
 * question about it is answered by reading, never by pasting it into the
 * editor and running it.
 */
export const GAP = "____";

const fenced = (text: string) => "```\n" + text + "\n```";
const ticked = (code: string) => "`" + code + "`";

/**
 * A gap to fill, System 1: a program with a gap, what it should print, and
 * four ways to fill the gap, of which only the right one makes it print
 * that (or, with `prints` null, makes it run forever). The bank's tests run
 * the program with each option in the gap, in real Python, or in Node.js
 * once TypeScript has checked it with `lang` "ts", where a wrong fill may
 * also be one TypeScript rejects; with `lang` "sql", in SQLite and in
 * Postgres, and `prints` is the rows its last query gives. Fills are code
 * on one line: an expression, a condition, or a whole line of the program.
 * Served as it is, a choice of four, so it is a fluency question.
 */
export function gap(
  rng: Rng,
  program: string,
  right: string,
  wrong: string[],
  prints: string | null,
  w: Words & { prompt?: string; lang?: "ts" | "sql" },
): QuickItem {
  if (!program.includes(GAP)) throw new Error(`A gap question needs a gap: ${program}`);
  const others = [...new Set(wrong.filter((o) => o !== right))].slice(0, 3);
  if (others.length < 3) throw new Error(`A gap needs three wrong fills besides ${right}`);
  if ([right, ...others].some((o) => o.includes("\n") || o.includes("`")))
    throw new Error(`A gap's fills are code on one line: ${[right, ...others].join(" | ")}`);
  const options = rng.shuffle([right, ...others]).map(ticked);
  const prompt =
    w.prompt ??
    (prints === null
      ? "Which of these, in the gap, makes the program run forever?"
      : `Which of these goes in the gap, so that the ${does(w.lang).code} ${does(w.lang).prints} ${does(w.lang).these}?\n\n${fenced(prints)}`);
  return {
    prompt,
    question: { kind: "choice", options, code: program, ...context({ lang: w.lang }) },
    key: { kind: "choice", correct: options.indexOf(ticked(right)), options: options.length },
    explanation: w.explanation,
    hints: w.hints,
    run: { gap: prints },
  };
}

/**
 * A command line to choose, System 1: a program that reads its command
 * line, what it should print, and four command lines that run it, of which
 * only the right one makes it print that. The bank's tests run it with
 * each, in real Python. Served as it is, a choice of four.
 */
export function whichCommand(
  rng: Rng,
  program: string,
  right: string,
  wrong: string[],
  prints: string,
  w: Words & { prompt?: string },
): QuickItem {
  const others = [...new Set(wrong.filter((o) => o !== right))].slice(0, 3);
  if (others.length < 3) throw new Error(`A command line needs three wrong ones besides ${right}`);
  const options = rng.shuffle([right, ...others]).map(ticked);
  return {
    prompt: w.prompt ?? `Which command line runs this program so that it prints this?\n\n${fenced(prints)}`,
    question: { kind: "choice", options, code: program },
    key: { kind: "choice", correct: options.indexOf(ticked(right)), options: options.length },
    explanation: w.explanation,
    hints: w.hints,
    run: { gap: prints, commands: true },
  };
}

/** What a gap or a bug question calls its code, and what it does: a program prints, and a SQL script's last query gives rows. */
const does = (lang?: "ts" | "sql") =>
  lang === "sql"
    ? { code: "query", prints: "gives", these: "these rows" }
    : { code: "program", prints: "prints", these: "this" };

/** One way to fill a gap, and what the program prints with it there: null when it never stops. */
export type Fill = { fill: string; prints: string | null };

const sameOutput = (a: string | null, b: string | null) =>
  a === null || b === null ? a === b : a.replace(/[ \t]+$/gm, "").trim() === b.replace(/[ \t]+$/gm, "").trim();

/**
 * A gap question from the ways to fill it, each with what the program
 * prints with it in place, as the generator works it out: `right` is the
 * one the program should have, and the wrong options are three of `others`
 * whose program prints something else, in a fresh order. Null when fewer
 * than three differ from the right one, so the generator can try again
 * (see `retry`) and never serve a gap that two of its options fill.
 */
export function gapOf(
  rng: Rng,
  program: string,
  right: Fill,
  others: Fill[],
  w: Words & { prompt?: string; lang?: "ts" | "sql" },
): QuickItem | null {
  const seen = new Set([right.fill]);
  const wrong = rng.shuffle(others).filter((o) => {
    if (seen.has(o.fill) || sameOutput(o.prints, right.prints)) return false;
    seen.add(o.fill);
    return true;
  });
  if (wrong.length < 3) return null;
  return gap(
    rng,
    program,
    right.fill,
    wrong.slice(0, 3).map((o) => o.fill),
    right.prints,
    w,
  );
}

/**
 * Makes a question, trying fresh choices up to a few dozen times while the
 * maker returns null: for a generator whose random choices sometimes give a
 * question that cannot be asked fairly, such as a gap two options fill.
 */
export function retry<T>(make: () => T | null): T {
  for (let i = 0; i < 50; i++) {
    const made = make();
    if (made !== null) return made;
  }
  throw new Error("No fair question after 50 tries");
}

/**
 * A number to find, System 1, reasoning: a program with a gap where a whole
 * number goes, and what it prints. Typed, as a short answer is. The bank's
 * tests put every whole number from `from` to `to` (by default -10 to 60)
 * in the gap, in real Python, and only `value` prints `prints`, so the
 * answer is never in doubt. The prompt says what the gap is, such as "What
 * number goes in the gap?"
 */
export function gapNumber(
  prompt: string,
  program: string,
  value: number,
  prints: string,
  w: Words & { from?: number; to?: number; lang?: "ts" | "sql" },
): QuickItem {
  if (!program.includes(GAP)) throw new Error(`A gap question needs a gap: ${program}`);
  if (!Number.isInteger(value)) throw new Error(`A gap's number is whole: ${value}`);
  const { from = -10, to = 60, explanation, hints } = w;
  if (value < from || value > to) throw new Error(`${value} is outside ${from} to ${to}`);
  return {
    prompt: `${prompt}\n\n${fenced(prints)}`,
    question: { kind: "number", code: program, ...context({ lang: w.lang }) },
    key: { kind: "number", value },
    explanation,
    hints,
    run: { gap: prints, from, to },
  };
}

/**
 * A bug to find, System 1: a program, what it should print and what it
 * prints instead, and four of its lines: which one is wrong? The bank's
 * tests run it as it stands, in real Python, and it prints `does`; with
 * line `line` (counted from 1) made `fix`, it prints `should`. Options are
 * the lines as written, without their indent, so `others` names three
 * other lines (by number) that differ from it and from one another.
 * Served as it is, a choice of four, so it is a fluency question.
 */
export function bug(
  rng: Rng,
  program: string,
  fix: { line: number; to: string; others: number[] },
  should: string,
  prints: string,
  w: Words & { prompt?: string; lang?: "ts" | "sql" },
): QuickItem {
  const lines = program.replace(/\n$/, "").split("\n");
  const text = (n: number) => {
    const at = lines[n - 1];
    if (at === undefined || at.trim() === "") throw new Error(`Line ${n} is not a line of code in:\n${program}`);
    return at.trim();
  };
  const right = text(fix.line);
  const say = does(w.lang);
  const others = [...new Set(fix.others.filter((n) => n !== fix.line).map(text))].filter((t) => t !== right);
  if (others.length < 3) throw new Error(`A bug needs three other lines besides line ${fix.line}`);
  const options = rng.shuffle([right, ...others.slice(0, 3)]).map(ticked);
  const indent = /^\s*/.exec(lines[fix.line - 1])![0];
  return {
    prompt:
      w.prompt ??
      `This ${say.code} should ${say.prints.replace(/s$/, "")} ${say.these}:\n\n${fenced(should)}\n\nIt ${say.prints} ${say.these} instead:\n\n${fenced(prints)}\n\nWhich line is wrong?`,
    question: { kind: "choice", options, code: program, ...context({ lang: w.lang }) },
    key: { kind: "choice", correct: options.indexOf(ticked(right)), options: options.length },
    explanation: w.explanation,
    hints: w.hints,
    run: { bug: { line: fix.line, fix: indent + fix.to.trim(), should, does: prints } },
  };
}

/**
 * A program to put right, System 2: it runs, but prints the wrong thing.
 * The learner fixes it in the editor until its tests pass; the tests check
 * what it prints (and, with `checks`, more), and the bank's tests check that
 * the program as given fails them and the fixed one passes.
 */
export function fixProgram(
  prompt: string,
  task: {
    fileName: string;
    buggy: string;
    fixed: string;
    prints: string;
    checks?: string;
    /** The program's inputs and their values written out, which a fix leaves as they are. */
    keep?: Record<string, string>;
    /** Other inputs to try it on, with what the right program prints for each. */
    tries?: { set: Record<string, string>; prints: string }[];
  },
  hints: string[],
): CodeItem {
  const expected = JSON.stringify(normalisePrinted(task.prints));
  const lines = normalisePrinted(task.prints).split("\n").length;
  const kept = Object.entries(task.keep ?? {});
  const tests = [
    "def test_it_prints_as_many_lines_as_it_should():",
    `    expect_equal(len(output().strip("\\n").split("\\n")), ${lines})`,
    "",
    "",
    "def test_it_prints_what_it_should():",
    '    printed = "\\n".join(line.rstrip() for line in output().strip("\\n").split("\\n"))',
    `    expect_equal(printed, ${expected})`,
    ...(kept.length
      ? ["", "", "def test_inputs_unchanged():", ...kept.map(([name, value]) => `    expect_equal(${name}, ${value})`)]
      : []),
    ...(task.checks ? ["", "", task.checks.trim()] : []),
    ...(task.tries?.length ? ["", "", tries(task.tries.map((t) => ({ ...t, loose: true }))).trimEnd()] : []),
    "",
  ].join("\n");
  return program(prompt, { fileName: task.fileName, starterCode: task.buggy, tests }, task.fixed, hints);
}

/** Printed text as it is compared: no space at the end of a line, and no empty lines before or after. */
const normalisePrinted = (text: string) =>
  text
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/^\n+|\n+$/g, "");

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

/**
 * A count in words for a prompt or an explanation: "1 place", "3 places".
 * Give the plural when adding an s will not do: `counted(n, "child", "children")`.
 * `tests/unit/lesson-quality.test.ts` finds "1 places" and the like in every generator.
 */
export function counted(n: number | string, one: string, many = `${one}s`): string {
  return `${n} ${Number(n) === 1 ? one : many}`;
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

/**
 * One more input to try a program on, for `tries`: the inputs it sets, as
 * Python source (`{ year: "2024" }`), and what the program should then end
 * with, each name's value as Python source, and print. `close` names
 * floats, checked within a hair, as `expect_close` does; `loose` compares
 * printed lines without spaces at their ends or empty lines round them, as
 * a program to fix is marked.
 */
export type Try = {
  set: Record<string, string>;
  names?: Record<string, string>;
  close?: Record<string, string>;
  prints?: string;
  loose?: boolean;
};

/** A Python string literal for a test, with its quotes. */
export const pyText = (text: string) => JSON.stringify(text);

/** A short name for a test from the inputs it tries: test_with_year_2024, or test_with_other_input_2 when they will not make one. */
function tryName(set: Record<string, string>, index: number, used: Set<string>): string {
  const parts = Object.entries(set).map(([name, value]) => {
    const word = value
      .toLowerCase()
      .replace(/^-/, "minus_")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return `${name}_${word}`;
  });
  let name = `test_with_${parts.join("_")}`;
  if (name.length > 48 || parts.some((part) => part.endsWith("_"))) name = `test_with_other_input_${index + 1}`;
  while (used.has(name)) name = `${name}_again`;
  used.add(name);
  return name;
}

/**
 * Tests that run the program again with other inputs, with `run_with` from
 * the harness, and check what it ends with and what it prints for each, as
 * Arnav set: a question that sets an input, such as `year = 1900`, checks
 * its rule on several, or a wrong rule that happens to fit the one it sets
 * passes. tests/unit/bank.test.ts fails a question whose tests pass the
 * answer written down for its one input.
 */
export function tries(cases: Try[]): string {
  const used = new Set<string>();
  return cases
    .map((c, index) => {
      const given = Object.entries(c.set);
      const call = given.map(([name, value]) => `${name}=${value}`).join(", ");
      const words = given.map(([name, value]) => `${name} = ${value}`).join(" and ");
      const body = [`    ran = run_with(${call})`];
      for (const [name, value] of Object.entries(c.names ?? {}))
        body.push(`    expect_equal(ran[${pyText(name)}], ${value}, ${pyText(`${name}, with ${words}`)})`);
      for (const [name, value] of Object.entries(c.close ?? {}))
        body.push(`    expect_close(ran[${pyText(name)}], ${value}, 1e-9, ${pyText(`${name}, with ${words}`)})`);
      if (c.prints !== undefined) {
        const what = pyText(`what it prints, with ${words}`);
        if (c.loose) {
          body.push(`    printed = "\\n".join(line.rstrip() for line in ran.output.strip("\\n").split("\\n"))`);
          body.push(`    expect_equal(printed, ${pyText(normalisePrinted(c.prints))}, ${what})`);
        } else body.push(`    expect_equal(ran.output, ${pyText(c.prints)}, ${what})`);
      }
      return `def ${tryName(c.set, index, used)}():\n${body.join("\n")}\n`;
    })
    .join("\n\n");
}

/** Tests, then more tests after two blank lines, as a test file spaces them. */
export const withTries = (tests: string, cases: Try[]) => `${tests.trimEnd()}\n\n\n${tries(cases)}`;

/** A program to write, in Python or, in a .ts file, TypeScript, marked by its tests in the browser. */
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
