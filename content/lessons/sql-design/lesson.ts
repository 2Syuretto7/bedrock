import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-design",
  title: "Schema design",
  dek: "Tables outlive the programs that write to them, and so do their mistakes. Learn to write each fact in one place, to give the database rules it will not let anyone break, and to change rows safely, twice over if need be.",
  minutes: 60,
  teaches: [
    {
      id: "sql.normalisation",
      title:
        "Normal forms: a set of columns determines another when rows that agree on the first always agree on the second; a fact written in many rows can be changed in some and not others, lost with the last row that carries it, or have no row to go in; so one value to a cell, and every column that is not in a key depends on the key, the whole key and nothing but the key; split a table on what determines what, and join it back; many to many is a table of pairs; keep a copy only on purpose, when a query you have measured needs it, and a price at the time of sale is no copy",
    },
    {
      id: "sql.constraints",
      title:
        "Constraints: NOT NULL, UNIQUE, CHECK, PRIMARY KEY and REFERENCES are rules the database holds every row to, whichever program writes it, and a statement that would break one is refused whole; CHECK lets a row through when its condition is true or NULL, and UNIQUE lets NULLs repeat, so add NOT NULL; UNIQUE over two columns is about the pair; ON DELETE says whether rows that point at a deleted one stop it, go with it or lose the link; a check in a program instead can be beaten by two requests at once",
    },
    {
      id: "sql.changes",
      title:
        "Changing rows: INSERT takes rows or a query, UPDATE sets columns and DELETE removes rows where the condition is true, every row when there is none, so run it as a SELECT first; the right of SET reads the row as it was; RETURNING gives back the rows touched; INSERT ... ON CONFLICT (key) DO UPDATE SET x = excluded.x puts a row in or brings the one there up to date in one statement, and DO NOTHING leaves it, so the same request sent twice does no harm unless it adds",
    },
  ],
  requires: ["sql.keys", "sql.inner-joins", "sql.null", "sql.having"],
  revisits: ["dm.functions", "conc.races", "net.idempotency", "net.retries", "sql.window-frames", "sql.subqueries"],
  links: [
    {
      type: "formalises",
      from: "sql.normalisation",
      to: "dm.functions",
      note: "To say that a column determines another is to say that the pairs in the table are a function: each value of the first goes with one value of the second.",
    },
    {
      type: "applies",
      from: "net.idempotency",
      to: "sql.changes",
      note: "A request with a key may be sent twice and count once. A unique key and ON CONFLICT are how the server keeps that promise.",
    },
  ],
  tries: [
    {
      id: "sd-try-split",
      fileName: "query.sql",
      code: `CREATE TABLE wide (
  id INTEGER PRIMARY KEY,
  model TEXT,
  owner TEXT,
  email TEXT
);
INSERT INTO wide (id, model, owner, email) VALUES
  (1, 'small', 'Asha', 'asha@lab.in'),
  (2, 'small', 'Ravi', 'ravi@lab.in'),
  (3, 'base', 'Asha', 'asha@lab.in');

CREATE TABLE people (
  name TEXT PRIMARY KEY,
  email TEXT NOT NULL
);
INSERT INTO people (name, email)
SELECT DISTINCT owner, email FROM wide;

SELECT * FROM people;

SELECT w.id, w.model, p.name, p.email
FROM wide AS w
JOIN people AS p ON p.name = w.owner
ORDER BY w.id;
`,
    },
    {
      id: "sd-try-refuse",
      fileName: "query.sql",
      code: `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'queued',
  epochs INTEGER CHECK (epochs > 0),
  CHECK (status IN ('queued', 'running', 'done'))
);

INSERT INTO runs (id, name, epochs) VALUES (1, 'tiny', 3);
INSERT INTO runs (id, name) VALUES (2, 'base');
SELECT * FROM runs;

INSERT INTO runs (id, name, epochs) VALUES (3, 'large', 0);
`,
    },
    {
      id: "sd-try-upsert",
      fileName: "query.sql",
      code: `CREATE TABLE usage (
  person TEXT PRIMARY KEY,
  hours INTEGER NOT NULL
);

INSERT INTO usage (person, hours) VALUES ('Asha', 4)
ON CONFLICT (person) DO UPDATE SET hours = usage.hours + excluded.hours;

INSERT INTO usage (person, hours) VALUES ('Asha', 3), ('Ravi', 2)
ON CONFLICT (person) DO UPDATE SET hours = usage.hours + excluded.hours
RETURNING person, hours;
`,
    },
  ],
});
