import "server-only";
import { amount, term, typedNumber, typedWord } from "@/content/networking";
import { gives, script, table, typedRows, writesSql } from "@/content/sql";

const PAGES = { concept: "sql.indexes", slot: "ix-pages" };
const HELPS = { concept: "sql.indexes", slot: "ix-helps" };
const ORDER = { concept: "sql.composite-indexes", slot: "cx-order" };
const COVER = { concept: "sql.composite-indexes", slot: "cx-cover" };

const JOBS = ["id INTEGER PRIMARY KEY", "team TEXT", "day INTEGER", "hours INTEGER"];
const jobs = table("jobs", JOBS, [
  [1, "vision", 4, 6],
  [2, "speech", 2, 3],
  [3, "vision", 1, 5],
  [4, "speech", 9, 2],
  [5, "maths", 4, 8],
]);
const noJobs = table("jobs", JOBS, []);

const events = table(
  "events",
  ["id INTEGER PRIMARY KEY", "person TEXT", "day INTEGER", "kind TEXT"],
  [
    [1, "Asha", 3, "login"],
    [2, "Ravi", 9, "login"],
    [3, "Asha", 22, "run"],
    [4, "Meera", 27, "login"],
    [5, "Ravi", 28, "run"],
    [6, "Asha", 21, "stop"],
  ],
);

/** The questions written for Indexes, each served as written. */
export const questions = [
  // Indexes.
  amount(
    { ...PAGES, id: "ix-levels", seconds: 60 },
    "Each page of a B-tree index holds 100 keys. How many levels does it take to hold 1,000,000 keys?",
    3,
    [2, 4, 100],
    {
      check: "next(k for k in range(1, 20) if 100**k >= 10**6)",
      explanation:
        "One level holds 100 keys, two hold 100 × 100, which is 10,000, and three hold 1,000,000. A search reads one page on each level.",
      hints: ["Each level multiplies the reach by 100.", "100 to what power is a million?"],
    },
  ),
  term(
    { ...PAGES, id: "ix-what-it-holds", seconds: 45 },
    "`CREATE INDEX runs_day ON runs (day);` What does the index hold, for each row of the table?",
    "its day and place",
    ["the whole row", "its day alone", "how often it comes"],
    {
      explanation:
        "The day, to be sorted by, and the place of the row, to go and fetch the rest. That is why it is so much smaller than the table, and why it opens the table for a column it does not hold.",
      hints: ["What must an index know to be in order?", "When it has found the day, how does it get to the row?"],
    },
  ),
  typedNumber(
    { ...PAGES, id: "ix-pages-read", seconds: 90 },
    "An index is 3 levels deep. A query looks for one value and finds 40 rows, each on a different page of the table. With no index the table is 5,000 pages. How many pages does the index save?",
    4957,
    {
      check: "5000 - (3 + 40)",
      explanation:
        "3 pages to come down the index and 40 of the table is 43, in place of 5,000. The entries of equal values lie side by side, so finding forty of them takes no more than finding one, near enough. Fetching their rows does.",
      hints: ["Which pages are read with the index?", "Every matching row is fetched from the table."],
    },
  ),
  writesSql(
    { ...PAGES, id: "ix-write-first", difficulty: 0.4 },
    "Make one index, named `events_day`, so that the query searches and does not scan. Leave the query as it is.",
    {
      setup: events,
      starter: "SELECT id, person FROM events\nWHERE day >= 21 AND day < 28\nORDER BY day;",
      solution:
        "CREATE INDEX events_day ON events (day);\nSELECT id, person FROM events\nWHERE day >= 21 AND day < 28\nORDER BY day;",
      tests: `QUERY = "SELECT id, person FROM events WHERE day >= 21 AND day < 28 ORDER BY day"


def test_the_query_searches():
    expect_equal(plan(QUERY), ["SEARCH events USING INDEX events_day (day>? AND day<?)"], "SQLite's plan for the query")


def test_there_is_one_index():
    expect_rows(query("SELECT name FROM sqlite_master WHERE type = 'index'"), [("events_day",)])


def test_the_rows_are_the_same():
    expect_rows(rows(), [(6, "Asha"), (3, "Asha"), (4, "Meera")], ordered=True)
    ran = run_on(events=[(1, "Zoya", 21, "run"), (2, "Omar", 28, "run"), (3, "Bina", 20, "run")])
    expect_rows(ran, [(1, "Zoya")])
`,
      hints: [
        "Which column does the condition ask about?",
        "CREATE INDEX name ON table (column);",
        "It must come before the query, or the query cannot use it.",
      ],
    },
  ),
  term(
    { ...HELPS, id: "ix-which-condition", seconds: 45 },
    "There is an index on `day`. Which of these conditions can it be searched with?",
    "day >= 30",
    ["day + 1 = 30", "day % 7 = 2", "day <> 30"],
    {
      explanation:
        "`day >= 30` is a range of the column as it is stored. The two sums give values in another order than the index has, and `<> 30` wants nearly every row.",
      hints: ["The index is sorted by `day` itself.", "In which of these do the wanted entries lie side by side?"],
    },
  ),
  amount(
    { ...HELPS, id: "ix-cost-of-writing", seconds: 60 },
    "How many indexes does each new row of this table have to be added to?",
    3,
    [1, 2, 4],
    {
      code: script(
        "CREATE TABLE people (\n  name TEXT PRIMARY KEY,\n  email TEXT UNIQUE,\n  team TEXT\n);\nCREATE INDEX people_team ON people (team);",
        "SELECT name FROM sqlite_master\nWHERE type = 'index';",
      ),
      lang: "sql",
      run: "lines",
      explanation:
        "Three: the one made by hand, one that keeps the key unique and one that keeps the email unique. A rule that no value comes twice is checked by looking the value up, so it brings its own index.",
      hints: [
        "Which rules need to look for a value that is there already?",
        "PRIMARY KEY and UNIQUE do more than refuse.",
      ],
    },
  ),
  typedWord(
    { ...HELPS, id: "ix-search-or-scan", seconds: 60 },
    "Does the plan begin with SEARCH or with SCAN?",
    "SCAN",
    {
      code: script(
        noJobs,
        "CREATE INDEX jobs_day ON jobs (day);\nEXPLAIN QUERY PLAN\nSELECT id FROM jobs WHERE abs(day - 100) < 3;",
      ),
      lang: "sql",
      run: "stdout",
      explanation:
        "SCAN. The index is in order of `day`, and the condition is about `abs(day - 100)`, which it does not hold. Written as `day > 97 AND day < 103` it asks for the same rows, and is searched.",
      hints: [
        "Is the condition about the column itself, or about something made from it?",
        "Would the wanted days lie side by side? Can the database know that?",
      ],
    },
  ),
  writesSql(
    { ...HELPS, id: "ix-write-week", difficulty: 0.6 },
    "This gives the events of week 3, counting days from 0 and weeks from 0, and it scans the table in spite of the index. Write the condition again so that the same rows are found by searching. No day is below 0.",
    {
      setup: script(events, "CREATE INDEX events_day ON events (day);"),
      starter: "SELECT id, day FROM events\nWHERE day / 7 = 3\nORDER BY day;",
      solution: "SELECT id, day FROM events\nWHERE day BETWEEN 21 AND 27\nORDER BY day;",
      tests: `def test_the_events_shown():
    expect_rows(rows(), [(6, 21), (3, 22), (4, 27)], ordered=True)


def test_both_ends_of_the_week():
    ran = run_on(events=[(1, "Omar", 20, "run"), (2, "Omar", 21, "run"), (3, "Omar", 24, "run"), (4, "Omar", 27, "run"), (5, "Omar", 28, "run")])
    expect_rows(ran, [(2, 21), (3, 24), (4, 27)], ordered=True)


def test_it_searches():
    expect_equal(plan()[0].split(" events ")[0], "SEARCH", "How SQLite's plan for your query begins")
`,
      hints: [
        "Which days are in week 3? Work out the first and the last.",
        "day / 7 between whole numbers drops the remainder.",
        "The column must stand alone on its side of each comparison.",
      ],
    },
  ),

  // Several columns.
  term(
    { ...ORDER, id: "cx-not-served", seconds: 50 },
    "The only index is on `(team, day)`. Which condition can it not be searched with?",
    "day = 5",
    ["team = 'vision'", "team = 'vision' AND day = 5", "team = 'vision' AND day > 5"],
    {
      explanation:
        "`day = 5`. The entries are sorted by team first, so the ones of day 5 are scattered, a few under each team. The order in which a condition names the columns makes no difference. The order in the index does.",
      hints: [
        "Think of a directory sorted by surname and then by first name.",
        "In which case do the entries not lie together?",
      ],
    },
  ),
  gives(
    { ...ORDER, id: "cx-the-order", seconds: 60 },
    script(jobs, "-- The order an index on (team, day) keeps.\nSELECT team, day FROM jobs\nORDER BY team, day;"),
    "maths | 4\nspeech | 2\nspeech | 9\nvision | 1\nvision | 4",
    [
      "vision | 1\nspeech | 2\nmaths | 4\nvision | 4\nspeech | 9",
      "maths | 4\nspeech | 9\nspeech | 2\nvision | 4\nvision | 1",
      "vision | 4\nspeech | 2\nvision | 1\nspeech | 9\nmaths | 4",
    ],
    {
      explanation:
        "By team first, and by day only where the team is the same. So the days are in order within speech and within vision, and not from top to bottom.",
      hints: ["Which column is sorted first?", "The second column settles only ties in the first."],
    },
  ),
  typedWord(
    { ...ORDER, id: "cx-goes-first", seconds: 75 },
    "A page asks `WHERE day > 300 AND team = 'vision'`, over a table of every team's jobs for a year. One index is to serve it. Which column should come first in it?",
    "team",
    {
      explanation:
        "team, which is compared with `=`. Then the wanted entries are one run: vision, from day 301 on. With day first, all teams' entries after day 300 are read and most are dropped.",
      hints: [
        "Which of the two conditions is an equality?",
        "With the range first, whose entries lie between those you want?",
      ],
    },
  ),
  typedNumber(
    { ...ORDER, id: "cx-entries-read", seconds: 90 },
    "Eight jobs have these teams and days: red 1, red 6, red 9, blue 2, blue 7, blue 8, green 6, green 9. The index is on `(day, team)`, and the query asks `day > 5 AND team = 'red'`. How many entries of the index does it read?",
    6,
    {
      check:
        "sum(1 for t, d in [('r', 1), ('r', 6), ('r', 9), ('b', 2), ('b', 7), ('b', 8), ('g', 6), ('g', 9)] if d > 5)",
      explanation:
        "The range on day is all it can search by, and six entries have a day over 5. It reads the six and keeps the two that are red. An index on `(team, day)` would read two.",
      hints: ["The entries are sorted by day first.", "Where does the search begin, and does it stop before the end?"],
    },
  ),
  term(
    { ...COVER, id: "cx-which-covers", seconds: 60 },
    "`SELECT day FROM jobs WHERE team = 'vision';` With which index is the table never opened?",
    "(team, day)",
    ["(team)", "(day)", "(team, hours)"],
    {
      explanation:
        "(team, day) finds the entries of vision side by side, and each holds the day that was asked for. (team) finds them as fast, and then has to fetch each row for its day.",
      hints: [
        "Which columns does the query mention?",
        "The index must hold all of them, and the one searched by must be first.",
      ],
    },
  ),
  term(
    { ...COVER, id: "cx-not-needed", seconds: 50 },
    "A table has indexes on `(team, day)`, `(team)`, `(day)` and `(hours, team)`. Which one could be dropped, with every search still possible?",
    "(team)",
    ["(team, day)", "(day)", "(hours, team)"],
    {
      explanation:
        "(team, day) is sorted by team before anything else, so it can do whatever (team) does. Nothing else begins with day or with hours, so the others are each the only one of their kind.",
      hints: [
        "Which index begins with the same columns as another?",
        "An index serves conditions on its first column alone.",
      ],
    },
  ),
  typedRows(
    { ...COVER, id: "cx-plan", seconds: 80 },
    script(
      noJobs,
      "CREATE INDEX by_day ON jobs (day);\nCREATE INDEX by_team ON jobs (team, hours);",
      "EXPLAIN QUERY PLAN\nSELECT hours FROM jobs WHERE team = 'maths';",
    ),
    "SEARCH jobs USING COVERING INDEX by_team (team=?)",
    {
      prompt: "SQLite's plan is one line, such as `SEARCH jobs USING INDEX by_day (day=?)`. What is it here?",
      explanation:
        "The condition is on team, the first column of `by_team`, so it is searched. That index holds the hours as well, which is all the query asks for, so it covers it.",
      hints: ["Which index begins with the column in the condition?", "Does it hold everything that is asked for?"],
    },
  ),
  writesSql(
    { ...COVER, id: "cx-write-one", difficulty: 0.7 },
    "Make one index, `by_team`, with which this query reads only the entries it needs, sorts nothing and never opens the table.",
    {
      setup: jobs,
      starter: "SELECT day, hours FROM jobs\nWHERE team = 'vision' AND day >= 2\nORDER BY day;",
      solution:
        "CREATE INDEX by_team ON jobs (team, day, hours);\nSELECT day, hours FROM jobs\nWHERE team = 'vision' AND day >= 2\nORDER BY day;",
      tests: `QUERY = "SELECT day, hours FROM jobs WHERE team = 'vision' AND day >= 2 ORDER BY day"


def test_it_searches_by_both():
    expect_equal(plan(QUERY)[0].split(" (")[-1], "team=? AND day>?)", "What SQLite searches by")


def test_nothing_is_sorted():
    expect_equal(len(plan(QUERY)), 1, "Steps in SQLite's plan, where a sort would be a second")


def test_the_table_is_not_opened():
    expect_equal("COVERING INDEX by_team" in plan(QUERY)[0], True, "Whether the index covers the query")


def test_the_rows_are_the_same():
    expect_rows(rows(), [(4, 6)], ordered=True)
    ran = run_on(jobs=[(1, "vision", 8, 1), (2, "vision", 2, 7), (3, "maths", 5, 5), (4, "vision", 1, 9)])
    expect_rows(ran, [(2, 7), (8, 1)], ordered=True)
`,
      hints: [
        "Equal first, then the range. That also gives the order asked for.",
        "Which column does the query mention that is in neither condition?",
        "One index may name three columns.",
      ],
    },
  ),
  writesSql(
    { ...ORDER, id: "cx-write-two", difficulty: 0.6 },
    "Both queries scan the table. Make one index, `by_kind`, with which both of them search.",
    {
      setup: events,
      starter:
        "SELECT person FROM events\nWHERE kind = 'login' AND day > 5\nORDER BY day;\n\nSELECT COUNT(*) FROM events\nWHERE kind = 'run';",
      solution:
        "CREATE INDEX by_kind ON events (kind, day);\nSELECT person FROM events\nWHERE kind = 'login' AND day > 5\nORDER BY day;\n\nSELECT COUNT(*) FROM events\nWHERE kind = 'run';",
      tests: `def test_the_first_searches():
    steps = plan("SELECT person FROM events WHERE kind = 'login' AND day > 5 ORDER BY day")
    expect_equal(steps, ["SEARCH events USING INDEX by_kind (kind=? AND day>?)"], "SQLite's plan for the first query")


def test_the_second_searches():
    steps = plan("SELECT COUNT(*) FROM events WHERE kind = 'run'")
    expect_equal(steps[0].split(" (")[-1], "kind=?)", "What SQLite searches by for the second query")


def test_there_is_one_index():
    expect_rows(query("SELECT name FROM sqlite_master WHERE type = 'index'"), [("by_kind",)])


def test_the_answers_are_the_same():
    expect_rows(queries()[0], [("Ravi",), ("Meera",)], ordered=True)
    expect_rows(queries()[1], [(2,)])
    ran = run_on(events=[(1, "Zoya", 9, "run"), (2, "Omar", 9, "run"), (3, "Bina", 9, "run")])
    expect_rows(ran, [(3,)])
`,
      hints: [
        "Which column do both conditions mention?",
        "The one compared with = in both goes first.",
        "What comes second helps the first query and does the other no harm.",
      ],
    },
  ),
];
