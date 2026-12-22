import { beforeAll, describe, expect, it } from "vitest";
import { BANK, BANKS } from "@/content/bank";
import { capstoneSpec } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { GAP } from "@/content/make";
import { checkAnswer, type AnswerKey } from "@/engine/assess/answers";
import { isCode, isFitch, isWritten, type QuickItem } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { filled, withLine } from "./support/gaps";
import { hasPostgres, startPostgres, type Step } from "./support/postgres";
import {
  rowsText,
  runPostgres,
  runSql,
  SQLITE_ONLY,
  type PostgresResult,
  type SqlJob,
  type SqlResult,
} from "./support/sql";

/**
 * The bank's SQL questions, each run in the very SQLite the editor runs, and
 * again in Postgres, since the lessons teach SQL that holds in both: a
 * question that uses something only SQLite has, such as EXPLAIN QUERY PLAN,
 * is run in SQLite alone. Questions on two sessions at once are played, line
 * by line, on two connections to a real Postgres server.
 */

const SEEDS = 40;
/** BANK_LESSON=<lesson id> checks one lesson's bank, while writing it. */
const only = process.env.BANK_LESSON;

const between = (text: string) => /`([^`]*)`/.exec(text)?.[1] ?? null;

/** Checks two lots of rows are the same: in order when the query sets one, and otherwise as they come. */
const sameRows = (a: unknown[][], b: unknown[][], ordered: boolean) => {
  const [x, y] = [a, b].map((rows) => {
    const lines = rowsText(rows).split("\n");
    return (ordered ? lines : lines.sort()).join("\n");
  });
  return x === y;
};

/** The last statement of a script, and whether it says what order its rows come in. */
const last = (script: string) =>
  script
    .replace(/--[^\n]*/g, "")
    .trim()
    .replace(/;$/, "")
    .split(";")
    .at(-1)!;
const inOrder = (script: string) => {
  let text = last(script);
  // An ORDER BY inside brackets, as a window's is, orders no rows of the result.
  for (let before = ""; before !== text;) [before, text] = [text, text.replace(/\([^()]*\)/g, "")];
  return /\bORDER\s+BY\b/i.test(text);
};

/** The kind of constraint each database says refused a statement. */
const REFUSED: Record<string, string> = {
  "23505": "unique",
  "23503": "foreign key",
  "23514": "check",
  "23502": "not null",
};
const refusedBy = (message: string) =>
  /^(UNIQUE|FOREIGN KEY|CHECK|NOT NULL) constraint failed/.exec(message)?.[1].toLowerCase() ?? message;

/** What a question's answer is, as text: the right option between its backticks, the word or the number. */
function answerOf(id: string, item: QuickItem): string {
  const { key, question: q } = item;
  if (key.kind === "number") return String(key.value);
  if (key.kind === "word" || key.kind === "output") return key.expected;
  if (key.kind === "choice" && q.kind === "choice") return between(q.options[key.correct]) ?? q.options[key.correct];
  throw new Error(`${id}: a SQL question's answer is a number, a word, rows or a choice`);
}

/** Checks rows against a key as the page marks them typed, whatever way a number is written. */
const marked = (expected: string, rows: unknown[][]) =>
  checkAnswer({ kind: "output", expected, rows: true } as AnswerKey, { kind: "output", text: rowsText(rows) }).correct;

type Check = { id: string; job: SqlJob; verify: (ran: SqlResult, postgres: PostgresResult | null) => void };
const checks: Check[] = [];
const sessions: { id: string; code: string; item: QuickItem }[] = [];

const failed = (r: SqlResult) => (r.report.error ? `${r.report.error.line}: ${r.report.error.message}` : null);

function addCode(id: string, task: { tests: string; starterCode: string; solution: string }) {
  const { tests, starterCode, solution } = task;
  checks.push({
    id,
    job: { code: solution, tests },
    verify: (r, postgres) => {
      expect(failed(r), `${id}: the model script runs`).toBeNull();
      expect(r.report.tests?.length, `${id}: two tests or more`).toBeGreaterThanOrEqual(2);
      const failing = r.report.tests?.filter((t) => t.status !== "passed");
      expect(failing, `${id} ${JSON.stringify(failing)}`).toEqual([]);
      // As Arnav set, its tests try it on other rows, or on statements it must take and refuse.
      expect(
        /\brun_on\(/.test(tests) || (tests.match(/\b(?:expect_(?:refused|accepted)|plan)\(/g) ?? []).length >= 3,
        `${id}: its tests try it on other rows`,
      ).toBe(true);
      if (!postgres) return;
      expect(postgres.error, `${id}: Postgres runs it too\n${solution}`).toBeNull();
      const [ours, theirs] = [r.results.at(-1), postgres.results.at(-1)];
      if (ours && theirs)
        expect(sameRows(ours.rows, theirs.rows, inOrder(solution)), `${id}: Postgres gives other rows`).toBe(true);
    },
  });
  checks.push({
    id: `${id}: the starter code`,
    job: { code: starterCode, tests },
    verify: (r) =>
      expect(
        r.report.status !== "ok" || r.report.tests?.some((t) => t.status !== "passed"),
        `${id}: the starter code fails a test`,
      ).toBe(true),
  });
  checks.push({
    id: `${id}: its rows written down`,
    job: { code: solution, tests, writeDown: true },
    verify: (r) => {
      if (!r.written) return;
      expect(
        r.report.status === "ok" && r.report.tests?.every((t) => t.status === "passed"),
        `${id}: its tests pass this script, which works nothing out:\n${r.written}`,
      ).toBe(false);
    },
  });
}

function addQuick(id: string, item: QuickItem) {
  const q = item.question;
  if (!("lang" in q) || !("code" in q) || !q.code) return;
  if (q.lang === "sessions") return void sessions.push({ id, code: q.code, item });
  if (q.lang !== "sql") return;
  const { code } = q;
  const { run } = item;
  const answer = answerOf(id, item);

  if (run && typeof run === "object") {
    if ("bug" in run) {
      const { line, fix, should, does } = run.bug;
      const each = (script: string, wanted: string, what: string) =>
        checks.push({
          id,
          job: { code: script },
          verify: (r, postgres) => {
            expect(failed(r), `${id}: ${what}, it runs\n${script}`).toBeNull();
            const gave = r.results.at(-1)?.rows ?? [];
            expect(marked(wanted, gave), `${id}: ${what} it gives\n${rowsText(gave)}\nnot\n${wanted}`).toBe(true);
            if (postgres && !postgres.error)
              expect(marked(wanted, postgres.results.at(-1)?.rows ?? []), `${id}: ${what}, in Postgres`).toBe(true);
          },
        });
      each(code, does, "as it stands");
      each(withLine(code, line, fix), should, "put right");
      expect(does, `${id}: the bug changes its rows`).not.toBe(should);
      expect(answer, `${id}: the right option is line ${line}`).toBe(code.split("\n")[line - 1].trim());
      return;
    }
    if ("gap" in run && run.gap !== null) {
      const { gap: wanted, from = -10, to = 60 } = run;
      expect(code, `${id}: has a gap`).toContain(GAP);
      const fills =
        q.kind === "choice"
          ? q.options.map((o) => between(o) ?? "")
          : Array.from({ length: to - from + 1 }, (_, k) => String(from + k));
      expect(fills, `${id}: the answer is among the fills`).toContain(answer);
      for (const fill of fills)
        checks.push({
          id,
          job: { code: filled(code, fill) },
          verify: (r, postgres) => {
            const does = failed(r) === null && marked(wanted, r.results.at(-1)?.rows ?? []);
            if (does !== (fill === answer))
              throw new Error(
                `${id}: ${fill} ${does ? "gives it too" : `gives ${JSON.stringify(rowsText(r.results.at(-1)?.rows ?? []))} ${failed(r) ?? ""}`}\n${code}`,
              );
            if (!postgres || q.kind === "number") return;
            const there = !postgres.error && marked(wanted, postgres.results.at(-1)?.rows ?? []);
            expect(there, `${id}: ${fill}, in Postgres ${JSON.stringify(postgres)}`).toBe(fill === answer);
          },
        });
      return;
    }
    throw new Error(`${id}: ${JSON.stringify(run)} is not for SQL`);
  }

  checks.push({
    id,
    job: { code },
    verify: (r, postgres) => {
      const label = `${id}\n${code}`;
      if (run === "error" || run === "line") {
        expect(r.report.status, `${label}\nis refused`).toBe("error");
        const kind = refusedBy(r.report.error?.message ?? "");
        if (run === "line") expect(String(r.report.error?.line), label).toBe(answer);
        else expect(kind, label).toBe(answer.toLowerCase());
        if (postgres) expect(REFUSED[postgres.error?.code ?? ""], `${label}\nin Postgres`).toBe(kind);
        return;
      }
      expect(failed(r), `${label}\nruns`).toBeNull();
      expect(r.results.length, `${label}\nruns one query`).toBe(1);
      if (postgres) expect(postgres.error, `${label}\nruns in Postgres`).toBeNull();
      for (const [where, results] of [
        ["SQLite", r.results],
        ...(postgres ? [["Postgres", postgres.results] as const] : []),
      ] as const) {
        const { rows } = results.at(-1)!;
        const found = `${label}\n${where} gives:\n${rowsText(rows)}`;
        if (run === "lines") expect(String(rows.length), found).toBe(answer);
        else if (run === "stdout" && item.key.kind === "word" && /\bEXPLAIN\b/.test(code))
          // How a plan's first step begins: SEARCH or SCAN.
          expect(String(rows[0]?.[0]).split(" ")[0], found).toBe(answer);
        else if (run === "stdout") {
          expect(rows.length === 1 && rows[0].length === 1, `${found}\none value`).toBe(true);
          expect(marked(answer, rows), found).toBe(true);
        } else {
          expect(run, `${id}: ${JSON.stringify(run)} is not for SQL`).toBeUndefined();
          expect(marked(answer, rows), found).toBe(true);
          expect(rows.length === 1 || inOrder(code) || /\bEXPLAIN\b/.test(code), `${label}\nsays its rows' order`).toBe(
            true,
          );
        }
      }
    },
  });
}

for (const template of only ? (BANKS[only] ?? []) : BANK)
  (template.fixed ? [1] : Array.from({ length: SEEDS }, (_, seed) => seed * 7919 + 13)).forEach((seed, index) => {
    const item = template.make(seeded(seed));
    const id = template.fixed ? template.id : `${template.id} #${index}`;
    if (isWritten(item) || isFitch(item)) return;
    if (!isCode(item)) addQuick(id, item);
    else if (item.question.fileName.endsWith(".sql"))
      addCode(id, { tests: item.question.tests, starterCode: item.question.starterCode, solution: item.solution });
  });
if (!only)
  for (const part of capstoneSpec("software-9")?.parts ?? [])
    if (isCodePart(part) && part.answer.fileName.endsWith(".sql"))
      addCode(`capstone software-9 ${part.id}`, { ...part.answer, solution: part.solution });

/** Every wrong answer at once, so one run shows them all. */
function report(wrong: string[]) {
  expect(wrong.slice(0, 15).join("\n\n"), `${wrong.length} wrong`).toBe("");
}

describe("every SQL answer in the bank", () => {
  let results: SqlResult[] = [];
  let postgres: (PostgresResult | null)[] = [];
  beforeAll(async () => {
    // A question made twice is run once.
    const keys = checks.map((check) => JSON.stringify(check.job));
    const unique = [...new Set(keys)];
    const at = new Map(unique.map((key, index) => [key, index]));
    const portable = checks.map(({ job }) => (job.tests || SQLITE_ONLY.test(job.code) ? null : job.code));
    // A code question's model script, without its tests, and never its starter code or its rows written down.
    checks.forEach(({ id, job }, index) => {
      if (job.tests && !job.writeDown && !id.endsWith(": the starter code") && !SQLITE_ONLY.test(job.code))
        portable[index] = job.code;
    });
    const scripts = [...new Set(portable.filter((code) => code !== null))];
    const [ran, there] = await Promise.all([
      runSql(unique.map((key) => JSON.parse(key) as SqlJob)),
      runPostgres(scripts),
    ]);
    results = keys.map((key) => ran[at.get(key)!]);
    const found = new Map(scripts.map((code, index) => [code, there[index]]));
    postgres = portable.map((code) => (code === null ? null : found.get(code)!));
  }, 300_000);

  it("is what the editor's SQLite gives, and Postgres", () => {
    const wrong: string[] = [];
    checks.forEach((check, index) => {
      try {
        check.verify(results[index], postgres[index]);
      } catch (e) {
        wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 40).join("\n") : String(e));
      }
    });
    report(wrong);
  });
});

describe.skipIf(sessions.length === 0 || (!hasPostgres && !process.env.CI))("every answer on two sessions", () => {
  it("is what two connections to a real Postgres see", { timeout: 120_000 }, async () => {
    const server = await startPostgres();
    const wrong: string[] = [];
    try {
      const played = new Map<string, Step[]>();
      for (const { id, code, item } of sessions) {
        try {
          if (!played.has(code)) played.set(code, await server.play(code));
          const steps = played.get(code)!;
          const answer = answerOf(id, item);
          const shown = steps
            .map(
              (s) =>
                `${s.line} ${s.session}: ${s.sql}${s.waits ? " [waits]" : ""}: ${s.error ? s.error.message : rowsText(s.gave?.rows ?? [])}`,
            )
            .join("\n");
          const queries = steps.filter((s) => s.gave && s.gave.columns.length > 0);
          const stops = steps.filter((s) => s.error && s.error.name !== "in failed sql transaction");
          if (item.run === "error") expect(stops[0]?.error?.name, `${id}\n${shown}`).toBe(answer);
          else {
            if (item.run !== "line")
              expect(
                stops.map((s) => s.error?.message),
                `${id}: nothing is refused\n${shown}`,
              ).toEqual([]);
            if (item.run === "line")
              expect(String((steps.find((s) => s.waits) ?? stops[0])?.line), `${id}\n${shown}`).toBe(answer);
            else if (item.run === "stdout")
              expect(marked(answer, queries.at(-1)?.gave?.rows ?? []), `${id}\n${shown}`).toBe(true);
            else {
              expect(item.run, `${id}: ${JSON.stringify(item.run)} is not for two sessions`).toBeUndefined();
              expect(
                marked(
                  answer,
                  queries.flatMap((s) => s.gave!.rows),
                ),
                `${id}\n${shown}`,
              ).toBe(true);
            }
          }
        } catch (e) {
          wrong.push(e instanceof Error ? e.message.split("\n").slice(0, 40).join("\n") : String(e));
        }
      }
    } finally {
      await server.stop();
    }
    report(wrong);
  });
});
