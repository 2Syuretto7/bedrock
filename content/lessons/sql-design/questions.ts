import "server-only";
import { amount, term, typedNumber, typedWord } from "@/content/networking";
import { gives, script, table, typedRows, writesSql } from "@/content/sql";

const SPOT = { concept: "sql.normalisation", slot: "nf-spot" };
const SPLIT = { concept: "sql.normalisation", slot: "nf-split" };
const REFUSE = { concept: "sql.constraints", slot: "cn-refuse" };
const CHOOSE = { concept: "sql.constraints", slot: "cn-choose" };
const CHANGE = { concept: "sql.changes", slot: "ch-change" };
const UPSERT = { concept: "sql.changes", slot: "ch-upsert" };

const bookings = table(
  "bookings",
  ["id INTEGER PRIMARY KEY", "guest TEXT", "phone TEXT", "day INTEGER"],
  [
    [1, "Asha", "98-111", 3],
    [2, "Ravi", "98-222", 3],
    [3, "Asha", "98-111", 7],
    [4, "Meera", "98-333", 8],
    [5, "Asha", "98-111", 9],
  ],
);

const stock = table(
  "stock",
  ["item TEXT PRIMARY KEY", "n INTEGER NOT NULL"],
  [
    ["drum", 4],
    ["kite", 10],
  ],
);

const people = table(
  "people",
  ["id INTEGER PRIMARY KEY", "email TEXT NOT NULL UNIQUE"],
  [
    [1, "asha@lab.in"],
    [2, "ravi@lab.in"],
  ],
);

/** The questions written for Schema design, each served as written. */
export const questions = [
  // Normal forms.
  term(
    { ...SPOT, id: "nf-part-of-key", seconds: 60 },
    "`enrolments (student_id, course_id, student_email, grade)` has the key `(student_id, course_id)`. Which column is in the wrong table?",
    "student_email",
    ["grade", "course_id", "student_id"],
    {
      explanation:
        "student_email. The student alone determines it, which is part of the key, so it is written again for every course they take. A grade needs both: it is this student's, in this course.",
      hints: ["Ask of each column: what do I have to know to know this?", "The whole key, or part of it?"],
    },
  ),
  term(
    { ...SPOT, id: "nf-list-in-cell", seconds: 45 },
    "A row of `papers` has `'Asha, Ravi, Meera'` in its `authors` column. Which normal form does that break?",
    "the first",
    ["the second", "the third", "none of them"],
    {
      explanation:
        "The first: a cell holds one value. With a list in it you cannot join to the people, count them fairly or have the database check that they exist.",
      hints: ["How many values are there in that cell?", "Which form is about cells, and which are about keys?"],
    },
  ),
  amount(
    { ...SPOT, id: "nf-rows-to-change", seconds: 50 },
    "Asha has a new phone. How many rows does this change?",
    3,
    [1, 2, 5],
    {
      code: script(bookings, "UPDATE bookings\nSET phone = '98-999'\nWHERE guest = 'Asha'\nRETURNING id;"),
      lang: "sql",
      run: "lines",
      explanation:
        "Three, one for each of Asha's bookings, though only one thing in the world has changed. The phone depends on the guest, and the guest is not the key.",
      hints: ["In how many rows is that phone written?", "RETURNING gives a row for each row changed."],
    },
  ),
  typedWord(
    { ...SPOT, id: "nf-determines", seconds: 75 },
    "`orders (id, customer_id, city, amount)`, where `city` is where the customer lives, and a customer lives in one city. Which column, other than the key, determines `city`?",
    "customer_id",
    {
      explanation:
        "customer_id. Two orders of one customer always have the same city, so the city is a fact about the customer and belongs in their row, in `customers`.",
      hints: [
        "Two orders with the same what must have the same city?",
        "It is the column that says whose order it is.",
      ],
    },
  ),
  typedNumber(
    { ...SPLIT, id: "nf-contradictions", seconds: 90 },
    "Each shop is meant to be in one city. What number does this query give?",
    1,
    {
      code: script(
        table(
          "sales",
          ["id INTEGER PRIMARY KEY", "shop TEXT", "city TEXT"],
          [
            [1, "Fern", "Pune"],
            [2, "Moss", "Kochi"],
            [3, "Fern", "Pune"],
            [4, "Reed", "Delhi"],
            [5, "Moss", "Surat"],
            [6, "Reed", "Delhi"],
          ],
        ),
        "SELECT COUNT(*)\nFROM (\n  SELECT shop FROM sales\n  GROUP BY shop\n  HAVING COUNT(DISTINCT city) > 1\n) AS torn;",
      ),
      lang: "sql",
      run: "stdout",
      explanation:
        "Moss is in Kochi in one row and Surat in another. Fern and Reed appear twice but agree with themselves. So one shop is torn: the wide table let two rows say different things about it.",
      hints: ["For each shop, write down its different cities.", "Which shops have more than one?"],
    },
  ),
  amount(
    { ...SPLIT, id: "nf-tags", seconds: 45 },
    "A paper has many authors, and an author many papers. How many tables hold the papers, the authors and who wrote what, with nothing written twice?",
    3,
    [1, 2, 4],
    {
      explanation:
        "Three: papers, authors, and a table of pairs that holds one paper's id and one author's id in each row, with the pair as its key.",
      hints: ["Can a paper's row hold the ids of all its authors?", "Where does one pair go?"],
    },
  ),
  writesSql(
    { ...SPLIT, id: "nf-write-split", difficulty: 0.7 },
    "Split `bookings` in two. Make `guests (name, phone)`, whose key is the name, and `stays (id, guest, day)`, whose key is the id and whose guest must be in `guests`. Fill both from `bookings`, whatever it holds.",
    {
      setup: bookings,
      starter: "CREATE TABLE guests (\n  name TEXT PRIMARY KEY,\n  phone TEXT\n);",
      solution:
        "CREATE TABLE guests (\n  name TEXT PRIMARY KEY,\n  phone TEXT\n);\nCREATE TABLE stays (\n  id INTEGER PRIMARY KEY,\n  guest TEXT REFERENCES guests (name),\n  day INTEGER\n);\nINSERT INTO guests (name, phone)\nSELECT DISTINCT guest, phone FROM bookings;\nINSERT INTO stays (id, guest, day)\nSELECT id, guest, day FROM bookings;",
      tests: `def test_the_guests():
    expect_rows(table("guests"), [("Asha", "98-111"), ("Ravi", "98-222"), ("Meera", "98-333")])


def test_the_stays():
    expect_rows(table("stays"), [(1, "Asha", 3), (2, "Ravi", 3), (3, "Asha", 7), (4, "Meera", 8), (5, "Asha", 9)])


def test_other_bookings():
    ran = run_on(bookings=[(7, "Zoya", "98-777", 1), (9, "Zoya", "98-777", 2), (8, "Omar", "98-888", 2)])
    expect_rows(ran.table("guests"), [("Zoya", "98-777"), ("Omar", "98-888")])
    expect_rows(ran.table("stays"), [(7, "Zoya", 1), (9, "Zoya", 2), (8, "Omar", 2)])


def test_a_name_comes_once():
    expect_refused("INSERT INTO guests (name, phone) VALUES ('Asha', '98-000')", "UNIQUE")


def test_a_stay_needs_its_guest():
    expect_refused("INSERT INTO stays (id, guest, day) VALUES (50, 'Nobody', 1)", "FOREIGN KEY")


def test_a_guest_may_stay_again():
    expect_accepted("INSERT INTO stays (id, guest, day) VALUES (51, 'Meera', 1)")
`,
      hints: [
        "Asha is in `bookings` three times and may be in `guests` only once.",
        "INSERT INTO guests (name, phone) followed by a SELECT, in place of VALUES.",
        "Fill `guests` before `stays`, since a stay points at its guest.",
      ],
    },
  ),
  writesSql(
    { ...SPLIT, id: "nf-write-torn", difficulty: 0.5 },
    "A postcode should be in one city. Give each postcode that this table puts in more than one, and how many cities it gives it. Sort by postcode. Some rows have no city, which contradicts nothing.",
    {
      setup: table(
        "addresses",
        ["id INTEGER PRIMARY KEY", "postcode TEXT", "city TEXT"],
        [
          [1, "411001", "Pune"],
          [2, "682001", "Kochi"],
          [3, "411001", "Poona"],
          [4, "682001", null],
          [5, "110001", "Delhi"],
          [6, "110001", "Delhi"],
        ],
      ),
      starter: "SELECT postcode, COUNT(*)\nFROM addresses\nGROUP BY postcode\nORDER BY postcode;",
      solution:
        "SELECT postcode, COUNT(DISTINCT city)\nFROM addresses\nGROUP BY postcode\nHAVING COUNT(DISTINCT city) > 1\nORDER BY postcode;",
      tests: `def test_the_addresses_shown():
    expect_rows(rows(), [("411001", 2)], ordered=True)


def test_three_names_for_one_place():
    ran = run_on(addresses=[(1, "560001", "Bangalore"), (2, "560001", "Bengaluru"), (3, "560001", "BLR"), (4, "560001", "BLR"), (5, "400001", "Mumbai"), (6, "400001", "Bombay")])
    expect_rows(ran, [("400001", 2), ("560001", 3)], ordered=True)


def test_nothing_torn():
    expect_rows(run_on(addresses=[(1, "560001", "Mysuru"), (2, "560001", None), (3, "560001", "Mysuru")]), [])
`,
      hints: [
        "Two rows that say the same city are no contradiction.",
        "Count the different cities of each postcode.",
        "A condition on a count goes in which clause?",
      ],
    },
  ),

  // Constraints.
  amount({ ...REFUSE, id: "cn-null-passes", seconds: 60 }, "How many rows does this query give?", 3, [0, 1, 2], {
    code: script(
      "CREATE TABLE jobs (\n  id INTEGER PRIMARY KEY,\n  hours INTEGER CHECK (hours >= 0)\n);",
      "INSERT INTO jobs (id, hours) VALUES (1, 5);\nINSERT INTO jobs (id, hours) VALUES (2, NULL);\nINSERT INTO jobs (id, hours) VALUES (3, 0);",
      "SELECT id FROM jobs;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "All three go in. 5 and 0 pass, and for the missing value the condition is unknown, which is not false, so CHECK lets it by. It takes NOT NULL to refuse it.",
    hints: ["What is `NULL >= 0`?", "Does CHECK ask for true, or only refuse false?"],
  }),
  term(
    { ...REFUSE, id: "cn-same-email", seconds: 50 },
    "The last statement is refused. By which kind of constraint?",
    "unique",
    ["check", "not null", "foreign key"],
    {
      code: script(people, "INSERT INTO people (id, email) VALUES (3, 'ravi@lab.in');"),
      lang: "sql",
      run: "error",
      explanation:
        "There is a row with that email already, and `UNIQUE` allows one. The id is new and the email is there, so the other rules are content.",
      hints: ["Compare the new row with the two in the table.", "Which value has been used before?"],
    },
  ),
  typedWord(
    { ...REFUSE, id: "cn-parent-goes", seconds: 75 },
    "The last statement is refused. By which kind of constraint? Write it as SQL's error does, such as `not null`.",
    "foreign key",
    {
      code: script(
        people,
        table(
          "runs",
          ["id INTEGER PRIMARY KEY", "owner_id INTEGER NOT NULL REFERENCES people (id)"],
          [
            [1, 2],
            [2, 2],
          ],
        ),
        "DELETE FROM people WHERE id = 1;\nDELETE FROM people WHERE id = 2;",
      ),
      lang: "sql",
      run: "error",
      explanation:
        "Nothing points at person 1, so that row goes. Two runs point at person 2, and with no ON DELETE rule they stop it, for they would be left with an owner who does not exist.",
      hints: ["Which people do the runs point at?", "Which rule says that a run's owner must exist?"],
    },
  ),
  typedRows(
    { ...CHOOSE, id: "cn-what-is-left", seconds: 90 },
    script(
      people,
      "CREATE TABLE runs (\n  id INTEGER PRIMARY KEY,\n  owner_id INTEGER REFERENCES people (id) ON DELETE SET NULL\n);\nCREATE TABLE scores (\n  run_id INTEGER REFERENCES runs (id) ON DELETE CASCADE,\n  mark INTEGER\n);",
      "INSERT INTO runs (id, owner_id) VALUES (1, 1), (2, 2);\nINSERT INTO scores (run_id, mark) VALUES (1, 70), (2, 80);",
      "DELETE FROM people WHERE id = 1;\nDELETE FROM runs WHERE id = 2;",
      "SELECT r.id, r.owner_id, s.mark\nFROM runs AS r\nJOIN scores AS s ON s.run_id = r.id;",
    ),
    "1 | NULL | 70",
    {
      explanation:
        "Deleting person 1 leaves run 1 with no owner, and its score untouched, since the run is still there. Deleting run 2 takes its score with it.",
      hints: ["What does a run do when its owner goes?", "And what does a score do when its run goes?"],
    },
  ),
  term(
    { ...CHOOSE, id: "cn-one-star", seconds: 50 },
    "`stars (person_id, model_id)`: a person may star many models, and a model be starred by many, but nobody may star one model twice. Which constraint says so?",
    "UNIQUE (person_id, model_id)",
    ["UNIQUE (person_id)", "UNIQUE (model_id)", "CHECK (person_id <> model_id)"],
    {
      explanation:
        "The pair may not repeat, though each half may. `UNIQUE (person_id)` would allow each person one star in all.",
      hints: ["Which thing must not come twice: a person, a model or a pair?", "Try the rows (1, 5), (1, 6), (2, 5)."],
    },
  ),
  term(
    { ...CHOOSE, id: "cn-two-servers", seconds: 50 },
    "Two servers get a sign-up for the name `tiny` in the same millisecond. Each looks for the name, finds it free and inserts it. What makes sure that only one gets it?",
    "a UNIQUE constraint",
    ["an if in both programs", "a faster query", "a CHECK constraint"],
    {
      explanation:
        "Both looks come before both inserts, so no `if` can help. The database takes the inserts one after the other, and with UNIQUE it refuses the second. A CHECK sees one row and knows nothing of the others.",
      hints: ["At the moment each server looks, is the name free?", "Who sees both inserts?"],
    },
  ),
  writesSql(
    { ...REFUSE, id: "cn-write-rooms", difficulty: 0.6 },
    "Finish `stays` so that the database refuses: a stay without a guest's name, a stay in a room that does not exist, a stay of less than one night, and a second stay in the same room on the same day. `id` is the key.",
    {
      setup: table(
        "rooms",
        ["number INTEGER PRIMARY KEY", "beds INTEGER"],
        [
          [101, 2],
          [102, 1],
        ],
      ),
      starter:
        "CREATE TABLE stays (\n  id INTEGER PRIMARY KEY,\n  guest TEXT,\n  room INTEGER,\n  day INTEGER NOT NULL,\n  nights INTEGER NOT NULL\n);",
      solution:
        "CREATE TABLE stays (\n  id INTEGER PRIMARY KEY,\n  guest TEXT NOT NULL,\n  room INTEGER NOT NULL REFERENCES rooms (number),\n  day INTEGER NOT NULL,\n  nights INTEGER NOT NULL CHECK (nights >= 1),\n  UNIQUE (room, day)\n);",
      tests: `ROW = "INSERT INTO stays (id, guest, room, day, nights) VALUES "


def test_takes_good_stays():
    expect_accepted(ROW + "(1, 'Asha', 101, 5, 1)")
    expect_accepted(ROW + "(2, 'Asha', 102, 5, 3)", "A guest may take two rooms on one day")
    expect_accepted(ROW + "(3, 'Ravi', 101, 6, 1)", "A room may be taken again on another day")


def test_refuses_a_stay_with_no_name():
    expect_refused(ROW + "(4, NULL, 101, 20, 1)", "NOT NULL")


def test_refuses_a_room_that_is_not_there():
    expect_refused(ROW + "(5, 'Meera', 999, 21, 1)", "FOREIGN KEY")


def test_refuses_less_than_a_night():
    expect_refused(ROW + "(6, 'Meera', 101, 22, 0)", "CHECK")
    expect_refused(ROW + "(7, 'Meera', 101, 23, -2)", "CHECK")


def test_refuses_the_same_room_on_the_same_day():
    expect_accepted(ROW + "(8, 'Omar', 102, 30, 1)")
    expect_refused(ROW + "(9, 'Zoya', 102, 30, 2)", "UNIQUE")
`,
      hints: [
        "One rule for each of the four, and each has a word of its own.",
        "A rule about one column goes after it. A rule about two goes on a line of its own.",
        "The room and the day may each come again. It is the pair that may not.",
      ],
    },
  ),
  writesSql(
    { ...CHOOSE, id: "cn-write-scores", difficulty: 0.7 },
    "Make `scores (run_id, test, mark)`. A run has at most one mark on each test, the mark is always there and is from 0 to 1, both ends allowed, and the run must exist. When a run is deleted its marks go too.",
    {
      setup: table(
        "runs",
        ["id INTEGER PRIMARY KEY", "model TEXT NOT NULL"],
        [
          [1, "small"],
          [2, "base"],
          [3, "large"],
        ],
      ),
      starter: "CREATE TABLE scores (\n  run_id INTEGER,\n  test TEXT,\n  mark REAL\n);",
      solution:
        "CREATE TABLE scores (\n  run_id INTEGER NOT NULL REFERENCES runs (id) ON DELETE CASCADE,\n  test TEXT NOT NULL,\n  mark REAL NOT NULL CHECK (mark BETWEEN 0 AND 1),\n  PRIMARY KEY (run_id, test)\n);",
      tests: `ROW = "INSERT INTO scores (run_id, test, mark) VALUES "


def test_takes_good_marks():
    expect_accepted(ROW + "(1, 'maths', 0.7)")
    expect_accepted(ROW + "(1, 'code', 0)", "0 is a mark")
    expect_accepted(ROW + "(2, 'maths', 1)", "1 is a mark, and another run may take the same test")


def test_refuses_a_second_mark():
    expect_accepted(ROW + "(2, 'law', 0.4)")
    expect_refused(ROW + "(2, 'law', 0.5)", "UNIQUE")


def test_refuses_marks_out_of_range():
    expect_refused(ROW + "(2, 'art', 1.01)", "CHECK")
    expect_refused(ROW + "(2, 'art', -0.1)", "CHECK")


def test_refuses_a_missing_mark():
    expect_refused(ROW + "(2, 'art', NULL)", "NOT NULL")


def test_refuses_a_run_that_is_not_there():
    expect_refused(ROW + "(77, 'art', 0.5)", "FOREIGN KEY")


def test_marks_go_with_their_run():
    expect_accepted(ROW + "(3, 'maths', 0.9)")
    expect_accepted("DELETE FROM runs WHERE id = 3", "Deleting a run with marks should work")
    expect_rows(query("SELECT * FROM scores WHERE run_id = 3"), [])
`,
      hints: [
        "The key is two columns together.",
        "A NULL gets past a CHECK, so the mark needs two rules.",
        "What follows REFERENCES runs (id) says what happens when the run goes.",
      ],
    },
  ),

  // Changing rows.
  amount({ ...CHANGE, id: "ch-every-row", seconds: 45 }, "How many rows does this change?", 5, [0, 1, 3], {
    code: script(bookings, "-- Asha moves the booking of day 3 to day 4.\nUPDATE bookings\nSET day = 4\nRETURNING id;"),
    lang: "sql",
    run: "lines",
    explanation:
      "All five. The comment says what was meant, and the statement has no WHERE, so every booking is now on day 4. Nothing warned anyone.",
    hints: ["Read the statement and not the comment.", "What says which rows to change?"],
  }),
  gives(
    { ...CHANGE, id: "ch-swap", seconds: 60 },
    script(
      table("pairs", ["id INTEGER PRIMARY KEY", "a INTEGER", "b INTEGER"], [[1, 3, 8]]),
      "UPDATE pairs\nSET a = b, b = a;",
      "SELECT a, b FROM pairs;",
    ),
    "8 | 3",
    ["8 | 8", "3 | 3", "3 | 8"],
    {
      explanation:
        "Both right-hand sides are read from the row as it was, 3 and 8, and then both columns are set. In Python, `a = b` followed by `b = a` would give 8 and 8.",
      hints: ["Is the second `a` the old one or the new one?", "The row changes all at once."],
    },
  ),
  typedNumber({ ...CHANGE, id: "ch-null-stays", seconds: 80 }, "What number does this script give?", 2, {
    code: script(
      table(
        "files",
        ["id INTEGER PRIMARY KEY", "owner TEXT"],
        [
          [1, "Asha"],
          [2, null],
          [3, "Ravi"],
          [4, "Meera"],
        ],
      ),
      "-- Keep only what is Asha's.\nDELETE FROM files\nWHERE owner <> 'Asha';",
      "SELECT COUNT(*) FROM files;",
    ),
    lang: "sql",
    run: "stdout",
    explanation:
      "Files 3 and 4 go. For file 2 the condition is `NULL <> 'Asha'`, which is unknown, so it is not deleted. Two are left, and one of them is not Asha's.",
    hints: ["For each row, is the condition true?", "What is `NULL <> 'Asha'`?"],
  }),
  term(
    { ...UPSERT, id: "ch-excluded", seconds: 45 },
    "`INSERT INTO stock (item, n) VALUES ('kite', 25) ON CONFLICT (item) DO UPDATE SET n = ____;` should make the kite's `n` 25, the figure being sent. What goes in the gap?",
    "excluded.n",
    ["stock.n", "stock.n + excluded.n", "inserted.n"],
    {
      explanation:
        "`excluded` is the row that could not go in, so `excluded.n` is 25. `stock.n` is what is there now, and adding the two is right for a delivery but not for a count.",
      hints: [
        "There are two rows in play: the old one and the one being sent.",
        "Which name stands for the one being sent?",
      ],
    },
  ),
  gives(
    { ...UPSERT, id: "ch-upsert-rows", seconds: 70 },
    script(
      stock,
      "INSERT INTO stock (item, n) VALUES ('kite', 3), ('reel', 6)\nON CONFLICT (item) DO UPDATE SET n = stock.n + excluded.n;",
      "SELECT item, n FROM stock\nORDER BY item;",
    ),
    "drum | 4\nkite | 13\nreel | 6",
    ["drum | 4\nkite | 3\nreel | 6", "drum | 4\nkite | 10\nreel | 6", "drum | 4\nkite | 10\nkite | 3\nreel | 6"],
    {
      explanation:
        "There is a kite already, so its 10 is added to and becomes 13. There is no reel, so that row goes in as it is. Nobody mentioned the drum.",
      hints: ["Take the two new rows one at a time.", "Does the item have a row already?"],
    },
  ),
  typedRows(
    { ...UPSERT, id: "ch-sent-twice", seconds: 90 },
    script(
      "CREATE TABLE payments (\n  key TEXT PRIMARY KEY,\n  amount INTEGER\n);",
      "INSERT INTO payments (key, amount) VALUES ('a1', 50)\nON CONFLICT (key) DO NOTHING;\nINSERT INTO payments (key, amount) VALUES ('a1', 50)\nON CONFLICT (key) DO NOTHING;\nINSERT INTO payments (key, amount) VALUES ('b7', 50)\nON CONFLICT (key) DO NOTHING;",
      "SELECT COUNT(*), SUM(amount) FROM payments;",
    ),
    "2 | 100",
    {
      explanation:
        "The second request has the key of the first, so it does nothing: it was the same payment sent again. The third has a key of its own and is another payment, though for the same amount.",
      hints: ["Which of the three requests have the same key?", "What does DO NOTHING do with the row that was there?"],
    },
  ),
  writesSql(
    { ...CHANGE, id: "ch-write-best", difficulty: 0.7 },
    "Set each run's `best` to the least loss it has logged. A run with nothing logged keeps its `best` as it is. Then the last query, which is given, shows the runs.",
    {
      setup: script(
        table(
          "runs",
          ["id INTEGER PRIMARY KEY", "best REAL"],
          [
            [1, null],
            [2, 9],
            [3, 1.5],
          ],
        ),
        table(
          "log",
          ["run_id INTEGER REFERENCES runs (id)", "loss REAL"],
          [
            [1, 2.5],
            [1, 2.1],
            [2, 3.2],
            [1, 2.4],
          ],
        ),
      ),
      starter: "UPDATE runs\nSET best = (SELECT MIN(loss) FROM log);\n\nSELECT id, best FROM runs\nORDER BY id;",
      solution:
        "UPDATE runs\nSET best = (SELECT MIN(loss) FROM log WHERE log.run_id = runs.id)\nWHERE EXISTS (SELECT 1 FROM log WHERE log.run_id = runs.id);\n\nSELECT id, best FROM runs\nORDER BY id;",
      tests: `def test_the_runs_shown():
    expect_rows(rows(), [(1, 2.1), (2, 3.2), (3, 1.5)], ordered=True)


def test_other_logs():
    ran = run_on(
        runs=[(4, 0.5), (5, None), (6, None)],
        log=[(6, 8.0), (4, 0.9), (6, 7.5)],
    )
    expect_rows(ran, [(4, 0.9), (5, None), (6, 7.5)], ordered=True)


def test_nothing_logged():
    expect_rows(run_on(log=[]), [(1, None), (2, 9), (3, 1.5)], ordered=True)
`,
      hints: [
        "The brackets must mean something new for each run, so they have to mention it.",
        "The least of no rows is NULL. Would that be written over a `best` that is there?",
        "Say which runs to update: those for which there is a row in `log`.",
      ],
    },
  ),
  writesSql(
    { ...UPSERT, id: "ch-write-delivery", difficulty: 0.7 },
    "Take a delivery into stock, in one statement: add each `n` in `delivery` to the item's stock, and put in items that are new. No item comes twice in a delivery. The last query, which is given, shows the stock.",
    {
      setup: script(
        stock,
        table(
          "delivery",
          ["item TEXT PRIMARY KEY", "n INTEGER NOT NULL"],
          [
            ["kite", 5],
            ["reel", 12],
          ],
        ),
      ),
      starter:
        "INSERT INTO stock (item, n)\nSELECT item, n FROM delivery;\n\nSELECT item, n FROM stock\nORDER BY item;",
      solution:
        "INSERT INTO stock (item, n)\nSELECT item, n FROM delivery WHERE true\nON CONFLICT (item) DO UPDATE SET n = stock.n + excluded.n;\n\nSELECT item, n FROM stock\nORDER BY item;",
      tests: `def test_the_delivery_shown():
    expect_rows(rows(), [("drum", 4), ("kite", 15), ("reel", 12)], ordered=True)


def test_another_delivery():
    ran = run_on(
        stock=[("bell", 1), ("lamp", 0), ("fan", 7)],
        delivery=[("lamp", 9), ("clock", 2), ("fan", 3)],
    )
    expect_rows(ran, [("bell", 1), ("clock", 2), ("fan", 10), ("lamp", 9)], ordered=True)


def test_an_empty_van():
    expect_rows(run_on(delivery=[]), [("drum", 4), ("kite", 10)], ordered=True)
`,
      hints: [
        "Run what you are given and read which rule refuses it.",
        "That conflict is the moment to update instead. Which row is `excluded`?",
        "SQLite needs a WHERE between a SELECT and ON CONFLICT, to tell it from a join's ON. `WHERE true` will do.",
      ],
    },
  ),
];
