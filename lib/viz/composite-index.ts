/**
 * An index on two columns, in either order, and the entries a query reads in
 * it. `tests/unit/viz-sql.test.ts` checks each plan against SQLite's own.
 */

export type Entry = { id: number; model: string; day: number };
export const RUNS: Entry[] = [
  { id: 1, model: "small", day: 1 },
  { id: 2, model: "base", day: 1 },
  { id: 3, model: "large", day: 2 },
  { id: 4, model: "base", day: 3 },
  { id: 5, model: "small", day: 3 },
  { id: 6, model: "large", day: 3 },
  { id: 7, model: "base", day: 4 },
  { id: 8, model: "small", day: 4 },
  { id: 9, model: "large", day: 5 },
  { id: 10, model: "base", day: 6 },
];

export const ORDERS = ["model, day", "day, model"] as const;
export type Order = (typeof ORDERS)[number];

export const ASKS = ["model = 'base'", "model = 'base' AND day = 3", "model = 'base' AND day > 3", "day = 3"] as const;
export type Ask = (typeof ASKS)[number];

export const TABLE_SQL = "CREATE TABLE runs (id INTEGER PRIMARY KEY, model TEXT, day INTEGER, loss REAL);";
export const indexSql = (order: Order) => `CREATE INDEX runs_by\nON runs (${order});`;
export const querySql = (ask: Ask) => `SELECT id, loss FROM runs\nWHERE ${ask}`;

/** What the index is searched by; null when it cannot be, and the table is read. */
const SEARCHED: Record<Order, Record<Ask, string | null>> = {
  "model, day": {
    "model = 'base'": "model=?",
    "model = 'base' AND day = 3": "model=? AND day=?",
    "model = 'base' AND day > 3": "model=? AND day>?",
    "day = 3": null,
  },
  "day, model": {
    "model = 'base'": null,
    "model = 'base' AND day = 3": "day=? AND model=?",
    "model = 'base' AND day > 3": "day>?",
    "day = 3": "day=?",
  },
};

/** SQLite's plan for the query, with that index. */
export const planOf = (order: Order, ask: Ask) => {
  const by = SEARCHED[order][ask];
  return by === null ? "SCAN runs" : `SEARCH runs USING INDEX runs_by (${by})`;
};

export const matches = (ask: Ask, e: Entry) =>
  (!ask.includes("model") || e.model === "base") &&
  (!ask.includes("day = 3") || e.day === 3) &&
  (!ask.includes("day > 3") || e.day > 3);

/** The index's entries in its order, each with whether the query reads it there and whether its row is wanted. */
export function entries(order: Order, ask: Ask): (Entry & { read: boolean; wanted: boolean })[] {
  const by = SEARCHED[order][ask];
  const byModel = (a: Entry, b: Entry) => (a.model < b.model ? -1 : a.model > b.model ? 1 : 0);
  const sorted = [...RUNS].sort((a, b) =>
    order === "model, day" ? byModel(a, b) || a.day - b.day : a.day - b.day || byModel(a, b),
  );
  const read = (e: Entry) =>
    by !== null &&
    (!by.includes("model=?") || e.model === "base") &&
    (!by.includes("day=?") || e.day === 3) &&
    (!by.includes("day>?") || e.day > 3);
  return sorted.map((e) => ({ ...e, read: read(e), wanted: matches(ask, e) }));
}
