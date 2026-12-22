/** What it costs a program to ask a database, a query at a time or many rows at once. */

export const PLANS = ["one query for each row", "a hundred rows at a time", "one join"] as const;
export type Plan = (typeof PLANS)[number];

/** Milliseconds the database works on each row it finds, whichever way it is asked. */
export const WORK = 0.02;
export const BATCH = 100;

/** The queries sent to show some runs with their owners. */
export const queries = (plan: Plan, rows: number) =>
  plan === "one join" ? 1 : 1 + (plan === "one query for each row" ? rows : Math.ceil(rows / BATCH));

/** Milliseconds in all: a round trip for each query, and the work, which is the same for all. */
export const time = (plan: Plan, rows: number, trip: number) => queries(plan, rows) * trip + rows * WORK;
