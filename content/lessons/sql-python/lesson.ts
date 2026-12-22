import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-python",
  title: "SQL from Python",
  dek: "Most SQL is sent by programs. Learn to give a query its values without letting them rewrite it, to ask once instead of a thousand times, and to change the tables under a program that is running.",
  minutes: 60,
  teaches: [
    {
      id: "sql.drivers",
      title:
        "Drivers: a program opens a connection, sends SQL with execute and reads rows as tuples with fetchone, None when there is none, or fetchall; values go apart from the SQL, as parameters, ? in sqlite3 and %s in psycopg, with a tuple even for one, so text that looks like SQL is only text; glued in with an f-string it is run, which is SQL injection; names of tables and columns cannot be parameters and are chosen from a list of your own; and with db: commits if its block ends and rolls back if it raises",
    },
    {
      id: "sql.round-trips",
      title:
        "Round trips: every query waits for a message to go and come back, so one query for a list and one more for each of its rows, N + 1, is slow however quick each is; ask with a join or one IN, and write many rows in one statement or in batches; opening a connection takes several round trips, so a pool keeps some open and lends them, and when all are lent the next request waits, so give each back soon; and an answer that may be a little old is best not asked for at all, but cached",
    },
    {
      id: "sql.migrations",
      title:
        "Migrations: each change to the tables is a numbered script kept with the code, run once on every database, in order, in a transaction with a row that says it was; one that has run is never edited, but followed by another; while a new version is rolled out, old and new code use the same tables, so first add what is new, let both be written, fill in the old rows in batches, move the readers, and only then drop what is old; and a new column with NOT NULL needs a DEFAULT for the rows that are there",
    },
  ],
  requires: ["sql.transactions", "sql.changes", "sql.inner-joins", "py.context-managers", "net.latency"],
  revisits: [
    "net.caching",
    "net.rate-limits",
    "net.retries",
    "conc.semaphores",
    "py.f-strings",
    "py.tuples",
    "sql.isolation",
    "sql.row-locks",
    "sql.join-algorithms",
    "sql.normalisation",
    "sql.constraints",
  ],
  links: [
    {
      type: "applies",
      from: "py.context-managers",
      to: "sql.drivers",
      note: "The block of with db: is a transaction as a context manager. Leaving the block commits, and an exception on the way out rolls back.",
    },
    {
      type: "applies",
      from: "net.latency",
      to: "sql.round-trips",
      note: "A database is a server, and a query is a request. What it costs to ask is mostly the way there and back.",
    },
    {
      type: "applies",
      from: "conc.semaphores",
      to: "sql.round-trips",
      note: "A pool of ten connections is a semaphore of ten: whoever asks when all are lent waits until one comes back.",
    },
  ],
  tries: [
    {
      id: "sy-try-driver",
      fileName: "main.py",
      code: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)")

with db:
    db.executemany("INSERT INTO people (name) VALUES (?)", [("Asha",), ("Ravi",), ("D'Souza",)])

name = "D'Souza"
row = db.execute("SELECT id, name FROM people WHERE name = ?", (name,)).fetchone()
print(row)

try:
    with db:
        db.execute("INSERT INTO people (name) VALUES (?)", ("Meera",))
        db.execute("INSERT INTO people (name) VALUES (?)", ("Asha",))
except sqlite3.IntegrityError as error:
    print("refused:", error)

for row in db.execute("SELECT name FROM people ORDER BY name"):
    print(row)
`,
    },
    {
      id: "sy-try-trips",
      fileName: "main.py",
      code: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE runs (id INTEGER PRIMARY KEY, owner_id INTEGER REFERENCES people (id));
INSERT INTO people (id, name) VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO runs (id, owner_id) VALUES (1, 2), (2, 1), (3, 2), (4, 3), (5, 1);
""")

sent = []
db.set_trace_callback(sent.append)

page = []
for run_id, owner_id in db.execute("SELECT id, owner_id FROM runs ORDER BY id").fetchall():
    name = db.execute("SELECT name FROM people WHERE id = ?", (owner_id,)).fetchone()[0]
    page.append((run_id, name))
print(len(sent), "queries:", page)

sent.clear()
page = db.execute("""
SELECT r.id, p.name FROM runs AS r JOIN people AS p ON p.id = r.owner_id ORDER BY r.id
""").fetchall()
print(len(sent), "query:", page)
`,
    },
    {
      id: "sy-try-migrate",
      fileName: "main.py",
      code: `import sqlite3

MIGRATIONS = [
    (1, "CREATE TABLE runs (id INTEGER PRIMARY KEY, name TEXT)"),
    (2, "INSERT INTO runs (name) VALUES ('tiny'), ('base')"),
    (3, "ALTER TABLE runs ADD COLUMN status TEXT NOT NULL DEFAULT 'queued'"),
]


def bring_up_to_date(db):
    db.execute("CREATE TABLE IF NOT EXISTS migrations (number INTEGER PRIMARY KEY)")
    done = {number for (number,) in db.execute("SELECT number FROM migrations")}
    for number, sql in MIGRATIONS:
        if number not in done:
            db.execute(sql)
            db.execute("INSERT INTO migrations (number) VALUES (?)", (number,))
            db.commit()
            print("ran", number)


db = sqlite3.connect(":memory:")
bring_up_to_date(db)
bring_up_to_date(db)
print(db.execute("SELECT * FROM runs").fetchall())
`,
    },
  ],
});
