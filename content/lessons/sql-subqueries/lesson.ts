import { LINEAGE, PEOPLE, RUNS } from "@/content/sql-lab";
import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-subqueries",
  title: "Subqueries and common table expressions",
  dek: "Some questions need the answer to another question first. Learn to put a query inside a query, as a value, as a list or as a yes or no for each row, to give the steps of a long one names, and to follow a chain of parents that may be any length.",
  minutes: 55,
  teaches: [
    {
      id: "sql.subqueries",
      title:
        "Subqueries: a query in brackets may stand for a value, when it gives one row of one column, and is NULL when it gives none; after IN it is a list, and NOT IN a list with a NULL in it is never true; EXISTS asks only whether there is a row; a correlated subquery uses the row outside it, so it means something new for each; EXISTS and IN keep or drop a row once, where a join would repeat it for every partner, and NOT EXISTS finds rows with none, NULLs or not",
    },
    {
      id: "sql.ctes",
      title:
        "Common table expressions: WITH name AS (a query) names a step, which what follows may read as a table, more than once, so a long query runs from top to bottom; WITH RECURSIVE has a first part and a second that reads the rows the round before it made, joined by UNION ALL, and ends when a round makes none; it counts, and it follows parents or children to any depth, and in data that runs in a circle it never ends unless UNION drops rows already seen or the depth has a limit",
    },
  ],
  requires: ["sql.group-by", "sql.outer-joins", "sql.null", "py.recursion"],
  revisits: ["sql.fan-out", "sql.having", "ds.bfs", "dm.recursive-definitions", "logic.quantifiers"],
  links: [
    {
      type: "applies",
      from: "logic.quantifiers",
      to: "sql.subqueries",
      note: "EXISTS is the quantifier there exists, over the rows of a query. SQL has no for all, so it is written as its double negation: no row for which it fails.",
    },
    {
      type: "applies",
      from: "ds.bfs",
      to: "sql.ctes",
      note: "A recursive query walks a tree or a graph a level at a time: each round is the frontier, and the rows found so far are the visited set when UNION keeps them apart.",
    },
  ],
  tries: [
    {
      id: "ss-try-value",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
SELECT id, model, loss
FROM runs
WHERE loss < (SELECT AVG(loss) FROM runs);

SELECT id, model, loss
FROM runs AS r
WHERE loss = (SELECT MIN(loss) FROM runs WHERE model = r.model);
`,
    },
    {
      id: "ss-try-with",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
WITH best AS (
  SELECT owner_id, MIN(loss) AS loss
  FROM runs
  GROUP BY owner_id
),
good AS (
  SELECT * FROM best WHERE loss < 2
)
SELECT p.name, good.loss
FROM good
JOIN people AS p ON p.id = good.owner_id;
`,
    },
    {
      id: "ss-try-recursive",
      fileName: "query.sql",
      code: `${LINEAGE}
WITH RECURSIVE family AS (
  SELECT id, name, 0 AS depth
  FROM models
  WHERE id = 2
  UNION ALL
  SELECT m.id, m.name, f.depth + 1
  FROM family AS f
  JOIN models AS m ON m.parent_id = f.id
)
SELECT * FROM family;
`,
    },
  ],
});
