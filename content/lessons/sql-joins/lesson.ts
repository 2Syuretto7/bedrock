import { PEOPLE, RUNS, SCORES } from "@/content/sql-lab";
import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-joins",
  title: "Joins",
  dek: "Facts live in the table they belong to, so most questions need two tables or more. Learn to join them: which pairs of rows a join makes, how many, how to go through three tables or meet the same one twice, and how to keep the rows that found no partner.",
  minutes: 55,
  teaches: [
    {
      id: "sql.inner-joins",
      title:
        "Inner joins: FROM a JOIN b ON a condition makes every pair of a row of a and a row of b, and keeps the pairs for which it is true, each a row with the columns of both; joining a foreign key to the primary key it points at gives each child once, beside its parent, and a parent as often as it has children; on columns that repeat on both sides the rows multiply; joins chain from table to table, through a table of pairs for many to many, and a table may be joined to itself under two names",
    },
    {
      id: "sql.outer-joins",
      title:
        "Outer joins: an inner join drops a row that finds no partner; LEFT JOIN keeps every row of the table on the left and fills the other's columns with NULL where there is no partner, RIGHT JOIN keeps those of the right and FULL JOIN both; a condition in ON decides who is a partner, and one in WHERE is asked afterwards, so a WHERE on the right table's columns throws the kept rows away again; and WHERE the right key IS NULL finds the rows with no partner at all",
    },
  ],
  requires: ["sql.keys", "sql.select", "sql.null"],
  revisits: ["dm.products-power-sets", "ds.hash-tables", "sql.tables", "dm.rooted-trees"],
  links: [
    {
      type: "applies",
      from: "dm.products-power-sets",
      to: "sql.inner-joins",
      note: "A join is a subset of the Cartesian product: all the pairs of a row from each table, less those for which the condition is not true.",
    },
    {
      type: "applies",
      from: "sql.null",
      to: "sql.outer-joins",
      note: "A row with no partner has NULL in every column of the other table, so a comparison on one of those is unknown, and WHERE drops the row an outer join was asked to keep.",
    },
  ],
  tries: [
    {
      id: "sj-try-inner",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
SELECT r.id, p.name, r.model
FROM runs AS r
JOIN people AS p ON p.id = r.owner_id;
`,
    },
    {
      id: "sj-try-three",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}${SCORES}
SELECT p.name, r.model, s.score
FROM scores AS s
JOIN runs AS r ON r.id = s.run_id
JOIN people AS p ON p.id = r.owner_id
WHERE s.test = 'maths'
ORDER BY s.score DESC;
`,
    },
    {
      id: "sj-try-left",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
SELECT p.name, r.model, r.loss
FROM people AS p
LEFT JOIN runs AS r
  ON r.owner_id = p.id AND r.loss < 2;

SELECT p.name, r.model, r.loss
FROM people AS p
LEFT JOIN runs AS r ON r.owner_id = p.id
WHERE r.loss < 2;
`,
    },
  ],
});
