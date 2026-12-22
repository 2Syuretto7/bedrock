import "server-only";
import { amount, term, typedNumber, typedWord, writes } from "@/content/networking";
import { gives, script, table, trials, typedRows, writesSql } from "@/content/sql";

const ATOMIC = { concept: "sql.transactions", slot: "tx-atomic" };
const ACID = { concept: "sql.transactions", slot: "tx-acid" };
const READ = { concept: "sql.isolation", slot: "is-read" };
const SKEW = { concept: "sql.isolation", slot: "is-skew" };
const LOST = { concept: "sql.row-locks", slot: "lk-lost" };
const WAIT = { concept: "sql.row-locks", slot: "lk-wait" };

const accounts = table(
  "accounts",
  ["name TEXT PRIMARY KEY", "balance INTEGER NOT NULL CHECK (balance >= 0)"],
  [
    ["Asha", 500],
    ["Ravi", 200],
  ],
);
const stock = table("stock", ["item TEXT PRIMARY KEY", "n INTEGER"], [["kite", 10]]);
const jobs = table(
  "jobs",
  ["id INTEGER PRIMARY KEY", "owner TEXT"],
  [
    [1, "Asha"],
    [2, "Asha"],
    [3, "Ravi"],
  ],
);
const doctors = table(
  "doctors",
  ["name TEXT PRIMARY KEY", "on_call INTEGER"],
  [
    ["Asha", 1],
    ["Ravi", 1],
  ],
);

/** The questions written for Transactions, each served as written. */
export const questions = [
  // Transactions.
  gives(
    { ...ATOMIC, id: "tx-rolled-back", seconds: 50 },
    script(
      accounts,
      "BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE name = 'Asha';\nCOMMIT;\n\nBEGIN;\nUPDATE accounts SET balance = balance + 100 WHERE name = 'Ravi';\nROLLBACK;",
      "SELECT name, balance FROM accounts\nORDER BY name;",
    ),
    "Asha | 400\nRavi | 200",
    ["Asha | 400\nRavi | 300", "Asha | 500\nRavi | 200", "Asha | 500\nRavi | 300"],
    {
      explanation:
        "They are two transactions, and each stands or falls by itself. The first was committed and the second given up. Had both updates been in one, either both would count or neither.",
      hints: ["How many transactions are there?", "What does ROLLBACK undo, and how far back?"],
    },
  ),
  term(
    { ...ACID, id: "tx-which-promise", seconds: 40 },
    "COMMIT answers, and a moment later the power fails. When the server is back the change is there. Which promise is that?",
    "durable",
    ["atomic", "consistent", "isolated"],
    {
      explanation:
        "Durable. The change was in the log on disk before COMMIT answered, so the database could do it again when it came back.",
      hints: [
        "Is it about half-done changes, about rules, about others, or about lasting?",
        "What was written to disk first?",
      ],
    },
  ),
  term(
    { ...ATOMIC, id: "tx-crash-between", seconds: 45 },
    "BEGIN, take 300 from Asha, and then the server crashes before the next statement. What do the tables show when it is back?",
    "neither change",
    ["the first change", "both changes", "a damaged row"],
    {
      explanation:
        "Neither. There was no COMMIT, so the change to Asha's row is left out when the log is read again. The other had not been sent.",
      hints: ["Had COMMIT been reached?", "What does a crash count as?"],
    },
  ),
  term(
    { ...ACID, id: "tx-no-answer", seconds: 50 },
    "You send COMMIT, and the connection breaks before an answer comes. What do you know about the transaction?",
    "nothing for certain",
    ["it was committed", "it was rolled back", "it was half done"],
    {
      explanation:
        "It was either committed or not, and from your side nobody can say which. Never half, for it is atomic. That is why a request that matters carries a key, so that it can be sent again and count once.",
      hints: ["Could COMMIT have arrived before the connection broke?", "Could it have been lost on the way there?"],
    },
  ),
  typedWord(
    { ...ACID, id: "tx-way-out", seconds: 60 },
    "In Postgres an INSERT inside a transaction is refused. The next statement, a harmless SELECT, gives `current transaction is aborted`. Which statement gets you out of this?",
    "ROLLBACK",
    {
      accept: ["ROLL BACK", "ABORT"],
      explanation:
        "ROLLBACK ends the transaction and gives up what it had changed. Then begin again. COMMIT would end it too, and Postgres would roll back all the same, and answer ROLLBACK to say so.",
      hints: [
        "Can what was done before the error still be committed?",
        "How do you end a transaction without keeping it?",
      ],
    },
  ),
  typedNumber({ ...ATOMIC, id: "tx-alone", seconds: 75 }, "What number does this script give?", 750, {
    code: script(
      accounts,
      "UPDATE accounts SET balance = balance - 50 WHERE name = 'Ravi';\nBEGIN;\nUPDATE accounts SET balance = balance + 100 WHERE name = 'Asha';\nCOMMIT;\nBEGIN;\nDELETE FROM accounts;\nROLLBACK;",
      "SELECT SUM(balance) FROM accounts;",
    ),
    lang: "sql",
    run: "stdout",
    explanation:
      "The first UPDATE has no BEGIN, so it is a transaction by itself and counts at once: 150 for Ravi. Then Asha has 600. The DELETE is rolled back, and 600 + 150 is 750.",
    hints: ["What becomes of a statement outside BEGIN and COMMIT?", "Which of the changes are given up?"],
  }),
  writesSql(
    { ...ATOMIC, id: "tx-write-transfer", difficulty: 0.5 },
    "Move 150 rupees from Asha to Ravi and write it down in `transfers`, all in one transaction that is committed. The last query, which is given, shows the accounts.",
    {
      setup: script(accounts, "CREATE TABLE transfers (\n  from_name TEXT,\n  to_name TEXT,\n  amount INTEGER\n);"),
      starter:
        "UPDATE accounts SET balance = 350 WHERE name = 'Asha';\n\nSELECT name, balance FROM accounts\nORDER BY name;",
      solution:
        "BEGIN;\nUPDATE accounts SET balance = balance - 150 WHERE name = 'Asha';\nUPDATE accounts SET balance = balance + 150 WHERE name = 'Ravi';\nINSERT INTO transfers (from_name, to_name, amount) VALUES ('Asha', 'Ravi', 150);\nCOMMIT;\n\nSELECT name, balance FROM accounts\nORDER BY name;",
      tests: `def test_the_accounts():
    expect_rows(rows(), [("Asha", 350), ("Ravi", 350)], ordered=True)


def test_other_balances():
    ran = run_on(accounts=[("Asha", 150), ("Ravi", 0), ("Meera", 70)])
    expect_rows(ran, [("Asha", 0), ("Meera", 70), ("Ravi", 150)], ordered=True)


def test_it_is_written_down():
    expect_rows(table("transfers"), [("Asha", "Ravi", 150)])


def test_one_transaction_holds_all_three():
    words = [text.split()[0].upper() for text in statements()]
    inside = words[words.index("BEGIN") + 1 : words.index("COMMIT")] if "BEGIN" in words and "COMMIT" in words else []
    expect_equal(sorted(inside), ["INSERT", "UPDATE", "UPDATE"], "What is between BEGIN and COMMIT")
`,
      hints: [
        "BEGIN; the changes; COMMIT;",
        "Work the new balance out from the old one, so that it is right whatever it was.",
        "Three changes belong together: two accounts and the note.",
      ],
    },
  ),
  writesSql(
    { ...ACID, id: "tx-write-once", difficulty: 0.7 },
    "A payment to Ravi of 80 rupees, with the key `p-17`, may be sent twice. In one transaction, put the key in `payments`, unless it is there already, and add 80 to Ravi's balance only if it was not. Tip: record the payment as not `applied`, add what is not applied, and then mark it.",
    {
      setup: script(
        accounts,
        table(
          "payments",
          ["key TEXT PRIMARY KEY", "name TEXT", "amount INTEGER", "applied INTEGER"],
          [["p-16", "Asha", 40, 1]],
        ),
      ),
      starter:
        "BEGIN;\nINSERT INTO payments (key, name, amount, applied) VALUES ('p-17', 'Ravi', 80, 0);\nUPDATE accounts SET balance = balance + 80 WHERE name = 'Ravi';\nCOMMIT;\n\nSELECT name, balance FROM accounts\nORDER BY name;",
      solution:
        "BEGIN;\nINSERT INTO payments (key, name, amount, applied) VALUES ('p-17', 'Ravi', 80, 0)\nON CONFLICT (key) DO NOTHING;\nUPDATE accounts SET balance = balance + 80\nWHERE name = 'Ravi' AND EXISTS (SELECT 1 FROM payments WHERE key = 'p-17' AND applied = 0);\nUPDATE payments SET applied = 1 WHERE key = 'p-17';\nCOMMIT;\n\nSELECT name, balance FROM accounts\nORDER BY name;",
      tests: `def test_the_first_time():
    expect_rows(rows(), [("Asha", 500), ("Ravi", 280)], ordered=True)
    expect_rows(table("payments"), [("p-16", "Asha", 40, 1), ("p-17", "Ravi", 80, 1)])


def test_sent_again():
    ran = run_on(payments=[("p-16", "Asha", 40, 1), ("p-17", "Ravi", 80, 1)])
    expect_rows(ran, [("Asha", 500), ("Ravi", 200)], ordered=True, message="The payment was applied already")
    expect_rows(ran.table("payments"), [("p-16", "Asha", 40, 1), ("p-17", "Ravi", 80, 1)])


def test_other_balances():
    expect_rows(run_on(accounts=[("Ravi", 5), ("Zoya", 9)]), [("Ravi", 85), ("Zoya", 9)], ordered=True)
`,
      hints: [
        "ON CONFLICT (key) DO NOTHING leaves a payment that is there as it is.",
        "After that, `applied` says whether the money has been added.",
        "Add the money where a payment with this key and applied = 0 exists, and then set applied to 1.",
      ],
    },
  ),

  // Isolation.
  gives(
    { ...READ, id: "is-not-committed", seconds: 50 },
    script(
      stock,
      "A: BEGIN;\nA: UPDATE stock SET n = 7;\nB: SELECT n FROM stock;\nA: COMMIT;\nB: SELECT n FROM stock;",
    ),
    "10\n7",
    ["7\n7", "10\n10", "7\n10"],
    {
      explanation:
        "B first looks while A has not committed, and sees the old version, without waiting. After COMMIT the new one is there for everybody.",
      hints: ["Is A's change committed when B first looks?", "Does a reader wait for a writer in Postgres?"],
    },
    "sessions",
  ),
  gives(
    { ...READ, id: "is-two-looks", seconds: 60 },
    script(
      jobs,
      "A: BEGIN;\nA: SELECT COUNT(*) FROM jobs;\nB: INSERT INTO jobs (id, owner) VALUES (4, 'Meera');\nA: SELECT COUNT(*) FROM jobs;\nA: COMMIT;",
    ),
    "3\n4",
    ["3\n3", "4\n4", "4\n3"],
    {
      explanation:
        "At read committed, the default, each statement sees what was committed when it began. B's row was committed between the two, so the second look finds it: a phantom.",
      hints: ["No level is named, so which is it?", "When was B's INSERT committed?"],
    },
    "sessions",
  ),
  typedRows(
    { ...READ, id: "is-one-snapshot", seconds: 90 },
    script(
      stock,
      "A: BEGIN ISOLATION LEVEL REPEATABLE READ;\nA: SELECT n FROM stock;\nB: UPDATE stock SET n = n + 5;\nA: SELECT n FROM stock;\nA: COMMIT;\nA: SELECT n FROM stock;",
    ),
    "10\n10\n15",
    {
      explanation:
        "The snapshot is taken at A's first look and holds until A commits, whatever B does. After that A is in a new transaction and sees 15.",
      hints: ["When was A's snapshot taken?", "And when does A let it go?"],
    },
    "sessions",
  ),
  term(
    { ...SKEW, id: "is-which-level", seconds: 50 },
    "Two doctors are on call and one must stay. Each checks, sees two, and signs off, in the same second. What is the lowest level in Postgres that never lets both through?",
    "serializable",
    ["read committed", "repeatable read", "no level does"],
    {
      explanation:
        "Serializable. They change different rows, so nothing clashes at repeatable read, and each snapshot was sound. Only serializable asks whether the two could have run one after the other with this result.",
      hints: ["Do the two change the same row?", "Is it enough for each to see one snapshot?"],
    },
  ),
  term(
    { ...SKEW, id: "is-what-next", seconds: 45 },
    "A program at repeatable read is refused with a serialization failure, and rolls back. What should it send next?",
    "the whole transaction again",
    ["the refused statement again", "COMMIT again", "a bug report"],
    {
      explanation:
        "The whole transaction, from its first read. What it had read belonged to an old snapshot, and anything worked out from it may be wrong now. The failure is part of how these levels work, and no bug.",
      hints: ["Is what it read before still true?", "What did the rollback undo?"],
    },
  ),
  typedNumber({ ...SKEW, id: "is-nobody-left", seconds: 90 }, "What number does the last query give?", 0, {
    code: script(
      doctors,
      "A: BEGIN ISOLATION LEVEL REPEATABLE READ;\nB: BEGIN ISOLATION LEVEL REPEATABLE READ;\nA: SELECT SUM(on_call) FROM doctors;\nB: SELECT SUM(on_call) FROM doctors;\nA: UPDATE doctors SET on_call = 0 WHERE name = 'Asha';\nB: UPDATE doctors SET on_call = 0 WHERE name = 'Ravi';\nB: COMMIT;\nA: COMMIT;\nA: SELECT SUM(on_call) FROM doctors;",
    ),
    lang: "sessions",
    run: "stdout",
    explanation:
      "Both saw 2, both signed off, on different rows, and both commits went through. Nobody is on call. That is write skew, which one snapshot each does not prevent.",
    hints: ["Do A and B change the same row?", "Is either of them refused?"],
  }),
  typedWord(
    { ...SKEW, id: "is-refused", seconds: 90 },
    "One statement here is refused. By what name does Postgres call the failure, in two words?",
    "serialization failure",
    {
      code: script(
        stock,
        "A: BEGIN ISOLATION LEVEL REPEATABLE READ;\nA: SELECT n FROM stock;\nB: UPDATE stock SET n = 3;\nA: UPDATE stock SET n = n - 1;",
      ),
      lang: "sessions",
      run: "error",
      accept: ["serialisation failure", "a serialization failure"],
      explanation:
        "A serialization failure. The row has changed since A's snapshot, and to take one off a 10 that is no longer there would lose B's change. A must roll back and begin again.",
      hints: [
        "Which row does A change, and who changed it after A's snapshot?",
        "A program that gets this failure should try again.",
      ],
    },
  ),
  writes(
    { ...READ, id: "is-write-seen", difficulty: 0.7 },
    "Write `seen(versions, snapshot)`. `versions` are the versions of one row, oldest first, each `(value, committed_at)`, where `committed_at` is a time or `None` if it is not committed. Return the value that a transaction with a snapshot taken at time `snapshot` sees: the newest one committed by then. Return `None` if there is none.",
    {
      fileName: "main.py",
      starterCode: "def seen(versions, snapshot):\n    value, committed_at = versions[-1]\n    return value\n",
      solution:
        "def seen(versions, snapshot):\n    found = None\n    for value, committed_at in versions:\n        if committed_at is not None and committed_at <= snapshot:\n            found = value\n    return found\n",
      tests: `ROW = [(10, 1), (9, 5), (4, 8), (3, None)]


def test_sees_the_newest_by_then():
    expect_equal(seen(ROW, 6), 9)
    expect_equal(seen(ROW, 5), 9, "Committed at 5 is there for a snapshot at 5")
    expect_equal(seen(ROW, 4), 10)


def test_never_sees_what_is_not_committed():
    expect_equal(seen(ROW, 100), 4)
    expect_equal(seen([("new", None)], 50), None)


def test_a_row_that_was_not_there_yet():
    expect_equal(seen(ROW, 0), None)
    expect_equal(seen([], 3), None)


def test_time_nought_is_a_time():
    expect_equal(seen([("first", 0), ("second", 2)], 1), "first")
`,
      hints: [
        "Go through the versions from the oldest and remember the last one that will do.",
        "Two things rule a version out: it is not committed, or it was committed later.",
        "0 is a time. Compare with None by `is not None`.",
      ],
    },
  ),

  // Row locks.
  amount(
    { ...LOST, id: "lk-two-nines", seconds: 60 },
    "Two kites are sold. What number does the last query give?",
    9,
    [8, 10, 7],
    {
      code: script(
        stock,
        "-- Each program reads the stock, takes one off and writes it back.\nA: SELECT n FROM stock;\nB: SELECT n FROM stock;\nA: UPDATE stock SET n = 9;\nB: UPDATE stock SET n = 9;\nA: SELECT n FROM stock;",
      ),
      lang: "sessions",
      run: "stdout",
      explanation:
        "Both read 10 and both worked out 9. B's write goes over A's with the same number, and one sale has left no trace. It is the counter race, with a table for shared memory.",
      hints: ["What did B read, and when?", "Follow the value of n line by line."],
    },
  ),
  amount({ ...LOST, id: "lk-in-one", seconds: 60 }, "What number does the last query give?", 8, [9, 10, 7], {
    code: script(
      stock,
      "A: BEGIN;\nA: UPDATE stock SET n = n - 1;\nB: UPDATE stock SET n = n - 1;\nA: COMMIT;\nA: SELECT n FROM stock;",
    ),
    lang: "sessions",
    run: "stdout",
    explanation:
      "B's UPDATE waits for A's lock. When A commits, B takes one off the row as it is then, 9, and leaves 8. The sum is done by the database with the row locked, so nothing comes between.",
    hints: ["Can B change the row while A holds it?", "Which n does B's statement take one off, in the end?"],
  }),
  term(
    { ...WAIT, id: "lk-who-waits", seconds: 50 },
    "At read committed, A has changed row 1 and not committed. Which of these, sent by B, has to wait?",
    "UPDATE of row 1",
    ["SELECT of row 1", "UPDATE of row 2", "INSERT of row 9"],
    {
      explanation:
        "The lock is on row 1, against others who would change it. A plain SELECT reads the old version, and other rows are nobody's business.",
      hints: ["What is locked: the table, or a row?", "Do readers wait for writers?"],
    },
  ),
  term(
    { ...WAIT, id: "lk-one-order", seconds: 45 },
    "Every transfer changes two rows of `accounts`. What makes a deadlock between two transfers impossible?",
    "locking in one order",
    ["a longer timeout", "an index on name", "reading before writing"],
    {
      explanation:
        "If every transfer changes the row whose key comes first before the other, then of two that share a row one gets ahead and the other waits with nothing in its hands that the first could want. A longer timeout only makes the wait longer.",
      hints: ["A deadlock is a circle of waiting.", "What would each have to hold for a circle to close?"],
    },
  ),
  typedWord(
    { ...WAIT, id: "lk-circle", seconds: 90 },
    "One of these statements is refused. By what name does Postgres call it, in two words?",
    "deadlock detected",
    {
      code: script(
        accounts,
        "A: BEGIN;\nB: BEGIN;\nA: UPDATE accounts SET balance = balance - 10 WHERE name = 'Asha';\nB: UPDATE accounts SET balance = balance - 20 WHERE name = 'Ravi';\nA: UPDATE accounts SET balance = balance + 10 WHERE name = 'Ravi';\nB: UPDATE accounts SET balance = balance + 20 WHERE name = 'Asha';",
      ),
      lang: "sessions",
      run: "error",
      accept: ["a deadlock", "deadlock"],
      explanation:
        "A holds Asha's row and wants Ravi's, and B holds Ravi's and wants Asha's. Neither can go on, so Postgres refuses one, and the other gets its lock. If both took the rows in order of name, the second would wait at the start and there would be no circle.",
      hints: [
        "Which row does each hold, and which does it wait for?",
        "What do you call it when each waits for the other?",
      ],
    },
  ),
  typedNumber({ ...LOST, id: "lk-old-version", seconds: 80 }, "How many rows does the last statement change?", 0, {
    code: script(
      table("notes", ["id INTEGER PRIMARY KEY", "body TEXT", "version INTEGER"], [[1, "draft", 4]]),
      "UPDATE notes SET body = 'by Asha', version = version + 1\nWHERE id = 1 AND version = 4;\n\nUPDATE notes SET body = 'by Ravi', version = version + 1\nWHERE id = 1 AND version = 4\nRETURNING id;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "None. Asha's save made it version 5, so Ravi's condition holds for no row. A count of 0 tells Ravi's program that somebody was quicker, and that it should read again before it writes.",
    hints: ["What is the version after the first statement?", "For which rows is the second condition true?"],
  }),
  writesSql(
    { ...WAIT, id: "lk-write-claim", difficulty: 0.7 },
    "Let worker `w7` claim one job, in one statement: the job with the least `id` among those with no worker. Set its `worker`, and give back its `id` and `task`. If there is none, no row comes back.",
    {
      setup: table(
        "tasks",
        ["id INTEGER PRIMARY KEY", "task TEXT", "worker TEXT"],
        [
          [1, "resize", "w2"],
          [2, "embed", null],
          [3, "index", null],
        ],
      ),
      starter: "SELECT id, task FROM tasks\nWHERE worker IS NULL\nORDER BY id\nLIMIT 1;",
      solution:
        "UPDATE tasks SET worker = 'w7'\nWHERE id = (SELECT MIN(id) FROM tasks WHERE worker IS NULL)\nRETURNING id, task;",
      tests: `def test_claims_the_first_free():
    expect_rows(rows(), [(2, "embed")])
    expect_rows(table("tasks"), [(1, "resize", "w2"), (2, "embed", "w7"), (3, "index", None)])


def test_other_tasks():
    ran = run_on(tasks=[(9, "late", None), (4, "early", None), (2, "taken", "w1")])
    expect_rows(ran, [(4, "early")])
    expect_rows(ran.table("tasks"), [(9, "late", None), (4, "early", "w7"), (2, "taken", "w1")])


def test_nothing_free():
    ran = run_on(tasks=[(1, "a", "w1"), (2, "b", "w7")])
    expect_rows(ran, [])
    expect_rows(ran.table("tasks"), [(1, "a", "w1"), (2, "b", "w7")])


def test_it_is_one_statement():
    changes = [text for text in statements() if text.split()[0].upper() not in ("CREATE", "INSERT")]
    expect_equal(len(changes), 1, "Statements after the table is filled")
`,
      hints: [
        "Between a SELECT and an UPDATE after it another worker may claim the same job.",
        "The WHERE of an UPDATE may have a subquery in it.",
        "RETURNING gives back the columns of the row that was changed.",
      ],
    },
  ),
  writesSql(
    { ...LOST, id: "lk-write-save", difficulty: 0.6 },
    "Save the text `Be exact.` as prompt 2, which was read at version 6. It must be saved only if version 6 is still the one there, the version goes up by one, and the new version comes back. If somebody was quicker, nothing changes and no row comes back.",
    {
      setup: table(
        "prompts",
        ["id INTEGER PRIMARY KEY", "body TEXT", "version INTEGER"],
        [
          [1, "Be kind.", 6],
          [2, "Be brief.", 6],
        ],
      ),
      starter: "UPDATE prompts SET body = 'Be exact.'\nWHERE id = 2\nRETURNING version;",
      solution:
        "UPDATE prompts SET body = 'Be exact.', version = version + 1\nWHERE id = 2 AND version = 6\nRETURNING version;",
      tests: `${trials([{ name: "nobody_was_quicker", rows: [[7]] }])}


def test_only_that_prompt():
    expect_rows(table("prompts"), [(1, "Be kind.", 6), (2, "Be exact.", 7)])


def test_somebody_was_quicker():
    ran = run_on(prompts=[(1, "Be kind.", 6), (2, "Be funny.", 7)])
    expect_rows(ran, [])
    expect_rows(ran.table("prompts"), [(1, "Be kind.", 6), (2, "Be funny.", 7)])
`,
      hints: [
        "What must be true of the row for the save to be safe?",
        "Say it in the WHERE, beside the id.",
        "SET may change two columns, with a comma between them.",
      ],
    },
  ),
];
