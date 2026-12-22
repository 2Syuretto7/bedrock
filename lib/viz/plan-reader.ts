/**
 * Three real plans, as EXPLAIN ANALYZE gave them in Postgres 16, a node at a
 * time from the inside out. `tests/unit/viz-sql.test.ts` runs the script and
 * the queries in Postgres and compares each node, its guess and its count;
 * the times are those of one run and differ every time.
 */

export type PlanNode = {
  name: string;
  /** How far in it is: 0 for the last step, whose rows are the answer. */
  depth: number;
  guessed: number;
  /** Rows given each time it was run. */
  rows: number;
  loops: number;
  /** Milliseconds each time it was run, to its last row, those of the nodes inside it among them. */
  ms: number;
  says: string;
};

/** The tables: 100 people, 30,000 runs of 300 days and a score for each run, looked over by ANALYZE when all had status done. */
export const PLAN_SETUP = [
  "CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT)",
  "CREATE TABLE runs (id INTEGER PRIMARY KEY, owner_id INTEGER, day INTEGER, status TEXT, loss REAL) WITH (autovacuum_enabled = false)",
  "CREATE TABLE scores (run_id INTEGER PRIMARY KEY, mark REAL)",
  "INSERT INTO people SELECT i, 'person ' || i FROM generate_series(1, 100) AS i",
  "INSERT INTO runs SELECT i, 1 + i * 37 % 100, 1 + i / 100, 'done', 1 + i % 100 / 50.0 FROM generate_series(1, 30000) AS i",
  "INSERT INTO scores SELECT i, i % 100 / 100.0 FROM generate_series(1, 30000) AS i",
  "ANALYZE",
];

const BY_DAY = "SELECT p.name, r.loss\nFROM runs AS r\nJOIN people AS p ON p.id = r.owner_id\nWHERE r.day = 200;";
const FAILED = "SELECT r.id, s.mark\nFROM runs AS r\nJOIN scores AS s ON s.run_id = r.id\nWHERE r.status = 'failed';";

export const PLAN_NAMES = ["no index", "an index on day", "old statistics", "after ANALYZE"] as const;
export type PlanName = (typeof PLAN_NAMES)[number];

/** Each plan, in order, with what is done to the tables just before it. */
export const PLANS: Record<PlanName, { before: string[]; sql: string; nodes: PlanNode[]; ms: number; says: string }> = {
  "no index": {
    before: [],
    sql: BY_DAY,
    nodes: [
      {
        name: "Seq Scan on people p",
        depth: 2,
        guessed: 100,
        rows: 100,
        loops: 1,
        ms: 0.01,
        says: "Reads all 100 people. A table this small is a page or two, and no index could be quicker.",
      },
      {
        name: "Hash",
        depth: 1,
        guessed: 100,
        rows: 100,
        loops: 1,
        ms: 0.026,
        says: "Puts them in a hash table by id, in memory.",
      },
      {
        name: "Seq Scan on runs r",
        depth: 1,
        guessed: 100,
        rows: 100,
        loops: 1,
        ms: 1.351,
        says: "Reads all 30,000 runs and keeps the 100 of day 200. Nearly all the time goes here.",
      },
      {
        name: "Hash Join",
        depth: 0,
        guessed: 100,
        rows: 100,
        loops: 1,
        ms: 1.397,
        says: "Looks up each run's owner in the hash table. Its 1.397 ms include the 1.351 of the scan inside it, so the join itself took next to nothing.",
      },
    ],
    ms: 1.422,
    says: "1.4 ms in all, and the scan of runs is where it went. That is what an index on day would help.",
  },
  "an index on day": {
    before: ["CREATE INDEX runs_day ON runs (day)"],
    sql: BY_DAY,
    nodes: [
      { name: "Seq Scan on people p", depth: 2, guessed: 100, rows: 100, loops: 1, ms: 0.01, says: "As before." },
      { name: "Hash", depth: 1, guessed: 100, rows: 100, loops: 1, ms: 0.025, says: "As before." },
      {
        name: "Index Scan using runs_day on runs r",
        depth: 1,
        guessed: 100,
        rows: 100,
        loops: 1,
        ms: 0.024,
        says: "Goes straight to day 200 and fetches its 100 rows: 0.024 ms where the scan took 1.351.",
      },
      {
        name: "Hash Join",
        depth: 0,
        guessed: 100,
        rows: 100,
        loops: 1,
        ms: 0.067,
        says: "The same join of the same rows.",
      },
    ],
    ms: 0.085,
    says: "0.085 ms, about a sixteenth. The query did not change, and every guess was right.",
  },
  "old statistics": {
    before: ["CREATE INDEX runs_status ON runs (status)", "UPDATE runs SET status = 'failed' WHERE id % 3 = 0"],
    sql: FAILED,
    nodes: [
      {
        name: "Index Scan using runs_status on runs r",
        depth: 1,
        guessed: 1,
        rows: 10000,
        loops: 1,
        ms: 1.481,
        says: "Guessed 1 row and got 10,000. When the statistics were taken no run had failed. A third of them have since.",
      },
      {
        name: "Index Scan using scores_pkey on scores s",
        depth: 1,
        guessed: 1,
        rows: 1,
        loops: 10000,
        ms: 0.001,
        says: "Looks up one score, and does it 10,000 times. The time shown is for one of them, so it is 0.001 × 10,000, about 10 ms.",
      },
      {
        name: "Nested Loop",
        depth: 0,
        guessed: 1,
        rows: 10000,
        loops: 1,
        ms: 12.053,
        says: "For one row a nested loop would have been the best choice. The guess was made, the choice followed from it, and the rows came.",
      },
    ],
    ms: 12.889,
    says: "12.9 ms. Nothing is wrong with the query or the indexes. The planner was told something that is no longer so.",
  },
  "after ANALYZE": {
    before: ["ANALYZE runs"],
    sql: FAILED,
    nodes: [
      {
        name: "Index Scan using runs_status on runs r",
        depth: 2,
        guessed: 10000,
        rows: 10000,
        loops: 1,
        ms: 1.14,
        says: "Now it expects 10,000, and that is what comes.",
      },
      {
        name: "Hash",
        depth: 1,
        guessed: 10000,
        rows: 10000,
        loops: 1,
        ms: 1.961,
        says: "So it puts the failed runs in a hash table.",
      },
      {
        name: "Seq Scan on scores s",
        depth: 1,
        guessed: 30000,
        rows: 30000,
        loops: 1,
        ms: 2.007,
        says: "And reads all the scores once, which is cheaper than 10,000 visits to the index.",
      },
      {
        name: "Hash Join",
        depth: 0,
        guessed: 10000,
        rows: 10000,
        loops: 1,
        ms: 7.16,
        says: "Each score looks for its run in the hash table. One pass over each table, and it is done.",
      },
    ],
    ms: 7.523,
    says: "7.5 ms, with the same query and the same indexes. Only the guess changed.",
  },
};
