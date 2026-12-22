import { type BankTemplate, type QuickItem, written } from "@/engine/learn/items";
import { writes } from "@/content/networking";
import { pyText } from "@/content/make";

/**
 * Short ways to write the questions of Databases and SQL, beside those in
 * `content/networking.ts`: a table as the SQL that makes and fills it, a
 * query asked for its rows, and a query to write, with tests that try it on
 * other rows. Imported only by the lessons' questions and generators, which
 * are server only.
 *
 * `tests/unit/bank-sql.test.ts` runs every script in the SQLite the editor
 * runs, and again in Postgres.
 */

export type Value = string | number | null;
export type Row = readonly Value[];

/** A value as SQL writes it. */
export const literal = (value: Value) =>
  value === null ? "NULL" : typeof value === "number" ? String(value) : `'${value.replace(/'/g, "''")}'`;

/** The longest line a table's columns are written on before they take one each: what a phone shows without much scrolling. */
const LINE = 66;

/**
 * The SQL that makes a table and fills it, a row to a line. `columns` are
 * written as CREATE TABLE takes them, such as "id INTEGER PRIMARY KEY";
 * after them may come constraints of the whole table, `rules`.
 */
export function table(name: string, columns: string[], rows: readonly Row[], rules: string[] = []): string {
  const parts = [...columns, ...rules];
  const flat = `CREATE TABLE ${name} (${parts.join(", ")});`;
  const create = flat.length <= LINE ? flat : `CREATE TABLE ${name} (\n${parts.map((c) => `  ${c}`).join(",\n")}\n);`;
  if (rows.length === 0) return create;
  const names = columns.map((column) => column.split(" ")[0]).join(", ");
  const values = rows.map((row) => `  (${row.map(literal).join(", ")})`).join(",\n");
  return `${create}\nINSERT INTO ${name} (${names}) VALUES\n${values};`;
}

/** Pieces of a script, an empty line between them. */
export const script = (...parts: string[]) => parts.map((part) => part.trim()).join("\n\n") + "\n";

/** Rows as a question's answer writes them: one to a line, with | between their values. */
export const given = (rows: readonly Row[]) =>
  rows.map((row) => row.map((value) => (value === null ? "NULL" : String(value))).join(" | ")).join("\n");

type At = { id: string; concept: string; slot: string; seconds?: number; difficulty?: number };
type Why = { explanation: string; hints: string[]; prompt?: string };

const ASKS = "What rows does this query give?";
const PLAYS = "What rows do the queries give, in the order they are listed?";

/** What a script shows and is marked by: a query's rows, or those two sessions see. */
const asked = (code: string, rows: string, lang: "sql" | "sessions", prompt?: string) => ({
  prompt: prompt ?? (lang === "sql" ? ASKS : PLAYS),
  question: { kind: "output" as const, code, lang },
  key: { kind: "output" as const, expected: rows, rows: true as const },
});

/** A quick question on the rows a query gives, served as a choice between them and its three mistakes. */
export const gives = (
  at: At,
  code: string,
  rows: string,
  wrong: string[],
  { explanation, hints, prompt }: Why,
  lang: "sql" | "sessions" = "sql",
): BankTemplate =>
  written({
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    ...at,
    ...asked(code, rows, lang, prompt),
    wrong,
    explanation,
    hints,
  });

/** A short answer, reasoning, typed: the rows a query gives. */
export const typedRows = (
  at: At,
  code: string,
  rows: string,
  { explanation, hints, prompt }: Why,
  lang: "sql" | "sessions" = "sql",
): BankTemplate =>
  written({
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    ...at,
    ...asked(code, rows, lang, prompt),
    explanation,
    hints,
  });

/** The rows a query gives, for a generator: with `wrong`, for a choice. */
export const rowsOf = (
  code: string,
  rows: string,
  { explanation, hints, prompt }: Why,
  lang: "sql" | "sessions" = "sql",
): QuickItem => ({ ...asked(code, rows, lang, prompt), explanation, hints });

/** Rows as a test writes them, in Python. */
const pyValue = (value: Value) => (value === null ? "None" : typeof value === "number" ? String(value) : pyText(value));
const pyRow = (row: Row) => `(${row.map(pyValue).join(", ")}${row.length === 1 ? "," : ""})`;
export function pyRows(rows: readonly Row[], indent = "    "): string {
  const flat = `[${rows.map(pyRow).join(", ")}]`;
  return flat.length <= 70 ? flat : `[\n${rows.map((row) => `${indent}    ${pyRow(row)},\n`).join("")}${indent}]`;
}

/** One check of a query: the rows it should give, on the question's own tables or with some of them changed. */
export type Trial = {
  /** The test's name, after test_. */
  name: string;
  /** Tables given other rows, in the order their INSERT lists the columns. */
  on?: Record<string, readonly Row[]>;
  rows: readonly Row[];
};

/**
 * Tests that a query gives the right rows, on the tables it is shown with
 * and on others, as Arnav set: a query that fits only the rows on the page
 * fails. `ordered` when the question asks for an order, and `columns` when
 * it names them.
 */
export function trials(cases: Trial[], { ordered = false, columns }: { ordered?: boolean; columns?: string[] } = {}) {
  const order = ordered ? ", ordered=True" : "";
  const tests = cases.map(({ name, on, rows }) => {
    if (!on) return `def test_${name}():\n    expect_rows(rows(), ${pyRows(rows)}${order})\n`;
    const names = Object.keys(on);
    const args = names.map((each) => `        ${each}=${pyRows(on[each], "        ")},\n`).join("");
    return `def test_${name}():\n    ran = run_on(\n${args}    )\n    expect_rows(ran, ${pyRows(rows)}${order})\n`;
  });
  if (columns) tests.push(`def test_the_columns_names():\n    expect_equal(columns(), ${JSON.stringify(columns)})\n`);
  return tests.join("\n\n");
}

/** A long answer: SQL to write, below the tables it is shown with, marked by its tests. */
export const writesSql = (
  at: Omit<At, "seconds">,
  prompt: string,
  task: { setup: string; starter: string; solution: string; tests: string; hints: string[]; fileName?: string },
): BankTemplate =>
  writes(at, prompt, {
    fileName: task.fileName ?? "query.sql",
    starterCode: script(task.setup, task.starter),
    solution: script(task.setup, task.solution),
    tests: task.tests,
    hints: task.hints,
  });

/** Names and places for the generators' tables. No two names start with the same letter, so sorting them is never in doubt. */
export const NAMES = [
  "Asha",
  "Bina",
  "Divya",
  "Farhan",
  "Gita",
  "Kabir",
  "Lata",
  "Meera",
  "Nikhil",
  "Omar",
  "Ravi",
  "Zoya",
];
export const CITIES = ["Delhi", "Kochi", "Mysuru", "Pune", "Surat"];

/** Three or more wrong sets of rows, each unlike the right one and the rest; null when there are too few, so a generator can try again. */
export function wrongRows(right: string, all: string[]): string[] | null {
  const wrong = [...new Set(all.filter((rows) => rows !== right && rows !== ""))];
  return wrong.length < 3 ? null : wrong.slice(0, 3);
}
