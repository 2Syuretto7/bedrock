import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Databases and SQL: six programs, five in SQL and one in
 * Python, each marked by its tests, as the module's code questions are,
 * around the records of a lab that trains models: the tables they belong in,
 * three reports on them, the indexes that keep the reports quick, and a job
 * queue in Python that many workers share. SQL runs in the SQLite that the
 * page's Python carries. tests/unit/capstone.test.ts runs every model program
 * and its tests there, and the SQL in Postgres too, which must give the same
 * rows; tests/unit/sql-runner.test.ts runs the queue as the page does.
 */
export const software9: CapstoneSpec = {
  id: "software-9",
  kind: "mini",
  title: "A lab's records, from one untidy table to a queue of jobs",
  module: "software-9",
  closes: [
    "sql.tables",
    "sql.keys",
    "sql.select",
    "sql.null",
    "sql.inner-joins",
    "sql.outer-joins",
    "sql.group-by",
    "sql.having",
    "sql.fan-out",
    "sql.subqueries",
    "sql.ctes",
    "sql.window-functions",
    "sql.window-frames",
    "sql.normalisation",
    "sql.constraints",
    "sql.changes",
    "sql.indexes",
    "sql.composite-indexes",
    "sql.explain",
    "sql.join-algorithms",
    "sql.transactions",
    "sql.isolation",
    "sql.row-locks",
    "sql.drivers",
    "sql.round-trips",
    "sql.migrations",
  ],
  minutes: 180,
  dek: "Split one wide log into tables that refuse what cannot be true, answer three hard questions about them with one query each, make slow queries quick with as few indexes as will do, and write a job queue in Python that many workers can share.",
  brief: [
    "This mini-capstone closes the Databases and SQL module. It asks you to write, unaided, six programs around the records of a lab that trains language models: who ran what, what it cost, how it scored, and what should run next.",
    "Five parts are in SQL and run in SQLite, as the lessons' did. What you write would run in Postgres as well, apart from `EXPLAIN QUERY PLAN`. The last is in Python, with the `sqlite3` module.",
    "There are six parts:",
    "1. **One log, four tables.** Each fact in one place, filled from the log, with the rules that keep it true.\n2. **What each person has used.** Counts and totals from four tables, with nobody lost and nothing counted twice.\n3. **How each model came on.** Running bests, changes and places, for the models with enough runs to say.\n4. **Whole families.** What was made from what, to any depth, and what each branch cost.\n5. **Fewer pages, the same rows.** Indexes for four queries, and a query rewritten so that an index can serve it.\n6. **A queue that many workers share.** In Python: migrations, transactions that try again, jobs added in batches and claimed by one worker each.",
    "Set aside about three hours. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests of a query run it again on tables with other rows, so it must be right for any, and not only for those on the page. Leave the statements that make and fill the tables as they are.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "tables",
      title: "One log, four tables",
      prompt: [
        "For a year the lab has kept one wide table, `log`: a row for each score of each run, with the run's model, the model's family, and its owner's name and address written out every time. A run that has no score yet has one row, with `NULL` for the test and the score. An address belongs to one person, though two people may share a name. A model has one family.",
        "Below the log, which stays as it is, make four tables and fill them from it with queries. Name them and their columns, in this order: `people (id, name, email)`, `models (name, family)`, `runs (id, model, owner_id)` and `scores (run_id, test, score)`. People get the ids 1, 2, 3 and so on in the order of their addresses, and a run keeps its number.",
        "The tables must refuse what cannot be true, whoever writes to them: a value that is missing, two people with one address, two families for a model, two scores of a run in one test, a run of a model or an owner that is not there, a score for a run that is not there, and a score that is not from 0 to 100. When a run is deleted its scores go with it. A person or a model that has runs cannot be deleted.",
        "The tests fill `log` with other rows and look at your tables again, so nothing may be written out by hand.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "tables.sql",
        starterCode: `CREATE TABLE log (
  run INTEGER,
  model TEXT,
  family TEXT,
  owner TEXT,
  email TEXT,
  test TEXT,
  score INTEGER
);
INSERT INTO log (run, model, family, owner, email, test, score) VALUES
  (1, 'tiny-chat', 'tiny', 'Asha', 'asha@lab.in', 'maths', 31),
  (1, 'tiny-chat', 'tiny', 'Asha', 'asha@lab.in', 'code', 22),
  (2, 'base-chat', 'base', 'Ravi', 'ravi@lab.in', 'maths', 52),
  (3, 'base-code', 'base', 'Asha', 'asha.k@lab.in', NULL, NULL),
  (4, 'tiny-chat', 'tiny', 'Ravi', 'ravi@lab.in', 'maths', 38),
  (4, 'tiny-chat', 'tiny', 'Ravi', 'ravi@lab.in', 'code', 0);

-- people (id, name, email)
CREATE TABLE people (id INTEGER, name TEXT, email TEXT);
INSERT INTO people (name, email) SELECT owner, email FROM log;

-- models (name, family)

-- runs (id, model, owner_id)

-- scores (run_id, test, score)
`,
        tests: `def test_people():
    expect_rows(table("people"), [(1, "Asha", "asha.k@lab.in"), (2, "Asha", "asha@lab.in"), (3, "Ravi", "ravi@lab.in")])


def test_models_and_runs():
    expect_rows(table("models"), [("tiny-chat", "tiny"), ("base-chat", "base"), ("base-code", "base")])
    expect_rows(table("runs"), [(1, "tiny-chat", 2), (2, "base-chat", 3), (3, "base-code", 1), (4, "tiny-chat", 3)])


def test_scores():
    expect_rows(table("scores"), [(1, "maths", 31), (1, "code", 22), (2, "maths", 52), (4, "maths", 38), (4, "code", 0)])


def test_another_log():
    ran = run_on(log=[
        (8, "big", "grand", "Zoya", "z@lab.in", "law", 100),
        (9, "big", "grand", "Omar", "o@lab.in", None, None),
        (7, "big", "grand", "Zoya", "z@lab.in", "law", 64),
        (7, "big", "grand", "Zoya", "z@lab.in", "maths", 70),
    ])
    expect_rows(ran.table("people"), [(1, "Omar", "o@lab.in"), (2, "Zoya", "z@lab.in")])
    expect_rows(ran.table("models"), [("big", "grand")])
    expect_rows(ran.table("runs"), [(7, "big", 2), (8, "big", 2), (9, "big", 1)])
    expect_rows(ran.table("scores"), [(7, "law", 64), (7, "maths", 70), (8, "law", 100)])


def test_what_must_be_there():
    expect_refused("INSERT INTO people (id, name, email) VALUES (50, NULL, 'n@lab.in')", "NOT NULL")
    expect_refused("INSERT INTO people (id, name, email) VALUES (51, 'Nia', NULL)", "NOT NULL")
    expect_refused("INSERT INTO models (name, family) VALUES ('odd', NULL)", "NOT NULL")
    expect_refused("INSERT INTO runs (id, model, owner_id) VALUES (52, NULL, 1)", "NOT NULL")
    expect_refused("INSERT INTO runs (id, model, owner_id) VALUES (53, 'tiny-chat', NULL)", "NOT NULL")
    expect_refused("INSERT INTO scores (run_id, test, score) VALUES (3, 'law', NULL)", "NOT NULL")


def test_what_may_be_there_once():
    expect_refused("INSERT INTO people (id, name, email) VALUES (54, 'Ravi', 'ravi@lab.in')", "UNIQUE")
    expect_refused("INSERT INTO models (name, family) VALUES ('base-chat', 'tiny')", "UNIQUE")
    expect_refused("INSERT INTO runs (id, model, owner_id) VALUES (2, 'tiny-chat', 1)", "UNIQUE")
    expect_refused("INSERT INTO scores (run_id, test, score) VALUES (1, 'maths', 90)", "UNIQUE")
    expect_accepted("INSERT INTO people (id, name, email) VALUES (55, 'Ravi', 'ravi.b@lab.in')")


def test_what_must_exist():
    expect_refused("INSERT INTO runs (id, model, owner_id) VALUES (56, 'no-such', 1)", "FOREIGN KEY")
    expect_refused("INSERT INTO runs (id, model, owner_id) VALUES (57, 'tiny-chat', 99)", "FOREIGN KEY")
    expect_refused("INSERT INTO scores (run_id, test, score) VALUES (99, 'law', 5)", "FOREIGN KEY")


def test_a_score_is_out_of_a_hundred():
    expect_refused("INSERT INTO scores (run_id, test, score) VALUES (3, 'law', 101)", "CHECK")
    expect_refused("INSERT INTO scores (run_id, test, score) VALUES (3, 'law', -1)", "CHECK")
    expect_accepted("INSERT INTO scores (run_id, test, score) VALUES (3, 'law', 100)")


def test_what_goes_with_a_run_and_what_holds_a_person():
    expect_refused("DELETE FROM people WHERE id = 3", "FOREIGN KEY")
    expect_refused("DELETE FROM models WHERE name = 'base-chat'", "FOREIGN KEY")
    expect_accepted("DELETE FROM runs WHERE id = 1")
    expect_rows(query("SELECT COUNT(*) FROM scores WHERE run_id = 1"), [(0,)])
`,
        concepts: ["sql.tables", "sql.keys", "sql.normalisation", "sql.constraints", "sql.changes"],
      },
      solution: `CREATE TABLE log (
  run INTEGER,
  model TEXT,
  family TEXT,
  owner TEXT,
  email TEXT,
  test TEXT,
  score INTEGER
);
INSERT INTO log (run, model, family, owner, email, test, score) VALUES
  (1, 'tiny-chat', 'tiny', 'Asha', 'asha@lab.in', 'maths', 31),
  (1, 'tiny-chat', 'tiny', 'Asha', 'asha@lab.in', 'code', 22),
  (2, 'base-chat', 'base', 'Ravi', 'ravi@lab.in', 'maths', 52),
  (3, 'base-code', 'base', 'Asha', 'asha.k@lab.in', NULL, NULL),
  (4, 'tiny-chat', 'tiny', 'Ravi', 'ravi@lab.in', 'maths', 38),
  (4, 'tiny-chat', 'tiny', 'Ravi', 'ravi@lab.in', 'code', 0);

CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
CREATE TABLE models (
  name TEXT PRIMARY KEY,
  family TEXT NOT NULL
);
CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT NOT NULL REFERENCES models (name),
  owner_id INTEGER NOT NULL REFERENCES people (id)
);
CREATE TABLE scores (
  run_id INTEGER NOT NULL REFERENCES runs (id) ON DELETE CASCADE,
  test TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  PRIMARY KEY (run_id, test)
);

INSERT INTO people (id, name, email)
SELECT ROW_NUMBER() OVER (ORDER BY email), name, email
FROM (SELECT DISTINCT owner AS name, email FROM log) AS owners;

INSERT INTO models (name, family)
SELECT DISTINCT model, family FROM log;

INSERT INTO runs (id, model, owner_id)
SELECT DISTINCT log.run, log.model, people.id
FROM log JOIN people ON people.email = log.email;

INSERT INTO scores (run_id, test, score)
SELECT run, test, score FROM log
WHERE test IS NOT NULL;
`,
    },
    {
      id: "board",
      title: "What each person has used",
      prompt: [
        "Write one query that gives a row for every person, those without a run among them, with the columns `name`, `runs`, `finished`, `hours`, `gb` and `maths`:",
        "`runs` is how many runs they own, and `finished` how many of those have the status `done`. `hours` is the total of their runs' hours, and `gb` of the sizes of their runs' checkpoints. Each of these is 0 when there is nothing to count. `maths` is the best score any of their runs has in the test `maths`, or `NULL` if there is none.",
        "The person with the most `gb` comes first, and those with equal `gb` go by name. Two people may have the same name and are still two. A run without an owner belongs to nobody.",
        "The query that is there loses people and counts the same thing more than once. Its totals look quite plausible.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "board.sql",
        starterCode: `CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER REFERENCES people (id),
  status TEXT,
  hours INTEGER
);
CREATE TABLE checkpoints (
  id INTEGER PRIMARY KEY,
  run_id INTEGER REFERENCES runs (id),
  size_gb INTEGER
);
CREATE TABLE scores (
  run_id INTEGER REFERENCES runs (id),
  test TEXT,
  score INTEGER,
  PRIMARY KEY (run_id, test)
);
INSERT INTO people (id, name) VALUES
  (1, 'Asha'), (2, 'Ravi'), (3, 'Meera'), (4, 'Kabir');
INSERT INTO runs (id, owner_id, status, hours) VALUES
  (1, 1, 'done', 10),
  (2, 1, 'done', 10),
  (3, 1, 'failed', NULL),
  (4, 2, 'done', 40),
  (5, 3, 'running', NULL),
  (6, NULL, 'done', 5);
INSERT INTO checkpoints (id, run_id, size_gb) VALUES
  (1, 1, 2), (2, 1, 2), (3, 2, 2), (4, 4, 8), (5, 4, 8), (6, 6, 1);
INSERT INTO scores (run_id, test, score) VALUES
  (1, 'maths', 31), (1, 'code', 60), (1, 'law', 20),
  (2, 'maths', 38), (2, 'code', 30),
  (4, 'code', 70), (6, 'maths', 99);

SELECT p.name, COUNT(*) AS runs, COUNT(*) AS finished,
  SUM(r.hours) AS hours, SUM(c.size_gb) AS gb, MAX(s.score) AS maths
FROM people AS p
JOIN runs AS r ON r.owner_id = p.id
JOIN checkpoints AS c ON c.run_id = r.id
JOIN scores AS s ON s.run_id = r.id
GROUP BY p.name
ORDER BY gb DESC;
`,
        tests: `def test_the_board():
    expect_rows(
        rows(),
        [
            ("Ravi", 1, 1, 40, 16, None),
            ("Asha", 3, 2, 20, 6, 38),
            ("Kabir", 0, 0, 0, 0, None),
            ("Meera", 1, 0, 0, 0, None),
        ],
        ordered=True,
    )


def test_the_columns():
    expect_equal(columns(), ["name", "runs", "finished", "hours", "gb", "maths"])


def test_no_total_grows_with_another_table():
    ran = run_on(
        people=[(1, "Zoya")],
        runs=[(1, 1, "done", 7), (2, 1, "done", 7)],
        checkpoints=[(1, 1, 3), (2, 1, 3), (3, 1, 3), (4, 2, 3)],
        scores=[(1, "maths", 9), (1, "code", 80), (1, "law", 70), (2, "law", 99)],
    )
    expect_rows(ran, [("Zoya", 2, 2, 14, 12, 9)])


def test_two_of_one_name_are_two_people():
    ran = run_on(
        people=[(1, "Asha"), (2, "Asha")],
        runs=[(1, 1, "done", 3), (2, 2, "failed", 4), (3, 2, None, None)],
        checkpoints=[(1, 1, 5), (2, 2, 6)],
        scores=[(2, "maths", 0)],
    )
    expect_rows(ran, [("Asha", 2, 0, 4, 6, 0), ("Asha", 1, 1, 3, 5, None)], ordered=True)


def test_nothing_has_run():
    ran = run_on(people=[(1, "Bina"), (2, "Anil")], runs=[], checkpoints=[], scores=[])
    expect_rows(ran, [("Anil", 0, 0, 0, 0, None), ("Bina", 0, 0, 0, 0, None)], ordered=True)
`,
        concepts: [
          "sql.select",
          "sql.null",
          "sql.inner-joins",
          "sql.outer-joins",
          "sql.group-by",
          "sql.fan-out",
          "sql.ctes",
        ],
      },
      solution: `CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER REFERENCES people (id),
  status TEXT,
  hours INTEGER
);
CREATE TABLE checkpoints (
  id INTEGER PRIMARY KEY,
  run_id INTEGER REFERENCES runs (id),
  size_gb INTEGER
);
CREATE TABLE scores (
  run_id INTEGER REFERENCES runs (id),
  test TEXT,
  score INTEGER,
  PRIMARY KEY (run_id, test)
);
INSERT INTO people (id, name) VALUES
  (1, 'Asha'), (2, 'Ravi'), (3, 'Meera'), (4, 'Kabir');
INSERT INTO runs (id, owner_id, status, hours) VALUES
  (1, 1, 'done', 10),
  (2, 1, 'done', 10),
  (3, 1, 'failed', NULL),
  (4, 2, 'done', 40),
  (5, 3, 'running', NULL),
  (6, NULL, 'done', 5);
INSERT INTO checkpoints (id, run_id, size_gb) VALUES
  (1, 1, 2), (2, 1, 2), (3, 2, 2), (4, 4, 8), (5, 4, 8), (6, 6, 1);
INSERT INTO scores (run_id, test, score) VALUES
  (1, 'maths', 31), (1, 'code', 60), (1, 'law', 20),
  (2, 'maths', 38), (2, 'code', 30),
  (4, 'code', 70), (6, 'maths', 99);

WITH work AS (
  SELECT owner_id, COUNT(*) AS runs, COUNT(*) FILTER (WHERE status = 'done') AS finished, SUM(hours) AS hours
  FROM runs GROUP BY owner_id
),
stored AS (
  SELECT r.owner_id, SUM(c.size_gb) AS gb
  FROM runs AS r JOIN checkpoints AS c ON c.run_id = r.id
  GROUP BY r.owner_id
),
marks AS (
  SELECT r.owner_id, MAX(s.score) AS maths
  FROM runs AS r JOIN scores AS s ON s.run_id = r.id
  WHERE s.test = 'maths'
  GROUP BY r.owner_id
)
SELECT p.name,
  COALESCE(work.runs, 0) AS runs,
  COALESCE(work.finished, 0) AS finished,
  COALESCE(work.hours, 0) AS hours,
  COALESCE(stored.gb, 0) AS gb,
  marks.maths
FROM people AS p
LEFT JOIN work ON work.owner_id = p.id
LEFT JOIN stored ON stored.owner_id = p.id
LEFT JOIN marks ON marks.owner_id = p.id
ORDER BY gb DESC, p.name;
`,
    },
    {
      id: "progress",
      title: "How each model came on",
      prompt: [
        "`runs` has a score for each run, or `NULL` while it has none. For every model with at least three scored runs, list those runs in the order of their day, and of their id within a day. Runs without a score count for nothing here.",
        "The columns are `model`; `n`, 1 for the model's first run, 2 for its second and so on; `id`; `score`; `change`, how much higher the score is than that of the run before, `NULL` for the first; `best`, the best score up to and including this run; and `place`, the run's place among all the model's runs by score, 1 for the highest, where equal scores share a place and the next place is passed over.",
        "Sort by `model` and then by `n`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "progress.sql",
        starterCode: `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT,
  day INTEGER,
  score INTEGER
);
INSERT INTO runs (id, model, day, score) VALUES
  (1, 'base', 1, 40),
  (2, 'tiny', 1, 21),
  (3, 'base', 3, 38),
  (4, 'base', 3, 47),
  (5, 'tiny', 4, NULL),
  (6, 'base', 6, 47),
  (7, 'tiny', 5, 25),
  (8, 'large', 6, 60),
  (9, 'large', 2, 55),
  (10, 'large', 9, 58);

SELECT model, id, score
FROM runs
WHERE COUNT(*) >= 3
ORDER BY model, day;
`,
        tests: `def test_the_progress():
    expect_rows(
        rows(),
        [
            ("base", 1, 1, 40, None, 40, 3),
            ("base", 2, 3, 38, -2, 40, 4),
            ("base", 3, 4, 47, 9, 47, 1),
            ("base", 4, 6, 47, 0, 47, 1),
            ("large", 1, 9, 55, None, 55, 3),
            ("large", 2, 8, 60, 5, 60, 1),
            ("large", 3, 10, 58, -2, 60, 2),
        ],
        ordered=True,
    )


def test_the_columns():
    expect_equal(columns(), ["model", "n", "id", "score", "change", "best", "place"])


def test_unfinished_runs_count_for_nothing():
    ran = run_on(runs=[(1, "a", 1, None), (2, "a", 2, 5), (3, "a", 3, None), (4, "a", 4, 7), (5, "a", 5, 6)])
    expect_rows(
        ran, [("a", 1, 2, 5, None, 5, 3), ("a", 2, 4, 7, 2, 7, 1), ("a", 3, 5, 6, -1, 7, 2)], ordered=True
    )


def test_runs_of_one_day_go_by_id():
    ran = run_on(runs=[(9, "a", 1, 30), (4, "a", 1, 10), (6, "a", 1, 20), (1, "b", 1, 99), (2, "b", 1, 99)])
    expect_rows(
        ran, [("a", 1, 4, 10, None, 10, 3), ("a", 2, 6, 20, 10, 20, 2), ("a", 3, 9, 30, 10, 30, 1)], ordered=True
    )


def test_no_model_has_three():
    expect_rows(run_on(runs=[(1, "a", 1, 3), (2, "a", 2, 3), (3, "a", 3, None)]), [])
`,
        concepts: ["sql.having", "sql.subqueries", "sql.window-functions", "sql.window-frames"],
      },
      solution: `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT,
  day INTEGER,
  score INTEGER
);
INSERT INTO runs (id, model, day, score) VALUES
  (1, 'base', 1, 40),
  (2, 'tiny', 1, 21),
  (3, 'base', 3, 38),
  (4, 'base', 3, 47),
  (5, 'tiny', 4, NULL),
  (6, 'base', 6, 47),
  (7, 'tiny', 5, 25),
  (8, 'large', 6, 60),
  (9, 'large', 2, 55),
  (10, 'large', 9, 58);

WITH finished AS (
  SELECT id, model, day, score FROM runs
  WHERE score IS NOT NULL
),
enough AS (
  SELECT model FROM finished
  GROUP BY model
  HAVING COUNT(*) >= 3
)
SELECT model,
  ROW_NUMBER() OVER (PARTITION BY model ORDER BY day, id) AS n,
  id,
  score,
  score - LAG(score) OVER (PARTITION BY model ORDER BY day, id) AS change,
  MAX(score) OVER (PARTITION BY model ORDER BY day, id) AS best,
  RANK() OVER (PARTITION BY model ORDER BY score DESC) AS place
FROM finished
WHERE model IN (SELECT model FROM enough)
ORDER BY model, n;
`,
    },
    {
      id: "family",
      title: "Whole families",
      prompt: [
        "A model may be made from another, its parent, and has a cost of its own in `gpu_hours`. A model with no parent is the root of a family: itself and everything made from it, to any depth.",
        "Write one query that gives a row for every model, with `root`, the name of its family's root; `name`; `depth`, 0 for the root, 1 for what was made from it, and so on; `made`, how many models were made from this one, however far down; and `hours`, the GPU hours of this model and of all those together.",
        "Leave out the whole family of any model that is in `withdrawn`. That table has a row for a model that was never entered, with `NULL` for its id. It should put nobody out.",
        "Sort by `root`, `depth` and `name`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "family.sql",
        starterCode: `CREATE TABLE models (
  id INTEGER PRIMARY KEY,
  parent_id INTEGER REFERENCES models (id),
  name TEXT,
  gpu_hours INTEGER
);
CREATE TABLE withdrawn (model_id INTEGER REFERENCES models (id), reason TEXT);
INSERT INTO models (id, parent_id, name, gpu_hours) VALUES
  (1, NULL, 'base', 900),
  (2, 1, 'chat', 50),
  (3, 1, 'code', 80),
  (4, 2, 'chat-v2', 20),
  (5, 4, 'chat-safe', 5),
  (6, NULL, 'old', 300),
  (7, 6, 'old-chat', 30),
  (8, NULL, 'tiny', 10);
INSERT INTO withdrawn (model_id, reason) VALUES
  (7, 'copied its test set'),
  (NULL, 'a model that was never entered');

SELECT name AS root, name, 0 AS depth, 0 AS made, gpu_hours AS hours
FROM models
WHERE parent_id IS NULL
  AND id NOT IN (SELECT model_id FROM withdrawn);
`,
        tests: `def test_the_families():
    expect_rows(
        rows(),
        [
            ("base", "base", 0, 4, 1055),
            ("base", "chat", 1, 2, 75),
            ("base", "code", 1, 0, 80),
            ("base", "chat-v2", 2, 1, 25),
            ("base", "chat-safe", 3, 0, 5),
            ("tiny", "tiny", 0, 0, 10),
        ],
        ordered=True,
    )


def test_the_columns():
    expect_equal(columns(), ["root", "name", "depth", "made", "hours"])


def test_nothing_withdrawn():
    ran = run_on(models=[(1, None, "a", 5), (2, 1, "b", 6), (3, 1, "c", 7), (4, 3, "d", 8)], withdrawn=[])
    expect_rows(
        ran, [("a", "a", 0, 3, 26), ("a", "b", 1, 0, 6), ("a", "c", 1, 1, 15), ("a", "d", 2, 0, 8)], ordered=True
    )


def test_one_deep_down_takes_its_whole_family_out():
    ran = run_on(
        models=[(1, None, "a", 1), (2, 1, "b", 1), (3, 2, "c", 1), (4, None, "z", 1), (5, 4, "y", 1)],
        withdrawn=[(3, "unsafe"), (3, "unsafe again")],
    )
    expect_rows(ran, [("z", "z", 0, 1, 2), ("z", "y", 1, 0, 1)], ordered=True)


def test_a_long_line():
    ran = run_on(models=[(1, None, "m1", 1)] + [(n, n - 1, f"m{n}", 1) for n in range(2, 13)], withdrawn=[(None, "?")])
    expect_rows(ran, [("m1", f"m{n + 1}", n, 11 - n, 12 - n) for n in range(12)], ordered=True)
`,
        concepts: ["sql.ctes", "sql.subqueries", "sql.inner-joins", "sql.null", "sql.group-by"],
      },
      solution: `CREATE TABLE models (
  id INTEGER PRIMARY KEY,
  parent_id INTEGER REFERENCES models (id),
  name TEXT,
  gpu_hours INTEGER
);
CREATE TABLE withdrawn (model_id INTEGER REFERENCES models (id), reason TEXT);
INSERT INTO models (id, parent_id, name, gpu_hours) VALUES
  (1, NULL, 'base', 900),
  (2, 1, 'chat', 50),
  (3, 1, 'code', 80),
  (4, 2, 'chat-v2', 20),
  (5, 4, 'chat-safe', 5),
  (6, NULL, 'old', 300),
  (7, 6, 'old-chat', 30),
  (8, NULL, 'tiny', 10);
INSERT INTO withdrawn (model_id, reason) VALUES
  (7, 'copied its test set'),
  (NULL, 'a model that was never entered');

WITH RECURSIVE below (top, id, steps) AS (
  SELECT id, id, 0 FROM models
  UNION ALL
  SELECT b.top, m.id, b.steps + 1
  FROM below AS b JOIN models AS m ON m.parent_id = b.id
),
totals AS (
  SELECT b.top, COUNT(*) - 1 AS made, SUM(m.gpu_hours) AS hours
  FROM below AS b JOIN models AS m ON m.id = b.id
  GROUP BY b.top
)
SELECT r.name AS root, m.name, b.steps AS depth, t.made, t.hours
FROM below AS b
JOIN models AS r ON r.id = b.top AND r.parent_id IS NULL
JOIN models AS m ON m.id = b.id
JOIN totals AS t ON t.top = m.id
WHERE NOT EXISTS (
  SELECT 1 FROM below AS other JOIN withdrawn AS w ON w.model_id = other.id
  WHERE other.top = r.id
)
ORDER BY root, depth, m.name;
`,
    },
    {
      id: "plans",
      title: "Fewer pages, the same rows",
      prompt: [
        "Four queries run all day on `requests`, which grows by a million rows a week. The script shows three of them as comments, A, B and C. The fourth, D, is its last statement.",
        "Change the indexes so that A finds one user's rows by an index and needs no sort; B is searched by the user and the day together; and C is answered from an index alone, without opening the table. Every write pays for every index, so `requests` may have three at most, besides its key, and none that is only the beginning of another. You may drop the one that is there.",
        "Write D again so that it gives the same rows and reads neither table from end to end: each must be searched, by its key or by an index.",
        "`EXPLAIN QUERY PLAN` before a query shows its steps. Take it away again before you submit, since D must be the last statement.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "plans.sql",
        starterCode: `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE requests (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users (id),
  model TEXT,
  day INTEGER,
  tokens INTEGER,
  reply TEXT
);
INSERT INTO users (id, name) VALUES
  (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO requests (id, user_id, model, day, tokens, reply) VALUES
  (1, 1, 'tiny', 38, 120, 'yes'),
  (2, 2, 'base', 39, 900, 'no'),
  (3, 1, 'base', 39, 450, 'perhaps'),
  (4, 3, 'tiny', 39, 60, 'yes'),
  (5, 1, 'tiny', 40, 80, 'no'),
  (6, 2, 'base', 41, 700, 'yes');
CREATE INDEX requests_user ON requests (user_id);

-- Query A, one user's latest:
--   SELECT id, day, reply FROM requests
--   WHERE user_id = 1 ORDER BY day DESC LIMIT 20;
-- Query B, one user's from a day on:
--   SELECT id, reply FROM requests WHERE user_id = 1 AND day >= 39;
-- Query C, what a model did on a day, all from the index:
--   SELECT COUNT(*), SUM(tokens) FROM requests
--   WHERE model = 'base' AND day = 39;

CREATE INDEX requests_day ON requests (day);

-- Query D: who asked on day 39?
SELECT u.name, r.id
FROM requests AS r JOIN users AS u ON u.id + 0 = r.user_id
WHERE r.day + 1 = 40
ORDER BY r.id;
`,
        tests: `A = "SELECT id, day, reply FROM requests WHERE user_id = 1 ORDER BY day DESC LIMIT 20"
B = "SELECT id, reply FROM requests WHERE user_id = 1 AND day >= 39"
C = "SELECT COUNT(*), SUM(tokens) FROM requests WHERE model = 'base' AND day = 39"


def test_a_is_searched_and_never_sorted():
    steps = plan(A)
    expect_equal(len(steps), 1, "Steps of query A, where a sort would be one more")
    expect_equal(steps[0].startswith("SEARCH"), True, f"Query A searches an index: {steps[0]}")


def test_b_is_searched_by_both_columns():
    expect_equal("(user_id=? AND day>?)" in plan(B)[0], True, f"Query B is searched by the user and the day: {plan(B)[0]}")


def test_c_never_opens_the_table():
    step = plan(C)[0]
    expect_equal("COVERING INDEX" in step and "(model=? AND day=?)" in step, True, f"Query C is searched in a covering index: {step}")


def test_d_scans_no_table():
    expect_equal([step for step in plan() if step.startswith("SCAN")], [], "Tables that query D reads from end to end")
    expect_equal(sum(step.startswith("SEARCH") for step in plan()), 2, "Tables that query D searches")


def test_d_gives_the_same_rows():
    expect_rows(rows(), [("Ravi", 2), ("Asha", 3), ("Meera", 4)], ordered=True)
    ran = run_on(
        users=[(5, "Omar"), (6, "Bina")],
        requests=[(8, 6, "tiny", 39, 1, "a"), (3, 5, "base", 40, 1, "b"), (2, 6, "base", 39, 1, "c"), (9, 5, "x", None, 1, "d")],
    )
    expect_rows(ran, [("Bina", 2), ("Bina", 8)], ordered=True)


def test_every_write_pays_for_three_indexes_at_most():
    names = [name for (name,) in query("SELECT name FROM sqlite_schema WHERE type = 'index' AND tbl_name = 'requests'")]
    expect_equal(len(names) <= 3, True, f"Three indexes on requests at most: {names}")
    firsts = [tuple(row[0] for row in query(f"SELECT name FROM pragma_index_info('{name}') ORDER BY seqno")) for name in names]
    needless = [short for short in firsts for long in firsts if short != long and long[: len(short)] == short]
    expect_equal(needless, [], "Indexes that begin another")
`,
        concepts: ["sql.indexes", "sql.composite-indexes", "sql.explain", "sql.join-algorithms"],
      },
      solution: `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE requests (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users (id),
  model TEXT,
  day INTEGER,
  tokens INTEGER,
  reply TEXT
);
INSERT INTO users (id, name) VALUES
  (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO requests (id, user_id, model, day, tokens, reply) VALUES
  (1, 1, 'tiny', 38, 120, 'yes'),
  (2, 2, 'base', 39, 900, 'no'),
  (3, 1, 'base', 39, 450, 'perhaps'),
  (4, 3, 'tiny', 39, 60, 'yes'),
  (5, 1, 'tiny', 40, 80, 'no'),
  (6, 2, 'base', 41, 700, 'yes');
CREATE INDEX requests_user ON requests (user_id);

-- Query A, one user's latest:
--   SELECT id, day, reply FROM requests
--   WHERE user_id = 1 ORDER BY day DESC LIMIT 20;
-- Query B, one user's from a day on:
--   SELECT id, reply FROM requests WHERE user_id = 1 AND day >= 39;
-- Query C, what a model did on a day, all from the index:
--   SELECT COUNT(*), SUM(tokens) FROM requests
--   WHERE model = 'base' AND day = 39;

DROP INDEX requests_user;
CREATE INDEX requests_user_day ON requests (user_id, day);
CREATE INDEX requests_model_day ON requests (model, day, tokens);
CREATE INDEX requests_day ON requests (day);

-- Query D: who asked on day 39?
SELECT u.name, r.id
FROM requests AS r JOIN users AS u ON u.id = r.user_id
WHERE r.day = 39
ORDER BY r.id;
`,
    },
    {
      id: "queue",
      title: "A queue that many workers share",
      prompt: [
        "The last part is in Python, with `sqlite3`: a queue of jobs in a table, which many workers take from at once. `db` is an open connection, and the tables `workers (id, name)` and `jobs (id, key, task, priority, status, worker_id, result)` are there, except where a migration makes its own. A job's `status` is `waiting`, `running` or `done`. What each function changes must be committed when it returns. No value may be glued into SQL.",
        "`migrate(db, migrations)`: `migrations` is a list of `(name, statements)`, in the order they must run. Run those that this database has not had, each with all its statements and its record in one transaction, and return the names of those that ran. Keep the record in a table of your own, `migrations`. If one fails, nothing of it stays, none after it runs, and its error goes on to the caller.",
        "`transact(db, work, tries=3)` calls `work(db)` inside a transaction, commits, and returns what it returned. When it raises `Conflict`, as a database does that could not serialise two transactions, roll back and run the whole of `work` again, `tries` times in all, and then let the last `Conflict` through. Any other error rolls back and goes on at once.",
        "`add_jobs(db, jobs)` takes a list of `(key, task, priority)`, perhaps thousands, and adds those whose key is not there yet, in one transaction and with one `INSERT` for every hundred at most. It returns how many were added.",
        "`claim(db, worker)` gives the worker with that id the waiting job with the highest `priority`, and of those the one with the least `id`: it becomes `running`, and `(id, task)` is returned, or `None` when nothing waits. Two workers must never get the same job, so read and write in one statement.",
        "`finish(db, job, worker, result)` marks the job `done` with its result, only if it is running and is that worker's, and returns whether it did.",
        '`listed(db, status, order="id", most=50)` gives up to `most` jobs of that status, as `(id, task, worker\'s name or None)`, in one query. `order` may be `"id"`; `"priority"`, the highest first; or `"task"`; with equal ones by id. For anything else raise a `ValueError`.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "queue.py",
        starterCode: `import sqlite3


class Conflict(Exception):
    """The database could not serialise a transaction."""


def migrate(db, migrations):
    for name, statements in migrations:
        for sql in statements:
            db.execute(sql)
    return [name for name, _ in migrations]


def transact(db, work, tries=3):
    return work(db)


def add_jobs(db, jobs):
    for key, task, priority in jobs:
        db.execute(f"INSERT INTO jobs (key, task, priority) VALUES ('{key}', '{task}', {priority})")
    return len(jobs)


def claim(db, worker):
    row = db.execute("SELECT id, task FROM jobs WHERE status = 'waiting' ORDER BY priority DESC, id").fetchone()
    db.execute("UPDATE jobs SET status = 'running', worker_id = ? WHERE id = ?", (worker, row[0]))
    return row


def finish(db, job, worker, result):
    db.execute("UPDATE jobs SET status = 'done', result = ? WHERE id = ?", (result, job))
    return True


def listed(db, status, order="id", most=50):
    rows = []
    for job, task, worker in db.execute(
        f"SELECT id, task, worker_id FROM jobs WHERE status = '{status}' ORDER BY {order} LIMIT {most}"
    ).fetchall():
        name = db.execute("SELECT name FROM workers WHERE id = ?", (worker,)).fetchone()
        rows.append((job, task, name))
    return rows
`,
        tests: `import sqlite3

TABLES = """
CREATE TABLE workers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE jobs (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  task TEXT NOT NULL,
  priority INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting',
  worker_id INTEGER REFERENCES workers (id),
  result TEXT
);
INSERT INTO workers (id, name) VALUES (1, 'crow'), (2, 'myna');
"""


def fresh(*jobs):
    db = sqlite3.connect(":memory:")
    db.executescript(TABLES)
    db.executemany("INSERT INTO jobs (key, task, priority) VALUES (?, ?, ?)", jobs)
    db.commit()
    return db


def sent_by(db, call):
    sent = []
    db.set_trace_callback(lambda sql: sent.append(sql.split()[0].upper()))
    gave = call()
    db.set_trace_callback(None)
    return gave, sent


def tables(db):
    return {name for (name,) in db.execute("SELECT name FROM sqlite_schema WHERE type = 'table'")}


STEPS = [
    ("b-runs", ["CREATE TABLE runs (id INTEGER PRIMARY KEY, name TEXT)", "INSERT INTO runs (name) VALUES ('one')"]),
    ("a-lang", ["ALTER TABLE runs ADD COLUMN lang TEXT NOT NULL DEFAULT 'en'"]),
]


def test_migrate_runs_each_once_in_the_order_given():
    db = sqlite3.connect(":memory:")
    expect_equal(migrate(db, STEPS[:1]), ["b-runs"])
    expect_equal(migrate(db, STEPS), ["a-lang"])
    expect_equal(migrate(db, STEPS), [])
    expect_equal(db.execute("SELECT name, lang FROM runs").fetchall(), [("one", "en")])


def test_migrate_keeps_nothing_of_one_that_fails():
    db = sqlite3.connect(":memory:")
    bad = ("c-bad", ["CREATE TABLE half (id INTEGER)", "INSERT INTO nowhere (id) VALUES (1)"])
    with expect_raises(sqlite3.OperationalError):
        migrate(db, STEPS + [bad, ("d-late", ["CREATE TABLE late (id INTEGER)"])])
    expect_equal("runs" in tables(db), True)
    expect_equal(tables(db) & {"half", "late"}, set())
    mended = ("c-bad", ["CREATE TABLE half (id INTEGER)"])
    expect_equal(migrate(db, STEPS + [mended]), ["c-bad"])


def test_transact_commits_and_gives_what_the_work_gave():
    db = fresh()
    expect_equal(transact(db, lambda db: db.execute("INSERT INTO workers (name) VALUES ('kite')").rowcount), 1)
    db.rollback()
    expect_equal(db.execute("SELECT COUNT(*) FROM workers").fetchone()[0], 3)


def test_transact_tries_the_whole_work_again():
    db, seen = fresh(), []

    def work(db):
        db.execute("INSERT INTO workers (name) VALUES ('kite')")
        seen.append(db.execute("SELECT COUNT(*) FROM workers").fetchone()[0])
        if len(seen) < 3:
            raise Conflict("could not serialize access")
        return "done"

    expect_equal(transact(db, work), "done")
    expect_equal(seen, [3, 3, 3], "Workers seen on each try")
    expect_equal(db.execute("SELECT COUNT(*) FROM workers").fetchone()[0], 3)


def test_transact_gives_up_after_its_tries():
    db, tried = fresh(), []

    def work(db):
        tried.append(1)
        db.execute("DELETE FROM workers")
        raise Conflict("could not serialize access")

    with expect_raises(Conflict):
        transact(db, work, tries=4)
    expect_equal(len(tried), 4)
    expect_equal((db.in_transaction, db.execute("SELECT COUNT(*) FROM workers").fetchone()[0]), (False, 2))


def test_transact_lets_any_other_error_through_at_once():
    db, tried = fresh(), []

    def work(db):
        tried.append(1)
        db.execute("DELETE FROM workers")
        raise KeyError("lost")

    with expect_raises(KeyError):
        transact(db, work)
    expect_equal((len(tried), db.execute("SELECT COUNT(*) FROM workers").fetchone()[0]), (1, 2))


def test_add_jobs_passes_over_keys_that_are_there():
    db = fresh(("k1", "embed", 1))
    expect_equal(add_jobs(db, [("k1", "other", 9), ("k2", "it's 'odd'", 2), ("k3", "index", 0)]), 2)
    db.rollback()
    expect_equal(
        db.execute("SELECT key, task, priority FROM jobs ORDER BY key").fetchall(),
        [("k1", "embed", 1), ("k2", "it's 'odd'", 2), ("k3", "index", 0)],
    )
    expect_equal(add_jobs(db, []), 0)


def test_add_jobs_sends_a_hundred_at_a_time():
    db = fresh(("k7", "old", 1))
    added, sent = sent_by(db, lambda: add_jobs(db, [(f"k{n}", "t", n) for n in range(250)]))
    expect_equal((added, db.execute("SELECT COUNT(*) FROM jobs").fetchone()[0]), (249, 250))
    expect_equal(sent.count("INSERT"), 3, "INSERT statements for 250 jobs")
    expect_equal(sent.count("COMMIT"), 1, "Transactions")


def test_claim_takes_the_most_urgent_and_the_oldest():
    db = fresh(("a", "slow", 1), ("b", "first", 5), ("c", "second", 5))
    expect_equal([claim(db, 1), claim(db, 2), claim(db, 1), claim(db, 1)], [(2, "first"), (3, "second"), (1, "slow"), None])
    db.rollback()
    expect_equal(
        db.execute("SELECT id, status, worker_id FROM jobs ORDER BY id").fetchall(),
        [(1, "running", 1), (2, "running", 1), (3, "running", 2)],
    )


def test_claim_reads_and_writes_in_one_statement():
    db = fresh(("a", "slow", 1))
    _, sent = sent_by(db, lambda: claim(db, 1))
    expect_equal([word for word in sent if word not in ("BEGIN", "COMMIT")], ["UPDATE"], "Statements that a claim sends")


def test_finish_only_what_is_yours_and_only_once():
    db = fresh(("a", "slow", 1), ("b", "fast", 2))
    claim(db, 1)
    expect_equal(finish(db, 2, 2, "not mine"), False)
    expect_equal(finish(db, 1, 1, "never claimed"), False)
    expect_equal(finish(db, 2, 1, "it's done"), True)
    expect_equal(finish(db, 2, 1, "again"), False)
    db.rollback()
    expect_equal(
        db.execute("SELECT status, result FROM jobs ORDER BY id").fetchall(), [("waiting", None), ("done", "it's done")]
    )


def test_listed_in_one_query_with_each_worker():
    db = fresh(("a", "slow", 1), ("b", "fast", 2), ("c", "odd", 3))
    claim(db, 2)
    claim(db, 1)
    rows, sent = sent_by(db, lambda: listed(db, "running"))
    expect_equal([tuple(row) for row in rows], [(2, "fast", "crow"), (3, "odd", "myna")])
    expect_equal(sent, ["SELECT"], "Queries sent")
    expect_equal([tuple(row) for row in listed(db, "waiting")], [(1, "slow", None)])


def test_listed_in_each_order_and_no_other():
    db = fresh(("a", "slow", 1), ("b", "fast", 2), ("c", "fast", 2))
    expect_equal([row[0] for row in listed(db, "waiting", "priority")], [2, 3, 1])
    expect_equal([row[0] for row in listed(db, "waiting", "task", 2)], [2, 3])
    for order in ["key", "id DESC", "id; DROP TABLE jobs", ""]:
        with expect_raises(ValueError):
            listed(db, "waiting", order)


def test_text_is_never_run():
    db = fresh(("a", "slow", 1))
    expect_equal(list(listed(db, "x' OR 1 = 1 --")), [])
    expect_equal(add_jobs(db, [("b'); DROP TABLE jobs; --", "t", 1)]), 1)
    expect_equal("jobs" in tables(db), True)
`,
        concepts: [
          "sql.drivers",
          "sql.round-trips",
          "sql.migrations",
          "sql.transactions",
          "sql.isolation",
          "sql.row-locks",
        ],
      },
      solution: `import sqlite3

BATCH = 100
ORDERS = {"id": "j.id", "priority": "j.priority DESC, j.id", "task": "j.task, j.id"}


class Conflict(Exception):
    """The database could not serialise a transaction."""


def migrate(db, migrations):
    db.execute("CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)")
    known = {name for (name,) in db.execute("SELECT name FROM migrations")}
    ran = []
    for name, statements in migrations:
        if name in known:
            continue
        with db:
            db.execute("BEGIN")
            for sql in statements:
                db.execute(sql)
            db.execute("INSERT INTO migrations (name) VALUES (?)", (name,))
        ran.append(name)
    return ran


def transact(db, work, tries=3):
    for left in reversed(range(tries)):
        try:
            with db:
                db.execute("BEGIN")
                return work(db)
        except Conflict:
            if left == 0:
                raise


def add_jobs(db, jobs):
    added = 0
    with db:
        for at in range(0, len(jobs), BATCH):
            batch = jobs[at : at + BATCH]
            places = ", ".join("(?, ?, ?)" for _ in batch)
            values = [value for job in batch for value in job]
            added += db.execute(
                f"INSERT INTO jobs (key, task, priority) VALUES {places} ON CONFLICT (key) DO NOTHING", values
            ).rowcount
    return added


def claim(db, worker):
    with db:
        return db.execute(
            """
            UPDATE jobs SET status = 'running', worker_id = ?
            WHERE id = (SELECT id FROM jobs WHERE status = 'waiting' ORDER BY priority DESC, id LIMIT 1)
            RETURNING id, task
            """,
            (worker,),
        ).fetchone()


def finish(db, job, worker, result):
    with db:
        changed = db.execute(
            "UPDATE jobs SET status = 'done', result = ? WHERE id = ? AND worker_id = ? AND status = 'running'",
            (result, job, worker),
        ).rowcount
    return changed == 1


def listed(db, status, order="id", most=50):
    if order not in ORDERS:
        raise ValueError(f"cannot sort by {order!r}")
    return db.execute(
        f"""
        SELECT j.id, j.task, w.name
        FROM jobs AS j LEFT JOIN workers AS w ON w.id = j.worker_id
        WHERE j.status = ? ORDER BY {ORDERS[order]} LIMIT ?
        """,
        (status, most),
    ).fetchall()
`,
    },
  ],
};
