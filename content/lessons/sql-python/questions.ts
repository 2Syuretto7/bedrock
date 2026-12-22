import "server-only";
import { amount, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";
import { table, writesSql } from "@/content/sql";

const USE = { concept: "sql.drivers", slot: "dr-use" };
const GLUE = { concept: "sql.drivers", slot: "dr-glue" };
const COUNT = { concept: "sql.round-trips", slot: "rt-count" };
const POOL = { concept: "sql.round-trips", slot: "rt-pool" };
const ORDER = { concept: "sql.migrations", slot: "mg-order" };
const CHANGE = { concept: "sql.migrations", slot: "mg-change" };

const NOTES = `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT)")
db.executemany("INSERT INTO notes (body) VALUES (?)", [
    ("tea",), ("rice",), ("salt",),
])
db.commit()
`;

/** What the tests of a function that is given a database start with. */
const PEOPLE = `import sqlite3


def people(*rows):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT, city TEXT)")
    db.executemany("INSERT INTO people (id, name, city) VALUES (?, ?, ?)", rows)
    db.commit()
    return db
`;

/** The questions written for SQL from Python, each served as written. */
export const questions = [
  // Drivers.
  amount(
    { ...GLUE, id: "dr-delete-all", seconds: 60 },
    "A user may delete one note, and sends its id as text. How many notes are left?",
    0,
    [2, 3, 1],
    {
      code: `${NOTES}
note_id = "2 OR 1 = 1"
db.execute(f"DELETE FROM notes WHERE id = {note_id}")

left = db.execute("SELECT COUNT(*) FROM notes").fetchone()[0]
print(left)
`,
      run: { value: "left" },
      explanation:
        "None. The database is sent `WHERE id = 2 OR 1 = 1`, which is true of every row. No quote was needed, since a number has none around it. As a parameter it would be a text that is no id, and nothing would be deleted.",
      hints: ["Write out the SQL that is sent.", "For which rows is 1 = 1 true?"],
    },
  ),
  term(
    { ...USE, id: "dr-comma", seconds: 50 },
    "Which error does this program stop with?",
    "ProgrammingError",
    ["OperationalError", "IntegrityError", "TypeError"],
    {
      code: `${NOTES}
word = "salt"
row = db.execute("SELECT id FROM notes WHERE body = ?", (word)).fetchone()
print(row)
`,
      run: "error",
      accept: ["sqlite3.ProgrammingError"],
      explanation:
        "`(word)` is only `word`, a text of four letters, and the driver takes it for four values where the query has one mark. It is the program that is wrong, not the database, so it is a ProgrammingError. `(word,)` is the tuple.",
      hints: [
        "What is (word), without a comma?",
        "How many values does the driver count, and how many marks are there?",
      ],
    },
  ),
  term(
    { ...GLUE, id: "dr-not-a-value", seconds: 40 },
    "Which of these can never be given to a query as a parameter?",
    "a column's name",
    ["a person's name", "a number", "a date"],
    {
      explanation:
        "A column's name is part of the query, which is read before any value is put in. Choose it from a list of your own. The other three are values, and may hold what they like.",
      hints: ["What does the database do before it has the values?", "Which of these is no value at all?"],
    },
  ),
  reads(
    { ...USE, id: "dr-one-or-list", seconds: 60 },
    `${NOTES}
print(db.execute("SELECT body FROM notes WHERE id = 9").fetchone())
print(db.execute("SELECT body FROM notes WHERE id = 9").fetchall())
`,
    "None\n[]",
    ["None\nNone", "[]\n[]", "()\n[]"],
    {
      explanation:
        "No note has the id 9. fetchone has no row to give, so it gives None. fetchall gives a list of all there are, and that is an empty one.",
      hints: ["How many rows does the query find?", "What does a list of no rows look like?"],
    },
  ),
  typedWord({ ...USE, id: "dr-none-first", seconds: 60 }, "Which error does this program stop with?", "TypeError", {
    code: `${NOTES}
word = "sugar"
note = db.execute("SELECT id FROM notes WHERE body = ?", (word,)).fetchone()[0]
print(note)
`,
    run: "error",
    explanation:
      "There is no sugar, so fetchone gives None, and None has no first item: a TypeError. Keep the row in a name and ask `if row is None` before taking it apart.",
    hints: ["Is there a note with that body?", "What does fetchone give then, and what does [0] do with it?"],
  }),
  typedNumber({ ...USE, id: "dr-with-count", seconds: 90 }, "What number does this program print?", 5, {
    code: `${NOTES}
blocks = [["oil"], ["ghee", None], ["dal"]]
for bodies in blocks:
    try:
        with db:
            for body in bodies:
                db.execute("INSERT INTO notes (body) VALUES (?)", (body.lower(),))
    except AttributeError:
        pass

count = db.execute("SELECT COUNT(*) FROM notes").fetchone()[0]
print(count)
`,
    run: { value: "count" },
    explanation:
      "Three are there at first. Oil is committed, and so is dal. In the second block None has no lower, so it raises, and the ghee before it is rolled back too. 3 + 1 + 1 is 5.",
    hints: [
      "What does the end of a with block do, and what does an exception in it do?",
      "Go through the three lists one by one.",
    ],
  }),
  writes(
    { ...GLUE, id: "dr-write-find", difficulty: 0.4 },
    "Write `in_city(db, city)`, which gives the names of the people in that city, as a list of texts in alphabetical order. `db` has a table `people` with the columns `id`, `name` and `city`. Any text may be asked for, quotes and all.",
    {
      fileName: "main.py",
      starterCode: `def in_city(db, city):
    rows = db.execute(f"SELECT name FROM people WHERE city = '{city}'")
    return list(rows)
`,
      solution: `def in_city(db, city):
    rows = db.execute("SELECT name FROM people WHERE city = ? ORDER BY name", (city,))
    return [name for (name,) in rows]
`,
      tests: `${PEOPLE}

SOME = [(1, "Ravi", "Pune"), (2, "Asha", "Pune"), (3, "Yves", "L'Aquila"), (4, "Meera", "Kochi")]


def test_names_in_order():
    expect_equal(in_city(people(*SOME), "Pune"), ["Asha", "Ravi"])
    expect_equal(in_city(people(*SOME), "Kochi"), ["Meera"])


def test_a_city_with_a_quote():
    expect_equal(in_city(people(*SOME), "L'Aquila"), ["Yves"])


def test_nobody_there():
    expect_equal(in_city(people(*SOME), "Agra"), [])
    expect_equal(in_city(people(), "Pune"), [])


def test_text_is_never_run():
    expect_equal(in_city(people(*SOME), "x' OR 1 = 1 --"), [])
`,
      hints: [
        "Put ? where the city goes, with no quotes around it, and hand the city over in a tuple.",
        "Each row is a tuple with one item. Take the name out of it.",
        "Let the database do the sorting.",
      ],
    },
  ),
  writes(
    { ...GLUE, id: "dr-write-sorted", difficulty: 0.6 },
    'Write `listed(db, order, most)`, which gives at most `most` rows of `people` as tuples `(id, name, city)`, sorted by the column that `order` names and then by `id`. A user chooses `order`, and only `"id"`, `"name"` and `"city"` are allowed. For anything else raise a `ValueError` and send nothing.',
    {
      fileName: "main.py",
      starterCode: `def listed(db, order, most):
    return db.execute("SELECT id, name, city FROM people ORDER BY ?, id LIMIT ?", (order, most)).fetchall()
`,
      solution: `COLUMNS = {"id", "name", "city"}


def listed(db, order, most):
    if order not in COLUMNS:
        raise ValueError(f"cannot sort by {order!r}")
    return db.execute(f"SELECT id, name, city FROM people ORDER BY {order}, id LIMIT ?", (most,)).fetchall()
`,
      tests: `${PEOPLE}

SOME = [(1, "Ravi", "Pune"), (2, "Asha", "Surat"), (3, "Meera", "Agra"), (4, "Bina", "Pune")]


def test_by_name():
    expect_equal([row[0] for row in listed(people(*SOME), "name", 10)], [2, 4, 3, 1])


def test_by_city_then_id():
    expect_equal([row[0] for row in listed(people(*SOME), "city", 10)], [3, 1, 4, 2])


def test_at_most():
    expect_equal(listed(people(*SOME), "id", 2), SOME[:2])
    expect_equal(listed(people(), "id", 2), [])


def test_refuses_what_is_not_allowed():
    for order in ["age", "", "name DESC", "id; DROP TABLE people", "(SELECT 1)"]:
        db = people(*SOME)
        sent = []
        db.set_trace_callback(sent.append)
        with expect_raises(ValueError):
            listed(db, order, 5)
        expect_equal(sent, [], f"Queries sent for {order!r}")
`,
      hints: [
        "A parameter is a value. Sorting by the value 'name' sorts nothing.",
        "Look the choice up among the three first, and only then may it go into the text.",
        "The number of rows is a value, and still goes as a parameter.",
      ],
    },
  ),

  // Round trips.
  term(
    { ...COUNT, id: "rt-what-helps", seconds: 60 },
    "A page shows 200 runs with their owners. It sends 201 queries. Each takes the database 0.1 ms, and the way there and back takes 2 ms. What helps most?",
    "one join",
    ["an index on owner_id", "a faster disk", "a larger pool"],
    {
      explanation:
        "Of about 420 ms the database works 20. The rest is the way there and back, 201 times. With a join it is one trip. Nothing done to the database itself can save more than the 20.",
      hints: [
        "How long does the database work in all, and how long do the messages travel?",
        "Which of these changes the larger of the two?",
      ],
    },
  ),
  term(
    { ...COUNT, id: "rt-hides", seconds: 45 },
    "A page is slow because it sends 800 queries, one for each row. You look at the server's list of its slowest queries, and none of them is there. Why?",
    "each one is quick",
    ["the list is wrong", "they were cached", "they have no index"],
    {
      explanation:
        "Each finds one row by its key in a fraction of a millisecond. It is their number that costs, and the way there and back, which the server does not see. Count the queries a page sends, or look at a trace of it.",
      hints: ["What does the server measure about one query?", "How long does it take to find one row by its key?"],
    },
  ),
  term(
    { ...POOL, id: "rt-all-lent", seconds: 40 },
    "A pool has ten connections, and all ten are lent. An eleventh request asks for one. What becomes of it, as a rule?",
    "it waits for one",
    ["it opens another", "it shares one", "it goes without"],
    {
      explanation:
        "It waits until one is given back, as at a semaphore of ten. That is the point of the pool: the database is never asked to do more than ten things at once. Most pools give up after a set time.",
      hints: ["What is the number ten there to limit?", "Think of a semaphore."],
    },
  ),
  term(
    { ...POOL, id: "rt-pool-saves", seconds: 40 },
    "What is it that a connection pool saves a request from doing?",
    "opening a connection",
    ["sending a query", "waiting for a row", "taking a row lock"],
    {
      explanation:
        "Opening one takes several round trips, a password check and, in Postgres, a new process. A lent one is open already. The queries on it cost what they always did.",
      hints: ["What has been done already when a connection is lent?", "Do the queries themselves get any quicker?"],
    },
  ),
  typedNumber(
    { ...COUNT, id: "rt-nested-loops", seconds: 100 },
    "A page asks for a list of 12 projects. For each project it asks for its runs, and each has 5. For each run it asks for its owner. How many queries is that in all?",
    73,
    {
      check: "1 + 12 + 12 * 5",
      explanation:
        "One for the list, 12 for the runs, and 12 × 5 = 60 for the owners: 73. A loop inside a loop multiplies. One query with two joins gives the same rows.",
      hints: ["Count each kind of query by itself.", "How many runs are there in all?"],
    },
  ),
  typedNumber(
    { ...POOL, id: "rt-held-too-long", seconds: 120 },
    "A pool has 8 connections. A request holds one for its whole life: 20 ms of queries, and 380 ms of waiting for a model's answer. How many more requests a second could be served if it held the connection only for the queries?",
    380,
    {
      check: "8 / 0.02 - 8 / 0.4",
      explanation:
        "Held for 400 ms, 8 connections serve 8 ÷ 0.4 = 20 a second. Held for 20 ms they serve 8 ÷ 0.02 = 400. That is 380 more, from moving one call out of a transaction.",
      hints: [
        "How many times in a second can one connection be lent, in each case?",
        "Eight of them do eight times as many.",
      ],
    },
  ),
  writes(
    { ...COUNT, id: "rt-write-names", difficulty: 0.6 },
    "Write `names_of(db, ids)`, which gives a dictionary from each id in the list `ids` to that person's name, with one query however many ids there are. Ids that nobody has are left out. For an empty list send no query at all.",
    {
      fileName: "main.py",
      starterCode: `def names_of(db, ids):
    names = {}
    for person in ids:
        names[person] = db.execute("SELECT name FROM people WHERE id = ?", (person,)).fetchone()[0]
    return names
`,
      solution: `def names_of(db, ids):
    if not ids:
        return {}
    places = ", ".join("?" for _ in ids)
    return dict(db.execute(f"SELECT id, name FROM people WHERE id IN ({places})", ids).fetchall())
`,
      tests: `${PEOPLE}

def asked(db, ids):
    sent = []
    db.set_trace_callback(sent.append)
    names = names_of(db, ids)
    db.set_trace_callback(None)
    return names, len(sent)


SOME = [(1, "Ravi", "Pune"), (2, "Asha", "Pune"), (3, "D'Souza", "Goa"), (7, "Meera", "Kochi")]


def test_one_query_for_many():
    names, sent = asked(people(*SOME), [1, 3, 7])
    expect_equal(names, {1: "Ravi", 3: "D'Souza", 7: "Meera"})
    expect_equal(sent, 1, "Queries sent")


def test_ids_that_nobody_has():
    expect_equal(asked(people(*SOME), [2, 50]), ({2: "Asha"}, 1))
    expect_equal(asked(people(), [4]), ({}, 1))


def test_the_same_id_twice():
    expect_equal(asked(people(*SOME), [7, 7]), ({7: "Meera"}, 1))


def test_no_ids_no_query():
    expect_equal(asked(people(*SOME), []), ({}, 0))


def test_two_hundred():
    many = [(n, f"p{n}", "Agra") for n in range(1, 201)]
    names, sent = asked(people(*many), list(range(1, 201)))
    expect_equal((len(names), names[200], sent), (200, "p200", 1))
`,
      hints: [
        "IN takes a list of marks, one for each value.",
        "Ask for the id as well as the name, so that you know whose name it is.",
        "dict makes a dictionary of a list of pairs.",
      ],
    },
  ),
  writes(
    { ...COUNT, id: "rt-write-latest", difficulty: 0.8 },
    "`db` has the tables `people (id, name)` and `runs (id, owner_id, score)`. `board(db)` gives, for each person, `(name, runs, best)`: how many runs they have, and the best score, or `None` if they have none, in the order of the names. It sends a query for each person. Make it send one.",
    {
      fileName: "main.py",
      starterCode: `def board(db):
    rows = []
    for person, name in db.execute("SELECT id, name FROM people ORDER BY name").fetchall():
        count, best = db.execute(
            "SELECT COUNT(*), MAX(score) FROM runs WHERE owner_id = ?", (person,)
        ).fetchone()
        rows.append((name, count, best))
    return rows
`,
      solution: `def board(db):
    joined = """
        SELECT p.name, COUNT(r.id), MAX(r.score)
        FROM people AS p LEFT JOIN runs AS r ON r.owner_id = p.id
        GROUP BY p.id, p.name
        ORDER BY p.name
    """
    return db.execute(joined).fetchall()
`,
      tests: `import sqlite3


def asked(people, runs):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT)")
    db.execute("CREATE TABLE runs (id INTEGER PRIMARY KEY, owner_id INTEGER, score INTEGER)")
    db.executemany("INSERT INTO people (id, name) VALUES (?, ?)", people)
    db.executemany("INSERT INTO runs (owner_id, score) VALUES (?, ?)", runs)
    db.commit()
    sent = []
    db.set_trace_callback(sent.append)
    rows = board(db)
    return [tuple(row) for row in rows], len(sent)


def test_one_query():
    rows, sent = asked([(1, "Ravi"), (2, "Asha")], [(1, 70), (2, 81), (1, 64)])
    expect_equal(rows, [("Asha", 1, 81), ("Ravi", 2, 70)])
    expect_equal(sent, 1, "Queries sent")


def test_somebody_without_runs():
    rows, sent = asked([(1, "Ravi"), (2, "Asha"), (5, "Meera")], [(5, 40), (1, 12)])
    expect_equal(rows, [("Asha", 0, None), ("Meera", 1, 40), ("Ravi", 1, 12)])
    expect_equal(sent, 1, "Queries sent")


def test_two_of_the_same_name():
    rows, _ = asked([(1, "Asha"), (2, "Asha")], [(1, 9), (2, 5), (2, 7)])
    expect_equal(sorted(rows), [("Asha", 1, 9), ("Asha", 2, 7)])


def test_nobody():
    expect_equal(asked([], []), ([], 1))
`,
      hints: [
        "Which join keeps a person who has no runs?",
        "COUNT(*) counts a row that a left join filled with NULL. What should be counted?",
        "Two people may have one name, so put the id into GROUP BY too.",
      ],
    },
  ),

  // Migrations.
  term(
    { ...ORDER, id: "mg-had-a-mistake", seconds: 40 },
    "Migration 12 ran on the real database yesterday. Today you see that it made the wrong index. What do you do?",
    "write migration 13",
    ["edit migration 12", "delete migration 12", "run migration 12 again"],
    {
      explanation:
        "Write another that drops the wrong index and makes the right one. The real database will never run 12 again, so an edit would change only databases made from now on, and they would differ from it.",
      hints: [
        "Will the real database run number 12 a second time?",
        "All databases should come to the same tables by the same steps.",
      ],
    },
  ),
  term(
    { ...CHANGE, id: "mg-not-null-needs", seconds: 45 },
    "`ALTER TABLE jobs ADD COLUMN lang TEXT NOT NULL` is refused on a table that has rows. What is missing?",
    "a DEFAULT",
    ["an index", "a UNIQUE", "a primary key"],
    {
      explanation:
        "The rows that are there would have no value, which NOT NULL forbids. A DEFAULT gives them one, and gives one to old code that inserts without naming the column.",
      hints: ["What would lang be in the rows that are there?", "Where could their value come from?"],
    },
  ),
  term(
    { ...CHANGE, id: "mg-in-batches", seconds: 45 },
    "Ten million old rows get a value in a new column. Why in batches of some thousands, each its own transaction, and not in one UPDATE?",
    "to free locks sooner",
    ["to keep them in order", "to use the new index", "to avoid a DEFAULT"],
    {
      explanation:
        "An UPDATE holds a lock on every row it has changed until it commits. In one go that is ten million rows for minutes, and whoever wants to change one of them waits. A batch lets go after a moment. In all it may even take longer.",
      hints: ["What does a transaction hold until it ends?", "Who else wants to change those rows meanwhile?"],
    },
  ),
  term(
    { ...CHANGE, id: "mg-rename-breaks", seconds: 45 },
    "A migration renames a column that is in use, and the new code is released a minute later. Who fails in that minute?",
    "every old copy",
    ["every new copy", "nobody at all", "only the migration"],
    {
      explanation:
        "The old copies still ask for the old name, which is gone. Had the new code come first, it would have failed instead. So add the new column, write both, and drop the old one when nobody asks for it.",
      hints: ["Which code is running in that minute?", "Which name does it ask for?"],
    },
  ),
  typedOutput(
    { ...ORDER, id: "mg-which-run", seconds: 90 },
    `import sqlite3

MIGRATIONS = {
    1: "CREATE TABLE jobs (id INTEGER PRIMARY KEY)",
    2: "ALTER TABLE jobs ADD COLUMN lang TEXT",
    3: "CREATE INDEX jobs_lang ON jobs (lang)",
    4: "ALTER TABLE jobs ADD COLUMN size INTEGER",
}

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE migrations (number INTEGER PRIMARY KEY)")
for last in [2, 4]:
    for number in range(1, last + 1):
        if not db.execute("SELECT 1 FROM migrations WHERE number = ?", (number,)).fetchone():
            db.execute(MIGRATIONS[number])
            db.execute("INSERT INTO migrations (number) VALUES (?)", (number,))
            print(last, number)
`,
    "2 1\n2 2\n4 3\n4 4",
    {
      explanation:
        "The first time round it looks at 1 and 2 and runs both. The second time it looks at all four, and the first two are in the table already, so it runs only 3 and 4.",
      hints: [
        "What is in the table migrations after the first time round?",
        "When does the condition hold: for a number that is there, or one that is not?",
      ],
    },
  ),
  typedNumber(
    { ...CHANGE, id: "mg-comes-last", seconds: 100 },
    "A column `name` is to become `first_name` and `last_name` on a site that never stops. Here are the steps in no order:\n\n1. release code that reads only the new columns\n2. drop `name`\n3. fill in the new columns of the old rows\n4. add the new columns\n5. release code that writes old and new\n\nWrite the five numbers in the right order, as one number, such as 12345.",
    45312,
    {
      check: "int(''.join(['4', '5', '3', '1', '2']))",
      explanation:
        "4, 5, 3, 1, 2. First there must be columns to write to. Once every new row is written both ways, the old ones can be filled in and none is missed. Then all have both, so readers can move. Only when nobody reads name can it go.",
      hints: [
        "Expand first and contract last.",
        "If the old rows were filled in before the code writes both, which rows would be missed?",
      ],
    },
  ),
  writes(
    { ...ORDER, id: "mg-write-runner", difficulty: 0.7 },
    "Write `migrate(db, migrations)`. `migrations` is a list of `(number, sql)`, not always in order. Run each that is not in the table `applied` yet, from the least number up, each in one transaction with its row in `applied`. Return the numbers that ran, as a list. If one fails, its error goes on to the caller, nothing of it is kept, and none after it runs. Tip: send `BEGIN` yourself, as the driver begins no transaction before an `ALTER TABLE`.",
    {
      fileName: "main.py",
      starterCode: `def migrate(db, migrations):
    db.execute("CREATE TABLE IF NOT EXISTS applied (number INTEGER PRIMARY KEY)")
    ran = []
    for number, sql in migrations:
        db.execute(sql)
        ran.append(number)
    return ran
`,
      solution: `def migrate(db, migrations):
    db.execute("CREATE TABLE IF NOT EXISTS applied (number INTEGER PRIMARY KEY)")
    known = {number for (number,) in db.execute("SELECT number FROM applied")}
    ran = []
    for number, sql in sorted(migrations):
        if number in known:
            continue
        with db:
            db.execute("BEGIN")
            db.execute(sql)
            db.execute("INSERT INTO applied (number) VALUES (?)", (number,))
        ran.append(number)
    return ran
`,
      tests: `import sqlite3

STEPS = [
    (1, "CREATE TABLE jobs (id INTEGER PRIMARY KEY)"),
    (2, "ALTER TABLE jobs ADD COLUMN lang TEXT NOT NULL DEFAULT 'en'"),
    (3, "INSERT INTO jobs (id) VALUES (7)"),
]


def fresh():
    return sqlite3.connect(":memory:")


def applied(db):
    return [number for (number,) in db.execute("SELECT number FROM applied ORDER BY number")]


def test_all_of_them_once():
    db = fresh()
    expect_equal(migrate(db, STEPS), [1, 2, 3])
    expect_equal(applied(db), [1, 2, 3])
    expect_equal(db.execute("SELECT id, lang FROM jobs").fetchall(), [(7, "en")])


def test_a_second_time_does_nothing():
    db = fresh()
    migrate(db, STEPS)
    expect_equal(migrate(db, STEPS), [])
    expect_equal(db.execute("SELECT COUNT(*) FROM jobs").fetchone()[0], 1)


def test_only_what_is_new():
    db = fresh()
    expect_equal(migrate(db, STEPS[:1]), [1])
    expect_equal(migrate(db, STEPS), [2, 3])


def test_from_the_least_number_up():
    db = fresh()
    expect_equal(migrate(db, [STEPS[2], STEPS[0], STEPS[1]]), [1, 2, 3])


def test_one_that_fails():
    db = fresh()
    steps = STEPS[:2] + [(3, "INSERT INTO nowhere (id) VALUES (1)"), (4, "CREATE TABLE late (id INTEGER)")]
    with expect_raises(sqlite3.OperationalError):
        migrate(db, steps)
    expect_equal(applied(db), [1, 2])
    late = db.execute("SELECT COUNT(*) FROM sqlite_schema WHERE name = 'late'").fetchone()[0]
    expect_equal(late, 0, "Tables made by the migration after it")


def test_nothing_of_a_failed_one_is_kept():
    db = fresh()
    db.execute("CREATE TABLE applied (number INTEGER PRIMARY KEY CHECK (number < 2))")
    with expect_raises(sqlite3.IntegrityError):
        migrate(db, STEPS)
    expect_equal([row[1] for row in db.execute("PRAGMA table_info(jobs)")], ["id"], "The columns of jobs")
    expect_equal(db.in_transaction, False, "Still in a transaction")
`,
      hints: [
        "First read which numbers are in applied.",
        "A with block commits when it ends and rolls back when something in it raises, and then the exception goes on by itself.",
        "The script and its row in applied belong in the same block.",
      ],
    },
  ),
  writesSql(
    { ...CHANGE, id: "mg-write-status", difficulty: 0.6 },
    "Write a migration for `jobs`: add a column `status`, text that may not be `NULL`, which is `'queued'` unless something else is said. Then set it for the jobs that are there: `'done'` where `finished_at` has a value, and otherwise `'running'` where `started_at` has one. Old code that inserts only `id` and `started_at` must still work.",
    {
      setup: table(
        "jobs",
        ["id INTEGER PRIMARY KEY", "started_at TEXT", "finished_at TEXT"],
        [
          [1, "09:00", "09:20"],
          [2, "09:30", null],
          [3, null, null],
        ],
      ),
      starter: "ALTER TABLE jobs ADD COLUMN status TEXT;\n\nSELECT id, status FROM jobs\nORDER BY id;",
      solution:
        "ALTER TABLE jobs ADD COLUMN status TEXT NOT NULL DEFAULT 'queued';\nUPDATE jobs SET status = 'running'\nWHERE started_at IS NOT NULL;\nUPDATE jobs SET status = 'done'\nWHERE finished_at IS NOT NULL;\n\nSELECT id, status FROM jobs\nORDER BY id;",
      tests: `def test_the_jobs_that_are_there():
    expect_rows(rows(), [(1, "done"), (2, "running"), (3, "queued")], ordered=True)


def test_other_jobs():
    ran = run_on(jobs=[(4, None, "10:00"), (5, "08:00", None), (6, None, None), (8, "07:00", "07:01")])
    expect_rows(ran, [(4, "done"), (5, "running"), (6, "queued"), (8, "done")], ordered=True)


def test_old_code_still_works():
    expect_accepted("INSERT INTO jobs (id, started_at) VALUES (21, '11:00')")
    expect_rows(query("SELECT status FROM jobs WHERE id = 21"), [("queued",)])


def test_status_may_not_be_null():
    expect_refused("INSERT INTO jobs (id, status) VALUES (31, NULL)", "NOT NULL")


def test_nothing_else_changed():
    expect_rows(query("SELECT id, started_at, finished_at FROM jobs WHERE id < 4"), [(1, "09:00", "09:20"), (2, "09:30", None), (3, None, None)])
`,
      hints: [
        "NOT NULL and DEFAULT both follow the type in ADD COLUMN.",
        "A finished job was started too. Which of the two updates should have the last word?",
        "WHERE started_at IS NOT NULL.",
      ],
    },
  ),
];
