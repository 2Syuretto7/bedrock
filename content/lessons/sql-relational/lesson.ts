import { defineLesson } from "@/content/types";

const RUNS = `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT,
  owner TEXT,
  loss REAL
);
INSERT INTO runs (id, model, owner, loss) VALUES
  (1, 'small', 'Asha', 2.31),
  (2, 'small', 'Ravi', 2.12),
  (3, 'base', 'Asha', 1.94),
  (4, 'base', 'Meera', NULL),
  (5, 'large', 'Ravi', 1.71),
  (6, 'large', 'Meera', 1.88);
`;

export const lesson = defineLesson({
  id: "sql-relational",
  title: "Tables and queries",
  dek: "A database keeps facts in tables that outlive your program, and answers questions about them. Learn what a row, a column and a key are, how to say which rows you want and in what order, and why a value nobody knows makes a condition neither true nor false.",
  minutes: 60,
  teaches: [
    {
      id: "sql.tables",
      title:
        "Tables: a relational database keeps its data in tables, each with a name and a fixed list of columns, every column with a name and a type; a row is one fact, one value in each column, and a table is a collection of rows in no order of its own; CREATE TABLE makes one, INSERT INTO names the columns and gives the rows, and a statement ends with a semicolon; keywords may be written in any case, text goes in single quotes, and double quotes name a column or a table",
    },
    {
      id: "sql.keys",
      title:
        "Keys: a primary key is a column, or several together, whose value names one row, so no two rows share it and it is never missing; an id made up for the purpose never has to change, as a name or an email may; a foreign key is a column that holds the key of a row in another table, says which row this one belongs to, and is refused when there is no such row; one row may be pointed at by many, and two foreign keys in a table of their own join many to many",
    },
    {
      id: "sql.select",
      title:
        "SELECT: it says which rows and columns you want, and never how to find them; FROM names the table, WHERE keeps the rows whose condition is true, SELECT works out the columns, DISTINCT drops repeats, ORDER BY sorts and LIMIT stops, in that order whatever order they are written in; conditions use =, <>, AND, OR, NOT, IN, BETWEEN, which includes both ends, and LIKE; AND binds tighter than OR; and without ORDER BY the rows may come in any order",
    },
    {
      id: "sql.null",
      title:
        "NULL: it marks a value that is missing or not known, and is not zero, empty text or equal to anything, itself included; a comparison or a sum with NULL gives NULL, so a condition can be true, false or unknown, and WHERE keeps only the true; false AND unknown is false and true OR unknown is true, and NOT unknown is still unknown; IS NULL and IS NOT NULL ask about it, COALESCE puts a value in its place, and x NOT IN a list with a NULL in it is never true",
    },
  ],
  requires: ["py.dicts", "py.boolean-logic", "py.none"],
  revisits: ["net.server", "logic.truth-tables", "ds.hash-tables", "py.precedence", "dm.relations"],
  links: [
    {
      type: "contrasts",
      from: "ds.hash-tables",
      to: "sql.keys",
      note: "A hash table gives one value for one key and loses both when the program ends. A primary key names one row in the same way, and the database keeps it, checks it and lets other tables point at it.",
    },
    {
      type: "contrasts",
      from: "logic.truth-tables",
      to: "sql.null",
      note: "A truth table has two values and a sentence or its negation is always true. SQL has a third, unknown, so a condition and its NOT can both fail to be true.",
    },
  ],
  tries: [
    {
      id: "sr-try-first",
      fileName: "query.sql",
      code: `${RUNS}\nSELECT model, loss\nFROM runs\nWHERE owner = 'Ravi';\n`,
    },
    {
      id: "sr-try-keys",
      fileName: "query.sql",
      code: `CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT
);
CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER REFERENCES people (id),
  model TEXT
);
INSERT INTO people (id, name) VALUES (1, 'Asha'), (2, 'Ravi');
INSERT INTO runs (id, owner_id, model) VALUES
  (1, 1, 'small'),
  (2, 1, 'base');

SELECT * FROM runs;
-- Nobody has the id 7.
INSERT INTO runs (id, owner_id, model) VALUES (3, 7, 'large');
`,
    },
    {
      id: "sr-try-null",
      fileName: "query.sql",
      code: `SELECT 1 = 1 AS same, 1 = 2 AS other, NULL = NULL AS nulls, NULL + 1 AS total;\n\n${RUNS}\nSELECT id FROM runs WHERE loss = NULL;\nSELECT id FROM runs WHERE loss IS NULL;\n`,
    },
  ],
});
