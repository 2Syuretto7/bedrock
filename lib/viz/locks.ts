/**
 * The deadlock visual of Concurrency: two threads each take two locks,
 * lock_a and lock_b, do a transfer, and let them go. The learner chooses
 * the order the second thread takes them in, and whose step runs next. A
 * thread whose next lock is held waits; when each waits for a lock the
 * other holds, neither can ever move. Each step's acquire is checked
 * against real threading.Lock objects, and the deadlock against real
 * threads, in tests/unit/viz-concurrency.test.ts.
 */

export type Who = 1 | 2;
export const WHO: readonly Who[] = [1, 2];
export type LockName = "lock_a" | "lock_b";

export const ORDERS = ["same order", "opposite order"] as const;
export type Order = (typeof ORDERS)[number];

/** The locks a thread takes, first then second. */
export function locksOf(who: Who, order: Order): [LockName, LockName] {
  return who === 2 && order === "opposite order" ? ["lock_b", "lock_a"] : ["lock_a", "lock_b"];
}

/** A thread's program, one step a line. */
export function programOf(who: Who, order: Order): string[] {
  const [first, second] = locksOf(who, order);
  return [`${first}.acquire()`, `${second}.acquire()`, "transfer(10)", `${second}.release()`, `${first}.release()`];
}

export type LockState = {
  /** Which thread holds each lock, if any. */
  holder: Record<LockName, Who | null>;
  /** How many steps each thread has finished. */
  done: Record<Who, number>;
  /** The lock a thread tried to take and could not, if it is waiting. */
  waiting: Record<Who, LockName | null>;
  transfers: number;
};

export const begin = (): LockState => ({
  holder: { lock_a: null, lock_b: null },
  done: { 1: 0, 2: 0 },
  waiting: { 1: null, 2: null },
  transfers: 0,
});

export const STEPS = 5;
export const finished = (s: LockState, who: Who) => s.done[who] === STEPS;

/**
 * Thread `who` tries its next step. An acquire of a lock another thread
 * holds leaves it waiting, as Lock.acquire() blocks; once the lock is free
 * the same step takes it.
 */
export function stepLock(s: LockState, who: Who, order: Order): LockState {
  if (finished(s, who)) return s;
  const [first, second] = locksOf(who, order);
  const at = s.done[who];
  const next: LockState = {
    holder: { ...s.holder },
    done: { ...s.done },
    waiting: { ...s.waiting },
    transfers: s.transfers,
  };
  if (at === 0 || at === 1) {
    const lock = at === 0 ? first : second;
    if (next.holder[lock] !== null) {
      next.waiting[who] = lock;
      return next;
    }
    next.holder[lock] = who;
    next.waiting[who] = null;
  } else if (at === 2) {
    next.transfers += 1;
  } else {
    next.holder[at === 3 ? second : first] = null;
  }
  next.done[who] = at + 1;
  return next;
}

export function playLocks(picks: Who[], order: Order): LockState {
  return picks.reduce((s, who) => stepLock(s, who, order), begin());
}

/** Both threads wait, each for a lock the other holds: neither can ever move again. */
export function deadlocked(s: LockState): boolean {
  const w1 = s.waiting[1];
  const w2 = s.waiting[2];
  return w1 !== null && w2 !== null && s.holder[w1] === 2 && s.holder[w2] === 1;
}

/** What the readout says about where things stand. */
export function lockWords(s: LockState): string {
  if (deadlocked(s))
    return `Deadlock: thread 1 waits for ${s.waiting[1]}, which thread 2 holds, and thread 2 waits for ${s.waiting[2]}, which thread 1 holds. Neither can ever move.`;
  if (finished(s, 1) && finished(s, 2)) return "Both transfers are done and both locks are free.";
  const waits = WHO.filter((w) => s.waiting[w] !== null && s.holder[s.waiting[w]!] !== null).map(
    (w) => `Thread ${w} waits for ${s.waiting[w]}, which thread ${s.holder[s.waiting[w]!]} holds.`,
  );
  return waits.join(" ") || "No thread is waiting.";
}
