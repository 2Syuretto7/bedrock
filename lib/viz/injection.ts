/**
 * What a login form's text does to a query it is glued into, and to one it
 * is given to as a parameter. `tests/unit/viz-sql.test.ts` runs each of these
 * in Python's sqlite3.
 */

export const USERS = [
  { name: "Asha", code: "k1-77" },
  { name: "D'Souza", code: "m4-02" },
  { name: "Ravi", code: "z9-51" },
];

export const SCRIPT = `CREATE TABLE users (name TEXT PRIMARY KEY, code TEXT NOT NULL);
INSERT INTO users (name, code) VALUES ('Asha', 'k1-77'), ('D''Souza', 'm4-02'), ('Ravi', 'z9-51');`;

/** What is typed as the name; the code typed is always wrong. */
export const TYPED = ["Asha", "D'Souza", "Asha' --", "x' OR 1 = 1 --"] as const;
export type Typed = (typeof TYPED)[number];
export const WRONG_CODE = "guess";

export const WAYS = ["glued together", "as parameters"] as const;
export type Way = (typeof WAYS)[number];

export const PYTHON: Record<Way, string> = {
  "glued together": `db.execute(f"""SELECT name FROM users
WHERE name = '{name}' AND code = '{code}'""")`,
  "as parameters": `db.execute("""SELECT name FROM users
WHERE name = ? AND code = ?""", (name, code))`,
};

/** The SQL that the database is asked to read. */
export const sentSql = (way: Way, name: Typed) =>
  way === "glued together"
    ? `SELECT name FROM users\nWHERE name = '${name}' AND code = '${WRONG_CODE}'`
    : "SELECT name FROM users\nWHERE name = ? AND code = ?";

export type Outcome = { rows: string[]; error?: string; says: string };

export const OUTCOMES: Record<Way, Record<Typed, Outcome>> = {
  "glued together": {
    Asha: { rows: [], says: "The code is wrong, so no row, and no way in. It looks as though it works." },
    "D'Souza": {
      rows: [],
      error: 'near "Souza": syntax error',
      says: "The quote in the name ends the text early, and what follows is no SQL. An honest person is locked out by their own name.",
    },
    "Asha' --": {
      rows: ["Asha"],
      says: "The quote ends the name, and -- makes a comment of all the rest, the check of the code with it. In as Asha, with no code.",
    },
    "x' OR 1 = 1 --": {
      rows: ["Asha", "D'Souza", "Ravi"],
      says: "Now the condition is true for every row. The typed text has become part of the program, and whoever types it writes your query.",
    },
  },
  "as parameters": {
    Asha: { rows: [], says: "The code is wrong, so no row." },
    "D'Souza": { rows: [], says: "The name is only a name, quote and all. With the right code it would be found." },
    "Asha' --": {
      rows: [],
      says: "The query was read before the text was put in its place. The text is compared with names, and nobody is called that.",
    },
    "x' OR 1 = 1 --": {
      rows: [],
      says: "A strange name, and no user has it. Nothing typed here can change what the query asks.",
    },
  },
};
