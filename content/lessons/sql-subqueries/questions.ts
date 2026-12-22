import "server-only";
import { amount, term, typedNumber } from "@/content/networking";
import { gives, script, table, trials, typedRows, writesSql } from "@/content/sql";

const VALUES = { concept: "sql.subqueries", slot: "sb-values" };
const EXISTS = { concept: "sql.subqueries", slot: "sb-exists" };
const STEPS = { concept: "sql.ctes", slot: "ct-steps" };
const ROUNDS = { concept: "sql.ctes", slot: "ct-rounds" };

const sales = table(
  "sales",
  ["id INTEGER PRIMARY KEY", "shop TEXT", "item TEXT", "amount INTEGER"],
  [
    [1, "Bandra", "lamp", 400],
    [2, "Dadar", "fan", 900],
    [3, "Bandra", "fan", 700],
    [4, "Dadar", "lamp", 300],
    [5, "Juhu", "fan", 200],
  ],
);

const buyers = table(
  "buyers",
  ["id INTEGER PRIMARY KEY", "name TEXT"],
  [
    [1, "Asha"],
    [2, "Ravi"],
    [3, "Meera"],
  ],
);
const orders = table(
  "orders",
  ["id INTEGER PRIMARY KEY", "buyer_id INTEGER REFERENCES buyers (id)", "amount INTEGER"],
  [
    [1, 1, 900],
    [2, null, 250],
    [3, 1, 120],
    [4, 2, 80],
  ],
);

const staff = table(
  "staff",
  ["id INTEGER PRIMARY KEY", "boss_id INTEGER REFERENCES staff (id)", "name TEXT"],
  [
    [1, null, "Lata"],
    [2, 1, "Omar"],
    [3, 1, "Bina"],
    [4, 3, "Zoya"],
    [5, 4, "Kabir"],
  ],
);

const folders = table(
  "folders",
  ["id INTEGER PRIMARY KEY", "inside INTEGER REFERENCES folders (id)", "name TEXT"],
  [
    [1, null, "home"],
    [2, 1, "work"],
    [3, 1, "photos"],
    [4, 2, "reports"],
  ],
);

/** The questions written for Subqueries and common table expressions, each served as written. */
export const questions = [
  // Subqueries.
  amount({ ...VALUES, id: "sb-above-average", seconds: 60 }, "How many rows does this query give?", 2, [1, 3, 5], {
    code: script(sales, "SELECT id\nFROM sales\nWHERE amount > (SELECT AVG(amount) FROM sales);"),
    lang: "sql",
    run: "lines",
    explanation: "The five amounts add up to 2500, so the brackets are worth 500. Only 900 and 700 are more than that.",
    hints: ["Work out the brackets first. They give one number.", "Then compare each amount with it."],
  }),
  gives(
    { ...VALUES, id: "sb-correlated", seconds: 75 },
    script(
      sales,
      "SELECT shop, item\nFROM sales AS s\nWHERE amount = (\n  SELECT MIN(amount) FROM sales\n  WHERE shop = s.shop\n)\nORDER BY shop;",
    ),
    "Bandra | lamp\nDadar | lamp\nJuhu | fan",
    ["Juhu | fan", "Bandra | fan\nDadar | fan\nJuhu | fan", "Bandra | lamp\nDadar | lamp"],
    {
      explanation:
        "The brackets use `s.shop`, so for each sale they are the least amount of its own shop: 400, 300 and 200. A shop with one sale has its least there.",
      hints: [
        "What does `s.shop` stand for in the brackets?",
        "So is the least of all the sales wanted, or of one shop's?",
      ],
    },
  ),
  typedRows(
    { ...VALUES, id: "sb-no-row", seconds: 75 },
    script(
      buyers,
      orders,
      "SELECT name, (\n  SELECT MAX(amount) FROM orders\n  WHERE buyer_id = b.id\n)\nFROM buyers AS b\nORDER BY name;",
    ),
    "Asha | 900\nMeera | NULL\nRavi | 80",
    {
      explanation:
        "In a SELECT list the brackets are a value for each buyer. Meera has no orders, and the greatest of nothing is NULL. She keeps her row, as with a LEFT JOIN, since nothing here drops rows.",
      hints: ["Does anything in this query leave a buyer out?", "What is the greatest of no amounts?"],
    },
  ),
  amount({ ...EXISTS, id: "sb-not-in-null", seconds: 60 }, "How many rows does this query give?", 0, [1, 2, 3], {
    code: script(buyers, orders, "SELECT name\nFROM buyers\nWHERE id NOT IN (SELECT buyer_id FROM orders);"),
    lang: "sql",
    run: "lines",
    explanation:
      "The list is 1, NULL, 1, 2. For Meera, SQL asks whether 3 is unlike each of them, and against NULL it cannot say, so the whole is NULL and she is dropped. NOT EXISTS would find her.",
    hints: ["Write out the list that the brackets give.", "What is `3 <> NULL`?"],
  }),
  term(
    { ...EXISTS, id: "sb-once-each", seconds: 45 },
    "You want each buyer who has an order, once each, and nothing about the orders. Which of these gives that by itself?",
    "WHERE EXISTS",
    ["JOIN orders", "LEFT JOIN orders", "HAVING COUNT(*) > 1"],
    {
      explanation:
        "EXISTS only decides whether a buyer stays. A join would give a buyer once for each order, and a LEFT JOIN would keep buyers with none as well.",
      hints: ["A buyer has three orders. How many rows does each of these give?", "Which of them only says yes or no?"],
    },
  ),
  typedRows(
    { ...EXISTS, id: "sb-for-all", seconds: 100 },
    script(
      sales,
      "SELECT DISTINCT shop\nFROM sales AS s\nWHERE NOT EXISTS (\n  SELECT 1 FROM sales AS other\n  WHERE other.shop = s.shop\n    AND other.amount < 400\n)\nORDER BY shop;",
    ),
    "Bandra",
    {
      explanation:
        "It asks for shops with no sale under 400, which is to say shops all of whose sales are 400 or more. Dadar has one of 300 and Juhu one of 200. Bandra has 400 and 700.",
      hints: [
        "Read it as a sentence: there is no sale of the same shop that is …",
        "No sale under 400 means every sale is what?",
      ],
    },
  ),
  writesSql(
    { ...VALUES, id: "sb-write-best", difficulty: 0.6 },
    "For each subject give the pupils who had its highest mark: subject, name and mark. If two pupils share it, give both. Sort by subject and then by name.",
    {
      setup: table(
        "marks",
        ["subject TEXT", "name TEXT", "mark INTEGER"],
        [
          ["maths", "Asha", 91],
          ["maths", "Ravi", 78],
          ["art", "Ravi", 91],
          ["art", "Meera", 64],
          ["maths", "Zoya", 91],
        ],
      ),
      starter:
        "SELECT subject, name, mark\nFROM marks AS m\nWHERE mark = (SELECT MAX(mark) FROM marks)\nORDER BY subject, name;",
      solution:
        "SELECT subject, name, mark\nFROM marks AS m\nWHERE mark = (SELECT MAX(mark) FROM marks WHERE subject = m.subject)\nORDER BY subject, name;",
      tests: trials(
        [
          {
            name: "the_marks_shown",
            rows: [
              ["art", "Ravi", 91],
              ["maths", "Asha", 91],
              ["maths", "Zoya", 91],
            ],
          },
          {
            name: "a_best_that_is_ordinary_elsewhere",
            on: {
              marks: [
                ["music", "Omar", 60],
                ["music", "Lata", 45],
                ["games", "Lata", 60],
                ["games", "Omar", 88],
                ["craft", "Bina", 12],
              ],
            },
            rows: [
              ["craft", "Bina", 12],
              ["games", "Omar", 88],
              ["music", "Omar", 60],
            ],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "The query you start with compares every pupil with the best of all the subjects.",
        "The brackets must mean something new for each row outside them.",
        "`m` names the row outside. Which of its columns does the inner query need?",
      ],
    },
  ),
  writesSql(
    { ...EXISTS, id: "sb-write-never", difficulty: 0.6 },
    "Give the names of the members who have no loan that is still out, which is a loan whose `returned` is NULL. A member with no loans at all counts. Some loans have no member. Sort by name.",
    {
      setup: script(
        table(
          "members",
          ["id INTEGER PRIMARY KEY", "name TEXT"],
          [
            [1, "Asha"],
            [2, "Ravi"],
            [3, "Meera"],
          ],
        ),
        table(
          "loans",
          ["book TEXT", "member_id INTEGER REFERENCES members (id)", "returned TEXT"],
          [
            ["Emma", 1, "2026-03-02"],
            ["Gora", 1, null],
            ["Kim", 2, "2026-04-11"],
            ["Godaan", null, null],
          ],
        ),
      ),
      starter: "SELECT name\nFROM members AS m\nORDER BY name;",
      solution:
        "SELECT name\nFROM members AS m\nWHERE NOT EXISTS (SELECT 1 FROM loans AS l WHERE l.member_id = m.id AND l.returned IS NULL)\nORDER BY name;",
      tests: trials(
        [
          { name: "the_loans_shown", rows: [["Meera"], ["Ravi"]] },
          {
            name: "several_loans_each",
            on: {
              members: [
                [4, "Zoya"],
                [5, "Omar"],
                [6, "Bina"],
              ],
              loans: [
                ["Emma", 4, "2026-01-01"],
                ["Gora", 4, "2026-01-09"],
                ["Kim", 5, null],
                ["Godaan", 5, null],
              ],
            },
            rows: [["Bina"], ["Zoya"]],
          },
          {
            name: "every_loan_out",
            on: { members: [[1, "Asha"]], loans: [["Emma", 1, null]] },
            rows: [],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "Say it with there is no: there is no loan of this member that is still out.",
        "NOT EXISTS with a query on `loans` that uses `m.id`.",
        "If you wrote NOT IN and nobody came back, look at the loan with no member.",
      ],
    },
  ),

  // Common table expressions.
  amount({ ...STEPS, id: "ct-spread", seconds: 75 }, "What number does this query give?", 1000, [700, 1100, 1200], {
    code: script(
      sales,
      "WITH totals AS (\n  SELECT shop, SUM(amount) AS total\n  FROM sales\n  GROUP BY shop\n)\nSELECT MAX(total) - MIN(total)\nFROM totals;",
    ),
    lang: "sql",
    run: "stdout",
    explanation:
      "`totals` has a row for each shop: Bandra 1100, Dadar 1200 and Juhu 200. The query below reads those three rows, and 1200 - 200 is 1000.",
    hints: ["Write out the rows of `totals` first.", "The last query sees totals, not sales."],
  }),
  term(
    { ...STEPS, id: "ct-how-long", seconds: 45 },
    "`WITH best AS (SELECT ...) SELECT * FROM best;` works. The next statement in the file is `SELECT COUNT(*) FROM best;`. What does it give?",
    "an error",
    ["the number of rows", "0", "NULL"],
    {
      explanation:
        "The name lasts for one statement, up to its semicolon. In the next there is no table called best. To keep one, make a view or a table.",
      hints: ["Is anything stored when a WITH query ends?", "Where does that first statement end?"],
    },
  ),
  typedNumber({ ...STEPS, id: "ct-read-twice", seconds: 90 }, "How many rows does this query give?", 2, {
    code: script(
      sales,
      "WITH totals AS (\n  SELECT shop, SUM(amount) AS total\n  FROM sales\n  GROUP BY shop\n)\nSELECT shop\nFROM totals\nWHERE total > (SELECT AVG(total) FROM totals);",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "The totals are 1100, 1200 and 200, and their average is 2500 over 3, about 833. Two shops are over it. The step is read twice, once for its rows and once for their average, and written once.",
    hints: ["Work out the total of each shop.", "It is the average of the totals, not of the sales."],
  }),
  writesSql(
    { ...STEPS, id: "ct-write-share", difficulty: 0.6 },
    "For each shop give its name and its share of all the money taken, from 0 to 1, as `share`. Leave out shops with less than a tenth of it. Sort by share, largest first. Name your steps.",
    {
      setup: table(
        "sales",
        ["shop TEXT", "amount INTEGER"],
        [
          ["Bandra", 400],
          ["Dadar", 100],
          ["Bandra", 200],
          ["Juhu", 20],
          ["Dadar", 80],
        ],
      ),
      starter:
        "WITH totals AS (\n  SELECT shop, SUM(amount) AS total\n  FROM sales\n  GROUP BY shop\n)\nSELECT shop, total\nFROM totals;",
      solution:
        "WITH totals AS (\n  SELECT shop, SUM(amount) AS total\n  FROM sales\n  GROUP BY shop\n),\nshares AS (\n  SELECT shop, 1.0 * total / (SELECT SUM(total) FROM totals) AS share\n  FROM totals\n)\nSELECT shop, share\nFROM shares\nWHERE share >= 0.1\nORDER BY share DESC;",
      tests: trials(
        [
          {
            name: "the_sales_shown",
            rows: [
              ["Bandra", 0.75],
              ["Dadar", 0.225],
            ],
          },
          {
            name: "a_share_of_exactly_a_tenth",
            on: {
              sales: [
                ["Pune", 1],
                ["Kochi", 3],
                ["Surat", 6],
              ],
            },
            rows: [
              ["Surat", 0.6],
              ["Kochi", 0.3],
              ["Pune", 0.1],
            ],
          },
          { name: "one_shop", on: { sales: [["Leh", 7]] }, rows: [["Leh", 1]] },
        ],
        { ordered: true, columns: ["shop", "share"] },
      ),
      hints: [
        "The sum of all the totals is one number, and a query in brackets can be one number.",
        "Whole numbers divide to whole numbers. Multiply by 1.0 first.",
        "Make the share in a second step, and filter it in the last query by its name.",
      ],
    },
  ),
  amount({ ...ROUNDS, id: "ct-doubling", seconds: 60 }, "How many rows does this query give?", 6, [4, 5, 20], {
    code: script(
      "WITH RECURSIVE sizes(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n * 2 FROM sizes WHERE n < 20\n)\nSELECT n FROM sizes;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "1, 2, 4, 8, 16 and 32. The condition is on the number going in: 16 is under 20, so it makes 32. Then 32 is read, fails, and nothing more is made.",
    hints: ["Write the rows down a round at a time.", "Is 16 let in? What does it make?"],
  }),
  gives(
    { ...ROUNDS, id: "ct-upwards", seconds: 75 },
    script(
      folders,
      "WITH RECURSIVE path AS (\n  SELECT id, inside, name FROM folders\n  WHERE name = 'reports'\n  UNION ALL\n  SELECT f.id, f.inside, f.name\n  FROM path\n  JOIN folders AS f ON f.id = path.inside\n)\nSELECT name FROM path\nORDER BY id;",
    ),
    "home\nwork\nreports",
    ["reports", "work\nreports", "home\nwork\nphotos\nreports"],
    {
      explanation:
        "Each round finds the folder that the last one is inside: reports, then work, then home. home is inside nothing, so the next round finds no row and it ends. photos is not on the way.",
      hints: ["The join matches a folder's id with what the last folder is inside.", "So does it go up or down?"],
    },
  ),
  term(
    { ...ROUNDS, id: "ct-circle", seconds: 45 },
    "A follows B, B follows C and C follows A. `SELECT 'A' UNION ALL SELECT to_name FROM ... JOIN follows ...` runs for ever. Which word in place of `UNION ALL` makes it end?",
    "UNION",
    ["INTERSECT", "EXCEPT", "JOIN"],
    {
      explanation:
        "UNION drops a row that is already there. After A, B and C, the next round finds only A again, which is dropped, so it has made no rows and is the last.",
      hints: ["What does the fourth round find?", "Which of these throws away a row it has seen before?"],
    },
  ),
  typedRows(
    { ...ROUNDS, id: "ct-depths", seconds: 110 },
    script(
      staff,
      "WITH RECURSIVE under AS (\n  SELECT id, name, 0 AS depth FROM staff\n  WHERE name = 'Bina'\n  UNION ALL\n  SELECT s.id, s.name, u.depth + 1\n  FROM under AS u\n  JOIN staff AS s ON s.boss_id = u.id\n)\nSELECT name, depth FROM under\nORDER BY depth;",
    ),
    "Bina | 0\nZoya | 1\nKabir | 2",
    {
      explanation:
        "It starts at Bina, whose id is 3. Zoya's boss is 3, and Kabir's boss is Zoya, who is 4. Nobody's boss is Kabir, so it stops. Lata and Omar are not under Bina.",
      hints: ["Which row does the first part give?", "Then look for rows whose `boss_id` is that id, and go on."],
    },
  ),
  writesSql(
    { ...ROUNDS, id: "ct-write-parts", difficulty: 0.8 },
    "A part may be made of other parts. Give the name of everything that goes into the bicycle, at any depth, and its depth: 1 for what goes straight into it. Leave the bicycle out. Sort by depth and then by name.",
    {
      setup: table(
        "parts",
        ["id INTEGER PRIMARY KEY", "goes_into INTEGER REFERENCES parts (id)", "name TEXT"],
        [
          [1, null, "bicycle"],
          [2, 1, "wheel"],
          [3, 1, "frame"],
          [4, 2, "spoke"],
          [5, 2, "tyre"],
          [6, null, "pump"],
          [7, 5, "tube"],
        ],
      ),
      starter:
        "SELECT p.name, 1 AS depth\nFROM parts AS p\nJOIN parts AS whole ON whole.id = p.goes_into\nWHERE whole.name = 'bicycle';",
      solution:
        "WITH RECURSIVE inside AS (\n  SELECT id, name, 0 AS depth FROM parts WHERE name = 'bicycle'\n  UNION ALL\n  SELECT p.id, p.name, i.depth + 1 FROM inside AS i JOIN parts AS p ON p.goes_into = i.id\n)\nSELECT name, depth\nFROM inside\nWHERE depth > 0\nORDER BY depth, name;",
      tests: trials(
        [
          {
            name: "the_parts_shown",
            rows: [
              ["frame", 1],
              ["wheel", 1],
              ["spoke", 2],
              ["tyre", 2],
              ["tube", 3],
            ],
          },
          {
            name: "a_long_chain",
            on: {
              parts: [
                [5, null, "bicycle"],
                [6, 5, "axle"],
                [4, null, "bell"],
                [7, 6, "wheel"],
                [3, 4, "spring"],
                [8, 7, "tyre"],
                [9, 8, "tube"],
                [2, 9, "valve"],
              ],
            },
            rows: [
              ["axle", 1],
              ["wheel", 2],
              ["tyre", 3],
              ["tube", 4],
              ["valve", 5],
            ],
          },
          { name: "nothing_goes_into_it", on: { parts: [[1, null, "bicycle"]] }, rows: [] },
        ],
        { ordered: true },
      ),
      hints: [
        "The query you start with finds depth 1. You do not know how many more there are.",
        "WITH RECURSIVE: begin at the bicycle with depth 0, and join `parts` to the rows found so far.",
        "Leave the bicycle out at the very end, not at the start.",
      ],
    },
  ),
];
