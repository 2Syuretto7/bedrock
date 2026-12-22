import type { Cell } from "@/components/viz/data-rows";

/**
 * One query taken step by step, in the order SQL defines it: FROM, WHERE,
 * SELECT, ORDER BY and LIMIT, over a table with a NULL in it. Each row's
 * condition is true, false or unknown, and WHERE keeps only the true ones.
 * `tests/unit/viz-sql.test.ts` runs the same queries in SQLite and Postgres.
 */

export type Run = { id: number; model: string; owner: string; loss: number | null };

export const RUNS: Run[] = [
  { id: 1, model: "small", owner: "Asha", loss: 2.31 },
  { id: 2, model: "small", owner: "Ravi", loss: 2.12 },
  { id: 3, model: "base", owner: "Asha", loss: 1.94 },
  { id: 4, model: "base", owner: "Meera", loss: null },
  { id: 5, model: "large", owner: "Ravi", loss: 1.71 },
  { id: 6, model: "large", owner: "Meera", loss: 1.88 },
];

/** True, false, or null for unknown, as SQL works a condition out. */
export type Truth = boolean | null;

export const and = (a: Truth, b: Truth): Truth =>
  a === false || b === false ? false : a === null || b === null ? null : true;
export const or = (a: Truth, b: Truth): Truth =>
  a === true || b === true ? true : a === null || b === null ? null : false;
export const not = (a: Truth): Truth => (a === null ? null : !a);
const less = (a: number | null, b: number): Truth => (a === null ? null : a < b);
const differs = (a: number | null, b: number): Truth => (a === null ? null : a !== b);

export const CONDITIONS = {
  "loss < 2": (r: Run) => less(r.loss, 2),
  "NOT loss < 2": (r: Run) => not(less(r.loss, 2)),
  "loss <> 1.94": (r: Run) => differs(r.loss, 1.94),
  "loss IS NULL": (r: Run) => r.loss === null,
  "loss < 2 OR owner = 'Meera'": (r: Run) => or(less(r.loss, 2), r.owner === "Meera"),
  "loss < 2 AND owner = 'Meera'": (r: Run) => and(less(r.loss, 2), r.owner === "Meera"),
} as const satisfies Record<string, (run: Run) => Truth>;

export type Condition = keyof typeof CONDITIONS;
export const CONDITION_NAMES = Object.keys(CONDITIONS) as Condition[];

export const LIMIT = 3;

/** The query's lines, in the order they are written. */
export const queryLines = (condition: Condition) => [
  "SELECT model, loss",
  "FROM runs",
  `WHERE ${condition}`,
  "ORDER BY id DESC",
  `LIMIT ${LIMIT};`,
];

export type QueryStep = {
  /** The line of the query being done, from 0; null at the start. */
  line: number | null;
  columns: string[];
  rows: { key: string; cells: Cell[]; verdict?: "true" | "false" | "unknown" }[];
  /** What this step has done, in a sentence. */
  says: string;
};

const word = (t: Truth) => (t === null ? "unknown" : t ? "true" : "false");
const whole = (r: Run) => ({ key: String(r.id), cells: [r.id, r.model, r.owner, r.loss] as Cell[] });
const ALL = ["id", "model", "owner", "loss"];

/** The query's steps, in the order SQL does them, which is not the order they are written in. */
export function querySteps(condition: Condition): QueryStep[] {
  const verdict = CONDITIONS[condition];
  const kept = RUNS.filter((r) => verdict(r) === true);
  const unknown = RUNS.filter((r) => verdict(r) === null).length;
  const sorted = [...kept].sort((a, b) => b.id - a.id);
  const picked = sorted.map((r) => ({ key: String(r.id), cells: [r.model, r.loss] as Cell[] }));
  const rows = (n: number) => `${n} ${n === 1 ? "row" : "rows"}`;
  return [
    { line: 1, columns: ALL, rows: RUNS.map(whole), says: `FROM gives the whole table: ${rows(RUNS.length)}.` },
    {
      line: 2,
      columns: ALL,
      rows: RUNS.map((r) => ({ ...whole(r), verdict: word(verdict(r)) })),
      says: `WHERE asks its question of each row and keeps the ${rows(kept.length)} where the answer is true.${
        unknown ? ` Unknown is not true, so ${unknown === 1 ? "that row goes" : "those rows go"} too.` : ""
      }`,
    },
    {
      line: 0,
      columns: ["model", "loss"],
      rows: kept.map((r) => ({ key: String(r.id), cells: [r.model, r.loss] })),
      says: "SELECT keeps the columns you asked for, once the rows are chosen.",
    },
    {
      line: 3,
      columns: ["model", "loss"],
      rows: picked,
      says: "ORDER BY sorts what is left. It may still use id, which SELECT left out.",
    },
    {
      line: 4,
      columns: ["model", "loss"],
      rows: picked.slice(0, LIMIT),
      says: `LIMIT comes last, and stops after ${rows(LIMIT)} at most.`,
    },
  ];
}
