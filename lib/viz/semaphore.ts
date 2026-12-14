/**
 * The semaphore visual of Concurrency: eight tasks, each needing a
 * connection for a few seconds, started together behind an
 * asyncio.Semaphore that lets `limit` hold one at once. Waiters are let in
 * first come, first served as holders leave. The learner sets the limit,
 * and sees when each task waits and holds, how long the whole takes, and
 * how many are in flight on average, which is Little's law. Every start
 * and finish is checked against real asyncio, on an event loop whose clock
 * jumps instead of waiting, in tests/unit/viz-concurrency.test.ts.
 */

/** How long each task holds its connection, in seconds, in the order the tasks start. */
export const HOLDS = [4, 2, 6, 1, 3, 5, 2, 3] as const;
export const LIMITS = [1, 2, 3, 4, 8] as const;

export type Slot = { task: number; from: number; to: number };

/** When each task gets in and leaves, with `limit` allowed in at once. */
export function schedule(limit: number, holds: readonly number[] = HOLDS): Slot[] {
  const free: number[] = Array.from({ length: Math.min(limit, holds.length) }, () => 0);
  return holds.map((hold, task) => {
    // The first waiter gets the first place to come free.
    free.sort((a, b) => a - b);
    const from = free.shift()!;
    free.push(from + hold);
    return { task: task + 1, from, to: from + hold };
  });
}

/** The program the visual shows, with its limit. */
export function semaphoreProgram(limit: number): string[] {
  return [
    "import asyncio",
    "",
    "",
    "async def query(limit, seconds):",
    "    async with limit:",
    "        await asyncio.sleep(seconds)",
    "",
    "",
    "async def main():",
    `    limit = asyncio.Semaphore(${limit})`,
    `    holds = [${HOLDS.join(", ")}]`,
    "    await asyncio.gather(*(query(limit, s) for s in holds))",
    "",
    "",
    "asyncio.run(main())",
  ];
}

export type Summary = { total: number; work: number; inFlight: number; mostAtOnce: number; waited: number };

export function summarise(slots: Slot[]): Summary {
  const total = Math.max(...slots.map((s) => s.to));
  const work = slots.reduce((t, s) => t + (s.to - s.from), 0);
  const instants = [...new Set(slots.map((s) => s.from))];
  const mostAtOnce = Math.max(...instants.map((t) => slots.filter((s) => s.from <= t && t < s.to).length));
  return { total, work, inFlight: work / total, mostAtOnce, waited: slots.filter((s) => s.from > 0).length };
}

/** What the chosen limit does, in words. */
export function semaphoreWords(limit: number): string {
  const s = summarise(schedule(limit));
  const average = Number(s.inFlight.toFixed(2));
  if (limit >= HOLDS.length)
    return `With room for all ${HOLDS.length}, none waits, and the whole takes as long as the longest task, ${s.total} seconds. That is the most load the database would ever see: every query at once.`;
  return `With ${limit} let in at once, ${s.waited} of the ${HOLDS.length} tasks wait for a place, and the whole takes ${s.total} seconds. On average ${average} queries are in flight: ${s.work} seconds of work over ${s.total} seconds, which is Little's law, in flight = throughput x time each.`;
}
