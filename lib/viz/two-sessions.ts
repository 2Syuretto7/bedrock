/**
 * Two sessions in Postgres at each isolation level, statement by statement,
 * with what each statement gave. `tests/unit/viz-sql.test.ts` plays every
 * one on two connections to a real server.
 */

export const LEVELS = ["read committed", "repeatable read", "serializable"] as const;
export type Level = (typeof LEVELS)[number];
export const STORIES = ["reads it twice", "both take one", "both go off call"] as const;
export type Story = (typeof STORIES)[number];

const SETUP: Record<Story, string> = {
  "reads it twice":
    "CREATE TABLE stock (item TEXT PRIMARY KEY, n INTEGER);\nINSERT INTO stock (item, n) VALUES ('kite', 10);",
  "both take one":
    "CREATE TABLE stock (item TEXT PRIMARY KEY, n INTEGER);\nINSERT INTO stock (item, n) VALUES ('kite', 10);",
  "both go off call":
    "CREATE TABLE doctors (name TEXT PRIMARY KEY, on_call INTEGER);\nINSERT INTO doctors (name, on_call) VALUES ('Asha', 1), ('Ravi', 1);",
};

const LINES: Record<Story, string[]> = {
  "reads it twice": [
    "A: BEGIN",
    "A: SELECT n FROM stock;",
    "B: UPDATE stock SET n = 4;",
    "A: SELECT n FROM stock;",
    "A: COMMIT;",
    "A: SELECT n FROM stock;",
  ],
  "both take one": [
    "A: BEGIN",
    "A: SELECT n FROM stock;",
    "B: BEGIN",
    "B: SELECT n FROM stock;",
    "A: UPDATE stock SET n = 9;",
    "B: UPDATE stock SET n = 9;",
    "A: COMMIT;",
    "B: COMMIT;",
    "A: SELECT n FROM stock;",
  ],
  "both go off call": [
    "A: BEGIN",
    "A: SELECT SUM(on_call) FROM doctors;",
    "B: BEGIN",
    "B: SELECT SUM(on_call) FROM doctors;",
    "A: UPDATE doctors SET on_call = 0 WHERE name = 'Asha';",
    "B: UPDATE doctors SET on_call = 0 WHERE name = 'Ravi';",
    "A: COMMIT;",
    "B: COMMIT;",
    "A: SELECT SUM(on_call) FROM doctors;",
  ],
};

const FAILS = "could not serialize access due to concurrent update";
const SKEWED = "could not serialize access due to read/write dependencies among transactions";

/** What each statement gave: a value, how it ended, or the error that refused it. */
const GAVE: Record<Story, Record<Level, string[]>> = {
  "reads it twice": {
    "read committed": ["ok", "10", "ok", "4", "ok", "4"],
    "repeatable read": ["ok", "10", "ok", "10", "ok", "4"],
    serializable: ["ok", "10", "ok", "10", "ok", "4"],
  },
  "both take one": {
    "read committed": ["ok", "10", "ok", "10", "ok", "ok", "ok", "ok", "9"],
    "repeatable read": ["ok", "10", "ok", "10", "ok", FAILS, "ok", "rolled back", "9"],
    serializable: ["ok", "10", "ok", "10", "ok", FAILS, "ok", "rolled back", "9"],
  },
  "both go off call": {
    "read committed": ["ok", "2", "ok", "2", "ok", "ok", "ok", "ok", "0"],
    "repeatable read": ["ok", "2", "ok", "2", "ok", "ok", "ok", "ok", "0"],
    serializable: ["ok", "2", "ok", "2", "ok", "ok", "ok", SKEWED, "1"],
  },
};

const SAYS: Record<Story, Record<Level, string>> = {
  "reads it twice": {
    "read committed":
      "Each statement sees what was committed when it began, so the second look gives another number. If A has worked something out from the first, it is wrong now.",
    "repeatable read":
      "A sees one snapshot, taken at its first statement, for the whole of its transaction. B did not have to wait: the old version of the row was kept for A.",
    serializable: "As with repeatable read: one snapshot for the whole transaction.",
  },
  "both take one": {
    "read committed":
      "Two kites were sold and the stock went down by one. B waited for A's lock and then wrote a 9 it had worked out from the old 10. Nothing was refused: an update was lost.",
    "repeatable read":
      "B's row has changed since its snapshot, so B is refused and has to begin again, and will then read 9 and write 8. No sale is lost, as long as B's program tries again.",
    serializable: "As with repeatable read: B is refused, and must run its whole transaction again.",
  },
  "both go off call": {
    "read committed":
      "Each saw two on call, and each left the other to it. They changed different rows, so neither waited, and now nobody is on call.",
    "repeatable read":
      "The snapshots were sound and the rows were different, so nothing was refused, and nobody is on call. This is write skew: each decided by what the other was changing.",
    serializable:
      "Postgres noticed that the two could not have run one after the other with this result, and refused the second. Trying again, B sees one on call and stays.",
  },
};

export const setupOf = (story: Story) => SETUP[story];
/** The transcript, as a question on two sessions writes it. */
export const linesOf = (story: Story, level: Level) =>
  LINES[story].map((line) =>
    line.endsWith("BEGIN")
      ? `${line}${level === "read committed" ? "" : ` ISOLATION LEVEL ${level.toUpperCase()}`};`
      : line,
  );
export const gaveOf = (story: Story, level: Level) => GAVE[story][level];
export const saysOf = (story: Story, level: Level) => SAYS[story][level];

/** The statement that waits for the other session's lock, and the one that lets it go on. */
export const waitOf = (story: Story): { waits: number; until: number } | null =>
  story === "both take one" ? { waits: 5, until: 6 } : null;
