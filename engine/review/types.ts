import type { AnswerKey } from "@/engine/assess/answers";
import type { Rng } from "./random";

/** A review question as the browser sees it: never its answer. */
export type ReviewQuestion =
  | ({ kind: "number"; code?: string } & CodeContext)
  | { kind: "expression" }
  /** Options are plain text; text between backticks is shown as code. */
  | ({ kind: "choice"; options: string[]; code?: string } & CodeContext)
  /** Read the code and type exactly what it prints. */
  | ({ kind: "output"; code: string } & CodeContext)
  /** A word or a name, typed: the error the code stops with, or the law a step uses. */
  | ({ kind: "word"; code?: string } & CodeContext)
  /** Fill in this sentence's column of its truth table, row by row. */
  | { kind: "truth-table"; formula: string }
  /** Say whether the argument is valid and, if not, give a row that shows it. */
  | { kind: "validity"; premises: string[]; conclusion: string };

/**
 * What a question's code is: Python unless it says otherwise. A shell
 * session (lang "shell") is a list of commands typed at a terminal, run by
 * bash, with Git where it uses Git; a C program (lang "c") is compiled by
 * gcc on 64-bit Linux and run, and a C++ program (lang "cpp") by g++; a
 * TypeScript program (lang "ts") is checked by the TypeScript compiler, as
 * `tsc --strict` would, and run by Node.js. A SQL script (lang "sql") makes
 * its tables, fills them and queries them, and is run by SQLite, as the
 * editor runs it. Two sessions (lang "sessions") are two connections to one
 * Postgres database, A and B, whose statements are listed in the order they
 * reach it, and are run by Postgres. The content tests run every one for
 * real. A shell session that uses `docker` runs in real Docker. A Dockerfile
 * (lang "dockerfile"), a YAML file such as a workflow or a Compose file
 * (lang "yaml") and a plain file such as CODEOWNERS or a lockfile (lang
 * "text") are files to read, not programs: `run` says how each question on
 * one is checked. A
 * Python program may say the command that runs it, such as
 * "python3 add.py 2 3", from which it takes sys.argv.
 */
export type CodeContext = {
  lang?: "shell" | "c" | "cpp" | "ts" | "sql" | "sessions" | "dockerfile" | "yaml" | "text";
  command?: string;
};

/** How the content tests check a generated item against a real run of its code. */
export type ReviewRun =
  /**
   * The correct option, between its backticks, or the typed word, is what
   * the code prints; or, for a shell session, the key's number. For SQL, and
   * for two sessions, it or the key's number is the one value of the one
   * row the last query gives; or, for EXPLAIN QUERY PLAN, the word its plan
   * begins with, SEARCH or SCAN.
   */
  | "stdout"
  /**
   * The correct option, between its backticks, or the typed word, is the
   * error the code stops with; for a C++ program, the error the sanitiser
   * reports, as its report names it, such as "signed integer overflow". For
   * SQL it is the kind of constraint that refuses the script's last
   * statement, such as "foreign key".
   */
  | "error"
  /**
   * The key's number is the line the error points to; for a C++ program,
   * the line of the compiler's first error or, if it compiles, the line the
   * sanitiser's report names; for SQL, the line of the row or statement
   * refused, which is alone on it.
   */
  | "line"
  /** The key's number is how many lines the code prints; for SQL, how many rows its last query gives. */
  | "lines"
  /** After the code runs, this Python expression equals the key's number, the typed word, or the correct option between its backticks. */
  | { value: string }
  /** The code is a test file, and what pytest -q makes of it, as this fact says, is the answer, compared as a value is. */
  | { pytest: PytestFact }
  /**
   * The code has a gap (____), so running it as shown answers nothing. With
   * the correct option in the gap, between its backticks, or the key's
   * number, it prints `prints`, or, when that is null, never stops; with
   * any other option in it, or any other whole number from `from` to `to`,
   * it does not. With `commands`, the options are command lines instead,
   * and the program, which has no gap, is run with each.
   */
  | { gap: string | null; from?: number; to?: number; commands?: true }
  /**
   * The code has a bug on line `line` (counted from 1): as it stands it
   * prints `does`, and with that line made `fix` it prints `should`
   * instead. The correct option, between its backticks, is that line.
   */
  | { bug: { line: number; fix: string; should: string; does: string } }
  /**
   * The code is checked by mypy, as `mypy file.py` checks it, and not run:
   * the key's number is the line of its first error ("line") or how many
   * errors it reports ("count"); the typed word, or the correct option
   * between its backticks, is the code of its first error, such as arg-type
   * ("code"), or the type its first reveal_type shows, such as list[int]
   * ("reveal"). A TypeScript program is checked by its own compiler
   * instead: its errors' codes are such as TS2322, and what it reveals is the type
   * of the name a `^?` in a comment points up at, as the TypeScript playground
   * shows it, such as string | undefined.
   */
  | { typecheck: TypeFact }
  /**
   * The code is a Dockerfile or a Compose file. Saved by its usual name,
   * Dockerfile or compose.yaml, in an empty folder, it is there for this
   * session, which real Docker runs: the key's number, the typed word, or
   * the correct option between its backticks, is what the session prints.
   */
  | { docker: string }
  /**
   * The code is a file that a service reads and no command here can run: a
   * workflow, CODEOWNERS, a lockfile. This Python expression says what the
   * service makes of it, with the text of the file as `shown` and the
   * service's rules, written in Python from its documentation, in
   * tests/unit/support/ops.py. It gives the answer, compared as a value is.
   */
  | { ops: string };

/** What mypy's report on a program, or the TypeScript compiler's, says, as a question about it asks. */
export type TypeFact = "line" | "count" | "code" | "reveal";

/**
 * What pytest -q makes of a test file, as a question about it asks: how
 * many of its tests pass, fail or stop with an error, how many it
 * collects, the names of the tests that do not pass (space-separated, in
 * the order pytest runs them), its summary line without the time, such as
 * "1 failed, 2 passed", its progress line without the percentage, such as
 * "..F.", the first line of its report marked E, without the E, such
 * as "assert 7 == 8", or the name of the error that failed the first test
 * to fail, such as "ValueError" ("Failed" for a DID NOT RAISE).
 */
export type PytestFact =
  "passed" | "failed" | "errors" | "collected" | "failing" | "summary" | "progress" | "assertion" | "crash";

/** One fresh question, made from a template and a seed. */
export type ReviewItem = {
  /** Text, with `code` between backticks and $maths$ between dollar signs. */
  prompt: string;
  question: ReviewQuestion;
  key: AnswerKey;
  /** Why the answer is right, shown once it is: plain text with `code`, no maths markup. */
  explanation: string;
  /** Shown one at a time on request; never the answer. Plain text with `code`. */
  hints: string[];
  run?: ReviewRun;
  /**
   * For maths: a Python expression that works the answer out another way.
   * The content tests check it equals the key: the number, or for an
   * expression key, the fraction.
   */
  check?: string;
};

/**
 * Makes fresh review questions on one idea, in code, with the answer
 * computed rather than written, as Axiom's generators do. Bump the version
 * when what a seed makes changes, so served questions stay traceable.
 */
export type ReviewTemplate = {
  id: string;
  concept: string;
  version: string;
  make(rng: Rng): ReviewItem;
};

/** A review question as the page receives it: never its key. */
export type ReviewView = {
  /** The stored question's id, which the marking action looks up. */
  id: number;
  prompt: string;
  question: ReviewQuestion;
  hints: string[];
  /** Once answered right: that answer and why it is right. */
  solved: { answer: unknown; explanation: string } | null;
};

/** Options in a random order, and where the right one landed. */
export function shuffled(rng: Rng, right: string, wrong: string[]): { options: string[]; correct: number } {
  const options = rng.shuffle([right, ...wrong]);
  return { options, correct: options.indexOf(right) };
}
