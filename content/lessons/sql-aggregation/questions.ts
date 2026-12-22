import "server-only";
import { amount, term, typedNumber, typedWord } from "@/content/networking";
import { gives, script, table, trials, typedRows, writesSql } from "@/content/sql";

const GROUPS = { concept: "sql.group-by", slot: "gb-groups" };
const COUNTS = { concept: "sql.group-by", slot: "gb-counts" };
const ORDER = { concept: "sql.having", slot: "hv-order" };
const ZERO = { concept: "sql.having", slot: "hv-zero" };
const DOUBLES = { concept: "sql.fan-out", slot: "fo-doubles" };
const FIX = { concept: "sql.fan-out", slot: "fo-fix" };

const SALES = ["id INTEGER PRIMARY KEY", "shop TEXT", "item TEXT", "amount INTEGER"];
const sales = table("sales", SALES, [
  [1, "Bandra", "lamp", 400],
  [2, "Dadar", "fan", 900],
  [3, "Bandra", "fan", 700],
  [4, "Bandra", "lamp", null],
  [5, "Dadar", "lamp", 300],
  [6, "Juhu", "fan", 800],
]);

const teams = table(
  "teams",
  ["id INTEGER PRIMARY KEY", "name TEXT"],
  [
    [1, "Kites"],
    [2, "Mynas"],
    [3, "Owls"],
  ],
);
const players = table(
  "players",
  ["id INTEGER PRIMARY KEY", "team_id INTEGER REFERENCES teams (id)", "name TEXT"],
  [
    [1, 1, "Asha"],
    [2, 1, "Ravi"],
    [3, 2, "Meera"],
  ],
);
const matches = table(
  "matches",
  ["id INTEGER PRIMARY KEY", "team_id INTEGER REFERENCES teams (id)", "runs INTEGER"],
  [
    [1, 1, 150],
    [2, 1, 180],
    [3, 2, 90],
  ],
);

const orders = table(
  "orders",
  ["id INTEGER PRIMARY KEY", "buyer TEXT", "fee INTEGER"],
  [
    [1, "Asha", 50],
    [2, "Ravi", 20],
  ],
);
const items = table(
  "items",
  ["order_id INTEGER REFERENCES orders (id)", "name TEXT", "price INTEGER"],
  [
    [1, "kite", 250],
    [1, "reel", 90],
    [1, "tail", 20],
    [2, "drum", 700],
  ],
);

/** The questions written for Aggregation, each served as written. */
export const questions = [
  // GROUP BY.
  amount({ ...GROUPS, id: "gb-how-many-rows", seconds: 45 }, "How many rows does this query give?", 3, [1, 2, 6], {
    code: script(sales, "SELECT shop, COUNT(*), SUM(amount)\nFROM sales\nGROUP BY shop;"),
    lang: "sql",
    run: "lines",
    explanation: "One for each group, and the groups are the different shops: Bandra, Dadar and Juhu.",
    hints: ["What makes two rows go into one group?", "How many different values has `shop`?"],
  }),
  gives(
    { ...COUNTS, id: "gb-skip-nulls", seconds: 60 },
    script(
      sales,
      "SELECT shop, COUNT(*), COUNT(amount), SUM(amount)\nFROM sales\nWHERE shop <> 'Juhu'\nGROUP BY shop\nORDER BY shop;",
    ),
    "Bandra | 3 | 2 | 1100\nDadar | 2 | 2 | 1200",
    [
      "Bandra | 3 | 3 | 1100\nDadar | 2 | 2 | 1200",
      "Bandra | 3 | 2 | NULL\nDadar | 2 | 2 | 1200",
      "Bandra | 2 | 2 | 1100\nDadar | 2 | 2 | 1200",
    ],
    {
      explanation:
        "Bandra has three rows and two amounts, as one is NULL. COUNT(*) counts rows, COUNT(amount) counts values, and SUM passes over the NULL and does not become one.",
      hints: ["Which of the counts looks at `amount` at all?", "`400 + NULL` is NULL. Does SUM work like that?"],
    },
  ),
  term(
    { ...GROUPS, id: "gb-not-allowed", seconds: 45 },
    "`SELECT shop, item, SUM(amount) FROM sales GROUP BY shop;` Postgres refuses this. Which column is the trouble?",
    "item",
    ["shop", "amount", "SUM(amount)"],
    {
      explanation:
        "item. A shop's group has several items, and a row of the result has room for one. Either group by it as well, or put it inside an aggregate such as MIN or COUNT(DISTINCT item).",
      hints: ["What has one value in each group?", "Which of these is neither grouped by nor inside an aggregate?"],
    },
  ),
  typedNumber(
    { ...COUNTS, id: "gb-average", seconds: 60 },
    "A column holds 90, NULL, 60, NULL and 30. What does `AVG` of it give?",
    60,
    {
      check: "sum([90, 60, 30]) / 3",
      explanation:
        "The NULLs are passed over, so it is 180 over 3, which is 60. Dividing by 5 would say 36, and treat what nobody knows as zero.",
      hints: ["How many values are there, leaving out the NULLs?", "Is a missing mark the same as a mark of 0?"],
    },
  ),
  typedRows(
    { ...COUNTS, id: "gb-empty", seconds: 75 },
    script(
      "CREATE TABLE claims (id INTEGER PRIMARY KEY, amount INTEGER);",
      "SELECT COUNT(*), SUM(amount), MAX(amount)\nFROM claims;",
    ),
    "0 | NULL | NULL",
    {
      explanation:
        "The table is empty, and with no GROUP BY it is still one group, so there is one row. It counts 0 rows. A sum of nothing is NULL in SQL, not 0, which surprises everyone once.",
      hints: ["With no GROUP BY, how many groups are there?", "Is the sum of no values 0 or NULL here?"],
    },
  ),
  writesSql(
    { ...GROUPS, id: "gb-write-best", difficulty: 0.5 },
    "For each shop give its name, how many different items it has sold, as `items`, and its biggest sale, as `biggest`. Sort by the biggest sale, highest first, and then by shop.",
    {
      setup: sales,
      starter: "SELECT shop, item, amount\nFROM sales;",
      solution:
        "SELECT shop, COUNT(DISTINCT item) AS items, MAX(amount) AS biggest\nFROM sales\nGROUP BY shop\nORDER BY biggest DESC, shop;",
      tests: trials(
        [
          {
            name: "the_sales_shown",
            rows: [
              ["Dadar", 2, 900],
              ["Juhu", 1, 800],
              ["Bandra", 2, 700],
            ],
          },
          {
            name: "one_item_many_times",
            on: {
              sales: [
                [1, "Colaba", "fan", 100],
                [2, "Colaba", "fan", 300],
                [3, "Andheri", "fan", 300],
                [4, "Andheri", "lamp", 20],
                [5, "Andheri", "clock", null],
              ],
            },
            rows: [
              ["Andheri", 3, 300],
              ["Colaba", 1, 300],
            ],
          },
        ],
        { ordered: true, columns: ["shop", "items", "biggest"] },
      ),
      hints: [
        "One row for each shop, so what do you group by?",
        "COUNT can be told to count different values only.",
        "ORDER BY may use the names that AS gave.",
      ],
    },
  ),
  writesSql(
    { ...COUNTS, id: "gb-write-share" },
    "For each model give its name, how many of its runs finished, as `finished` (a run that has not finished has no loss), and the share of its runs that did, from 0 to 1, as `share`. Sort by model.",
    {
      setup: table(
        "runs",
        ["id INTEGER PRIMARY KEY", "model TEXT", "loss REAL"],
        [
          [1, "small", 2.3],
          [2, "small", null],
          [3, "small", 2.1],
          [4, "small", 2.2],
          [5, "base", 1.9],
          [6, "base", null],
        ],
      ),
      starter: "SELECT model, COUNT(*) AS finished\nFROM runs\nGROUP BY model;",
      solution:
        "SELECT model, COUNT(loss) AS finished, 1.0 * COUNT(loss) / COUNT(*) AS share\nFROM runs\nGROUP BY model\nORDER BY model;",
      tests: trials(
        [
          {
            name: "the_runs_shown",
            rows: [
              ["base", 1, 0.5],
              ["small", 3, 0.75],
            ],
          },
          {
            name: "none_and_all_finished",
            on: {
              runs: [
                [1, "tiny", null],
                [2, "large", 1.5],
                [3, "large", 0],
                [4, "tiny", null],
                [5, "mid", null],
                [6, "mid", null],
                [7, "mid", 1.2],
              ],
            },
            rows: [
              ["large", 2, 1],
              ["mid", 1, 1 / 3],
              ["tiny", 0, 0],
            ],
          },
        ],
        { ordered: true, columns: ["model", "finished", "share"] },
      ),
      hints: [
        "Which COUNT leaves out the rows with no loss?",
        "3 / 4 between whole numbers is 0.",
        "Multiply by 1.0 before you divide.",
      ],
    },
  ),

  // HAVING.
  term(
    { ...ORDER, id: "hv-which-clause", seconds: 40 },
    "You want the shops whose sales add up to more than 1000. Which clause does the condition on the sum go in?",
    "HAVING",
    ["WHERE", "GROUP BY", "ON"],
    {
      explanation:
        "HAVING. The sum exists only once the rows are in groups, and WHERE is asked before that, of one row at a time.",
      hints: ["When is the sum known?", "Is it a fact about a row or about a group?"],
    },
  ),
  amount({ ...ORDER, id: "hv-both", seconds: 60 }, "How many rows does this query give?", 1, [0, 2, 3], {
    code: script(sales, "SELECT shop, COUNT(*)\nFROM sales\nWHERE item = 'lamp'\nGROUP BY shop\nHAVING COUNT(*) >= 2;"),
    lang: "sql",
    run: "lines",
    explanation:
      "WHERE leaves the three lamps: two in Bandra and one in Dadar. HAVING then keeps groups of two rows or more, which is Bandra alone. Dadar's fan was gone before anything was counted.",
    hints: ["Drop rows first, and count what is left.", "How many lamps has each shop sold?"],
  }),
  term(
    { ...ZERO, id: "hv-count-zero", seconds: 50 },
    "`FROM teams AS t LEFT JOIN players AS p ON p.team_id = t.id GROUP BY t.id, t.name`. Which aggregate gives 0 for a team with no players?",
    "COUNT(p.id)",
    ["COUNT(*)", "COUNT(t.id)", "SUM(p.id)"],
    {
      explanation:
        "COUNT(p.id): the kept row has NULL there, and COUNT of a column passes over NULLs. COUNT(*) counts that row and says 1, and so does COUNT(t.id), which is never NULL.",
      hints: ["What does the row of an empty team look like after the LEFT JOIN?", "Which column is NULL in it?"],
    },
  ),
  typedRows(
    { ...ORDER, id: "hv-where-or-having", seconds: 100 },
    script(sales, "SELECT shop, COUNT(*) AS n\nFROM sales\nGROUP BY shop\nHAVING MAX(amount) > 750\nORDER BY shop;"),
    "Dadar | 2\nJuhu | 1",
    {
      explanation:
        "The condition is about the group: is its biggest sale over 750? Dadar's is 900, so Dadar stays with both of its sales, the lamp at 300 too. With `WHERE amount > 750` its count would be 1.",
      hints: ["Find the biggest sale of each shop.", "A group that stays keeps all of its rows."],
    },
  ),
  typedNumber({ ...ZERO, id: "hv-missing-group", seconds: 60 }, "How many rows does this query give?", 2, {
    code: script(
      teams,
      players,
      "SELECT t.name, COUNT(*)\nFROM teams AS t\nJOIN players AS p ON p.team_id = t.id\nGROUP BY t.id, t.name;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "The Owls have no players, so an inner join leaves no row for them, and with no row there is no group. They are not counted as 0. They are absent.",
    hints: ["Which teams are left after the join?", "Can there be a group with no rows?"],
  }),
  typedWord(
    { ...ORDER, id: "hv-next-step", seconds: 45 },
    "In the order that SQL does things, which clause comes straight after WHERE in a query that has every clause?",
    "GROUP BY",
    {
      accept: ["the GROUP BY clause", "GROUP BY clause"],
      explanation:
        "FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. First the rows are chosen, then put into groups, and then the groups are chosen.",
      hints: ["Rows are chosen, and then what happens to them?", "HAVING needs it to be done already."],
    },
  ),
  writesSql(
    { ...ORDER, id: "hv-write-regulars", difficulty: 0.5 },
    "Give the name of each buyer with two or more orders over 100, and how many such orders they have. Orders of 100 or less do not count. Sort by buyer.",
    {
      setup: table(
        "orders",
        ["id INTEGER PRIMARY KEY", "buyer TEXT", "amount INTEGER"],
        [
          [1, "Asha", 250],
          [2, "Ravi", 90],
          [3, "Asha", 120],
          [4, "Ravi", 700],
          [5, "Meera", 100],
          [6, "Meera", 300],
          [7, "Asha", 40],
        ],
      ),
      starter: "SELECT buyer, COUNT(*)\nFROM orders\nGROUP BY buyer\nORDER BY buyer;",
      solution:
        "SELECT buyer, COUNT(*)\nFROM orders\nWHERE amount > 100\nGROUP BY buyer\nHAVING COUNT(*) >= 2\nORDER BY buyer;",
      tests: trials(
        [
          { name: "the_orders_shown", rows: [["Asha", 2]] },
          {
            name: "small_ones_do_not_count",
            on: {
              orders: [
                [1, "Zoya", 101],
                [2, "Zoya", 500],
                [3, "Zoya", 100],
                [4, "Omar", 100],
                [5, "Omar", 900],
                [6, "Bina", 200],
                [7, "Bina", 200],
                [8, "Bina", 200],
              ],
            },
            rows: [
              ["Bina", 3],
              ["Zoya", 2],
            ],
          },
          { name: "nobody", on: { orders: [[1, "Asha", 900]] }, rows: [] },
        ],
        { ordered: true },
      ),
      hints: [
        "There are two conditions: one about an order and one about a buyer.",
        "The small orders must be gone before anything is counted.",
        "The condition on the count comes after GROUP BY.",
      ],
    },
  ),
  writesSql(
    { ...ZERO, id: "hv-write-all-teams" },
    "For every team, those with no matches too, give its name, how many matches it has played, as `played`, and the most runs it has made in one, as `best`, with 0 where it has not played. Sort by name.",
    {
      setup: `${teams}\n${matches}`,
      starter:
        "SELECT t.name, COUNT(*) AS played, MAX(m.runs) AS best\nFROM teams AS t\nJOIN matches AS m ON m.team_id = t.id\nGROUP BY t.id, t.name;",
      solution:
        "SELECT t.name, COUNT(m.id) AS played, COALESCE(MAX(m.runs), 0) AS best\nFROM teams AS t\nLEFT JOIN matches AS m ON m.team_id = t.id\nGROUP BY t.id, t.name\nORDER BY t.name;",
      tests: trials(
        [
          {
            name: "the_teams_shown",
            rows: [
              ["Kites", 2, 180],
              ["Mynas", 1, 90],
              ["Owls", 0, 0],
            ],
          },
          {
            name: "two_teams_with_one_name",
            on: {
              teams: [
                [4, "Kites"],
                [5, "Kites"],
              ],
              matches: [
                [1, 5, 70],
                [2, 5, 60],
              ],
            },
            rows: [
              ["Kites", 0, 0],
              ["Kites", 2, 70],
            ],
          },
        ],
        { ordered: false, columns: ["name", "played", "best"] },
      ),
      hints: [
        "Every team must keep a row, so start from teams and keep them all.",
        "COUNT(*) counts the row that was kept for a team with no matches. Count something that is NULL in it.",
        "MAX of nothing is NULL. COALESCE turns it into 0.",
      ],
    },
  ),

  // Fan-out.
  amount(
    { ...DOUBLES, id: "fo-joined-rows", seconds: 50 },
    "One post has 4 comments and 5 likes. `posts` is joined to `comments` and to `likes`, each on the post's id. How many rows does that post have in the result?",
    20,
    [4, 5, 9],
    {
      check: "len([(c, l) for c in range(4) for l in range(5)])",
      explanation:
        "Every comment with every like: 4 times 5. Nothing ties a comment to a like, so each pair that shares the post is kept, and COUNT(*) would say 20 for both.",
      hints: ["After the first join the post has 4 rows.", "How many likes does each of those rows meet?"],
    },
  ),
  gives(
    { ...DOUBLES, id: "fo-two-lists", seconds: 80 },
    script(
      teams,
      players,
      matches,
      "SELECT t.name, SUM(m.runs)\nFROM teams AS t\nJOIN players AS p ON p.team_id = t.id\nJOIN matches AS m ON m.team_id = t.id\nGROUP BY t.id, t.name\nORDER BY t.name;",
    ),
    "Kites | 660\nMynas | 90",
    ["Kites | 330\nMynas | 90", "Kites | 330\nMynas | 90\nOwls | 0", "Kites | 660\nMynas | 180"],
    {
      explanation:
        "The Kites have two players and two matches, so each match is there twice, and 150 + 180 is counted twice: 660. The Mynas have one player, so their sum happens to be right.",
      hints: ["How many rows do the Kites have after both joins?", "How often does each match appear in them?"],
    },
  ),
  term(
    { ...FIX, id: "fo-mend-count", seconds: 50 },
    "`posts` is joined to both `comments AS c` and `likes AS l`, and grouped by post. Which of these still counts the comments rightly?",
    "COUNT(DISTINCT c.id)",
    ["COUNT(c.id)", "COUNT(*)", "COUNT(DISTINCT c.post_id)"],
    {
      explanation:
        "Each comment is repeated once for each like, but its id is still one id, so counting different ids counts comments. `c.post_id` is the same for them all, so that would say 1.",
      hints: ["What is different for each comment, and the same in its repeats?", "Which counts values, and not rows?"],
    },
  ),
  typedNumber(
    { ...FIX, id: "fo-sum-distinct", seconds: 70 },
    "An order has three items, priced 50, 50 and 200. It is joined to its 2 payments, so every item appears twice. What does `SUM(DISTINCT price)` give?",
    250,
    {
      check: "sum(set([50, 50, 200] * 2))",
      explanation:
        "DISTINCT keeps each value once: 50 and 200, which is 250. The right total is 300 and the doubled one 600. Two items at 50 are two items, and DISTINCT cannot tell them from a repeat.",
      hints: ["Which different prices are there?", "It drops repeats of a value, whatever they are repeats of."],
    },
  ),
  typedNumber(
    { ...DOUBLES, id: "fo-times", seconds: 70 },
    "A customer has 6 orders worth 9000 in all, and has made 4 phone calls. Both tables are joined to customers and the orders' amounts are summed. What total does the query show?",
    36000,
    {
      check: "9000 * 4",
      explanation:
        "Each order is paired with each of the 4 calls, so each is added 4 times: 36000. The size of the error is the length of the other list, which has nothing to do with money.",
      hints: ["How many times does each order appear?", "By what is the true total multiplied?"],
    },
  ),
  typedRows(
    { ...FIX, id: "fo-average", seconds: 100 },
    script(
      orders,
      items,
      "SELECT SUM(o.fee), AVG(o.fee), COUNT(DISTINCT o.id)\nFROM orders AS o\nJOIN items AS i ON i.order_id = o.id;",
    ),
    "170 | 42.5 | 2",
    {
      explanation:
        "Asha's order has three items, so its fee of 50 is there three times: 150 + 20 is 170, over 4 rows is 42.5. There are 2 orders, whose fees are 70 in all and 35 on average.",
      hints: ["Write out the fee beside each item.", "How many rows has the join?"],
    },
  ),
  writesSql(
    { ...FIX, id: "fo-write-two-totals", difficulty: 0.75 },
    "For every team, give its name, how many players it has, as `players`, and the runs it has made in all its matches, as `runs`, with 0 in either where there are none. Sort by name.",
    {
      setup: `${teams}\n${players}\n${matches}`,
      starter:
        "SELECT t.name, COUNT(p.id) AS players, SUM(m.runs) AS runs\nFROM teams AS t\nLEFT JOIN players AS p ON p.team_id = t.id\nLEFT JOIN matches AS m ON m.team_id = t.id\nGROUP BY t.id, t.name\nORDER BY t.name;",
      solution:
        "SELECT t.name, COALESCE(p.n, 0) AS players, COALESCE(m.total, 0) AS runs\nFROM teams AS t\nLEFT JOIN (\n  SELECT team_id, COUNT(*) AS n FROM players GROUP BY team_id\n) AS p ON p.team_id = t.id\nLEFT JOIN (\n  SELECT team_id, SUM(runs) AS total FROM matches GROUP BY team_id\n) AS m ON m.team_id = t.id\nORDER BY t.name;",
      tests: trials(
        [
          {
            name: "the_teams_shown",
            rows: [
              ["Kites", 2, 330],
              ["Mynas", 1, 90],
              ["Owls", 0, 0],
            ],
          },
          {
            name: "equal_scores_and_long_lists",
            on: {
              players: [
                [1, 3, "Asha"],
                [2, 3, "Ravi"],
                [3, 3, "Omar"],
              ],
              matches: [
                [1, 3, 100],
                [2, 3, 100],
                [3, 2, 40],
              ],
            },
            rows: [
              ["Kites", 0, 0],
              ["Mynas", 0, 40],
              ["Owls", 3, 200],
            ],
          },
        ],
        { ordered: true, columns: ["name", "players", "runs"] },
      ),
      hints: [
        "Each player is paired with each match, so both numbers are too big.",
        "Bring each list down to one row for each team before you join it.",
        "A query in brackets with a name can stand where a table does.",
      ],
    },
  ),
  writesSql(
    { ...FIX, id: "fo-write-fee" },
    "Give each buyer and what they owe in all: the prices of the items of all their orders, and the fee of each order once. Sort by buyer.",
    {
      setup: `${orders}\n${items}`,
      starter:
        "SELECT o.buyer, SUM(i.price + o.fee)\nFROM orders AS o\nJOIN items AS i ON i.order_id = o.id\nGROUP BY o.buyer\nORDER BY o.buyer;",
      solution:
        "SELECT o.buyer, SUM(o.fee + i.total)\nFROM orders AS o\nJOIN (\n  SELECT order_id, SUM(price) AS total FROM items GROUP BY order_id\n) AS i ON i.order_id = o.id\nGROUP BY o.buyer\nORDER BY o.buyer;",
      tests: trials(
        [
          {
            name: "the_orders_shown",
            rows: [
              ["Asha", 410],
              ["Ravi", 720],
            ],
          },
          {
            name: "two_orders_of_one_buyer",
            on: {
              orders: [
                [1, "Meera", 30],
                [2, "Meera", 30],
                [3, "Omar", 0],
              ],
              items: [
                [1, "bell", 100],
                [1, "bell", 100],
                [2, "lamp", 5],
                [3, "fan", 40],
              ],
            },
            rows: [
              ["Meera", 265],
              ["Omar", 40],
            ],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "An order of three items has its fee in three rows.",
        "Make one row for each order first, with the sum of its items.",
        "Then the fee may be added to it, and the orders of one buyer summed.",
      ],
    },
  ),
];
