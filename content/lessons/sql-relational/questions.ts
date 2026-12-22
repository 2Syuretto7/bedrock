import "server-only";
import { amount, term, typedNumber, typedWord } from "@/content/networking";
import { gives, script, table, trials, typedRows, writesSql } from "@/content/sql";

const TABLES = { concept: "sql.tables", slot: "tb-tables" };
const KEYS = { concept: "sql.keys", slot: "ky-keys" };
const WHERE = { concept: "sql.select", slot: "se-where" };
const ORDER = { concept: "sql.select", slot: "se-order" };
const UNKNOWN = { concept: "sql.null", slot: "nl-unknown" };
const CARE = { concept: "sql.null", slot: "nl-care" };

const BOOKS = ["id INTEGER PRIMARY KEY", "title TEXT", "pages INTEGER"];
const books = table("books", BOOKS, [
  [1, "Emma", 474],
  [2, "Gora", 624],
  [3, "Kim", 368],
  [4, "Ulysses", 730],
]);

const STAFF = ["id INTEGER PRIMARY KEY", "name TEXT", "city TEXT", "age INTEGER"];
const staff = table("staff", STAFF, [
  [1, "Asha", "Pune", 41],
  [2, "Ravi", "Kochi", 29],
  [3, "Meera", "Pune", 25],
  [4, "Kabir", "Delhi", 38],
  [5, "Lata", "Kochi", 52],
]);

const GUESTS = ["id INTEGER PRIMARY KEY", "name TEXT", "city TEXT", "age INTEGER"];
const guests = table("guests", GUESTS, [
  [1, "Asha", "Pune", 41],
  [2, "Ravi", null, 29],
  [3, "Meera", "Kochi", null],
  [4, "Kabir", "Pune", 35],
  [5, "Lata", null, null],
]);

/** The questions written for Tables and queries, each served as written. */
export const questions = [
  // Tables.
  term(
    { ...TABLES, id: "tb-one-book", seconds: 25 },
    "A library keeps its books in a table. Which part of the table holds everything about one book?",
    "a row",
    ["a column", "a key", "a type"],
    {
      explanation:
        "A row: one value in each column, all about one book. A column runs the other way, and holds the title of every book.",
      hints: ["Read across, or down?", "One fact is one of these."],
    },
  ),
  amount(
    { ...TABLES, id: "tb-new-column", seconds: 35 },
    "A table has 6 columns and 250 rows. A seventh column is added. How many new cells must the database find a value for?",
    250,
    [1, 7, 1750],
    {
      check: "250 * 7 - 250 * 6",
      explanation: "One in each row, so 250. Every row has a value in every column, even if that value is NULL.",
      hints: ["Every row has a cell in every column.", "How many rows are there?"],
    },
  ),
  term(
    { ...TABLES, id: "tb-phone-type", seconds: 35 },
    "A phone number such as 0802 555 0134 goes in a column of its own. Which type suits it?",
    "TEXT",
    ["INTEGER", "REAL", "BOOLEAN"],
    {
      explanation:
        "TEXT. An INTEGER would drop the 0 at the front and refuse a + or a space, and nobody ever adds two phone numbers. A column holds a number when arithmetic on it means something.",
      hints: ["What would an INTEGER do to the 0 at the front?", "Do you ever add two of them up?"],
    },
  ),
  typedNumber(
    { ...TABLES, id: "tb-two-inserts", seconds: 60, difficulty: 0.25 },
    "How many rows does this query give?",
    7,
    {
      code: script(
        table(
          "tools",
          ["name TEXT", "price INTEGER"],
          [
            ["saw", 340],
            ["file", 90],
            ["saw", 340],
          ],
        ),
        "INSERT INTO tools (name, price) VALUES ('drill', 2100);\nINSERT INTO tools (name, price) VALUES ('vice', 900), ('saw', 340), ('plane', 760);",
        "SELECT name FROM tools;",
      ),
      lang: "sql",
      run: "lines",
      explanation:
        "Three, then one, then three more: 7. The three saws are three rows. Nothing says that two rows may not be alike, as this table has no key.",
      hints: ["Each bracket after VALUES is one row.", "Does anything stop two rows from being the same?"],
    },
  ),
  typedRows(
    { ...TABLES, id: "tb-named-columns", seconds: 75 },
    script(
      "CREATE TABLE books (id INTEGER, title TEXT, pages INTEGER);\nINSERT INTO books (pages, id, title) VALUES\n  (474, 2, 'Emma'),\n  (368, 1, 'Kim');",
      "SELECT title, pages\nFROM books\nORDER BY id;",
    ),
    "Kim | 368\nEmma | 474",
    {
      explanation:
        "INSERT names its columns in an order of its own, so 474 is the pages of Emma, whose id is 2. The query then shows title and pages, by id: Kim first.",
      hints: ["Match each value to the column named in the same place after INSERT INTO.", "Which book has the id 1?"],
    },
  ),
  typedNumber(
    { ...TABLES, id: "tb-whole-division", seconds: 45 },
    "What does this query give, in SQLite and in Postgres?",
    3,
    {
      code: "SELECT 19 / 5;\n",
      lang: "sql",
      run: "stdout",
      explanation:
        "Both numbers are INTEGERs, so the result is one too, and the part after the point is dropped: 3. Write `19 / 5.0` or `19 * 1.0 / 5` for 3.8.",
      hints: ["What are the types of 19 and 5?", "It is `//` in Python, not `/`."],
    },
  ),
  writesSql(
    { ...TABLES, id: "tb-make-table", difficulty: 0.5 },
    "Make a table `datasets` with three columns: `id`, a whole number that is its primary key, `name`, text, and `size_gb`, a float. Then put these three rows in it: 1, `web`, 812.5; 2, `books`, 41.2; 3, `code`, 96.",
    {
      setup: "-- Make the table and fill it.",
      starter: "CREATE TABLE datasets (\n  id INTEGER PRIMARY KEY,\n  name TEXT\n);",
      solution:
        "CREATE TABLE datasets (\n  id INTEGER PRIMARY KEY,\n  name TEXT,\n  size_gb REAL\n);\nINSERT INTO datasets (id, name, size_gb) VALUES\n  (1, 'web', 812.5),\n  (2, 'books', 41.2),\n  (3, 'code', 96);",
      tests: `def test_the_three_rows():
    expect_rows(query("SELECT id, name, size_gb FROM datasets"), [(1, "web", 812.5), (2, "books", 41.2), (3, "code", 96)])


def test_it_takes_more_rows():
    expect_accepted("INSERT INTO datasets (id, name, size_gb) VALUES (4, 'math', 0.25)")
    expect_accepted("INSERT INTO datasets (name, id) VALUES ('logs', 5)")
    expect_rows(query("SELECT name, size_gb FROM datasets WHERE id > 3"), [("math", 0.25), ("logs", None)])


def test_id_is_the_primary_key():
    expect_refused("INSERT INTO datasets (id, name, size_gb) VALUES (2, 'more', 1.5)", "UNIQUE")


def test_the_types():
    declared = [(name, kind.upper()) for name, kind in query("SELECT name, type FROM pragma_table_info('datasets')")]
    expect_equal([name for name, kind in declared], ["id", "name", "size_gb"])
    expect_equal(declared[1][1], "TEXT", "the type of name")
    expect_equal(declared[2][1] in ("REAL", "FLOAT", "DOUBLE PRECISION"), True, "size_gb is a float")
`,
      hints: [
        "CREATE TABLE datasets, then the columns in brackets with a comma between them.",
        "Say PRIMARY KEY after the type of `id`.",
        "One INSERT INTO can give all three rows, each in its own brackets.",
      ],
    },
  ),
  writesSql(
    { ...TABLES, id: "tb-add-rows", difficulty: 0.25 },
    "Add two books to the table: id 8, *Milk Teeth*, 184 pages, and id 9, *Ravi's Game*, 96 pages. Then give the title and the pages of every book, whatever is in the table.",
    {
      setup: books,
      starter: "-- Add the two books here.\n\nSELECT title\nFROM books;",
      solution:
        "INSERT INTO books (id, title, pages) VALUES\n  (8, 'Milk Teeth', 184),\n  (9, 'Ravi''s Game', 96);\n\nSELECT title, pages\nFROM books;",
      tests: trials(
        [
          {
            name: "all_six_books",
            rows: [
              ["Emma", 474],
              ["Gora", 624],
              ["Kim", 368],
              ["Ulysses", 730],
              ["Milk Teeth", 184],
              ["Ravi's Game", 96],
            ],
          },
          {
            name: "with_another_library",
            on: { books: [[3, "Malgudi Days", 150]] },
            rows: [
              ["Malgudi Days", 150],
              ["Milk Teeth", 184],
              ["Ravi's Game", 96],
            ],
          },
        ],
        { columns: ["title", "pages"] },
      ),
      hints: [
        "INSERT INTO books (id, title, pages) VALUES, then a bracket for each book.",
        "Inside single quotes, an apostrophe is written as two of them.",
      ],
    },
  ),

  // Keys.
  term(
    { ...KEYS, id: "ky-one-to-many", seconds: 40 },
    "An author may write many books, and here each book has exactly one author. Which table should hold the foreign key?",
    "books",
    ["authors", "both tables", "a third table"],
    {
      explanation:
        "books, as `author_id`. Each book has one author, so there is one value to hold. An author would need a list of books, and a cell holds one value.",
      hints: ["Which side has only one of the other?", "A cell holds a single value."],
    },
  ),
  term(
    { ...KEYS, id: "ky-many-to-many", seconds: 40 },
    "A student takes many courses, and a course has many students. Where do the foreign keys go?",
    "a third table",
    ["students", "courses", "both tables"],
    {
      explanation:
        "A third table, with a row for each student on each course and a foreign key to either side. Neither side has just one of the other, so neither can hold its key.",
      hints: ["Could a student's row hold all of their courses?", "What is there one of for each pair?"],
    },
  ),
  term(
    { ...KEYS, id: "ky-made-up", seconds: 40 },
    "Which of these makes the safest primary key for a table of customers?",
    "a made-up id",
    ["their email address", "their full name", "their phone number"],
    {
      explanation:
        "An id that means nothing. Names are shared, and emails and phones change, and then every order that pointed at the old value points at nobody.",
      hints: ["Which of them could change one day?", "Which could two people share?"],
    },
  ),
  term(
    { ...KEYS, id: "ky-delete-parent", seconds: 45, difficulty: 0 },
    "`orders.customer_id` references `customers (id)`, with nothing more said. Asha has three orders. What happens to `DELETE FROM customers` for Asha's row?",
    "it is refused",
    ["her orders go too", "her orders get NULL", "it goes through unchecked"],
    {
      explanation:
        "It is refused, since three orders would point at nobody. The other two can be asked for, with ON DELETE CASCADE and ON DELETE SET NULL, but never happen unless the table says so.",
      hints: ["What would the three orders point at?", "A foreign key makes a promise. Would it still hold?"],
    },
  ),
  typedNumber(
    { ...KEYS, id: "ky-refused-line", seconds: 60, difficulty: 0.25 },
    "The database refuses one line of this script and stops there. Which line is it?",
    6,
    {
      code: "CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE beds (id INTEGER PRIMARY KEY, room_id INTEGER REFERENCES rooms (id));\nINSERT INTO rooms (id, name) VALUES (1, 'Neem'), (2, 'Peepal');\nINSERT INTO beds (id, room_id) VALUES (10, 2);\nINSERT INTO beds (id, room_id) VALUES (11, 2);\nINSERT INTO beds (id, room_id) VALUES (10, 1);\nINSERT INTO beds (id, room_id) VALUES (12, 3);\n",
      lang: "sql",
      run: "line",
      explanation:
        "Line 6: there is already a bed 10, and `id` is the primary key. Two beds in room 2 are fine. Line 7 would be refused as well, as there is no room 3, but the script never gets there.",
      hints: ["`room_id` may repeat. Which column may not?", "It stops at the first refusal."],
    },
  ),
  typedWord(
    { ...KEYS, id: "ky-which-constraint", seconds: 60 },
    "The last statement is refused. By which kind of key: primary or foreign?",
    "foreign key",
    {
      accept: ["foreign", "the foreign key", "a foreign key"],
      code: script(
        table(
          "teams",
          ["id INTEGER PRIMARY KEY", "name TEXT"],
          [
            [1, "data"],
            [2, "evals"],
          ],
        ),
        table(
          "people",
          ["id INTEGER PRIMARY KEY", "name TEXT", "team_id INTEGER REFERENCES teams (id)"],
          [
            [1, "Asha", 1],
            [2, "Ravi", 1],
          ],
        ),
        "INSERT INTO people (id, name, team_id) VALUES (3, 'Asha', 4);",
      ),
      lang: "sql",
      run: "error",
      explanation:
        "The foreign key: there is no team 4. The id 3 is new, so the primary key is content, and nothing says that two people may not both be called Asha.",
      hints: ["Is the id 3 taken?", "Is there a team 4?"],
    },
  ),
  typedNumber(
    { ...KEYS, id: "ky-pair-limit", seconds: 60 },
    "`loans` has the primary key `(member_id, book_id)`, and foreign keys to `members`, with 6 rows, and `books`, with 9. What is the most rows `loans` can hold?",
    54,
    {
      check: "len({(m, b) for m in range(6) for b in range(9)})",
      explanation:
        "Each pair of a member and a book at most once: 6 times 9 is 54. So this table cannot record that someone borrowed the same book twice. For that the key would need the date as well.",
      hints: ["The key is the pair, not either half.", "How many pairs are there?"],
    },
  ),
  writesSql(
    { ...KEYS, id: "ky-two-tables", difficulty: 0.5 },
    "`singers` has `id`, a whole number and its primary key, and `name`, text. Make a second table, `songs`, with `id`, a whole number and its primary key, `title`, text, and `singer_id`, which says who sings it and must be a singer who exists.",
    {
      setup: "-- singers is made. Now make songs.",
      starter: "CREATE TABLE singers (\n  id INTEGER PRIMARY KEY,\n  name TEXT\n);",
      solution:
        "CREATE TABLE singers (\n  id INTEGER PRIMARY KEY,\n  name TEXT\n);\nCREATE TABLE songs (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  singer_id INTEGER REFERENCES singers (id)\n);",
      tests: `def test_a_singer_and_two_songs():
    expect_accepted("INSERT INTO singers (id, name) VALUES (1, 'Lata'), (2, 'Kishore')")
    expect_accepted("INSERT INTO songs (id, title, singer_id) VALUES (1, 'Lag Ja Gale', 1), (2, 'Ajeeb Dastan', 1)")


def test_one_singer_for_each_id():
    expect_refused("INSERT INTO singers (id, name) VALUES (1, 'Asha')", "UNIQUE")


def test_one_song_for_each_id():
    expect_refused("INSERT INTO songs (id, title, singer_id) VALUES (2, 'Roop Tera Mastana', 2)", "UNIQUE")


def test_the_singer_must_exist():
    expect_refused("INSERT INTO songs (id, title, singer_id) VALUES (3, 'Unknown', 9)", "FOREIGN KEY")


def test_a_singer_with_songs_stays():
    expect_refused("DELETE FROM singers WHERE id = 1", "FOREIGN KEY")
    expect_accepted("DELETE FROM singers WHERE id = 2")
`,
      hints: [
        "PRIMARY KEY goes after the type of the column.",
        "A foreign key is REFERENCES, then the other table and its column in brackets.",
      ],
    },
  ),
  writesSql(
    { ...KEYS, id: "ky-pair-table" },
    "Players and teams are made below. A player may play for several teams, and a team has many players. Make a table `memberships` with `player_id` and `team_id`, both of which must exist, so that no player is in the same team twice.",
    {
      setup: `${table(
        "players",
        ["id INTEGER PRIMARY KEY", "name TEXT"],
        [
          [1, "Smriti"],
          [2, "Jemimah"],
        ],
      )}\n${table(
        "teams",
        ["id INTEGER PRIMARY KEY", "name TEXT"],
        [
          [1, "Mumbai"],
          [2, "Delhi"],
        ],
      )}`,
      starter: "CREATE TABLE memberships (\n  player_id INTEGER,\n  team_id INTEGER\n);",
      solution:
        "CREATE TABLE memberships (\n  player_id INTEGER REFERENCES players (id),\n  team_id INTEGER REFERENCES teams (id),\n  PRIMARY KEY (player_id, team_id)\n);",
      tests: `def test_many_on_both_sides():
    expect_accepted("INSERT INTO memberships (player_id, team_id) VALUES (1, 1), (1, 2), (2, 1)")


def test_never_the_same_pair_twice():
    expect_refused("INSERT INTO memberships (player_id, team_id) VALUES (1, 2)", "UNIQUE")
    expect_accepted("INSERT INTO memberships (player_id, team_id) VALUES (2, 2)")


def test_both_must_exist():
    expect_refused("INSERT INTO memberships (player_id, team_id) VALUES (3, 1)", "FOREIGN KEY")
    expect_refused("INSERT INTO memberships (player_id, team_id) VALUES (1, 3)", "FOREIGN KEY")
`,
      hints: [
        "Each column REFERENCES its own table.",
        "The key is the two together, so it cannot follow one column. Write it on a line of its own.",
        "PRIMARY KEY, then both columns in brackets.",
      ],
    },
  ),

  // SELECT.
  term(
    { ...WHERE, id: "se-first-clause", seconds: 35 },
    "A query has SELECT, FROM, WHERE and ORDER BY. In what SQL says the query means, which of them comes first?",
    "FROM",
    ["SELECT", "WHERE", "ORDER BY"],
    {
      explanation:
        "FROM: there is nothing to choose from until the table is named. Then WHERE, then SELECT, then ORDER BY. SELECT is only written first.",
      hints: ["It is not the one written first.", "What must there be before a row can be tested?"],
    },
  ),
  gives(
    { ...WHERE, id: "se-and-or", seconds: 60 },
    script(staff, "SELECT name\nFROM staff\nWHERE city = 'Pune' OR city = 'Kochi' AND age > 50\nORDER BY name;"),
    "Asha\nLata\nMeera",
    ["Lata", "Asha\nLata", "Asha\nLata\nMeera\nRavi"],
    {
      explanation:
        "AND goes first, so this is Pune, whatever the age, or Kochi and over 50. Asha and Meera are in Pune, and Lata is in Kochi and 52. With brackets round the OR, only Lata would be left.",
      hints: ["Which binds tighter, AND or OR?", "Put the brackets in as SQL reads it."],
    },
  ),
  amount({ ...WHERE, id: "se-between", seconds: 45 }, "How many rows does this query give?", 3, [1, 2, 5], {
    code: script(staff, "SELECT name\nFROM staff\nWHERE age BETWEEN 29 AND 41;"),
    lang: "sql",
    run: "lines",
    explanation: "BETWEEN includes both ends: 29, 38 and 41. Leaving the ends out would give only Kabir.",
    hints: ["Are 29 and 41 in or out?", "Read it as two comparisons joined with AND."],
  }),
  term(
    { ...ORDER, id: "se-no-order", seconds: 40 },
    "Rows were inserted with ids 1, 2 and 3, in that order. A query has no ORDER BY. In which order must a database give them?",
    "any order",
    ["the order inserted", "by primary key", "the newest first"],
    {
      accept: ["no particular order", "no order"],
      explanation:
        "Any order it likes. It often looks like the order inserted, until the table grows or a row changes. If the order matters, say ORDER BY.",
      hints: ["A table is a collection, not a list.", "Which part of the query promised an order?"],
    },
  ),
  typedRows(
    { ...ORDER, id: "se-two-sorts", seconds: 90 },
    script(staff, "SELECT city, name\nFROM staff\nWHERE age < 50\nORDER BY city DESC, age;"),
    "Pune | Meera\nPune | Asha\nKochi | Ravi\nDelhi | Kabir",
    {
      explanation:
        "Lata goes, being 52. Cities run backwards: Pune, Kochi, Delhi. Within Pune, the ages go up, as DESC belongs only to the column before it: Meera is 25 and Asha 41.",
      hints: ["Sort by city first. The second column only settles ties.", "What does DESC apply to?"],
    },
  ),
  typedNumber({ ...ORDER, id: "se-distinct", seconds: 60 }, "How many rows does this query give?", 4, {
    code: script(
      table(
        "visits",
        ["day TEXT", "city TEXT", "mood TEXT"],
        [
          ["Mon", "Pune", "good"],
          ["Tue", "Pune", "good"],
          ["Wed", "Pune", "bad"],
          ["Thu", "Kochi", "good"],
          ["Fri", "Kochi", "good"],
          ["Sat", "Delhi", "bad"],
        ],
      ),
      "SELECT DISTINCT city, mood\nFROM visits;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "DISTINCT drops rows that repeat whole, over both columns: Pune good, Pune bad, Kochi good and Delhi bad. It does not make the cities differ.",
    hints: ["It compares whole rows of the result.", "List the pairs of city and mood."],
  }),
  typedWord(
    { ...ORDER, id: "se-alias", seconds: 60 },
    "In Postgres `SELECT price * count AS total FROM sales WHERE total > 500 ORDER BY total;` fails, saying that the column `total` does not exist. Which clause can it not be used in?",
    "WHERE",
    {
      accept: ["the WHERE clause", "WHERE clause"],
      explanation:
        "WHERE is done before SELECT, so the name does not exist yet. ORDER BY comes after, and may use it. Write the sum again: `WHERE price * count > 500`. SQLite lets it pass, and Postgres is right.",
      hints: ["`total` is named by SELECT.", "Which clause is done before SELECT?"],
    },
  ),
  writesSql(
    { ...WHERE, id: "se-short-or-old", difficulty: 0.5 },
    "Give the id and the name of the staff who live in Pune or Kochi and are younger than 45, the youngest first, and by name among those of the same age.",
    {
      setup: staff,
      starter: "SELECT *\nFROM staff;",
      solution: "SELECT id, name\nFROM staff\nWHERE city IN ('Pune', 'Kochi') AND age < 45\nORDER BY age, name;",
      tests: trials(
        [
          {
            name: "the_staff_shown",
            rows: [
              [3, "Meera"],
              [2, "Ravi"],
              [1, "Asha"],
            ],
          },
          {
            name: "the_edges",
            on: {
              staff: [
                [1, "Zoya", "Kochi", 45],
                [2, "Omar", "Kochi", 44],
                [3, "Divya", "Delhi", 20],
                [4, "Bina", "Pune", 60],
                [5, "Arun", "Pune", 44],
              ],
            },
            rows: [
              [5, "Arun"],
              [2, "Omar"],
            ],
          },
          { name: "nobody_there", on: { staff: [[1, "Divya", "Surat", 20]] }, rows: [] },
        ],
        { ordered: true },
      ),
      hints: [
        "Both conditions must hold, and the first is a choice of two.",
        "If you use OR, put brackets round it, or use IN.",
        "ORDER BY takes a list: the second column settles ties.",
      ],
    },
  ),
  writesSql(
    { ...ORDER, id: "se-best-deals" },
    "Give the item and what is still owed for it, `price * count - paid`, as a column called `owed`, for the three sales with the most owing. Leave out those with nothing owing. Break ties by item, in alphabetical order.",
    {
      setup: table(
        "sales",
        ["id INTEGER PRIMARY KEY", "item TEXT", "price INTEGER", "count INTEGER", "paid INTEGER"],
        [
          [1, "kite", 250, 4, 1000],
          [2, "reel", 90, 10, 100],
          [3, "tail", 20, 5, 0],
          [4, "drum", 700, 1, 200],
          [5, "flute", 300, 2, 100],
          [6, "bell", 50, 3, 20],
        ],
      ),
      starter: "SELECT item, price * count - paid\nFROM sales;",
      solution:
        "SELECT item, price * count - paid AS owed\nFROM sales\nWHERE price * count - paid > 0\nORDER BY owed DESC, item\nLIMIT 3;",
      tests: trials(
        [
          {
            name: "the_sales_shown",
            rows: [
              ["reel", 800],
              ["drum", 500],
              ["flute", 500],
            ],
          },
          {
            name: "only_two_owe",
            on: {
              sales: [
                [1, "kite", 10, 10, 100],
                [2, "drum", 10, 3, 5],
                [3, "bell", 10, 3, 40],
                [4, "tail", 5, 6, 0],
              ],
            },
            rows: [
              ["tail", 30],
              ["drum", 25],
            ],
          },
        ],
        { ordered: true, columns: ["item", "owed"] },
      ),
      hints: [
        "AS names a column.",
        "WHERE is done before SELECT, so it cannot use the new name everywhere. Write the sum again there.",
        "Sort by what is owed, the most first, and then by item, and stop after three.",
      ],
    },
  ),

  // NULL.
  term(
    { ...UNKNOWN, id: "nl-equals-null", seconds: 30 },
    "What does `NULL = NULL` give?",
    "NULL",
    ["true", "false", "an error"],
    {
      accept: ["unknown"],
      explanation:
        "NULL. Two values that nobody knows may or may not be the same. To ask whether something is NULL, write IS NULL.",
      hints: ["Asha's age is unknown, and so is Ravi's. Are they the same age?", "It is not an error to ask."],
    },
  ),
  term(
    { ...UNKNOWN, id: "nl-false-and", seconds: 40 },
    "`age` is NULL. What does `1 > 2 AND age > 30` give?",
    "false",
    ["true", "NULL", "an error"],
    {
      explanation:
        "false. 1 > 2 is false, and false AND anything is false, whatever the age turns out to be. Only when the answer would depend on the unknown is it NULL.",
      hints: ["Try the unknown part as true, and then as false.", "Do the two answers agree?"],
    },
  ),
  amount({ ...UNKNOWN, id: "nl-not-over", seconds: 50 }, "How many rows does this query give?", 1, [2, 3, 5], {
    code: script(guests, "SELECT name\nFROM guests\nWHERE NOT (age > 30);"),
    lang: "sql",
    run: "lines",
    explanation:
      "Only Ravi, who is 29. The ages of Meera and Lata are NULL, so `age > 30` is unknown for them, and so is its opposite. WHERE keeps only what is true.",
    hints: ["What is `age > 30` when the age is NULL?", "And NOT of that?"],
  }),
  gives(
    { ...CARE, id: "nl-coalesce", seconds: 60 },
    script(
      table(
        "bills",
        ["id INTEGER PRIMARY KEY", "amount INTEGER", "discount INTEGER"],
        [
          [1, 500, 50],
          [2, 300, null],
          [3, 200, 0],
        ],
      ),
      "SELECT id, amount - COALESCE(discount, 0)\nFROM bills\nORDER BY id;",
    ),
    "1 | 450\n2 | 300\n3 | 200",
    ["1 | 450\n2 | NULL\n3 | 200", "1 | 450\n3 | 200", "1 | 450\n2 | 0\n3 | 200"],
    {
      explanation:
        "COALESCE gives its first value that is not NULL: 50, then 0 for the missing one, then 0. Without it, 300 - NULL would be NULL.",
      hints: ["COALESCE gives the first of its values that is not NULL.", "Work out the discount first, row by row."],
    },
  ),
  typedNumber({ ...CARE, id: "nl-not-in-null", seconds: 60 }, "How many rows does this query give?", 0, {
    code: script(guests, "SELECT name\nFROM guests\nWHERE age NOT IN (41, 35, NULL);"),
    lang: "sql",
    run: "lines",
    explanation:
      "None. For Ravi it asks: is 29 not 41, and not 35, and not equal to something unknown? True, true and unknown make unknown. With a NULL in the list, NOT IN is never true.",
    hints: ["Write it out as three comparisons joined with AND.", "What does the last one give?"],
  }),
  typedRows(
    { ...UNKNOWN, id: "nl-null-sums", seconds: 90 },
    script(
      table(
        "marks",
        ["name TEXT", "maths INTEGER", "art INTEGER"],
        [
          ["Asha", 70, 20],
          ["Ravi", 55, null],
          ["Meera", null, null],
        ],
      ),
      "SELECT name, maths + art, art IS NULL AS missed\nFROM marks\nWHERE maths > 50 OR art IS NULL\nORDER BY name;",
    ),
    "Asha | 90 | 0\nMeera | NULL | 1\nRavi | NULL | 1",
    {
      prompt: "What rows does this query give? The last column is 1 for true and 0 for false, as SQLite shows them.",
      explanation:
        "All three rows pass: unknown OR true is true for Meera. A sum with a NULL in it is NULL. IS NULL is always true or false, never unknown.",
      hints: ["Does Meera pass the WHERE? One side is unknown and the other true.", "What is 55 + NULL?"],
    },
  ),
  typedWord(
    { ...UNKNOWN, id: "nl-true-or", seconds: 45 },
    "`score` is NULL. What does `score > 10 OR 2 < 5` give: true, false or NULL?",
    "true",
    {
      explanation:
        "true. 2 < 5 is true, and anything OR true is true, whatever the score turns out to be. So a condition with a NULL in it is not always unknown.",
      hints: ["Put true in place of the unknown part, and then false.", "Does it change the answer?"],
    },
  ),
  writesSql(
    { ...CARE, id: "nl-not-pune", difficulty: 0.5 },
    "Give the names of the guests who are not known to come from Pune: those from somewhere else, and those whose city nobody wrote down.",
    {
      setup: guests,
      starter: "SELECT name\nFROM guests\nWHERE city <> 'Pune';",
      solution: "SELECT name\nFROM guests\nWHERE city <> 'Pune' OR city IS NULL;",
      tests: trials([
        { name: "the_guests_shown", rows: [["Ravi"], ["Meera"], ["Lata"]] },
        {
          name: "others",
          on: {
            guests: [
              [1, "Omar", null, 20],
              [2, "Zoya", "Pune", null],
              [3, "Divya", "Surat", 31],
            ],
          },
          rows: [["Omar"], ["Divya"]],
        },
        { name: "all_from_pune", on: { guests: [[1, "Zoya", "Pune", 18]] }, rows: [] },
      ]),
      hints: [
        "For a guest with no city, is `city <> 'Pune'` true, false or unknown?",
        "Ask for the missing ones as well, in words of their own.",
      ],
    },
  ),
  writesSql(
    { ...CARE, id: "nl-oldest-first" },
    "Give each guest's name and age, the oldest first, with those of unknown age at the end, in alphabetical order. Show the city as a third column called `city`, with `unknown` where it is missing.",
    {
      setup: guests,
      starter: "SELECT name, age, city\nFROM guests\nORDER BY age DESC;",
      solution: "SELECT name, age, COALESCE(city, 'unknown') AS city\nFROM guests\nORDER BY age DESC NULLS LAST, name;",
      tests: trials(
        [
          {
            name: "the_guests_shown",
            rows: [
              ["Asha", 41, "Pune"],
              ["Kabir", 35, "Pune"],
              ["Ravi", 29, "unknown"],
              ["Lata", null, "unknown"],
              ["Meera", null, "Kochi"],
            ],
          },
          {
            name: "others",
            on: {
              guests: [
                [1, "Zoya", null, null],
                [2, "Omar", "Surat", 0],
                [3, "Arun", null, null],
                [4, "Divya", "", 18],
              ],
            },
            rows: [
              ["Divya", 18, ""],
              ["Omar", 0, "Surat"],
              ["Arun", null, "unknown"],
              ["Zoya", null, "unknown"],
            ],
          },
        ],
        { ordered: true, columns: ["name", "age", "city"] },
      ),
      hints: [
        "COALESCE gives a value in place of a NULL, and AS names the column again.",
        "Postgres puts NULLs first when it sorts DESC, and SQLite last. Say which you want.",
        "The name settles the ties, and rows with no age are all tied.",
      ],
    },
  ),
];
