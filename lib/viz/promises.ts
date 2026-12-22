/**
 * Three calls that take different times, waited for in five ways: when each
 * starts and settles, when the caller goes on, and with what. The tests run
 * the same five lines of TypeScript on a clock of their own and compare.
 */
export const CALLS = [
  { name: "user", ms: 200 },
  { name: "orders", ms: 300 },
  { name: "prices", ms: 120 },
] as const;

export const WAYS = ["one by one", "all", "allSettled", "race", "any"] as const;
export type Way = (typeof WAYS)[number];

/** The line each way of waiting is written as. */
export const WRITTEN: Record<Way, string> = {
  "one by one": "[await user(), await orders(), await prices()]",
  all: "await Promise.all([user(), orders(), prices()])",
  allSettled: "await Promise.allSettled([user(), orders(), prices()])",
  race: "await Promise.race([user(), orders(), prices()])",
  any: "await Promise.any([user(), orders(), prices()])",
};

export type Waited = {
  /** Each call that starts, with when it starts and settles, and whether it fails. */
  calls: { name: string; from: number; to: number; fails: boolean }[];
  /** When the caller goes on. */
  at: number;
  /** What it goes on with, or the error it is thrown. */
  outcome: { got: string } | { threw: string };
};

export function waitFor(way: Way, failing: string | null): Waited {
  let clock = 0;
  const calls: Waited["calls"] = [];
  for (const { name, ms } of CALLS) {
    const call = { name, from: clock, to: clock + ms, fails: name === failing };
    calls.push(call);
    if (way !== "one by one") continue;
    clock = call.to;
    // await throws, so the calls after it are never made.
    if (call.fails) break;
  }
  const last = Math.max(...calls.map((c) => c.to));
  const inOrder = calls.toSorted((a, b) => a.to - b.to);
  const failed = calls.find((c) => c.fails);
  const list = calls.map((c) => c.name).join(", ");
  switch (way) {
    case "one by one":
    case "all":
      return failed
        ? { calls, at: failed.to, outcome: { threw: failed.name } }
        : { calls, at: last, outcome: { got: `[${list}]` } };
    case "allSettled":
      return {
        calls,
        at: last,
        outcome: { got: `[${calls.map((c) => (c.fails ? `${c.name} rejected` : c.name)).join(", ")}]` },
      };
    case "race": {
      const first = inOrder[0];
      return { calls, at: first.to, outcome: first.fails ? { threw: first.name } : { got: first.name } };
    }
    case "any": {
      const first = inOrder.find((c) => !c.fails)!;
      return { calls, at: first.to, outcome: { got: first.name } };
    }
  }
}
