import { LOG, PEOPLE, RUNS } from "@/content/sql-lab";
import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-windows",
  title: "Window functions",
  dek: "Grouping tells you about the group and loses the rows. Learn to keep every row and put beside it what the rows around it say: its rank in its group, the total so far, the average of the last few and the change since the row before.",
  minutes: 55,
  teaches: [
    {
      id: "sql.window-functions",
      title:
        "Window functions: f() OVER (PARTITION BY a ORDER BY b) gives every row a value worked out from the rows that share its a, and loses none; ROW_NUMBER, RANK and DENSE_RANK differ only on ties; they are worked out after WHERE, GROUP BY and HAVING and before ORDER BY and LIMIT, so to filter by one, name a step and filter it in the next; ROW_NUMBER = 1 is the best row of each group, whole, when the order leaves no tie",
    },
    {
      id: "sql.window-frames",
      title:
        "Window frames: for each row, the function reads a frame of its partition; with no ORDER BY that is all of it, and with one it runs from the first row to this one and any that tie with it, which makes SUM a running total; ROWS BETWEEN 2 PRECEDING AND CURRENT ROW makes a moving average, shorter at the start; LAG and LEAD read the row before and after, NULL at the ends, and turn values into changes",
    },
  ],
  requires: ["sql.ctes", "sql.group-by", "sql.null", "py.accumulator"],
  revisits: ["sql.subqueries", "sql.select", "ds.top-k", "opt.sgd-noise"],
  links: [
    {
      type: "applies",
      from: "py.accumulator",
      to: "sql.window-frames",
      note: "A running total in Python is a loop that keeps a sum. In SQL the frame says which rows the sum has reached.",
    },
    {
      type: "contrasts",
      from: "sql.group-by",
      to: "sql.window-functions",
      note: "Both work something out for a group. GROUP BY gives one row for each group, and a window function gives every row its group's answer.",
    },
  ],
  tries: [
    {
      id: "sw-try-rank",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
SELECT id, model, loss,
       RANK() OVER (PARTITION BY model ORDER BY loss) AS place,
       MIN(loss) OVER (PARTITION BY model) AS best
FROM runs
WHERE loss IS NOT NULL
ORDER BY model, place;
`,
    },
    {
      id: "sw-try-best",
      fileName: "query.sql",
      code: `${PEOPLE}${RUNS}
WITH placed AS (
  SELECT id, model, owner_id, loss,
         ROW_NUMBER() OVER (PARTITION BY model ORDER BY loss, id) AS place
  FROM runs
  WHERE loss IS NOT NULL
)
SELECT id, model, owner_id, loss
FROM placed
WHERE place = 1;
`,
    },
    {
      id: "sw-try-log",
      fileName: "query.sql",
      code: `${LOG}
SELECT run_id, step, loss,
       loss - LAG(loss) OVER (PARTITION BY run_id ORDER BY step) AS change,
       AVG(loss) OVER (
         PARTITION BY run_id ORDER BY step
         ROWS BETWEEN 1 PRECEDING AND CURRENT ROW
       ) AS smooth
FROM log
ORDER BY run_id, step;
`,
    },
  ],
});
