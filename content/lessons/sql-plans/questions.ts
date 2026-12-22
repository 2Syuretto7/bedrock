import "server-only";
import { amount, term, typedNumber, typedWord, writes } from "@/content/networking";
import { script, table, writesSql } from "@/content/sql";

const LINES = { concept: "sql.explain", slot: "ex-lines" };
const GUESS = { concept: "sql.explain", slot: "ex-guess" };
const WAYS = { concept: "sql.join-algorithms", slot: "jn-ways" };
const CHOOSE = { concept: "sql.join-algorithms", slot: "jn-choose" };

const BUYERS = ["id INTEGER PRIMARY KEY", "name TEXT"];
const ORDERS = ["id INTEGER PRIMARY KEY", "buyer_id INTEGER REFERENCES buyers (id)", "day INTEGER", "amount INTEGER"];
const none = script(table("buyers", BUYERS, []), table("orders", ORDERS, []));
const some = script(
  table("buyers", BUYERS, [
    [1, "Asha"],
    [2, "Ravi"],
    [3, "Meera"],
  ]),
  table("orders", ORDERS, [
    [1, 2, 4, 300],
    [2, 1, 4, 120],
    [3, 2, 7, 80],
    [4, null, 8, 50],
  ]),
);

const fenced = (text: string) => `\`\`\`\n${text}\n\`\`\``;

/** The questions written for Query plans, each served as written. */
export const questions = [
  // Reading a plan.
  amount({ ...LINES, id: "ex-how-many-steps", seconds: 60 }, "How many steps has the plan?", 3, [1, 2, 4], {
    code: script(
      none,
      "EXPLAIN QUERY PLAN\nSELECT b.name, o.amount\nFROM orders AS o\nJOIN buyers AS b ON b.id = o.buyer_id\nWHERE o.day = 7\nORDER BY o.amount;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "Three: scan the orders, look each one's buyer up by key, and sort. With an index on day the first would be a search, and with one on day and amount there would be nothing to sort.",
    hints: ["One step for each table that is read.", "Do the rows come out in order of amount by themselves?"],
  }),
  term(
    { ...LINES, id: "ex-sorted-by-hand", seconds: 45 },
    "Which line of a SQLite plan says that rows were collected and sorted, because no index had them in order?",
    "USE TEMP B-TREE",
    ["SCAN orders", "SEARCH orders", "USING COVERING INDEX"],
    {
      explanation:
        "USE TEMP B-TREE FOR ORDER BY, or FOR GROUP BY. SQLite puts the rows in a B-tree made for the occasion and reads them out in order. The other three say how a table is read.",
      hints: ["What would the database sort rows in?", "Which of these is not about reading a table?"],
    },
  ),
  term(
    { ...GUESS, id: "ex-analyze-delete", seconds: 45 },
    "In Postgres you run `EXPLAIN ANALYZE DELETE FROM orders WHERE day < 100;`. What happens to those orders?",
    "they are deleted",
    ["nothing", "they are locked", "they are copied"],
    {
      explanation:
        "They are deleted. ANALYZE measures by running the statement, whatever it is. `EXPLAIN` alone would only have shown the plan. If you must measure a change, do it in a transaction and roll it back.",
      hints: ["How does it know the real time and the real rows?", "Which of the two words runs the statement?"],
    },
  ),
  amount(
    { ...GUESS, id: "ex-loops", seconds: 60 },
    `In a Postgres plan one node says:\n\n${fenced("Index Scan using orders_buyer on orders\n  (actual time=0.004..0.010 rows=3 loops=2000)")}\n\nAbout how many milliseconds did that node take in all?`,
    20,
    [0.01, 30, 2000],
    {
      check: "0.010 * 2000",
      explanation:
        "0.010 ms is the time to the last row of one loop, and it was run 2,000 times: 20 ms. The rows are for one loop as well, so it gave 6,000.",
      hints: ["Is the time shown for all the loops, or for one?", "Which of the two times is the one to the last row?"],
    },
  ),
  term(
    { ...GUESS, id: "ex-first-remedy", seconds: 50 },
    "You load two million rows. A query that was quick now takes a minute, and in its plan one node guessed `rows=1` and got 400,000. Which statement do you run first?",
    "ANALYZE",
    ["VACUUM FULL", "DROP INDEX", "COMMIT"],
    {
      explanation:
        "ANALYZE takes the statistics of the table again. The planner is still going by the numbers from before the load. When it knows how many rows there are, it will choose otherwise.",
      hints: ["Is the work slow, or was the guess wrong?", "What does a guess rest on?"],
    },
  ),
  typedWord(
    { ...LINES, id: "ex-outer-table", seconds: 75 },
    `SQLite gives this plan for a join of \`buyers\`, \`orders\` and \`items\`:\n\n${fenced("SEARCH orders USING INDEX orders_day (day=?)\nSEARCH buyers USING INTEGER PRIMARY KEY (rowid=?)\nSCAN items")}\n\nOf the three, one table has all of its rows read, again and again. Which?`,
    "items",
    {
      explanation:
        "items. The lines are loops one inside the other, so the last is done once for every pair the first two give, and each time it is a scan. An index on its order's id would turn it into a search.",
      hints: ["Which line does not go to a place by an index?", "The lines are loops, the first one outermost."],
    },
  ),
  typedNumber(
    { ...GUESS, id: "ex-own-time", seconds: 90 },
    `A plan has these nodes, each run once:\n\n${fenced("Sort  (actual time=48.0..50.0 rows=9000 loops=1)\n  ->  Hash Join  (actual time=2.0..41.0 rows=9000 loops=1)\n        ->  Seq Scan on orders  (actual time=0.1..30.0 rows=90000 loops=1)\n        ->  Hash  (actual time=1.5..1.5 rows=200 loops=1)")}\n\nHow many milliseconds did the sort take, without the nodes inside it?`,
    9,
    {
      check: "50.0 - 41.0",
      explanation:
        "The time of a node includes those inside it, so the sort's own is 50 - 41, which is 9 ms. The scan of orders is where most of it goes: 30 of the 50.",
      hints: ["Whose rows does the sort wait for?", "When had the join given its last row?"],
    },
  ),
  writesSql(
    { ...LINES, id: "ex-write-join-index", difficulty: 0.6 },
    "For each buyer of the name Ravi this lists their orders, and it reads all the orders to do it. Make the two indexes, `buyers_name` and `orders_buyer`, with which it searches both tables.",
    {
      setup: some,
      starter:
        "SELECT o.id, o.amount\nFROM buyers AS b\nJOIN orders AS o ON o.buyer_id = b.id\nWHERE b.name = 'Ravi'\nORDER BY o.id;",
      solution:
        "CREATE INDEX buyers_name ON buyers (name);\nCREATE INDEX orders_buyer ON orders (buyer_id);\nSELECT o.id, o.amount\nFROM buyers AS b\nJOIN orders AS o ON o.buyer_id = b.id\nWHERE b.name = 'Ravi'\nORDER BY o.id;",
      tests: `def test_no_table_is_scanned():
    scans = [step for step in plan() if step.startswith("SCAN")]
    expect_equal(scans, [], "Lines of the plan that scan a table")


def test_buyers_are_found_by_name():
    expect_equal(any("INDEX buyers_name (name=?)" in step for step in plan()), True, "Whether buyers_name is searched")


def test_orders_are_found_by_buyer():
    expect_equal(any("INDEX orders_buyer (buyer_id=?)" in step for step in plan()), True, "Whether orders_buyer is searched")


def test_the_rows_are_the_same():
    expect_rows(rows(), [(1, 300), (3, 80)], ordered=True)
    ran = run_on(
        buyers=[(5, "Ravi"), (6, "Zoya"), (7, "Ravi")],
        orders=[(1, 7, 1, 10), (2, 6, 1, 20), (3, 5, 1, 30)],
    )
    expect_rows(ran, [(1, 10), (3, 30)], ordered=True)
`,
      hints: [
        "Put EXPLAIN QUERY PLAN before the query and read what it does now.",
        "By which column does it look for a buyer? And then for that buyer's orders?",
        "A foreign key has no index of its own.",
      ],
    },
  ),
  writesSql(
    { ...GUESS, id: "ex-write-once", difficulty: 0.7 },
    "This gives every buyer with the number of their orders, 0 for those with none, and its plan runs a subquery again for each buyer. Give the same rows in the same order from one query with no correlated subquery.",
    {
      setup: some,
      starter:
        "SELECT b.name, (SELECT COUNT(*) FROM orders AS o WHERE o.buyer_id = b.id)\nFROM buyers AS b\nORDER BY b.name;",
      solution:
        "WITH counts AS (\n  SELECT buyer_id, COUNT(*) AS n FROM orders GROUP BY buyer_id\n)\nSELECT b.name, COALESCE(c.n, 0)\nFROM buyers AS b\nLEFT JOIN counts AS c ON c.buyer_id = b.id\nORDER BY b.name;",
      tests: `def test_nothing_is_run_for_each_buyer():
    again = [step for step in plan() if "CORRELATED" in step]
    expect_equal(again, [], "Lines of the plan that run a subquery again for each row")


def test_the_buyers_shown():
    expect_rows(rows(), [("Asha", 1), ("Meera", 0), ("Ravi", 2)], ordered=True)


def test_other_orders():
    ran = run_on(
        buyers=[(1, "Zoya"), (2, "Omar"), (3, "Bina")],
        orders=[(1, 1, 1, 5), (2, 1, 1, 5), (3, 1, 2, 5), (4, None, 2, 5)],
    )
    expect_rows(ran, [("Bina", 0), ("Omar", 0), ("Zoya", 3)], ordered=True)
`,
      hints: [
        "Count the orders of all the buyers at once, in one group for each.",
        "Buyers with no orders have no group. Which join keeps them?",
        "Then a missing count has to read 0.",
      ],
    },
  ),

  // Joining.
  amount(
    { ...WAYS, id: "jn-nested-work", seconds: 45 },
    "A nested loop joins 300 people with 20,000 runs, and there is no index. How many pairs of rows does it compare?",
    6000000,
    [20300, 20000, 300],
    {
      check: "300 * 20000",
      explanation:
        "Each of the 300 people is compared with every one of the 20,000 runs: 6 million comparisons. A hash join would put in 300 rows and look up 20,000.",
      hints: ["How many runs is one person compared with?", "And how many people are there?"],
    },
  ),
  term(
    { ...WAYS, id: "jn-build-side", seconds: 45 },
    "A hash join of `people`, 200 rows, with `runs`, 5,000,000 rows. Which rows go into the hash table?",
    "those of people",
    ["those of runs", "both", "neither"],
    {
      explanation:
        "Those of people, the smaller side, since the hash table is kept in memory. Then runs is read once, and each run is looked up as it goes by.",
      hints: ["What has to be held in memory?", "Which table would you put in a dict?"],
    },
  ),
  term(
    { ...CHOOSE, id: "jn-no-hash", seconds: 50 },
    "Which of these join conditions can a hash join not be used for?",
    "a.day < b.day",
    ["a.id = b.id", "a.name = b.name", "a.id = b.id AND a.day = b.day"],
    {
      explanation:
        "`a.day < b.day`. A hash table finds equal values and nothing else: 7 and 8 land in places that have nothing to do with each other. Text and pairs of columns hash as well as numbers do.",
      hints: ["What question can a dict answer about its keys?", "Which condition is not about being equal?"],
    },
  ),
  typedWord(
    { ...WAYS, id: "jn-merge-needs", seconds: 60 },
    "A merge join walks down its two inputs side by side and never goes back. In one word, what must both inputs be, by the join column?",
    "sorted",
    {
      accept: ["ordered", "in order", "sorted already"],
      explanation:
        "Sorted. When the head on the left is less than the head on the right, everything after on the right is as great, so the left one has no more partners and can be left behind for good.",
      hints: ["Why is it safe to leave a row behind?", "Which step of which sort does it look like?"],
    },
  ),
  typedNumber(
    { ...CHOOSE, id: "jn-index-pages", seconds: 90 },
    "Forty runs of one day are joined to their owners by a nested loop. Each owner is found through an index 3 levels deep, and then one page of the table is read. How many pages do the look-ups read, if nothing is in memory yet?",
    160,
    {
      check: "40 * (3 + 1)",
      explanation:
        "Each look-up reads 3 pages of the index and 1 of the table, which is 4, and there are 40 of them. A scan of a table of 5,000 pages would be far worse, and for 40,000 runs it would be far better.",
      hints: ["How many pages does one look-up read?", "How often is it done?"],
    },
  ),
  typedNumber(
    { ...CHOOSE, id: "jn-crossover", seconds: 100 },
    "Say a look-up in an index costs 4 and a row read for a hash join costs 1. Of `runs`, n rows are left after WHERE, to be joined with 30,000 people. The nested loop costs 4 × n and the hash join n + 30,000. At what n do they cost the same?",
    10000,
    {
      check: "30000 // (4 - 1)",
      explanation:
        "4n = n + 30,000 gives 3n = 30,000, so n is 10,000. With fewer rows the look-ups are cheaper, and with more the hash join is. That is why a guess of how many rows there will be decides so much.",
      hints: ["Write the two costs as equal.", "Take n away from both sides."],
    },
  ),
  writes(
    { ...WAYS, id: "jn-write-hash", difficulty: 0.6 },
    "Write `hash_join(people, runs)`. `people` is a list of `(id, name)` with no id twice, and `runs` a list of `(run_id, owner_id)`. Return a list of `(name, run_id)` for each run whose owner is there, in the order of `runs`. Go through each list once.",
    {
      fileName: "main.py",
      starterCode:
        "def hash_join(people, runs):\n    pairs = []\n    for pid, name in people:\n        for run_id, owner_id in runs:\n            if owner_id == pid:\n                pairs.append((name, run_id))\n    return pairs\n",
      solution:
        "def hash_join(people, runs):\n    names = {pid: name for pid, name in people}\n    pairs = []\n    for run_id, owner_id in runs:\n        if owner_id in names:\n            pairs.append((names[owner_id], run_id))\n    return pairs\n",
      tests: `class Once(list):
    """A list that counts how often it is gone through."""

    def __init__(self, items):
        super().__init__(items)
        self.times = 0

    def __iter__(self):
        self.times += 1
        return super().__iter__()


def test_joins_in_the_order_of_runs():
    people = [(1, "Asha"), (2, "Ravi"), (3, "Meera")]
    runs = [(10, 2), (11, 1), (12, 2)]
    expect_equal(hash_join(people, runs), [("Ravi", 10), ("Asha", 11), ("Ravi", 12)])


def test_leaves_out_runs_with_no_owner():
    expect_equal(hash_join([(5, "Zoya")], [(1, 4), (2, None), (3, 5)]), [("Zoya", 3)])


def test_empty_lists():
    expect_equal(hash_join([], [(1, 1)]), [])
    expect_equal(hash_join([(1, "Asha")], []), [])


def test_goes_through_each_list_once():
    people = Once([(i, f"p{i}") for i in range(50)])
    runs = Once([(i, i % 50) for i in range(80)])
    expect_equal(len(hash_join(people, runs)), 80)
    expect_equal((people.times, runs.times), (1, 1), "How often each list was gone through")
`,
      hints: [
        "Which list goes into the dict?",
        "What is looked up in it, for each run?",
        "A run whose owner is not in the dict gives no pair.",
      ],
    },
  ),
  writes(
    { ...CHOOSE, id: "jn-write-merge", difficulty: 0.9 },
    "Write `merge_join(left, right)`. Both are lists of `(key, value)` sorted by key. No key comes twice in `left`, and any may in `right`. Return `(key, left value, right value)` for each pair with equal keys, in the order of `right`. Use two positions that only go forward, and no dict.",
    {
      fileName: "main.py",
      starterCode:
        "def merge_join(left, right):\n    pairs = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i][0] == right[j][0]:\n            pairs.append((left[i][0], left[i][1], right[j][1]))\n        i += 1\n        j += 1\n    return pairs\n",
      solution:
        "def merge_join(left, right):\n    pairs = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i][0] < right[j][0]:\n            i += 1\n        elif left[i][0] > right[j][0]:\n            j += 1\n        else:\n            pairs.append((left[i][0], left[i][1], right[j][1]))\n            j += 1\n    return pairs\n",
      tests: `class Seen(list):
    """A list that counts how often its items are read by position."""

    def __init__(self, items):
        super().__init__(items)
        self.reads = 0

    def __getitem__(self, at):
        self.reads += 1
        return super().__getitem__(at)


def test_pairs_equal_keys():
    left = [(1, "a"), (3, "c"), (4, "d")]
    right = [(1, 10), (2, 20), (4, 40)]
    expect_equal(merge_join(left, right), [(1, "a", 10), (4, "d", 40)])


def test_a_key_many_times_on_the_right():
    expect_equal(merge_join([(2, "b"), (5, "e")], [(2, 1), (2, 2), (2, 3), (5, 4)]), [(2, "b", 1), (2, "b", 2), (2, "b", 3), (5, "e", 4)])


def test_nothing_in_common():
    expect_equal(merge_join([(1, "a"), (2, "b")], [(3, 0), (4, 0)]), [])
    expect_equal(merge_join([(8, "h")], [(3, 0), (4, 0)]), [])
    expect_equal(merge_join([], [(3, 0)]), [])


def test_only_goes_forward():
    left = Seen([(i * 2, i) for i in range(200)])
    right = Seen([(i, i) for i in range(400)])
    expect_equal(len(merge_join(left, right)), 200)
    expect_equal(left.reads + right.reads <= 4000, True, "Whether each item is read only a few times")
`,
      hints: [
        "Three cases: the left key is less, the right key is less, or they are equal.",
        "The lesser of the two has met everything it could meet, so go past it.",
        "When they are equal, which side may have the same key again?",
      ],
    },
  ),
];
