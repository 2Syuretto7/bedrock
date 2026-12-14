/**
 * Helpers for the questions of Concurrency: Python expressions that the
 * bank's tests evaluate (`check`, or `run: { value }` after a question's
 * code has run, in content/make.ts), so each answer is checked against
 * real Python, and the same models worked out here for generators to word
 * their questions. Server and test code only reads them; nothing here
 * holds an answer.
 *
 * The race model is the lesson's: each addition to a shared count is three
 * steps, read (copy count into the thread's own variable), add (add 1 to
 * it) and write (store it in count), and a schedule names the thread that
 * takes each step.
 */

const RACES = `import functools as _ft


def _race(schedule, start=0):
    count, done, mine = start, {}, {}
    for t in schedule:
        step = done.get(t, 0) % 3
        if step == 0:
            mine[t] = count
        elif step == 1:
            mine[t] += 1
        else:
            count = mine[t]
        done[t] = done.get(t, 0) + 1
    return count


def _ends(a, b):
    """Each final count A's a additions and B's b can end with, from 0, and how many orders end with it."""

    @_ft.cache
    def go(i, j, count, x, y):
        if i == 3 * a and j == 3 * b:
            return {count: 1}
        out = {}
        nexts = []
        if i < 3 * a:
            k = i % 3
            nexts.append((i + 1, j, count, count, y) if k == 0 else (i + 1, j, count, x + 1, y) if k == 1 else (i + 1, j, x, x, y))
        if j < 3 * b:
            k = j % 3
            nexts.append((i, j + 1, count, x, count) if k == 0 else (i, j + 1, count, x, y + 1) if k == 1 else (i, j + 1, y, x, y))
        for state in nexts:
            for c, n in go(*state).items():
                out[c] = out.get(c, 0) + n
        return out

    return go(0, 0, 0, 0, 0)


def _finals(a, b):
    return sorted(_ends(a, b))


def _safe(a, b):
    return _ends(a, b).get(a + b, 0)
`;

const py = (call: string) => `[exec(${JSON.stringify(RACES)}, globals()), ${call}][1]`;

/** In Python: the possible final counts, from 0, when thread A adds 1 `a` times and thread B `b` times. */
export const raceFinals = (a: number, b: number) => py(`_finals(${a}, ${b})`);

/** In Python: how many of the schedules of A adding `a` times and B `b` times lose no addition. */
export const safeSchedules = (a: number, b: number) => py(`_safe(${a}, ${b})`);

/** In Python: the final count of one schedule of read, add and write steps, from `start`. */
export const raceRun = (schedule: string, start = 0) => py(`_race(${JSON.stringify(schedule)}, ${start})`);

/** The final count of one schedule, as the Python above works it out. */
export function race(schedule: string, start = 0): number {
  let count = start;
  const done: Record<string, number> = {};
  const mine: Record<string, number> = {};
  for (const t of schedule) {
    const step = (done[t] ?? 0) % 3;
    if (step === 0) mine[t] = count;
    else if (step === 1) mine[t] += 1;
    else count = mine[t];
    done[t] = (done[t] ?? 0) + 1;
  }
  return count;
}

/** The smallest final count when A adds 1 `a` times and B `b` times, as the lesson's theorem gives it. */
export const smallestFinal = (a: number, b: number) => (Math.min(a, b) === 1 ? 1 : 2);

/** n choose k, exactly, for the small counts these questions use. */
export function choose(n: number, k: number): number {
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return Math.round(out);
}

/** n factorial, for the small counts these questions use. */
export const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
