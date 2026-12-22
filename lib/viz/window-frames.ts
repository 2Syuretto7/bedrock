/**
 * Which rows a window function reads for each row, and what it makes of them.
 * `tests/unit/viz-sql.test.ts` runs every choice in SQLite and Postgres.
 */

export type Job = { id: number; model: string; day: number; hours: number };
/** In the order the query lists them. Two of the small model's jobs share a day. */
export const JOBS: Job[] = [
  { id: 1, model: "small", day: 1, hours: 4 },
  { id: 2, model: "small", day: 2, hours: 6 },
  { id: 3, model: "small", day: 2, hours: 2 },
  { id: 4, model: "small", day: 3, hours: 5 },
  { id: 5, model: "base", day: 1, hours: 8 },
  { id: 6, model: "base", day: 2, hours: 3 },
  { id: 7, model: "base", day: 4, hours: 7 },
];

export const WINDOWS = ["all", "model", "to this day", "to this job", "this and one before", "one each side"] as const;
export type Window = (typeof WINDOWS)[number];

export const OVER: Record<Window, string[]> = {
  all: [],
  model: ["PARTITION BY model"],
  "to this day": ["PARTITION BY model", "ORDER BY day"],
  "to this job": ["PARTITION BY model", "ORDER BY day, id"],
  "this and one before": ["PARTITION BY model", "ORDER BY day, id", "ROWS BETWEEN 1 PRECEDING AND CURRENT ROW"],
  "one each side": ["PARTITION BY model", "ORDER BY day, id", "ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING"],
};

export const FUNCTIONS = ["SUM", "MAX", "COUNT"] as const;
export type Fn = (typeof FUNCTIONS)[number];

export const windowSql = (fn: Fn, window: Window) =>
  [
    "SELECT id, model, day, hours,",
    `  ${fn}(hours) OVER (`,
    ...OVER[window].map((line) => `    ${line}`),
    "  ) AS value",
    "FROM jobs",
    "ORDER BY id;",
  ].join("\n");

/** The jobs the function reads for one of them. */
export function frame(window: Window, job: Job): Job[] {
  if (window === "all") return JOBS;
  const part = JOBS.filter((j) => j.model === job.model);
  const at = part.indexOf(job);
  if (window === "model") return part;
  if (window === "to this day") return part.filter((j) => j.day <= job.day);
  if (window === "to this job") return part.slice(0, at + 1);
  return part.slice(Math.max(0, at - 1), window === "one each side" ? at + 2 : at + 1);
}

export function value(fn: Fn, window: Window, job: Job): number {
  const hours = frame(window, job).map((j) => j.hours);
  return fn === "SUM" ? hours.reduce((a, b) => a + b, 0) : fn === "MAX" ? Math.max(...hours) : hours.length;
}
