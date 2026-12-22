import "server-only";
import { amount, term, typedNumber } from "@/content/networking";
import { gives, script, table, trials, typedRows, writesSql } from "@/content/sql";

const RANKS = { concept: "sql.window-functions", slot: "wf-ranks" };
const TOP = { concept: "sql.window-functions", slot: "wf-top" };
const RUNNING = { concept: "sql.window-frames", slot: "fr-running" };
const MOVING = { concept: "sql.window-frames", slot: "fr-moving" };

const marks = table(
  "marks",
  ["name TEXT", "subject TEXT", "mark INTEGER"],
  [
    ["Asha", "maths", 90],
    ["Ravi", "maths", 85],
    ["Meera", "maths", 85],
    ["Kabir", "maths", 70],
    ["Ravi", "art", 60],
    ["Asha", "art", 75],
  ],
);

const sales = table(
  "sales",
  ["day INTEGER", "shop TEXT", "amount INTEGER"],
  [
    [1, "Bandra", 30],
    [2, "Bandra", 50],
    [3, "Bandra", 20],
  ],
);

const readings = table(
  "readings",
  ["step INTEGER PRIMARY KEY", "loss INTEGER"],
  [
    [1, 9],
    [2, 6],
    [3, 7],
    [4, 4],
  ],
);

/** The questions written for Window functions, each served as written. */
export const questions = [
  // Window functions.
  gives(
    { ...RANKS, id: "wf-ties", seconds: 60 },
    script(
      marks,
      "SELECT name, RANK() OVER (ORDER BY mark DESC)\nFROM marks\nWHERE subject = 'maths'\nORDER BY mark DESC, name;",
    ),
    "Asha | 1\nMeera | 2\nRavi | 2\nKabir | 4",
    [
      "Asha | 1\nMeera | 2\nRavi | 3\nKabir | 4",
      "Asha | 1\nMeera | 2\nRavi | 2\nKabir | 3",
      "Asha | 4\nMeera | 2\nRavi | 2\nKabir | 1",
    ],
    {
      explanation:
        "Meera and Ravi both have 85, so they share place 2. Three people are ahead of Kabir, which makes him fourth: RANK leaves out the place that the tie used up.",
      hints: ["What does RANK do with two equal marks?", "How many people did better than Kabir?"],
    },
  ),
  amount({ ...RANKS, id: "wf-rows-kept", seconds: 45 }, "How many rows does this query give?", 6, [1, 2, 4], {
    code: script(marks, "SELECT subject,\n  MAX(mark) OVER (PARTITION BY subject)\nFROM marks;"),
    lang: "sql",
    run: "lines",
    explanation:
      "All six. A window function puts the best mark of the subject beside each row and drops none. With GROUP BY subject there would be two rows.",
    hints: ["Is there a GROUP BY here?", "What does OVER do to the number of rows?"],
  }),
  term(
    { ...RANKS, id: "wf-no-gaps", seconds: 40 },
    "Marks of 90, 85, 85 and 70 get the places 1, 2, 2 and 3. Which function gave them?",
    "DENSE_RANK()",
    ["RANK()", "ROW_NUMBER()", "COUNT(*)"],
    {
      explanation:
        "DENSE_RANK(): the two marks of 85 share a place, and the next place is the next number. RANK() would give 1, 2, 2, 4 and ROW_NUMBER() 1, 2, 3, 4.",
      hints: ["The tie shares a place, so it is not ROW_NUMBER.", "Is a place left out after the tie?"],
    },
  ),
  typedRows(
    { ...RANKS, id: "wf-behind", seconds: 100 },
    script(
      marks,
      "SELECT name,\n  MAX(mark) OVER (PARTITION BY subject) - mark\nFROM marks\nWHERE name <> 'Asha'\nORDER BY subject, name;",
    ),
    "Ravi | 0\nKabir | 15\nMeera | 0\nRavi | 0",
    {
      explanation:
        "WHERE is done first, so Asha's 90 and 75 are gone before the window looks. Of what is left, the best in art is Ravi's 60 and the best in maths is 85.",
      hints: ["Which is done first, WHERE or the window function?", "So whose marks does MAX see?"],
    },
  ),
  term(
    { ...TOP, id: "wf-which-clause", seconds: 45 },
    "Which of these clauses is done after the window functions, and so may use their values?",
    "ORDER BY",
    ["WHERE", "GROUP BY", "HAVING"],
    {
      explanation:
        "FROM, WHERE, GROUP BY, HAVING, then SELECT with its window functions, then ORDER BY and LIMIT. To filter by a window function, name the step and filter it in the next query.",
      hints: ["Window functions are worked out as part of SELECT.", "Which clauses come after SELECT?"],
    },
  ),
  typedNumber({ ...TOP, id: "wf-best-two", seconds: 80 }, "How many rows does this query give?", 5, {
    code: script(
      table(
        "goals",
        ["id INTEGER PRIMARY KEY", "team TEXT", "speed INTEGER"],
        [
          [1, "Kites", 90],
          [2, "Owls", 70],
          [3, "Kites", 85],
          [4, "Kites", 99],
          [5, "Mynas", 60],
          [6, "Owls", 88],
        ],
      ),
      "WITH placed AS (\n  SELECT team, ROW_NUMBER() OVER (\n    PARTITION BY team ORDER BY speed DESC\n  ) AS place\n  FROM goals\n)\nSELECT team FROM placed\nWHERE place <= 2;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "The two fastest of each team: two for the Kites, two for the Owls, and one for the Mynas, who have only one goal. That is 5.",
    hints: ["The places start again at 1 in each team.", "What if a team has only one row?"],
  }),
  writesSql(
    { ...TOP, id: "wf-write-latest", difficulty: 0.6 },
    "For each run give its newest checkpoint: run_id, id and path. The newest is the one saved last, and if two were saved on the same day, the one with the greater id. Sort by run_id.",
    {
      setup: table(
        "saves",
        ["id INTEGER PRIMARY KEY", "run_id INTEGER", "day INTEGER", "path TEXT"],
        [
          [1, 7, 3, "a.pt"],
          [2, 7, 5, "b.pt"],
          [3, 8, 2, "c.pt"],
          [4, 7, 5, "d.pt"],
          [5, 8, 1, "e.pt"],
        ],
      ),
      starter: "SELECT run_id, MAX(id), path\nFROM saves\nGROUP BY run_id\nORDER BY run_id;",
      solution:
        "WITH dated AS (\n  SELECT run_id, id, path, ROW_NUMBER() OVER (PARTITION BY run_id ORDER BY day DESC, id DESC) AS nth\n  FROM saves\n)\nSELECT run_id, id, path\nFROM dated\nWHERE nth = 1\nORDER BY run_id;",
      tests: trials(
        [
          {
            name: "the_saves_shown",
            rows: [
              [7, 4, "d.pt"],
              [8, 3, "c.pt"],
            ],
          },
          {
            name: "the_newest_has_a_small_id",
            on: {
              saves: [
                [1, 2, 9, "p.pt"],
                [2, 2, 4, "q.pt"],
                [3, 1, 4, "r.pt"],
                [4, 1, 4, "s.pt"],
                [5, 1, 2, "t.pt"],
                [6, 3, 1, "u.pt"],
              ],
            },
            rows: [
              [1, 4, "s.pt"],
              [2, 1, "p.pt"],
              [3, 6, "u.pt"],
            ],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "MAX(id) with a path beside it is a group and a row mixed up. You want whole rows.",
        "Number the saves of each run, the newest first.",
        "Two columns in the window's order settle the tie. Then keep number 1, in the next query.",
      ],
    },
  ),
  writesSql(
    { ...RANKS, id: "wf-write-places", difficulty: 0.5 },
    "Give each runner's race, name and place in that race, the least time first. Equal times share a place, and the place after them is skipped. Sort by race, then place, then name. Name the column `place`.",
    {
      setup: table(
        "results",
        ["race TEXT", "name TEXT", "seconds REAL"],
        [
          ["heat 1", "Asha", 61.2],
          ["heat 1", "Bina", 59.8],
          ["heat 2", "Gita", 60.1],
          ["heat 1", "Lata", 61.2],
          ["heat 1", "Zoya", 63],
          ["heat 2", "Meera", 58.7],
        ],
      ),
      starter: "SELECT race, name, seconds\nFROM results\nORDER BY race, seconds, name;",
      solution:
        "SELECT race, name, RANK() OVER (PARTITION BY race ORDER BY seconds) AS place\nFROM results\nORDER BY race, place, name;",
      tests: trials(
        [
          {
            name: "the_results_shown",
            rows: [
              ["heat 1", "Bina", 1],
              ["heat 1", "Asha", 2],
              ["heat 1", "Lata", 2],
              ["heat 1", "Zoya", 4],
              ["heat 2", "Meera", 1],
              ["heat 2", "Gita", 2],
            ],
          },
          {
            name: "three_tie_for_first",
            on: {
              results: [
                ["final", "Omar", 50],
                ["final", "Ravi", 49],
                ["final", "Kabir", 49],
                ["final", "Nikhil", 49],
              ],
            },
            rows: [
              ["final", "Kabir", 1],
              ["final", "Nikhil", 1],
              ["final", "Ravi", 1],
              ["final", "Omar", 4],
            ],
          },
        ],
        { ordered: true, columns: ["race", "name", "place"] },
      ),
      hints: [
        "Which function shares a place and then skips one?",
        "The places start again in each race.",
        "The order inside OVER decides the places. The one at the end decides how the rows are listed.",
      ],
    },
  ),

  // Frames.
  gives(
    { ...RUNNING, id: "fr-so-far", seconds: 60 },
    script(sales, "SELECT day, SUM(amount) OVER (ORDER BY day)\nFROM sales\nORDER BY day;"),
    "1 | 30\n2 | 80\n3 | 100",
    ["1 | 100\n2 | 100\n3 | 100", "1 | 30\n2 | 50\n3 | 20", "1 | 100\n2 | 70\n3 | 20"],
    {
      explanation:
        "With ORDER BY inside OVER, the sum for each day reads from the first day up to that one: 30, then 30 + 50, then 30 + 50 + 20.",
      hints: ["Which rows does the sum read on day 2?", "It starts at the first row and stops at this one."],
    },
  ),
  term(
    { ...RUNNING, id: "fr-take-out", seconds: 45 },
    "`SUM(amount) OVER (PARTITION BY shop ORDER BY day)` is a running total. Which part do you take out to have the shop's whole total on every row?",
    "ORDER BY day",
    ["PARTITION BY shop", "OVER", "SUM"],
    {
      explanation:
        "Without an order the frame is the whole partition, all of the shop's rows. Without the partition it would run on through every shop.",
      hints: ["Which part makes the sum stop at this row?", "The total should still be of one shop."],
    },
  ),
  typedRows(
    { ...RUNNING, id: "fr-same-day", seconds: 90 },
    script(
      table(
        "jobs",
        ["id INTEGER PRIMARY KEY", "day INTEGER", "hours INTEGER"],
        [
          [1, 1, 5],
          [2, 2, 3],
          [3, 2, 4],
          [4, 3, 1],
        ],
      ),
      "SELECT id, SUM(hours) OVER (ORDER BY day)\nFROM jobs\nORDER BY id;",
    ),
    "1 | 5\n2 | 12\n3 | 12\n4 | 13",
    {
      explanation:
        "Jobs 2 and 3 are on the same day, so neither comes before the other, and the frame of each holds both: 5 + 3 + 4 is 12. With `ORDER BY day, id` job 2 would have 8.",
      hints: ["Which jobs tie in the window's order?", "The frame goes up to this row and any that tie with it."],
    },
  ),
  writesSql(
    { ...RUNNING, id: "fr-write-balance", difficulty: 0.5 },
    "Each entry adds `change` rupees to an account, or takes them away when it is below zero. For each entry give account, id and the account's balance just after it, as `balance`. The entries of an account happen in the order of day, and those of one day in the order of id. Sort by account, day and id.",
    {
      setup: table(
        "entries",
        ["id INTEGER PRIMARY KEY", "account TEXT", "day INTEGER", "change INTEGER"],
        [
          [1, "Asha", 1, 500],
          [2, "Ravi", 1, 900],
          [3, "Asha", 2, -200],
          [4, "Asha", 2, 50],
          [5, "Ravi", 4, -900],
        ],
      ),
      starter: "SELECT account, id, change AS balance\nFROM entries\nORDER BY account, day, id;",
      solution:
        "SELECT account, id, SUM(change) OVER (PARTITION BY account ORDER BY day, id) AS balance\nFROM entries\nORDER BY account, day, id;",
      tests: trials(
        [
          {
            name: "the_entries_shown",
            rows: [
              ["Asha", 1, 500],
              ["Asha", 3, 300],
              ["Asha", 4, 350],
              ["Ravi", 2, 900],
              ["Ravi", 5, 0],
            ],
          },
          {
            name: "ids_out_of_order_and_shared_days",
            on: {
              entries: [
                [9, "Zoya", 1, 100],
                [4, "Zoya", 3, -30],
                [6, "Zoya", 3, -30],
                [2, "Zoya", 7, 5],
                [5, "Omar", 2, 10],
              ],
            },
            rows: [
              ["Omar", 5, 10],
              ["Zoya", 9, 100],
              ["Zoya", 4, 70],
              ["Zoya", 6, 40],
              ["Zoya", 2, 45],
            ],
          },
        ],
        { ordered: true, columns: ["account", "id", "balance"] },
      ),
      hints: [
        "A balance is the sum of the changes so far.",
        "Each account has a total of its own, so what is the partition?",
        "If two entries of one day show the same balance, the window's order has a tie in it.",
      ],
    },
  ),
  amount(
    { ...MOVING, id: "fr-short-start", seconds: 45 },
    "`AVG(loss) OVER (ORDER BY step ROWS BETWEEN 4 PRECEDING AND CURRENT ROW)`. How many rows does the average on the third row read?",
    3,
    [1, 4, 5],
    {
      explanation:
        "The frame would like five rows, this one and four before it. The third row has only two before it, so it reads 3. The first full frame is on the fifth row.",
      hints: ["How long is a full frame here?", "How many rows come before the third?"],
    },
  ),
  gives(
    { ...MOVING, id: "fr-changes", seconds: 60 },
    script(readings, "SELECT step, loss - LAG(loss) OVER (ORDER BY step)\nFROM readings\nORDER BY step;"),
    "1 | NULL\n2 | -3\n3 | 1\n4 | -3",
    ["1 | 9\n2 | -3\n3 | 1\n4 | -3", "1 | 3\n2 | -1\n3 | 3\n4 | NULL", "1 | NULL\n2 | 3\n3 | -1\n4 | 3"],
    {
      explanation:
        "Each loss less the one before it: 6 - 9, 7 - 6 and 4 - 7. The first row has none before it, so LAG gives NULL and so does the difference.",
      hints: ["What does LAG give on the first row?", "This row's loss comes first in the subtraction."],
    },
  ),
  typedRows(
    { ...MOVING, id: "fr-last-value", seconds: 90 },
    script(readings, "SELECT step, LAST_VALUE(loss) OVER (ORDER BY step)\nFROM readings\nORDER BY step;"),
    "1 | 9\n2 | 6\n3 | 7\n4 | 4",
    {
      explanation:
        "The frame runs from the first row to this one, so the last row in it is always this one, and the value is its own loss. It is not 4 everywhere. FIRST_VALUE with `ORDER BY step DESC` gives that.",
      hints: ["Where does the frame end when there is an ORDER BY?", "So what is the last row of the frame on step 2?"],
    },
  ),
  typedNumber({ ...MOVING, id: "fr-centre", seconds: 80 }, "What does this query give?", 17, {
    code: script(
      readings,
      "WITH smooth AS (\n  SELECT step, SUM(loss) OVER (\n    ORDER BY step\n    ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING\n  ) AS near\n  FROM readings\n)\nSELECT near FROM smooth\nWHERE step = 3;",
    ),
    lang: "sql",
    run: "stdout",
    explanation:
      "On step 3 the frame is steps 2, 3 and 4, and 6 + 7 + 4 is 17. The WHERE in the last query is done after the sums, so it takes no rows away from them.",
    hints: ["Which steps does the frame of step 3 hold?", "Is `near` worked out before or after `WHERE step = 3`?"],
  }),
  writesSql(
    { ...MOVING, id: "fr-write-smooth", difficulty: 0.7 },
    "For each step of each run give run_id, step and `smooth`, the average loss of that step and the two before it in the same run. Where a run has not had three steps yet, `smooth` is NULL. Sort by run_id and step.",
    {
      setup: table(
        "history",
        ["run_id INTEGER", "step INTEGER", "loss REAL"],
        [
          [1, 1, 6],
          [2, 1, 9],
          [1, 2, 5],
          [1, 3, 1],
          [2, 2, 3],
          [1, 4, 3],
        ],
      ),
      starter: "SELECT run_id, step, loss AS smooth\nFROM history\nORDER BY run_id, step;",
      solution:
        "WITH near AS (\n  SELECT run_id, step,\n    AVG(loss) OVER (PARTITION BY run_id ORDER BY step ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS mean,\n    ROW_NUMBER() OVER (PARTITION BY run_id ORDER BY step) AS nth\n  FROM history\n)\nSELECT run_id, step, CASE WHEN nth >= 3 THEN mean END AS smooth\nFROM near\nORDER BY run_id, step;",
      tests: trials(
        [
          {
            name: "the_history_shown",
            rows: [
              [1, 1, null],
              [1, 2, null],
              [1, 3, 4],
              [1, 4, 3],
              [2, 1, null],
              [2, 2, null],
            ],
          },
          {
            name: "steps_that_do_not_go_up_by_one",
            on: {
              history: [
                [5, 300, 2],
                [5, 100, 8],
                [5, 200, 5],
                [5, 400, 2],
                [4, 100, 1],
                [4, 300, 4],
                [4, 200, 1],
              ],
            },
            rows: [
              [4, 100, null],
              [4, 200, null],
              [4, 300, 2],
              [5, 100, null],
              [5, 200, null],
              [5, 300, 5],
              [5, 400, 3],
            ],
          },
        ],
        { ordered: true, columns: ["run_id", "step", "smooth"] },
      ),
      hints: [
        "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW, in a partition for each run.",
        "A frame at the start is short. How can a row know that it is the first or the second of its run?",
        "Number the rows of each run in the same step, and use CASE in the next.",
      ],
    },
  ),
];
