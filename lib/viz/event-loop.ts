/**
 * The event loop visual of Concurrency: three coroutines that each print,
 * wait and print again, run on one event loop, awaited one after another,
 * gathered, or gathered while waiting with time.sleep, which blocks the
 * loop. The learner steps through what is printed and when, on the loop's
 * clock. Every print and its time is checked against real asyncio, run on
 * an event loop whose clock jumps instead of waiting, in
 * tests/unit/viz-concurrency.test.ts.
 */

export const STYLES = ["awaited in turn", "gathered", "gathered, with time.sleep"] as const;
export type Style = (typeof STYLES)[number];

/** How long the first coroutine waits, chosen by the learner; the others wait 1 and 2 seconds, so none ties. */
export const FIRST_WAITS = [0.5, 1.5, 2.5, 3.5, 4.5] as const;

export const jobsOf = (first: number): [string, number][] => [
  ["a", first],
  ["b", 1],
  ["c", 2],
];

/** The program, as it would be written. */
export function loopProgram(style: Style, first: number): string[] {
  const blocking = style === STYLES[2];
  const calls = jobsOf(first).map(([name, wait]) => `fetch("${name}", ${wait})`);
  return [
    "import asyncio",
    ...(blocking ? ["import time"] : []),
    "",
    "",
    "async def fetch(name, delay):",
    '    print("start", name)',
    blocking ? "    time.sleep(delay)" : "    await asyncio.sleep(delay)",
    '    print("done", name)',
    "    return name",
    "",
    "",
    "async def main():",
    style === STYLES[0]
      ? `    results = [${calls.map((c) => `await ${c}`).join(", ")}]`
      : `    results = await asyncio.gather(${calls.join(", ")})`,
    "    print(results)",
    "",
    "",
    "asyncio.run(main())",
  ];
}

export type Print = { at: number; line: string };

/** What the program prints, and when, on the loop's clock, in seconds from the start. */
export function loopRun(style: Style, first: number): Print[] {
  const jobs = jobsOf(first);
  const prints: Print[] = [];
  if (style === STYLES[1]) {
    // Each task runs to its await in turn, then the loop wakes them as their sleeps end.
    for (const [name] of jobs) prints.push({ at: 0, line: `start ${name}` });
    for (const [name, wait] of [...jobs].sort((x, y) => x[1] - y[1])) prints.push({ at: wait, line: `done ${name}` });
  } else {
    // Awaited in turn, or blocking the loop so no other task can run: one after another.
    let now = 0;
    for (const [name, wait] of jobs) {
      prints.push({ at: now, line: `start ${name}` });
      now += wait;
      prints.push({ at: now, line: `done ${name}` });
    }
  }
  const end = Math.max(...prints.map((p) => p.at));
  prints.push({ at: end, line: "['a', 'b', 'c']" });
  return prints;
}

/** When each coroutine started and finished. */
export function spans(prints: Print[]): { name: string; from: number; to: number }[] {
  return ["a", "b", "c"].map((name) => ({
    name,
    from: prints.find((p) => p.line === `start ${name}`)!.at,
    to: prints.find((p) => p.line === `done ${name}`)!.at,
  }));
}

const seconds = (t: number) => `${t} ${t === 1 ? "second" : "seconds"}`;

/** What the loop is doing after `shown` prints, in words. */
export function loopWords(style: Style, first: number, shown: number): string {
  const prints = loopRun(style, first);
  const total = prints[prints.length - 1].at;
  const sum = jobsOf(first).reduce((t, [, w]) => t + w, 0);
  if (shown === 0) return "Nothing has run yet. Press Next to run the program to its first print.";
  const last = prints[shown - 1];
  if (shown === prints.length) {
    if (style === STYLES[1])
      return `Done in ${seconds(total)}, the longest wait, not the ${sum} the waits add up to: the loop ran each task until it awaited, and woke each as its sleep ended. gather gave the results in the order it was given the coroutines, not the order they finished.`;
    if (style === STYLES[2])
      return `Done in ${seconds(total)}, every wait added up, though the coroutines were gathered: time.sleep holds the whole thread, so the loop could not run another task until it returned.`;
    return `Done in ${seconds(total)}, every wait added up: each await waited for one coroutine to finish before the next was even started.`;
  }
  return `At ${seconds(last.at)} on the loop's clock the program printed "${last.line}".`;
}
