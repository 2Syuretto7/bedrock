/**
 * The memory model visual of Concurrency: the store-buffering test. Thread
 * 1 writes x = 1 and then reads y; thread 2 writes y = 1 and then reads x.
 * With one memory that every write reaches at once, at least one thread
 * must read a 1. With a store buffer for each thread, as x86 processors
 * have, a write waits in its thread's buffer until it is flushed to memory,
 * and the thread's own later reads see it there first, so both threads can
 * read 0. A fence, which makes a thread wait until its buffer is empty
 * before it reads, takes that outcome away again. The learner chooses what
 * happens next. One memory is checked against real Python threads, made to
 * take turns, and the buffered machine against a second model written in
 * Python, in tests/unit/viz-concurrency.test.ts.
 */

export const MACHINES = ["one memory", "store buffers", "store buffers and a fence"] as const;
export type Machine = (typeof MACHINES)[number];

export type Who = 1 | 2;
export type Action = "1" | "2" | "flush 1" | "flush 2";

type Var = "x" | "y";

/** Each thread's program: a write to its own variable, then a read of the other's. */
export const PROGRAMS: Record<Who, { writes: Var; reads: Var; into: "r1" | "r2" }> = {
  1: { writes: "x", reads: "y", into: "r1" },
  2: { writes: "y", reads: "x", into: "r2" },
};

export function programLines(who: Who, machine: Machine): string[] {
  const p = PROGRAMS[who];
  return [`${p.writes} = 1`, ...(machine === MACHINES[2] ? ["fence()"] : []), `${p.into} = ${p.reads}`];
}

export type LitmusState = {
  memory: Record<Var, number>;
  /** Writes waiting in each thread's store buffer, oldest first. */
  buffer: Record<Who, Var[]>;
  /** Registers each thread has read into, or null before its read. */
  r1: number | null;
  r2: number | null;
  /** How many of its two steps, the write and the read, each thread has done. */
  done: Record<Who, number>;
};

export const start = (): LitmusState => ({
  memory: { x: 0, y: 0 },
  buffer: { 1: [], 2: [] },
  r1: null,
  r2: null,
  done: { 1: 0, 2: 0 },
});

const buffered = (machine: Machine) => machine !== MACHINES[0];

/** Whether an action can happen now. */
export function allowed(state: LitmusState, machine: Machine, action: Action): boolean {
  if (action === "flush 1" || action === "flush 2") {
    const who: Who = action === "flush 1" ? 1 : 2;
    return buffered(machine) && state.buffer[who].length > 0;
  }
  const who: Who = action === "1" ? 1 : 2;
  if (state.done[who] >= 2) return false;
  // A fence holds the read back until the thread's own writes have reached memory.
  if (state.done[who] === 1 && machine === MACHINES[2] && state.buffer[who].length > 0) return false;
  return true;
}

/** The state after an action, which must be allowed. */
export function act(state: LitmusState, machine: Machine, action: Action): LitmusState {
  const next: LitmusState = {
    memory: { ...state.memory },
    buffer: { 1: [...state.buffer[1]], 2: [...state.buffer[2]] },
    r1: state.r1,
    r2: state.r2,
    done: { ...state.done },
  };
  if (action === "flush 1" || action === "flush 2") {
    const who: Who = action === "flush 1" ? 1 : 2;
    const v = next.buffer[who].shift()!;
    next.memory[v] = 1;
    return next;
  }
  const who: Who = action === "1" ? 1 : 2;
  const p = PROGRAMS[who];
  if (next.done[who] === 0) {
    if (buffered(machine)) next.buffer[who].push(p.writes);
    else next.memory[p.writes] = 1;
  } else {
    // A thread reads its own buffered write first, else memory.
    next[p.into] = next.buffer[who].includes(p.reads) ? 1 : next.memory[p.reads];
  }
  next.done[who] += 1;
  return next;
}

/** Plays a list of actions from the start, skipping any not allowed when it comes. */
export function play(actions: Action[], machine: Machine): LitmusState {
  return actions.reduce((s, a) => (allowed(s, machine, a) ? act(s, machine, a) : s), start());
}

export const finished = (s: LitmusState) =>
  s.done[1] === 2 && s.done[2] === 2 && s.buffer[1].length === 0 && s.buffer[2].length === 0;

const ACTIONS: Action[] = ["1", "2", "flush 1", "flush 2"];

/** Every (r1, r2) a machine can end with, as "r1 r2", sorted. */
export function outcomes(machine: Machine): string[] {
  const found = new Set<string>();
  const walk = (s: LitmusState) => {
    if (finished(s)) found.add(`${s.r1} ${s.r2}`);
    for (const a of ACTIONS) if (allowed(s, machine, a)) walk(act(s, machine, a));
  };
  walk(start());
  return [...found].sort();
}

/** What has happened, in words. */
export function litmusWords(s: LitmusState, machine: Machine): string {
  if (!finished(s)) {
    const waiting = ([1, 2] as Who[]).filter((w) => s.buffer[w].length > 0);
    return waiting.length > 0
      ? `${waiting.map((w) => `Thread ${w}'s write`).join(" and ")} ${waiting.length === 1 ? "is" : "are"} still in ${waiting.length === 1 ? "its" : "their"} store buffer: no other thread can see ${waiting.length === 1 ? "it" : "them"} yet.`
      : "Choose what happens next.";
  }
  if (s.r1 === 0 && s.r2 === 0)
    return "Both threads read 0: each read ran while the other's write still sat in a store buffer. With one memory this is impossible, yet x86 processors do it.";
  return `Finished with r1 = ${s.r1} and r2 = ${s.r2}. ${
    machine === MACHINES[0]
      ? "With one memory, whichever write comes first is seen by the other thread's read, so at least one reads 1."
      : machine === MACHINES[2]
        ? "The fence makes each thread wait for its write to reach memory before it reads, so at least one reads 1."
        : "Try flushing the buffers last."
  }`;
}
