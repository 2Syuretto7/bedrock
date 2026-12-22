import { spawnSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EVENTS, LAYOUTS, OUTCOMES, SETUP } from "@/lib/viz/anomalies";
import { INNER, LEAVES, realPages, ROOT, search, TABLE } from "@/lib/viz/btree";
import {
  ASKS,
  entries,
  indexSql,
  matches,
  ORDERS,
  planOf,
  querySql,
  RUNS as INDEXED,
  TABLE_SQL,
} from "@/lib/viz/composite-index";
import {
  fanned,
  groupLines,
  groups,
  groupSteps,
  HAVINGS,
  KEYS,
  RUNS as GROUPED,
  SIZES,
  TESTS,
  totals,
  WHERES,
} from "@/lib/viz/grouping";
import { OUTCOMES as LET_IN, sentSql, SCRIPT, TYPED, USERS, WAYS as ASKED, WRONG_CODE } from "@/lib/viz/injection";
import { joined, JOINS, joinSql, PEOPLE, RUNS as JOINED } from "@/lib/viz/join-pairs";
import { joinSteps, METHODS, PEOPLE as OWNERS, RUNS as OWNED } from "@/lib/viz/join-steps";
import { PLAN_NAMES, PLAN_SETUP, PLANS } from "@/lib/viz/plan-reader";
import { CONDITION_NAMES, CONDITIONS, queryLines, querySteps, RUNS as QUERIED } from "@/lib/viz/query-steps";
import { cells, MODELS, recursiveSql, rounds, WAYS } from "@/lib/viz/recursive-rounds";
import { BATCH, PLANS as PAGE_PLANS, queries, time } from "@/lib/viz/round-trips";
import { gaveOf, LEVELS, linesOf, setupOf, STORIES, waitOf } from "@/lib/viz/two-sessions";
import { FUNCTIONS, JOBS, value, WINDOWS, windowSql } from "@/lib/viz/window-frames";
import { hasPostgres, type Server, startPostgres } from "./support/postgres";
import { hasPython } from "./support/python";
import { type PostgresResult, rowsText, runPostgres, runSql, type SqlResult } from "./support/sql";

/**
 * The visuals of Databases and SQL: every row, plan, error and wait they show
 * is what the editor's SQLite gives, and Postgres too, where it is not
 * SQLite's own plan. The plans of Postgres and the two sessions are run on a
 * real server.
 */

type Value = string | number | null;
const literal = (v: Value) => (v === null ? "NULL" : typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`);
/** A table with the rows a visual holds as objects. */
const made = (name: string, columns: string, rows: Record<string, Value>[]) =>
  `CREATE TABLE ${name} (${columns});\nINSERT INTO ${name} (${Object.keys(rows[0]).join(", ")}) VALUES ${rows
    .map((row) => `(${Object.values(row).map(literal).join(", ")})`)
    .join(", ")};\n`;

type Shown = { what: string; script: string; rows: unknown[][]; ordered?: boolean };
const sorted = (rows: unknown[][]) => rows.map((row) => rowsText([row])).sort();

/** Every script the tests below ask for, run together, since each start of either database takes seconds. */
const asked: string[] = [];
const ask = (script: string) => asked.push(script) - 1;
let ran: { sqlite: SqlResult[]; postgres: PostgresResult[] };
beforeAll(async () => {
  const [sqlite, postgres] = await Promise.all([runSql(asked.map((code) => ({ code }))), runPostgres(asked)]);
  ran = { sqlite, postgres };
}, 60_000);

/** A test that the last query of each script gives, in both databases, the rows a visual shows. */
function same(says: string, shown: Shown[]) {
  const at = shown.map((s) => ask(s.script));
  it(says, () => {
    shown.forEach((s, i) => {
      const [sqlite, postgres] = [ran.sqlite[at[i]], ran.postgres[at[i]]];
      expect(sqlite.report.error, s.what).toBeNull();
      expect(postgres.error, s.what).toBeNull();
      for (const rows of [sqlite.results.at(-1)!.rows, postgres.results.at(-1)!.rows])
        if (s.ordered) expect(rowsText(rows), s.what).toBe(rowsText(s.rows));
        else expect(sorted(rows), s.what).toEqual(sorted(s.rows));
    });
  });
}

describe("the rows the visuals show", () => {
  {
    // NUMERIC, as Postgres's REAL has too few digits for 1.94 to equal 1.94.
    const table = made("runs", "id INTEGER PRIMARY KEY, model TEXT, owner TEXT, loss NUMERIC", QUERIED);
    same(
      "takes a query step by step to the rows it gives",
      CONDITION_NAMES.map((condition) => ({
        what: condition,
        script: `${table}${queryLines(condition).join("\n")}`,
        rows: querySteps(condition)
          .at(-1)!
          .rows.map((row) => row.cells),
        ordered: true,
      })),
    );
    same(
      "finds each row's condition true, false or unknown, as the database does",
      CONDITION_NAMES.map((condition) => ({
        what: `${condition}, row by row`,
        script: `${table}SELECT id, CASE WHEN ${condition} THEN 'true' WHEN NOT (${condition}) THEN 'false' ELSE 'unknown' END FROM runs;`,
        rows: QUERIED.map((run) => {
          const truth = CONDITIONS[condition](run);
          return [run.id, truth === null ? "unknown" : String(truth)];
        }),
      })),
    );
  }

  {
    const tables =
      made("people", "id INTEGER PRIMARY KEY, name TEXT", PEOPLE) +
      made("runs", "id INTEGER PRIMARY KEY, owner_id INTEGER, model TEXT", JOINED);
    same(
      "joins two tables each way there is",
      JOINS.map((join) => ({ what: join, script: tables + joinSql(join), rows: joined(join).map((p) => p.cells) })),
    );
  }

  {
    const table = made("runs", "id INTEGER PRIMARY KEY, owner TEXT, model TEXT, loss REAL", GROUPED);
    const all = KEYS.flatMap((by) => WHERES.flatMap((where) => HAVINGS.map((having) => ({ by, where, having }))));
    same(
      "groups rows, whatever is asked of the rows and of the groups",
      all.map((q) => ({
        what: groupLines(q).join(" "),
        script: table + groupLines(q).join("\n"),
        rows: groupSteps(q)
          .at(-1)!
          .rows.map((row) => row.cells),
        ordered: true,
      })),
    );
    it("never makes a group of no rows", () => {
      for (const q of all) expect(groups(q).every((g) => g.rows.length > 0)).toBe(true);
    });
  }

  {
    const checkpoints = made(
      "checkpoints",
      "id INTEGER PRIMARY KEY, run_id INTEGER, size_gb INTEGER",
      SIZES.map((size_gb, i) => ({ id: i + 1, run_id: 1, size_gb })),
    );
    same(
      "counts a list once for each row of the other, when two are joined",
      [0, 1, 2, 3, 4].flatMap((n) => {
        const tables = `${checkpoints}CREATE TABLE scores (run_id INTEGER, test TEXT);\n${TESTS.slice(0, n)
          .map((test) => `INSERT INTO scores (run_id, test) VALUES (1, '${test}');\n`)
          .join("")}`;
        const joinedTo = "FROM checkpoints AS c JOIN scores AS s ON s.run_id = c.run_id;";
        return [
          {
            what: `${n} tests, the rows`,
            script: `${tables}SELECT c.id, c.size_gb, s.test ${joinedTo}`,
            rows: fanned(n).map((r) => [r.checkpoint, r.size, r.test]),
          },
          {
            what: `${n} tests, the sum`,
            script: `${tables}SELECT SUM(c.size_gb) ${joinedTo}`,
            rows: [[totals(n).said]],
          },
          {
            what: `${n} tests, the truth`,
            script: `${tables}SELECT SUM(size_gb) FROM checkpoints;`,
            rows: [[totals(n).true]],
          },
        ];
      }),
    );
  }

  {
    const table = made("models", "id INTEGER PRIMARY KEY, parent_id INTEGER, name TEXT", MODELS);
    same(
      "follows a family a round at a time, down and up",
      MODELS.flatMap((m) =>
        WAYS.map((way) => ({
          what: `${m.name}, ${way}`,
          script: table + recursiveSql(m.name, way),
          rows: rounds(m.name, way).flatMap((round, depth) => round.map((model) => cells(model, depth))),
        })),
      ),
    );
  }

  {
    const table = made("jobs", "id INTEGER PRIMARY KEY, model TEXT, day INTEGER, hours INTEGER", JOBS);
    same(
      "reads each row's window",
      FUNCTIONS.flatMap((fn) =>
        WINDOWS.map((window) => ({
          what: `${fn}, ${window}`,
          script: table + windowSql(fn, window),
          rows: JOBS.map((job) => [job.id, job.model, job.day, job.hours, value(fn, window, job)]),
          ordered: true,
        })),
      ),
    );
  }

  {
    const all = LAYOUTS.flatMap((layout) => EVENTS.map((event) => ({ layout, event, ...OUTCOMES[layout][event] })));
    same(
      "makes each change to one table and to two",
      all
        .filter((o) => !o.refused)
        .flatMap((o) =>
          o.tables.map((t) => ({
            what: `${o.layout}, ${o.event}: ${t.name}`,
            script: `${SETUP[o.layout]}${o.sql ?? ""}\nSELECT ${t.columns.join(", ")} FROM ${t.name};`,
            rows: t.rows.map((row) => row.cells),
          })),
        ),
    );
    const refused = all.filter((o) => o.refused).map((o) => ({ ...o, at: ask(`${SETUP[o.layout]}${o.sql}`) }));
    it("refuses the change that it says is refused", () => {
      expect(refused.length).toBeGreaterThan(0);
      for (const o of refused) {
        expect(ran.sqlite[o.at].report.error?.message.toLowerCase(), o.event).toContain(o.refused);
        expect(ran.postgres[o.at].error?.message.toLowerCase().replace("not-null", "not null"), o.event).toContain(
          o.refused,
        );
        // Refused, so the tables are as they were.
        expect(o.tables).toEqual(OUTCOMES[o.layout]["nothing yet"].tables);
      }
    });
  }

  {
    const tables =
      made("people", "id INTEGER PRIMARY KEY, name TEXT", OWNERS) +
      made("runs", "id INTEGER PRIMARY KEY, owner INTEGER", OWNED);
    same(
      "finds by each kind of join the pairs that the database finds",
      METHODS.map((method) => ({
        what: method,
        script: `${tables}SELECT p.id, r.id FROM people AS p JOIN runs AS r ON r.owner = p.id;`,
        rows: joinSteps(method).at(-1)!.found,
      })),
    );
  }
});

describe("indexes", () => {
  it("goes down the tree to the page that would have the day, and to its row", () => {
    const days = LEAVES.flat();
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect(TABLE.flat().sort((a, b) => a - b)).toEqual(days);
    expect(ROOT).toEqual(INNER.map((page) => page[0]));
    for (let day = 0; day <= 90; day++) {
      const path = search(day);
      expect(path.found).toBe(days.includes(day));
      expect(INNER[path.inner]).toContain(LEAVES[path.leaf][0]);
      if (path.found) expect(TABLE[path.table!]).toContain(day);
      // The day would stand between this page's first and the next page's.
      else if (path.leaf > 0) expect(LEAVES[path.leaf][0]).toBeLessThan(day);
      if (path.leaf < LEAVES.length - 1) expect(LEAVES[path.leaf + 1][0]).toBeGreaterThan(day);
    }
    expect(realPages(200)).toEqual({ index: 2, scan: 2 });
    expect(realPages(1_000_000)).toEqual({ index: 4, scan: 10_000 });
    expect(realPages(8_000_001).index).toBe(5);
  });

  it("searches an index on two columns by what SQLite says it is searched by", async () => {
    const all = ORDERS.flatMap((order) => ASKS.map((ask) => ({ order, ask })));
    const table = `${TABLE_SQL}\n${INDEXED.map((r) => `INSERT INTO runs (id, model, day) VALUES (${r.id}, '${r.model}', ${r.day});`).join("\n")}\n`;
    const ran = await runSql(
      all.map(({ order, ask }) => ({
        code: `${table}${indexSql(order)}\n${querySql(ask)};\nEXPLAIN QUERY PLAN ${querySql(ask)};`,
      })),
    );
    all.forEach(({ order, ask }, i) => {
      const [found, plan] = ran[i].results;
      expect(plan.rows, `${order}, ${ask}`).toEqual([[planOf(order, ask)]]);
      const read = entries(order, ask);
      const wanted = read.filter((e) => e.wanted).map((e) => e.id);
      expect(found.rows.map((row) => row[0]).sort(), ask).toEqual(wanted.sort());
      expect(wanted.length).toBe(INDEXED.filter((e) => matches(ask, e)).length);
      // An index that is searched reads every row that is wanted, and the entries it reads stand together.
      if (planOf(order, ask).startsWith("SEARCH")) {
        expect(read.every((e) => e.read || !e.wanted)).toBe(true);
        const at = read.flatMap((e, k) => (e.read ? [k] : []));
        expect(at.at(-1)! - at[0]).toBe(at.length - 1);
      } else expect(read.some((e) => e.read)).toBe(false);
    });
  });
});

describe.skipIf(!hasPostgres && !process.env.CI)("a real Postgres server", () => {
  let server: Server;
  beforeAll(async () => {
    server = await startPostgres();
  }, 60_000);
  afterAll(() => server?.stop());

  it("makes the plans the plan reader shows, with the same guesses and counts", { timeout: 60_000 }, async () => {
    // The plans follow one another on the same tables, so they are one session's, in the visual's order.
    const one = (sql: string) => `A: ${sql.replace(/;$/, "").replace(/\s*\n\s*/g, " ")};`;
    const steps = await server.play(
      [
        `${PLAN_SETUP.join(";\n")};`,
        "A: SET jit = off;",
        "A: SET max_parallel_workers_per_gather = 0;",
        ...PLAN_NAMES.flatMap((name) => [...PLANS[name].before.map(one), one(`EXPLAIN (ANALYZE) ${PLANS[name].sql}`)]),
      ].join("\n"),
    );
    expect(steps.filter((step) => step.error).map((step) => step.error)).toEqual([]);
    const plans = steps
      .filter((step) => step.sql.startsWith("EXPLAIN"))
      .map((step) => step.gave!.rows.map((row) => String(row[0])));
    PLAN_NAMES.forEach((name, i) => {
      const nodes = plans[i].flatMap((line) => {
        const node =
          /^( *)(?:-> {2})?(\S.*?) {2}\(cost=\S+ rows=(\d+) width=\d+\) \(actual time=\S+ rows=(\d+) loops=(\d+)\)/.exec(
            line,
          );
        if (!node) return [];
        const depth = line.includes("->") ? (node[1].length + 4) / 6 : 0;
        return [{ name: node[2], depth, guessed: Number(node[3]), rows: Number(node[4]), loops: Number(node[5]) }];
      });
      const order = <T extends { name: string }>(xs: T[]) => [...xs].sort((a, b) => (a.name < b.name ? -1 : 1));
      const shown = PLANS[name].nodes.map(({ name: node, depth, guessed, rows, loops }) => ({
        name: node,
        depth,
        guessed,
        rows,
        loops,
      }));
      // A guess is made from a sample of the rows, which differs a little from one ANALYZE to the next.
      const near = (xs: typeof nodes) => order(xs).map((n) => ({ ...n, guessed: Number(n.guessed.toPrecision(1)) }));
      expect(near(nodes), name).toEqual(near(shown));
      // A node's time has those of the nodes inside it in it.
      const top = PLANS[name].nodes.at(-1)!;
      expect(top.depth).toBe(0);
      expect(PLANS[name].ms).toBeGreaterThanOrEqual(top.ms);
    });
  });

  it("gives two sessions what each statement is said to give, at each level", { timeout: 60_000 }, async () => {
    for (const story of STORIES)
      for (const level of LEVELS) {
        const steps = await server.play(`${setupOf(story)}\n${linesOf(story, level).join("\n")}`);
        const gave = steps.map((step) =>
          step.error
            ? step.error.message
            : step.sql.startsWith("COMMIT") && step.gave!.command === "ROLLBACK"
              ? "rolled back"
              : step.gave!.rows.length
                ? String(step.gave!.rows[0][0])
                : "ok",
        );
        expect(gave, `${story}, ${level}`).toEqual(gaveOf(story, level));
        const waits = steps.flatMap((step, i) => (step.waits ? [i] : []));
        expect(waits, `${story}, ${level}`).toEqual(waitOf(story) ? [waitOf(story)!.waits] : []);
      }
  });
});

describe("SQL from Python", () => {
  it.skipIf(!hasPython)("lets in whom Python's sqlite3 lets in, glued together or with parameters", () => {
    const program = `
import json, sqlite3, sys
asked = json.load(sys.stdin)
gave = []
for ask in asked["asks"]:
    db = sqlite3.connect(":memory:")
    db.executescript(asked["script"])
    try:
        gave.append({"rows": [row[0] for row in db.execute(ask["sql"], ask["values"])]})
    except sqlite3.OperationalError as error:
        gave.append({"rows": [], "error": str(error)})
users = [list(row) for row in db.execute("SELECT name, code FROM users ORDER BY name")]
print(json.dumps({"gave": gave, "users": users}))
`;
    const all = ASKED.flatMap((way) => TYPED.map((name) => ({ way, name })));
    const input = JSON.stringify({
      script: SCRIPT,
      asks: all.map(({ way, name }) => ({
        sql: sentSql(way, name),
        values: way === "as parameters" ? [name, WRONG_CODE] : [],
      })),
    });
    const ran = spawnSync("python3", ["-I", "-c", program], { input, encoding: "utf8" });
    expect(ran.stderr).toBe("");
    const { gave, users } = JSON.parse(ran.stdout) as { gave: { rows: string[]; error?: string }[]; users: string[][] };
    expect(users).toEqual(USERS.map((user) => [user.name, user.code]));
    all.forEach(({ way, name }, i) => {
      const { rows, error } = LET_IN[way][name];
      expect({ ...gave[i], rows: [...gave[i].rows].sort() }, `${way}: ${name}`).toEqual(
        error ? { rows, error } : { rows },
      );
    });
  });

  it("counts a query for each row, for each hundred, or one", () => {
    for (const rows of [10, 50, 100, 200, 500, 1000]) {
      const [each, batched, join] = PAGE_PLANS;
      expect(queries(each, rows)).toBe(rows + 1);
      expect(queries(batched, rows)).toBe(1 + Math.ceil(rows / BATCH));
      expect(queries(join, rows)).toBe(1);
      for (const trip of [0.2, 5, 80]) {
        expect(time(each, rows, trip) - time(join, rows, trip)).toBeCloseTo(rows * trip);
        expect(time(join, rows, trip)).toBeLessThan(time(batched, rows, trip));
      }
    }
  });
});
