import { CHECKPOINTS, PEOPLE, RUNS, SCORES } from "@/content/sql-lab";
import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-aggregation",
  title: "Aggregation",
  dek: "How many, how much, on average and at best: questions about many rows at once. Learn to put rows into groups and ask one thing of each, to choose rows before grouping and groups after it, and to notice when a join has made a total count everything twice.",
  minutes: 60,
  teaches: [
    {
      id: "sql.group-by",
      title:
        "Aggregates and GROUP BY: COUNT, SUM, AVG, MIN and MAX turn many rows into one value; GROUP BY puts the rows that agree on its columns into one group and gives one row for each, so everything selected is a grouping column or inside an aggregate; COUNT(*) counts rows, COUNT(x) those where x is not NULL and COUNT(DISTINCT x) different values, and the other aggregates pass over NULLs; NULLs make one group together; with no GROUP BY the whole table is one group, even when empty, and with FILTER or CASE one query counts several things",
    },
    {
      id: "sql.having",
      title:
        "HAVING: WHERE is asked of each row before the groups are made, and cannot see an aggregate; HAVING is asked of each group afterwards, and can; a query is done in the order FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT; a condition on a row's own values goes in WHERE, where it also changes what is counted; and a group whose every row WHERE has dropped does not exist, so a count of 0 needs a LEFT JOIN that keeps the row and COUNT of a column from the other table",
    },
    {
      id: "sql.fan-out",
      title:
        "Fan-out: a join to a table with many rows for each of yours repeats your row, and an aggregate counts it each time; two such tables joined to the same parent pair every row of one with every row of the other, so both totals are too big, each by the size of the other; COUNT(DISTINCT id) mends a count, SUM(DISTINCT x) does not mend a sum, as equal values are not repeats; and the cure is to aggregate each table to one row for each parent first, in a query in brackets, and join the results",
    },
  ],
  requires: ["sql.inner-joins", "sql.outer-joins", "sql.null"],
  revisits: ["py.accumulator", "sql.select", "dm.equivalence-classes"],
  links: [
    {
      type: "applies",
      from: "dm.equivalence-classes",
      to: "sql.group-by",
      note: "Agreeing on the grouping columns is an equivalence relation on the rows, and its classes are the groups, so every row is in exactly one.",
    },
    {
      type: "contrasts",
      from: "sql.inner-joins",
      to: "sql.fan-out",
      note: "A join along one foreign key gives each child once. Two joins from the same parent to two lists of children give every child as often as the other list is long.",
    },
  ],
  tries: [
    {
      id: "sa-try-groups",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
SELECT model, COUNT(*) AS runs, COUNT(loss) AS finished, MIN(loss) AS best
FROM runs
GROUP BY model
ORDER BY best;
`,
    },
    {
      id: "sa-try-zero",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
SELECT p.name, COUNT(*) AS lines, COUNT(r.id) AS runs
FROM people AS p
LEFT JOIN runs AS r ON r.owner_id = p.id
GROUP BY p.id, p.name
ORDER BY runs DESC, p.name;
`,
    },
    {
      id: "sa-try-fan",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}${SCORES}${CHECKPOINTS}
SELECT r.id, SUM(c.size_gb) AS gb
FROM runs AS r
JOIN checkpoints AS c ON c.run_id = r.id
JOIN scores AS s ON s.run_id = r.id
GROUP BY r.id;

SELECT run_id, SUM(size_gb) AS gb
FROM checkpoints
GROUP BY run_id;
`,
    },
  ],
});
