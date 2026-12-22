import type { Cell } from "@/components/viz/data-rows";

/**
 * The same facts kept in one wide table and in two, and what each change does
 * to them. `tests/unit/viz-sql.test.ts` runs every change in SQLite and
 * Postgres.
 */

export const LAYOUTS = ["one table", "two tables"] as const;
export type Layout = (typeof LAYOUTS)[number];

export const EVENTS = [
  "nothing yet",
  "Asha's address changes",
  "one row is missed",
  "run 4 is deleted",
  "Omar joins",
] as const;
export type Event = (typeof EVENTS)[number];

export type Shown = {
  name: string;
  columns: string[];
  rows: { cells: Cell[]; note?: string }[];
};

const WIDE = `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT NOT NULL,
  owner TEXT,
  email TEXT
);
INSERT INTO runs (id, model, owner, email) VALUES
  (1, 'small', 'Asha', 'asha@lab.in'),
  (2, 'small', 'Ravi', 'ravi@lab.in'),
  (3, 'base', 'Asha', 'asha@lab.in'),
  (4, 'base', 'Meera', 'meera@lab.in');
`;
const SPLIT = `CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT
);
CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  model TEXT NOT NULL,
  owner_id INTEGER REFERENCES people (id)
);
INSERT INTO people (id, name, email) VALUES
  (1, 'Asha', 'asha@lab.in'),
  (2, 'Ravi', 'ravi@lab.in'),
  (3, 'Meera', 'meera@lab.in');
INSERT INTO runs (id, model, owner_id) VALUES
  (1, 'small', 1),
  (2, 'small', 2),
  (3, 'base', 1),
  (4, 'base', 3);
`;
export const SETUP: Record<Layout, string> = { "one table": WIDE, "two tables": SPLIT };

const wide = (rows: Shown["rows"]): Shown[] => [{ name: "runs", columns: ["id", "model", "owner", "email"], rows }];
const split = (people: Shown["rows"], runs: Shown["rows"]): Shown[] => [
  { name: "people", columns: ["id", "name", "email"], rows: people },
  { name: "runs", columns: ["id", "model", "owner_id"], rows: runs },
];
const row = (cells: Cell[], note?: string) => ({ cells, note });

const ASHA = row([1, "small", "Asha", "asha@lab.in"]);
const RAVI = row([2, "small", "Ravi", "ravi@lab.in"]);
const ASHA_TOO = row([3, "base", "Asha", "asha@lab.in"]);
const MEERA = row([4, "base", "Meera", "meera@lab.in"]);
const PEOPLE = [row([1, "Asha", "asha@lab.in"]), row([2, "Ravi", "ravi@lab.in"]), row([3, "Meera", "meera@lab.in"])];
const RUNS = [row([1, "small", 1]), row([2, "small", 2]), row([3, "base", 1]), row([4, "base", 3])];

/** What is run, the tables it leaves, whether it is refused, and what to make of it. */
export type Outcome = { sql: string | null; tables: Shown[]; refused?: string; says: string; bad?: boolean };

const MOVED = "asha@new.in";
export const OUTCOMES: Record<Layout, Record<Event, Outcome>> = {
  "one table": {
    "nothing yet": {
      sql: null,
      tables: wide([ASHA, RAVI, ASHA_TOO, MEERA]),
      says: "Every run carries its owner's address. Asha has two runs, so one fact is written twice.",
    },
    "Asha's address changes": {
      sql: `UPDATE runs SET email = '${MOVED}' WHERE owner = 'Asha';`,
      tables: wide([
        row([1, "small", "Asha", MOVED], "changed"),
        RAVI,
        row([3, "base", "Asha", MOVED], "changed"),
        MEERA,
      ]),
      says: "One fact changed, and two rows had to. With a thousand runs it would be a thousand.",
    },
    "one row is missed": {
      sql: `UPDATE runs SET email = '${MOVED}' WHERE id = 1;`,
      tables: wide([row([1, "small", "Asha", MOVED], "changed"), RAVI, ASHA_TOO, MEERA]),
      bad: true,
      says: "Now the table says two things. Asha has two addresses, nothing was refused, and no query can tell you which is right.",
    },
    "run 4 is deleted": {
      sql: "DELETE FROM runs WHERE id = 4;",
      tables: wide([ASHA, RAVI, ASHA_TOO]),
      bad: true,
      says: "You deleted a run and lost a person. That row was the only place where Meera's address was written.",
    },
    "Omar joins": {
      sql: "INSERT INTO runs (owner, email) VALUES ('Omar', 'omar@lab.in');",
      tables: wide([ASHA, RAVI, ASHA_TOO, MEERA]),
      refused: "not null",
      bad: true,
      says: "Refused: a row here is a run, and a run has a model. Until Omar starts one, there is nowhere to write the address.",
    },
  },
  "two tables": {
    "nothing yet": {
      sql: null,
      tables: split(PEOPLE, RUNS),
      says: "Each address is written once. A run holds only its owner's id, and a join puts the address beside it when you want it.",
    },
    "Asha's address changes": {
      sql: `UPDATE people SET email = '${MOVED}' WHERE id = 1;`,
      tables: split([row([1, "Asha", MOVED], "changed"), ...PEOPLE.slice(1)], RUNS),
      says: "One fact, one row. Both of Asha's runs have the new address the moment they are joined to it.",
    },
    "one row is missed": {
      sql: `UPDATE people SET email = '${MOVED}' WHERE id = 1;`,
      tables: split([row([1, "Asha", MOVED], "changed"), ...PEOPLE.slice(1)], RUNS),
      says: "There is no second row to miss. The table cannot disagree with itself, because it says the thing only once.",
    },
    "run 4 is deleted": {
      sql: "DELETE FROM runs WHERE id = 4;",
      tables: split(PEOPLE, RUNS.slice(0, 3)),
      says: "The run has gone and Meera has not.",
    },
    "Omar joins": {
      sql: "INSERT INTO people (id, name, email) VALUES (4, 'Omar', 'omar@lab.in');",
      tables: split([...PEOPLE, row([4, "Omar", "omar@lab.in"], "new")], RUNS),
      says: "A person is a row of their own, with runs or without.",
    },
  },
};
