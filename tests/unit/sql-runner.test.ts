import { beforeAll, describe, expect, it } from "vitest";
import { BANKS } from "@/content/bank";
import { capstoneSpec } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { LESSONS } from "@/content/lessons";
import { checkAnswer, normaliseRows } from "@/engine/assess/answers";
import { type CodeItem, isCode, isQuick, type QuickItem } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { SQLITE_VERSION } from "@/runners/python/client";
import { languageOf, RUNTIME, testLanguageOf } from "@/runners/runner";
import { type SqlJob, type SqlResult, runSql, sqliteVersion } from "./support/sql";

/**
 * The runner that a .sql file goes to, in the Pyodide the page loads: what
 * the console shows, how a script stops, and what a question's tests may ask.
 * Then what the lessons themselves run: every Try it of Databases and SQL,
 * and every Python program of its last lessons that uses sqlite3, since the
 * SQLite there is older than the one Python 3.14 brings elsewhere.
 */

const jobs: SqlJob[] = [];
let results: SqlResult[] = [];
let version = "";
/** A job for the one run of them all, since loading Pyodide takes seconds, and how to read what it gave. */
function job(asked: SqlJob) {
  const at = jobs.push(asked) - 1;
  return () => results[at];
}
beforeAll(async () => {
  [results, version] = await Promise.all([runSql(jobs), sqliteVersion()]);
}, 120_000);

const RUNS = `CREATE TABLE runs (id INTEGER PRIMARY KEY, model TEXT NOT NULL, loss REAL);
INSERT INTO runs (id, model, loss) VALUES
  (1, 'small', 2.25),
  (2, 'base', NULL),
  (3, 'large', 1.5);
`;
const names = (r: SqlResult) => r.report.tests?.map((t) => [t.name, t.status]);

describe("a .sql file", () => {
  it("is run by Python's own SQLite, whose version the page names, and tested in Python", () => {
    expect(version).toBe(SQLITE_VERSION);
    expect(languageOf("query.sql")).toBe("sql");
    expect(RUNTIME.sql).toBe("python");
    expect(testLanguageOf("query.sql")).toBe("python");
  });

  const shown = job({
    code: `${RUNS}SELECT id, model, loss FROM runs ORDER BY id;\nUPDATE runs SET loss = 1;\nSELECT 1 WHERE 0;`,
  });
  it("prints each query's rows as a table, and how many rows a change touched", () => {
    expect(shown().report.status).toBe("ok");
    expect(shown().printed).toBe(
      `id | model | loss
---+-------+-----
 1 | small | 2.25
 2 | base  | NULL
 3 | large |  1.5
(3 rows)
UPDATE 3
1
-
(0 rows)
`,
    );
  });

  const plan = job({ code: `${RUNS}EXPLAIN QUERY PLAN SELECT * FROM runs WHERE id = 2;` });
  it("draws a plan as SQLite's own shell does", () => {
    expect(plan().printed).toBe("QUERY PLAN\n`--SEARCH runs USING INTEGER PRIMARY KEY (rowid=?)\n");
  });

  const long = job({
    code: "WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1000)\nSELECT i FROM n;",
  });
  it("shows the first rows of a long result, and says how many there are", () => {
    const lines = long().printed.trimEnd().split("\n");
    expect(lines.at(-1)).toBe("(1000 rows, the first 200 shown)");
    expect(lines).toHaveLength(2 + 200 + 1);
  });

  const endless = job({ code: "WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n)\nSELECT i FROM n;" });
  it("stops a query that has no end, and says so", () => {
    expect(endless().report.status).toBe("error");
    expect(endless().report.error).toMatchObject({ line: 1, message: expect.stringContaining("may have no end") });
  });

  const stops = [
    {
      says: "a name that is not there",
      code: `${RUNS}SELECT id\nFROM runs\nWHERE mode = 'x';`,
      line: 8,
      message: "no such column: mode",
    },
    {
      says: "a word out of place",
      code: `${RUNS}SELECT id FROM runs\nWERE id = 1;`,
      line: 7,
      message: 'near "id": syntax error',
    },
    {
      says: "text in double quotes",
      code: `${RUNS}SELECT id FROM runs WHERE model = "base";`,
      line: 6,
      message: "no such column: base",
    },
    {
      says: "a rule that is broken",
      code: `${RUNS}INSERT INTO runs (id, model) VALUES (1, 'again');\nSELECT 1;`,
      line: 6,
      message: "UNIQUE constraint failed: runs.id",
    },
    {
      says: "a row that points at nobody",
      code: `${RUNS}CREATE TABLE s (run_id INTEGER REFERENCES runs (id));\n\nINSERT INTO s (run_id) VALUES (9);`,
      line: 8,
      message: "FOREIGN KEY constraint failed",
    },
  ].map((each) => ({ ...each, ran: job({ code: each.code }) }));
  it.each(stops)("stops at $says, on its line, and runs nothing after it", ({ ran, line, message }) => {
    expect(ran().report.status).toBe("error");
    expect(ran().report.error).toMatchObject({ line, message });
    expect(ran().results).toEqual([]);
  });

  const asked = job({
    code: `${RUNS}BEGIN;
UPDATE runs SET loss = 2 WHERE id = 1;
COMMIT;
SELECT COUNT(*) AS n FROM runs;
SELECT model, loss FROM runs WHERE id < 3 ORDER BY id;`,
    tests: `def test_the_last_query():
    expect_equal(rows(), [("small", 2.0), ("base", None)])
    expect_equal(columns(), ["model", "loss"])
    expect_equal(len(queries()), 2)
    expect_equal(queries()[0], [(3,)])


def test_what_it_left():
    expect_equal(table("runs"), [(1, "small", 2.0), (2, "base", None), (3, "large", 1.5)])
    expect_equal(query("SELECT id FROM runs WHERE model = ?", "large"), [(3,)])


def test_its_statements_and_its_plan():
    expect_equal([text.split()[0] for text in statements()][-5:], ["BEGIN", "UPDATE", "COMMIT", "SELECT", "SELECT"])
    expect_equal(plan(), ["SEARCH runs USING INTEGER PRIMARY KEY (rowid<?)"])
    expect_equal(plan("SELECT * FROM runs"), ["SCAN runs"])


def test_other_rows():
    ran = run_on(runs=[(2, "tiny", 9.0), (7, "huge", 1.0)])
    expect_rows(ran, [("tiny", 9)])
    expect_equal(ran.table("runs"), [(2, "tiny", 9.0), (7, "huge", 1.0)])
    expect_equal(len(table("runs")), 3, "The script's own run is as it was")


def test_rules():
    expect_refused("INSERT INTO runs (id, model) VALUES (9, NULL)", "NOT NULL")
    expect_accepted("INSERT INTO runs (id, model) VALUES (9, 'late')")


def test_rows_in_any_order_unless_asked():
    expect_rows([(1,), (2,), (2,)], [(2,), (1,), (2,)])
    expect_rows(rows(), [("base", None), ("small", 2)], ordered=True)


def test_a_row_too_many():
    expect_rows([(1,), (2,), (2,)], [(2,), (1,)])


def test_null_is_only_null():
    expect_rows([(None,)], [(0,)])


def test_a_refusal_that_does_not_come():
    expect_refused("INSERT INTO runs (id, model) VALUES (10, 'fine')", "CHECK")


def test_a_table_without_an_insert():
    run_on(people=[(1, "Asha")])
`,
  });
  it("lets a question's tests read its rows, change them, and try what the tables refuse", () => {
    expect(names(asked())).toEqual([
      ["test_the_last_query", "passed"],
      ["test_what_it_left", "passed"],
      ["test_its_statements_and_its_plan", "passed"],
      ["test_other_rows", "passed"],
      ["test_rules", "passed"],
      ["test_rows_in_any_order_unless_asked", "failed"],
      ["test_a_row_too_many", "failed"],
      ["test_null_is_only_null", "failed"],
      ["test_a_refusal_that_does_not_come", "failed"],
      ["test_a_table_without_an_insert", "failed"],
    ]);
    const tests = asked().report.tests!;
    expect(tests[5]).toMatchObject({
      message: "The rows are right, but not their order",
      expected: "base | NULL\nsmall | 2",
      actual: "small | 2.0\nbase | NULL",
    });
    expect(tests[8].message).toContain("This should be refused");
    expect(tests[9].message).toContain("no INSERT INTO people");
  });
});

describe("rows typed as an answer", () => {
  it("are read whatever the spaces round the lines between values, and NULL in small letters", () => {
    expect(normaliseRows(" Asha|3 \n\nRavi  |  null\n")).toBe("Asha | 3\nRavi | NULL");
    const key = { kind: "output", expected: "New Delhi | 2\nPune | NULL", rows: true } as const;
    const right = (text: string) => checkAnswer(key, { kind: "output", text }).correct;
    expect(right("New Delhi|2\nPune|null")).toBe(true);
    expect(right("New Delhi | 2.0\nPune | NULL")).toBe(true);
    expect(right("Pune | NULL\nNew Delhi | 2")).toBe(false);
    expect(right("NewDelhi | 2\nPune | NULL")).toBe(false);
    expect(right("New Delhi | 2\nPune | 0")).toBe(false);
    expect(right("New Delhi | 2")).toBe(false);
  });
});

describe("what the lessons of Databases and SQL run", () => {
  const lessons = Object.values(LESSONS).filter((lesson) => lesson.id.startsWith("sql-"));
  /** Those whose point is the error. */
  const REFUSED = new Set(["sr-try-keys", "sd-try-refuse"]);
  const tries = lessons.flatMap((lesson) =>
    (lesson.tries ?? []).map((each) => ({ ...each, ran: job({ code: each.code, file: each.fileName }) })),
  );
  it.each(tries)("$id runs in the editor", ({ id, ran }) => {
    const { report, printed } = ran();
    if (REFUSED.has(id)) expect(report.error?.type).toBe("IntegrityError");
    else {
      expect(report.error?.message ?? null).toBeNull();
      expect(printed.length).toBeGreaterThan(0);
    }
  });

  // Python that uses sqlite3: each question written, and each generator a few times.
  type Asked = { id: string; item: CodeItem | QuickItem; ran: () => SqlResult };
  const python = lessons.flatMap((lesson) =>
    BANKS[lesson.id].flatMap((template) =>
      (template.fixed ? [1] : [3, 5, 8, 13]).flatMap((seed): Asked[] => {
        const item = template.make(seeded(seed));
        if (isCode(item) && item.question.fileName.endsWith(".py"))
          return [
            {
              id: template.id,
              item,
              ran: job({ code: item.solution, tests: item.question.tests, file: item.question.fileName }),
            },
          ];
        const code = isQuick(item) && "code" in item.question ? item.question.code : undefined;
        return isQuick(item) && code?.includes("import sqlite3") && !code.includes("____")
          ? [{ id: `${template.id}, ${seed}`, item, ran: job({ code, file: "main.py" }) }]
          : [];
      }),
    ),
  );
  it.each(python)("$id is as it says in the page's SQLite too", ({ item, ran }) => {
    const { report, printed } = ran();
    if (isCode(item)) {
      expect(report.error).toBeNull();
      expect(report.tests?.filter((t) => t.status !== "passed")).toEqual([]);
      return;
    }
    if (!isQuick(item)) return;
    if (item.run === "error") {
      expect(report.error?.type).toBe((item.key as { expected: string }).expected);
      return;
    }
    expect(report.error?.message ?? null).toBeNull();
    const last = printed.trim().split("\n").at(-1);
    if (item.key.kind === "output") expect(printed.trim()).toBe(item.key.expected);
    else if (item.key.kind === "number") expect(Number(last)).toBe(item.key.value);
  });

  const queue = capstoneSpec("software-9")!
    .parts.filter(isCodePart)
    .find((part) => part.answer.fileName.endsWith(".py"))!;
  const queued = [queue.solution, queue.answer.starterCode].map((code) =>
    job({ code, tests: queue.answer.tests, file: queue.answer.fileName }),
  );
  it("passes the mini-capstone's queue and fails its starter", () => {
    const [model, starter] = queued.map((ran) => ran().report);
    expect(model.error).toBeNull();
    expect(model.tests?.filter((t) => t.status !== "passed")).toEqual([]);
    expect(starter.tests?.some((t) => t.status !== "passed")).toBe(true);
  });
});
