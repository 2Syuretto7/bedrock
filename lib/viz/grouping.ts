import type { Cell } from "@/components/viz/data-rows";

/**
 * A query with GROUP BY done a clause at a time, and the total a second join
 * makes too big. `tests/unit/viz-sql.test.ts` runs every query these can make
 * in SQLite and Postgres.
 */

export type Run = { id: number; owner: string; model: string; loss: number | null };
export const RUNS: Run[] = [
  { id: 1, owner: "Asha", model: "small", loss: 2.31 },
  { id: 2, owner: "Ravi", model: "small", loss: 2.12 },
  { id: 3, owner: "Asha", model: "base", loss: 1.94 },
  { id: 4, owner: "Meera", model: "base", loss: null },
  { id: 5, owner: "Ravi", model: "large", loss: 1.71 },
  { id: 6, owner: "Asha", model: "large", loss: 1.88 },
];

export const KEYS = ["owner", "model"] as const;
export type Key = (typeof KEYS)[number];
export const WHERES = ["none", "loss < 2", "model <> 'large'"] as const;
export type Where = (typeof WHERES)[number];
export const HAVINGS = ["none", "COUNT(*) > 1", "MIN(loss) < 1.9"] as const;
export type Having = (typeof HAVINGS)[number];

export type Grouping = { by: Key; where: Where; having: Having };

const keeps = (where: Where, r: Run) =>
  where === "none" || (where === "loss < 2" ? r.loss !== null && r.loss < 2 : r.model !== "large");

export const groupLines = ({ by, where, having }: Grouping) => [
  `SELECT ${by}, COUNT(*) AS runs, MIN(loss) AS best`,
  "FROM runs",
  ...(where === "none" ? [] : [`WHERE ${where}`]),
  `GROUP BY ${by}`,
  ...(having === "none" ? [] : [`HAVING ${having}`]),
  `ORDER BY ${by};`,
];

export type Group = { key: string; rows: Run[]; count: number; best: number | null; kept: boolean };

export function groups({ by, where, having }: Grouping): Group[] {
  const kept = RUNS.filter((r) => keeps(where, r));
  return [...new Set(kept.map((r) => r[by]))].sort().map((key) => {
    const rows = kept.filter((r) => r[by] === key);
    const losses = rows.map((r) => r.loss).filter((l) => l !== null);
    const best = losses.length ? Math.min(...losses) : null;
    const passes = having === "none" || (having === "COUNT(*) > 1" ? rows.length > 1 : best !== null && best < 1.9);
    return { key, rows, count: rows.length, best, kept: passes };
  });
}

export type GroupStep = {
  /** The line being done, from 0. */
  line: number;
  name: string;
  columns: string[];
  rows: { key: string; cells: Cell[]; note?: string; out?: boolean }[];
  /** Rows, from 0, where a new group begins. */
  starts: number[];
  noteLabel?: string;
  says: string;
};

const counted = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

export function groupSteps(q: Grouping): GroupStep[] {
  const lines = groupLines(q);
  const at = (word: string) => lines.findIndex((line) => line.startsWith(word));
  const all = ["id", "owner", "model", "loss"];
  const row = (r: Run) => ({ key: String(r.id), cells: [r.id, r.owner, r.model, r.loss] as Cell[] });
  const made = groups(q);
  const inOrder = made.flatMap((g) => g.rows);
  const starts = made.slice(1).map((_, i) => made.slice(0, i + 1).reduce((n, g) => n + g.rows.length, 0));
  const steps: GroupStep[] = [
    {
      line: at("FROM"),
      name: "runs",
      columns: all,
      rows: RUNS.map(row),
      starts: [],
      says: `The whole table: ${counted(RUNS.length, "row")}.`,
    },
  ];
  if (q.where !== "none")
    steps.push({
      line: at("WHERE"),
      name: "runs",
      columns: all,
      rows: RUNS.map((r) => ({ ...row(r), note: keeps(q.where, r) ? "kept" : "dropped", out: !keeps(q.where, r) })),
      starts: [],
      noteLabel: "WHERE",
      says: `Asked of each row, before there are any groups. ${counted(inOrder.length, "row")} left.`,
    });
  steps.push({
    line: at("GROUP"),
    name: "In groups",
    columns: all,
    rows: made.flatMap((g) => g.rows.map((r, i) => ({ ...row(r), note: i === 0 ? g.key : "" }))),
    starts,
    noteLabel: "group",
    says: `Rows with the same ${q.by} go together: ${counted(made.length, "group")}. A group is made only if a row is left to be in it.`,
  });
  const summary = (g: Group): Cell[] => [g.key, g.count, g.best];
  if (q.having !== "none")
    steps.push({
      line: at("HAVING"),
      name: "One row for each group",
      columns: [q.by, "COUNT(*)", "MIN(loss)"],
      rows: made.map((g) => ({ key: g.key, cells: summary(g), note: g.kept ? "kept" : "dropped", out: !g.kept })),
      starts: [],
      noteLabel: "HAVING",
      says: "Asked of each group, once its aggregates are known. A whole group stays or goes.",
    });
  steps.push({
    line: 0,
    name: "The result",
    columns: [q.by, "runs", "best"],
    rows: made.filter((g) => g.kept).map((g) => ({ key: g.key, cells: summary(g) })),
    starts: [],
    says: "One row for each group that is left.",
  });
  return steps;
}

/** One run's checkpoints, in GB, and the tests it was scored on. */
export const SIZES = [8, 8, 6];
export const TESTS = ["maths", "code", "law", "chess"];

/** The rows of runs joined to both its lists: every checkpoint with every score. */
export const fanned = (tests: number) =>
  SIZES.flatMap((size, i) => TESTS.slice(0, tests).map((test) => ({ checkpoint: i + 1, size, test })));

/** What SUM(size_gb) says after both joins, and what the checkpoints really take. */
export const totals = (tests: number) => {
  const rows = fanned(tests);
  return {
    said: rows.length ? rows.reduce((sum, r) => sum + r.size, 0) : null,
    true: SIZES.reduce((a, b) => a + b, 0),
  };
};
