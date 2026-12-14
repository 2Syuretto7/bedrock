/**
 * The race visual of Concurrency: two threads each run `count += 1`, which
 * CPython 3.14 compiles to four bytecode instructions, and the learner picks
 * which thread runs its next instruction. Each thread keeps what it has
 * loaded on its own stack, so a thread that loads count before the other
 * stores it writes back a stale value, and an addition is lost. The
 * instructions are checked against real `dis` output, and every schedule's
 * final count against real threads made to take turns instruction by
 * instruction, in tests/unit/viz-concurrency.test.ts.
 */

export type Thread = "A" | "B";
export const THREADS: readonly Thread[] = ["A", "B"];

/** The bytecode of `count += 1` for a global count, as `dis` shows it in CPython 3.14. */
export const INCREMENT = ["LOAD_GLOBAL count", "LOAD_SMALL_INT 1", "BINARY_OP +=", "STORE_GLOBAL count"] as const;

/** How many times each thread may add 1, as the visual offers. */
export const TIMES = [1, 2] as const;

export type RaceState = {
  count: number;
  /** How many instructions each thread has run. */
  done: Record<Thread, number>;
  /** What each thread holds on its stack: loaded and not yet stored. */
  stack: Record<Thread, number[]>;
  /** What each step did, in words, for the readout. */
  last: string | null;
};

export const start = (): RaceState => ({ count: 0, done: { A: 0, B: 0 }, stack: { A: [], B: [] }, last: null });

/** The instructions one thread runs to add 1 `times` times. */
export const program = (times: number): string[] => Array.from({ length: times }, () => [...INCREMENT]).flat();

/** Runs thread `t`'s next instruction, as CPython would. */
export function step(state: RaceState, t: Thread): RaceState {
  const op = INCREMENT[state.done[t] % INCREMENT.length];
  const stack = [...state.stack[t]];
  let count = state.count;
  let last: string;
  if (op === "LOAD_GLOBAL count") {
    stack.push(count);
    last = `${t} loads count, ${count}`;
  } else if (op === "LOAD_SMALL_INT 1") {
    stack.push(1);
    last = `${t} loads 1`;
  } else if (op === "BINARY_OP +=") {
    const right = stack.pop()!;
    const left = stack.pop()!;
    stack.push(left + right);
    last = `${t} adds: ${left} + ${right} is ${left + right}`;
  } else {
    count = stack.pop()!;
    last = `${t} stores ${count} in count`;
  }
  return { count, done: { ...state.done, [t]: state.done[t] + 1 }, stack: { ...state.stack, [t]: stack }, last };
}

/** Runs a whole schedule, a thread's name for each instruction, from count 0. */
export function run(schedule: Thread[]): RaceState {
  return schedule.reduce(step, start());
}

/** Every schedule of two threads that each add 1 `times` times. */
export function schedules(times: number): Thread[][] {
  const n = INCREMENT.length * times;
  const out: Thread[][] = [];
  const go = (a: number, b: number, so: Thread[]) => {
    if (a === n && b === n) out.push(so);
    if (a < n) go(a + 1, b, [...so, "A"]);
    if (b < n) go(a, b + 1, [...so, "B"]);
  };
  go(0, 0, []);
  return out;
}

/** Ready-made schedules the visual offers, by name. */
export function presets(times: number): Record<string, Thread[]> {
  const n = INCREMENT.length * times;
  const all = (t: Thread, k = n) => Array<Thread>(k).fill(t);
  return {
    "A, then B": [...all("A"), ...all("B")],
    "Each in turn": Array.from({ length: 2 * n }, (_, i) => THREADS[i % 2]),
    // A loads count, then waits while B runs to the end: A's store undoes B's work.
    "A pauses after loading": ["A", ...all("B"), ...all("A", n - 1)],
  };
}

/** What the readout says once both threads have finished. */
export function verdict(state: RaceState, times: number): string {
  const lost = 2 * times - state.count;
  if (lost === 0) return `count is ${state.count}: every addition counted.`;
  return `count is ${state.count}, not ${2 * times}: ${lost === 1 ? "one addition was" : `${lost} additions were`} lost, because a thread stored a value it had loaded before the other's store.`;
}
