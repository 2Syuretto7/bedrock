import { defineLesson } from "@/content/types";

/** A thousand runs, made by counting. */
const MANY = `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT,
  day INTEGER,
  loss REAL
);
WITH RECURSIVE n(i) AS (
  SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1000
)
INSERT INTO runs (id, model, day, loss)
SELECT i, CASE i % 3 WHEN 0 THEN 'small' WHEN 1 THEN 'base' ELSE 'large' END,
       i * 7 % 365, 1.0 + i % 40 / 20.0
FROM n;
`;

export const lesson = defineLesson({
  id: "sql-indexes",
  title: "Indexes",
  dek: "The same query on the same rows can take a minute or a millisecond. Learn what an index is, how few pages it takes to find one row among a billion, which conditions it can help and which it cannot, and how to choose the columns and their order.",
  minutes: 50,
  teaches: [
    {
      id: "sql.indexes",
      title:
        "Indexes: with none, a query reads every page of the table; an index keeps the values of a column in order, each with the place of its row, in a B-tree whose pages hold hundreds of keys, so three or four pages reach any of a hundred million; it serves equality, ranges, ORDER BY with LIMIT, MIN and MAX, and joins on the column as it is stored, and not a condition that works something out from the column, such as day + 1 = 5, or <>, or most of the table; a key and a UNIQUE column have one already; and every index takes space and is changed on every write",
    },
    {
      id: "sql.composite-indexes",
      title:
        "Indexes on several columns: an index on (a, b) is sorted by a and, where a is equal, by b, so it serves a condition on a, on both, and an order by b within one a, and not one on b alone; put the columns compared with = first and then one range or sort, since what comes after a range only filters; it makes an index on a alone needless; and an index that holds every column a query uses covers it, and the table is never opened",
    },
  ],
  requires: ["sql.select", "sql.keys", "ds.balanced-trees", "ds.binary-search"],
  revisits: ["ds.big-o", "sys.virtual-memory", "sql.constraints", "sql.changes", "sql.ctes", "sql.window-functions"],
  links: [
    {
      type: "applies",
      from: "ds.balanced-trees",
      to: "sql.indexes",
      note: "A B-tree is a balanced search tree whose nodes are pages. With two hundred children to a node in place of two, a million keys lie three levels deep in place of twenty.",
    },
    {
      type: "applies",
      from: "ds.binary-search",
      to: "sql.composite-indexes",
      note: "Sorting by one column and then another puts equal pairs side by side, so two searches find where a run of them begins and ends.",
    },
  ],
  tries: [
    {
      id: "si-try-plan",
      fileName: "query.sql",
      code: `${MANY}
EXPLAIN QUERY PLAN
SELECT id, loss FROM runs WHERE day = 200;

CREATE INDEX runs_day ON runs (day);

EXPLAIN QUERY PLAN
SELECT id, loss FROM runs WHERE day = 200;

SELECT id, loss FROM runs WHERE day = 200;
`,
    },
    {
      id: "si-try-cover",
      fileName: "query.sql",
      code: `${MANY}
CREATE INDEX runs_model_day ON runs (model, day);

EXPLAIN QUERY PLAN
SELECT loss FROM runs WHERE model = 'base' ORDER BY day DESC LIMIT 5;

EXPLAIN QUERY PLAN
SELECT day FROM runs WHERE model = 'base' ORDER BY day DESC LIMIT 5;
`,
    },
  ],
});
