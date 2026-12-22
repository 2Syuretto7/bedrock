import { PEOPLE, RUNS } from "@/content/sql-lab";
import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-plans",
  title: "Query plans",
  dek: "You say what you want and the database decides how to get it, by guessing what each way would cost. Learn to read its plan, to see where the time went and where the guess was wrong, and to know what the three ways of joining two tables cost.",
  minutes: 55,
  teaches: [
    {
      id: "sql.explain",
      title:
        "Reading a plan: EXPLAIN shows the steps a query would take, without running it; SQLite says SCAN or SEARCH for each table, the outer loop first, and USE TEMP B-TREE for a sort or a grouping no index gave; Postgres shows a tree, done from the inside out, each node with the rows it guesses; EXPLAIN ANALYZE runs the statement, changes and all, and adds the real rows, the loops and the time of each loop, inner nodes included; so measure, find the node that takes the time, compare guess with count, and change one thing; a guess that is far off comes from old statistics, which ANALYZE renews, or from conditions that go together",
    },
    {
      id: "sql.join-algorithms",
      title:
        "Joining n rows with m: a nested loop looks through the inner table for each outer row, n × m comparisons, or n look-ups with an index on the inner column, which is best when few rows come from the outside; a hash join puts the smaller side in a hash table and looks each row of the other up in it, n + m, for conditions with = only and with memory enough; a merge join walks two inputs that are sorted by the join column side by side, n + m once they are sorted; the planner chooses the method and the order of the tables by the row counts it guesses, so a wrong guess can cost far more than a missing index",
    },
  ],
  requires: ["sql.indexes", "sql.composite-indexes", "sql.inner-joins", "ds.hash-tables", "ds.merge-sort"],
  revisits: ["ds.big-o", "prob.independence", "sql.subqueries", "test.cprofile", "sql.outer-joins"],
  links: [
    {
      type: "applies",
      from: "ds.hash-tables",
      to: "sql.join-algorithms",
      note: "A hash join is the dictionary you would build in Python to join two lists: one pass to fill it, and one look-up for each row of the other.",
    },
    {
      type: "applies",
      from: "ds.merge-sort",
      to: "sql.join-algorithms",
      note: "A merge join is the merge step of merge sort, which takes the lesser of two heads and moves on, with pairs written down where the heads are equal.",
    },
    {
      type: "applies",
      from: "test.cprofile",
      to: "sql.explain",
      note: "EXPLAIN ANALYZE is a profiler for one query. The time of a node includes those inside it, as cumulative time does in cProfile.",
    },
  ],
  tries: [
    {
      id: "sp-try-plan",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
EXPLAIN QUERY PLAN
SELECT p.name, r.loss
FROM runs AS r
JOIN people AS p ON p.id = r.owner_id
WHERE r.model = 'small'
ORDER BY r.loss;

CREATE INDEX runs_model_loss ON runs (model, loss);

EXPLAIN QUERY PLAN
SELECT p.name, r.loss
FROM runs AS r
JOIN people AS p ON p.id = r.owner_id
WHERE r.model = 'small'
ORDER BY r.loss;
`,
    },
    {
      id: "sp-try-hash",
      fileName: "main.py",
      code: `import time

people = [(i, f"person {i}") for i in range(2_000)]
runs = [(i, i * 37 % 2_000) for i in range(2_000)]

start = time.perf_counter()
nested = [(name, run) for pid, name in people for run, owner in runs if owner == pid]
print(f"nested loop {time.perf_counter() - start:.4f} s, {len(nested)} pairs")

start = time.perf_counter()
by_id = {pid: name for pid, name in people}
hashed = [(by_id[owner], run) for run, owner in runs if owner in by_id]
print(f"hash join   {time.perf_counter() - start:.4f} s, {len(hashed)} pairs")
`,
    },
  ],
});
