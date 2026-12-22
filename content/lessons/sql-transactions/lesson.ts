import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sql-transactions",
  title: "Transactions",
  dek: "A program can stop between any two statements, and a hundred others may be running beside it. Learn to make several changes into one, to know what a transaction may see of the others, and to keep two of them from undoing each other's work.",
  minutes: 60,
  teaches: [
    {
      id: "sql.transactions",
      title:
        "Transactions: BEGIN opens one, COMMIT makes all its changes count at once and ROLLBACK makes none of them; a crash or a lost connection before COMMIT is a rollback, and a statement alone is a transaction of its own; ACID says atomic, all or nothing, consistent, no constraint broken at the end, isolated, not seen half done, and durable, written to the log on disk before COMMIT answers; when no answer to COMMIT comes, you do not know which it was",
    },
    {
      id: "sql.isolation",
      title:
        "Isolation levels: Postgres keeps old versions of a row, so readers do not wait for writers and nobody sees what is not committed; at read committed, its default, each statement sees what was committed when it began, so two looks may differ; repeatable read takes one snapshot for the whole transaction, and refuses to change a row that another has changed since; two transactions that each read what the other changes can still leave a state neither would allow, write skew, which only serializable refuses; a refusal is a serialization failure, and the whole transaction is run again",
    },
    {
      id: "sql.row-locks",
      title:
        "Row locks: a row that a transaction has changed is locked until it ends, and another that wants to change it waits; to read a value, work something out and write it back loses an update when two do it at once, so do it in one statement, SET n = n - 1, or lock the row as you read it with FOR UPDATE, or write only if a version is still the one you read and try again if no row was changed; two that wait for each other are a deadlock, which Postgres ends by refusing one, and which locking in one order prevents; FOR UPDATE SKIP LOCKED lets workers take jobs from a table without waiting",
    },
  ],
  requires: ["sql.changes", "sql.constraints", "conc.races", "conc.locks", "conc.deadlock"],
  revisits: ["conc.atomics", "net.retries", "net.idempotency", "sys.files", "sql.explain"],
  links: [
    {
      type: "applies",
      from: "conc.races",
      to: "sql.row-locks",
      note: "A lost update is the counter race again: read, work out, write, with another in between. This time the shared memory is a table, and the threads are on different machines.",
    },
    {
      type: "contrasts",
      from: "conc.locks",
      to: "sql.isolation",
      note: "A lock keeps others out while you work. A snapshot lets everyone work at once on versions of their own, and finds out at the end whether that was all right.",
    },
    {
      type: "applies",
      from: "conc.atomics",
      to: "sql.row-locks",
      note: "UPDATE ... WHERE version = 4 is compare and swap: it writes only if nobody else has, and says whether it did.",
    },
  ],
  tries: [
    {
      id: "st-try-rollback",
      fileName: "query.sql",
      code: `CREATE TABLE accounts (
  name TEXT PRIMARY KEY,
  balance INTEGER NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (name, balance) VALUES ('Asha', 500), ('Ravi', 200);

BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE name = 'Asha';
SELECT * FROM accounts;
UPDATE accounts SET balance = balance + 300 WHERE name = 'Ravi';
ROLLBACK;

SELECT * FROM accounts;
`,
    },
    {
      id: "st-try-version",
      fileName: "query.sql",
      code: `CREATE TABLE prompts (
  id INTEGER PRIMARY KEY,
  body TEXT,
  version INTEGER
);
INSERT INTO prompts (id, body, version) VALUES (1, 'Be brief.', 4);

-- Two people read version 4. The first saves.
UPDATE prompts SET body = 'Be brief and kind.', version = 5
WHERE id = 1 AND version = 4
RETURNING version;

-- The second saves too, still going by version 4.
UPDATE prompts SET body = 'Be exact.', version = 5
WHERE id = 1 AND version = 4
RETURNING version;

SELECT * FROM prompts;
`,
    },
  ],
});
