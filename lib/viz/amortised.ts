/**
 * What the visual on amortised cost shows, worked out here so that the
 * tests can hold it against real Python (tests/unit/viz-dsa.test.ts): an
 * array that starts with room for one item and grows by a rule whenever an
 * append finds it full, copying every item it holds into the new room.
 */

export type GrowthRule = "Double" | "Half as much again" | "Add 4";

export const GROWTH_RULES: GrowthRule[] = ["Double", "Half as much again", "Add 4"];

/** The room after growing from `capacity`, as Python works it out with whole numbers. */
export const GROWTH_STEP: Record<GrowthRule, { grow: (capacity: number) => number; python: string }> = {
  Double: { grow: (c) => 2 * c, python: "capacity * 2" },
  "Half as much again": { grow: (c) => c + Math.floor((c + 1) / 2), python: "capacity + (capacity + 1) // 2" },
  "Add 4": { grow: (c) => c + 4, python: "capacity + 4" },
};

/** The most appends the visual makes. */
export const MOST_APPENDS = 64;

/** Each append's cost, one for writing the item and one for each item copied first, and the room after it. */
export type AppendStep = { cost: number; copies: number; capacity: number };

/** Every append from an empty array with room for one item. */
export function appendSteps(rule: GrowthRule, n: number): AppendStep[] {
  const steps: AppendStep[] = [];
  let capacity = 1;
  for (let size = 0; size < n; size++) {
    let copies = 0;
    if (size === capacity) {
      copies = size;
      capacity = GROWTH_STEP[rule].grow(capacity);
    }
    steps.push({ cost: 1 + copies, copies, capacity });
  }
  return steps;
}

/** The whole run: copies, total cost and the cost of an append on average. */
export function appendTotals(rule: GrowthRule, n: number): { copies: number; total: number; average: number } {
  const steps = appendSteps(rule, n);
  const copies = steps.reduce((sum, s) => sum + s.copies, 0);
  return { copies, total: n + copies, average: n === 0 ? 0 : (n + copies) / n };
}

/** The program the visual stands for: it prints the copies made and the room left at the end. */
export function appendProgram(rule: GrowthRule, n: number): string[] {
  return [
    "capacity, size, copies = 1, 0, 0",
    `for _ in range(${n}):`,
    "    if size == capacity:",
    "        copies += size",
    `        capacity = ${GROWTH_STEP[rule].python}`,
    "    size += 1",
    "print(copies, capacity)",
  ];
}
