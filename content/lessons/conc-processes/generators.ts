import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/**
 * `x` to `k` decimal places, or null when it sits so near a half that
 * JavaScript's rounding and Python's might differ, so the question is made
 * again with other numbers.
 */
function places(x: number, k: number): number | null {
  const scaled = x * 10 ** k;
  if (Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-6) return null;
  return Math.round(scaled) / 10 ** k;
}

/** `x` to at most `k` decimal places, for an explanation. */
const show = (x: number, k: number) => String(Number(x.toFixed(k)));

/** Wrong answers that are not the answer, none of them below zero. */
function others(answer: number, tries: (number | null)[]) {
  return mistakes(
    String(answer),
    tries.filter((t): t is number => t !== null && Number.isFinite(t) && t >= 0).map(String),
  );
}

const amdahl = (s: number, n: number) => 1 / (s + (1 - s) / n);
const gustafson = (s: number, n: number) => s + (1 - s) * n;
const percent = (s: number) => `${Math.round(s * 100)} per cent`;

/** In Python, after `things` is defined: how many of them pickle can turn into bytes. */
const PICKLES = `def _pickles(thing):
    try:
        __import__("pickle").dumps(thing)
    except Exception:
        return False
    return True
`;

/** Things a program might hand to a pool, as Python, and whether pickle can send each. */
const THINGS: [string, boolean][] = [
  ["[1, 2, 3]", true],
  ['{"rate": 0.5}', true],
  ['"text"', true],
  ["(3, 4.0)", true],
  ["len", true],
  ["math.sqrt", true],
  ["lambda x: x + 1", false],
  ["(k for k in range(3))", false],
  ["threading.Lock()", false],
  ["math", false],
];

const templates: Generator[] = [
  // Processes.
  quick({
    id: "conc.multiprocessing.rounds",
    concept: "conc.multiprocessing",
    slot: "mp-pool",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const m = rng.pick([2, 3, 4, 6, 8]);
        const k = rng.int(m + 1, 6 * m);
        if (k % m === 0) return null;
        const t = rng.pick([0.5, 1, 2, 3, 5]);
        const rounds = Math.ceil(k / m);
        const answer = rounds * t;
        const wrong = others(answer, [places((k * t) / m, 1), k * t, Math.floor(k / m) * t, (rounds + 1) * t]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A pool of ${m} worker processes runs ${k} calls that each take ${counted(t, "second")}, each worker taking one call at a time. Ignoring start-up and sending, how many seconds until the last call finishes?`,
            answer,
            {
              check: `-(-${k} // ${m}) * ${t}`,
              explanation: `${m} workers take ${m} calls at a time, so ${k} calls need ${rounds} rounds, the last only partly full: ${rounds} x ${t} = ${counted(answer, "second")}. A worker cannot split a call, so ${k} / ${m} x ${t} is too few.`,
              hints: ["How many calls run at once?", "Count the rounds, rounding up."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.multiprocessing.chunks",
    concept: "conc.multiprocessing",
    slot: "mp-start",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const m = rng.pick([2, 3, 4, 6, 8]);
        const k = rng.int(10, 300);
        const size = Math.ceil(k / (4 * m));
        const answer = Math.ceil(k / size);
        const wrong = others(answer, [k, size, 4 * m, answer + 1, answer - 1]);
        if (wrong.length < 3) return null;
        const code = lines([
          `items = list(range(${k}))`,
          `workers = ${m}`,
          "chunksize, extra = divmod(len(items), workers * 4)",
          "if extra:",
          "    chunksize += 1",
          "chunks = [items[i:i + chunksize] for i in range(0, len(items), chunksize)]",
        ]);
        return {
          ...number(
            "This is how `Pool.map` chooses a chunksize when given none, and splits `items` into chunks of that many, each one message to a worker. How many chunks does it make?",
            answer,
            {
              code,
              run: { value: "len(chunks)" },
              explanation: `${k} items over ${m} x 4 = ${4 * m} gives a chunksize of ${size}, rounded up, so the items go in ${counted(answer, "chunk")}, about four for each worker, rather than ${k} messages of one item each.`,
              hints: ["Work out the chunksize first.", "Then count chunks of that size, the last perhaps shorter."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.multiprocessing.worth-it",
    concept: "conc.multiprocessing",
    slot: "mp-start",
    seconds: 90,
    difficulty: 0.5,
    make(rng) {
      const m = rng.pick([2, 4, 8]);
      const k = rng.pick([20, 40, 100, 200]);
      const t = rng.pick([5, 10, 20, 50]);
      const start = rng.pick([50, 100, 200]);
      const c = rng.pick([0.5, 1, 2]);
      const answer = start + k * c + Math.ceil(k / m) * t;
      return number(
        `A loop makes ${k} calls of ${t} ms each, ${k * t} ms in all. A pool of ${m} workers takes ${start} ms to start, and sending each call and collecting its result costs the main process ${c} ms, one call after another; the calls themselves run ${m} at a time. Modelling the pool's time as its start-up, plus all the sending, plus the rounds of calls, how many ms does the pool take?`,
        answer,
        {
          check: `${start} + ${k} * ${c} + -(-${k} // ${m}) * ${t}`,
          explanation: `${start} ms to start, ${k} x ${c} = ${k * c} ms of sending, and ${Math.ceil(k / m)} rounds of ${t} ms: ${answer} ms, against ${k * t} ms for the loop. ${answer < k * t ? "The pool wins" : "The pool loses"}: only work much longer than the start-up and the sending pays for processes.`,
          hints: ["Add the three parts.", `${m} calls run in each round.`],
        },
      );
    },
  }),

  // Sharing data.
  quick({
    id: "conc.shared-memory.pickles",
    concept: "conc.shared-memory",
    slot: "sh-pickle",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const chosen = rng.shuffle([...THINGS]).slice(0, rng.int(4, 6));
        const answer = chosen.filter(([, ok]) => ok).length;
        if (answer === 0 || answer === chosen.length) return null;
        const wrong = others(answer, [chosen.length, chosen.length - answer, answer + 1, answer - 1]);
        if (wrong.length < 3) return null;
        const code = lines([
          "import math",
          "import threading",
          "",
          "things = [",
          ...chosen.map(([t]) => `    ${t},`),
          "]",
        ]);
        const refused = chosen.filter(([, ok]) => !ok).map(([t]) => `\`${t}\``);
        return {
          ...number(
            "A process pool is to send each item of `things` to a worker. How many of them can `pickle` turn into bytes, and so be sent?",
            answer,
            {
              code,
              run: { value: `[exec(${JSON.stringify(PICKLES)}, globals()), sum(map(_pickles, things))][1]` },
              explanation: `${counted(answer, "item")} can be sent. Plain data pickles, and so does a function a child can import by name, such as len or math.sqrt; ${refused.join(", ")} cannot: a lambda has no name to import, and a generator, a lock or a module holds state that means nothing in another process.`,
              hints: ["A function travels by its importable name.", "Generators, locks and modules cannot travel."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.shared-memory.block-size",
    concept: "conc.shared-memory",
    slot: "sh-shared",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const [type, bytes] = rng.pick([
          ["float64", 8],
          ["float32", 4],
          ["int32", 4],
          ["int64", 8],
          ["uint8", 1],
          ["float16", 2],
        ] as const);
        const rows = rng.pick([10, 50, 100, 256, 1000]);
        const cols = rng.pick([3, 8, 16, 64, 100]);
        const answer = rows * cols * bytes;
        const wrong = others(answer, [rows * cols, rows * cols * 8, (rows + cols) * bytes, rows * cols * bytes * 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Processes are to share a ${rows} by ${cols} array of ${type} values, ${counted(bytes, "byte")} each, in one \`SharedMemory\` block. At least how many bytes must the block be created with?`,
            answer,
            {
              check: `${rows} * ${cols} * ${bytes}`,
              explanation: `${rows} x ${cols} = ${rows * cols} values of ${counted(bytes, "byte")} each: ${answer} bytes. The block holds only bytes; the array laid over it says how to read them.`,
              hints: ["Count the values.", `Each takes ${counted(bytes, "byte")}.`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.shared-memory.copy-time",
    concept: "conc.shared-memory",
    slot: "sh-shared",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const millions = rng.pick([5, 10, 25, 50, 100]);
        const workers = rng.pick([2, 4, 8, 16]);
        const rate = rng.pick([400, 500, 800, 1000, 2000]);
        const answer = (8 * millions * workers) / rate;
        if (places(answer, 2) !== answer) return null;
        return number(
          `A pool sends an array of ${millions} million float64 values, 8 bytes each, to each of ${workers} workers, and pickling and sending runs at ${rate} MB a second, one copy after another. How many seconds go on copying before any work starts? A MB is a million bytes.`,
          answer,
          {
            check: `8 * ${millions} * ${workers} / ${rate}`,
            explanation: `The array is ${millions} million x 8 bytes = ${8 * millions} MB, sent ${workers} times: ${8 * millions * workers} MB, at ${rate} MB a second, ${answer} seconds. Shared memory would copy none of it.`,
            hints: ["Work out the array's size in MB.", "Every worker gets its own copy."],
          },
        );
      });
    },
  }),

  // Amdahl's law.
  quick({
    id: "conc.amdahl.speedup",
    concept: "conc.amdahl",
    slot: "am-law",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const s = rng.pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5]);
        const n = rng.pick([2, 3, 4, 5, 8, 10, 16, 20]);
        const answer = places(amdahl(s, n), 2);
        if (answer === null) return null;
        const wrong = others(answer, [n, places(1 / s, 2), places(gustafson(s, n), 2), places(n * (1 - s), 2)]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A program is ${percent(s)} serial on one worker. By Amdahl's law, what is its speed-up on ${n} workers, to two decimal places?`,
            answer,
            {
              check: `round(1 / (${s} + (1 - ${s}) / ${n}), 2)`,
              explanation: `1 / (${s} + ${show(1 - s, 2)} / ${n}) = ${answer}. The ceiling is 1 / ${s} = ${show(1 / s, 2)}, which no number of workers reaches.`,
              hints: ["1 / (s + (1 - s) / n).", "Divide the parallel share among the workers first."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.amdahl.time",
    concept: "conc.amdahl",
    slot: "am-law",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const total = rng.pick([60, 100, 120, 200, 300, 600]);
        const p = rng.pick([10, 20, 25, 40, 50]);
        const n = rng.pick([2, 4, 5, 8, 10]);
        const serial = (total * p) / 100;
        const answer = serial + (total - serial) / n;
        if (places(answer, 1) !== answer) return null;
        const wrong = others(answer, [total / n, serial, (total - serial) / n, total - (total - serial) / n]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A program takes ${total} seconds on one worker, ${p} per cent of it serial and the rest divided evenly among workers. How many seconds does it take on ${n} workers?`,
            answer,
            {
              check: `${total} * ${p} / 100 + ${total} * (100 - ${p}) / 100 / ${n}`,
              explanation: `The serial ${serial} seconds stay; the other ${total - serial} are shared by ${n} workers, ${(total - serial) / n} each: ${answer} seconds.`,
              hints: ["Split the time into its serial and parallel parts.", "Only the parallel part divides."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.amdahl.workers-needed",
    concept: "conc.amdahl",
    slot: "am-limit",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      return retry(() => {
        const s = rng.pick([0.02, 0.05, 0.1, 0.2]);
        const target = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]);
        if (target >= 0.9 / s) return null;
        const exact = (1 - s) / (1 / target - s);
        if (Math.abs(exact - Math.round(exact)) < 1e-6) return null;
        const answer = Math.ceil(exact);
        return number(
          `A program is ${percent(s)} serial on one worker. By Amdahl's law, what is the fewest workers that give it a speed-up of at least ${target}?`,
          answer,
          {
            check: `next(n for n in range(1, 10**6) if 1 / (${s} + (1 - ${s}) / n) >= ${target})`,
            explanation: `The speed-up reaches ${target} when ${s} + ${show(1 - s, 2)} / n is at most 1 / ${target}, so n is at least ${show(1 - s, 2)} / (1 / ${target} - ${s}) = ${show(exact, 2)}: ${answer} workers. The ceiling is ${show(1 / s, 2)}, and near it each worker added gains less.`,
            hints: ["Set the speed-up equal to the target and solve for n.", "Round up to a whole worker."],
          },
        );
      });
    },
  }),
  short({
    id: "conc.amdahl.from-timings",
    concept: "conc.amdahl",
    slot: "am-limit",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      const p = rng.pick([4, 5, 8, 10, 12, 15, 20, 25, 30]);
      const n = rng.pick([2, 4, 5, 8, 10]);
      const j = rng.int(1, 3);
      const t1 = 100 * n * j;
      const tn = j * (n * p + (100 - p));
      return number(
        `A program takes ${t1} seconds on one worker and ${tn} seconds on ${n} workers. Taking the extra time as serial work, by Amdahl's law, what percentage of its time on one worker is serial?`,
        p,
        {
          check: `round(100 * (${tn} / ${t1} - 1 / ${n}) / (1 - 1 / ${n}), 6)`,
          explanation: `The time fell to ${tn} / ${t1} = ${show(tn / t1, 4)} of one worker's, which is s + (1 - s) / ${n}. Solving, s = (${show(tn / t1, 4)} - 1 / ${n}) / (1 - 1 / ${n}) = ${p / 100}: ${p} per cent, a ceiling of ${show(100 / p, 2)}.`,
          hints: ["Write the new time as a share of the old: s + (1 - s) / n.", "Solve that for s."],
        },
      );
    },
  }),

  // Gustafson's law.
  quick({
    id: "conc.gustafson.scaled",
    concept: "conc.gustafson",
    slot: "gu-law",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const s = rng.pick([0.02, 0.05, 0.1, 0.2, 0.25, 0.4]);
        const n = rng.pick([4, 8, 10, 16, 32, 64, 100]);
        const answer = places(gustafson(s, n), 2);
        if (answer === null) return null;
        const wrong = others(answer, [places(amdahl(s, n), 2), n, places((1 - s) * n, 2), places(n - s, 2)]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `On ${n} workers, ${percent(s)} of a program's time is serial, and in the rest every worker is busy. By Gustafson's law, what is its scaled speed-up?`,
            answer,
            {
              check: `round(${s} + (1 - ${s}) * ${n}, 2)`,
              explanation: `${s} + ${show(1 - s, 2)} x ${n} = ${answer}: one worker would take that many times as long over the same work. Amdahl's law, for a fixed problem, would give ${show(amdahl(s, n), 2)}.`,
              hints: ["s + (1 - s)n.", "The serial share is measured on the many workers."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.gustafson.weak-efficiency",
    concept: "conc.gustafson",
    slot: "gu-scaling",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const n = rng.pick([4, 8, 16, 32, 64]);
        const t1 = rng.pick([10, 20, 40, 50, 60, 80]);
        const tn = t1 + rng.pick([2, 4, 5, 10, 20]);
        const answer = places(t1 / tn, 2);
        if (answer === null) return null;
        const wrong = others(answer, [places(tn / t1, 2), places(t1 / (n * tn), 3), places(1 - (tn - t1) / t1, 2)]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A weak scaling run gives each worker the same share of the data. On 1 worker it takes ${t1} seconds; on ${n} workers, with ${n} times the data, ${tn} seconds. What is its weak efficiency, to two decimal places?`,
            answer,
            {
              check: `round(${t1} / ${tn}, 2)`,
              explanation: `Weak efficiency is T1 / Tn = ${t1} / ${tn} = ${answer}: 1 would mean the time held perfectly. It does not divide by the workers, since the problem grew with them.`,
              hints: ["T1 / Tn.", "The workers do not appear in it."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.gustafson.strong-efficiency",
    concept: "conc.gustafson",
    slot: "gu-scaling",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const n = rng.pick([2, 4, 8, 16]);
        const t1 = rng.pick([60, 100, 120, 240, 400]);
        const tn = rng.int(Math.ceil(t1 / n) + 1, Math.floor((2 * t1) / n) + 1);
        const answer = places(t1 / (n * tn), 2);
        if (answer === null || answer >= 1) return null;
        return number(
          `A strong scaling run keeps the problem fixed. It takes ${t1} seconds on 1 worker and ${tn} seconds on ${n}. What is its strong efficiency, to two decimal places?`,
          answer,
          {
            check: `round(${t1} / (${n} * ${tn}), 2)`,
            explanation: `Strong efficiency is T1 / (n Tn) = ${t1} / (${n} x ${tn}) = ${answer}: the speed-up, ${show(t1 / tn, 2)}, shared among ${n} workers.`,
            hints: ["The speed-up is T1 / Tn.", "Divide it by the workers."],
          },
        );
      });
    },
  }),
  short({
    id: "conc.gustafson.one-worker",
    concept: "conc.gustafson",
    slot: "gu-law",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const n = rng.pick([4, 8, 16, 32, 64]);
        const a = rng.pick([1, 2, 3, 5]);
        const b = rng.pick([5, 10, 15, 20, 30]);
        const answer = places((a + n * b) / (a + b), 2);
        if (answer === null) return null;
        return number(
          `A step on ${n} workers takes ${counted(a, "second")} of serial work, then ${b} seconds in which all ${n} workers are busy. One worker could do the same step's work only one piece after another. What is the scaled speed-up, to two decimal places?`,
          answer,
          {
            check: `round((${a} + ${n} * ${b}) / (${a} + ${b}), 2)`,
            explanation: `One worker would take ${a} + ${n} x ${b} = ${a + n * b} seconds against ${a + b} on ${n}: a scaled speed-up of ${answer}, which is s + (1 - s)n with s = ${a} / ${a + b}.`,
            hints: ["How long would one worker take over all of it?", "Compare that with the time on the many."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
