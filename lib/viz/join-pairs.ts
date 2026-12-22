import type { Cell } from "@/components/viz/data-rows";

/**
 * Two small tables joined each way there is, with which rows made each row
 * of the result, and which found no partner. `tests/unit/viz-sql.test.ts`
 * runs the same joins in SQLite and Postgres.
 */

export const PEOPLE = [
  { id: 1, name: "Asha" },
  { id: 2, name: "Ravi" },
  { id: 3, name: "Kabir" },
];
export const RUNS = [
  { id: 11, owner_id: 1, model: "small" },
  { id: 12, owner_id: 1, model: "large" },
  { id: 13, owner_id: 2, model: "base" },
  { id: 14, owner_id: null as number | null, model: "tiny" },
];

export const JOINS = ["JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "CROSS JOIN"] as const;
export type Join = (typeof JOINS)[number];

export const joinSql = (join: Join) =>
  `SELECT p.name, r.model\nFROM people AS p\n${join} runs AS r${join === "CROSS JOIN" ? ";" : " ON r.owner_id = p.id;"}`;

/** One row of the result, and the rows, from 0, that made it: null on the side that had no partner. */
export type Pair = { person: number | null; run: number | null; cells: Cell[] };

export function joined(join: Join): Pair[] {
  const make = (person: number | null, run: number | null): Pair => ({
    person,
    run,
    cells: [person === null ? null : PEOPLE[person].name, run === null ? null : RUNS[run].model],
  });
  const pairs = PEOPLE.flatMap((p, i) =>
    RUNS.map((r, k) => ({ i, k, on: join === "CROSS JOIN" || r.owner_id === p.id })),
  ).filter(({ on }) => on);
  const rows = PEOPLE.flatMap((_, i) => {
    const mine = pairs.filter((pair) => pair.i === i).map((pair) => make(i, pair.k));
    return mine.length === 0 && (join === "LEFT JOIN" || join === "FULL JOIN") ? [make(i, null)] : mine;
  });
  const lonely = RUNS.map((_, k) => k).filter((k) => !pairs.some((pair) => pair.k === k));
  return join === "RIGHT JOIN" || join === "FULL JOIN" ? [...rows, ...lonely.map((k) => make(null, k))] : rows;
}
