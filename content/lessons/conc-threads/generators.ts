import "server-only";
import { mistakes } from "@/content/algebra";
import { choose, factorial, race, raceFinals, safeSchedules, smallestFinal } from "@/content/concurrency";
import { choice, counted, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

/** Tasks that threads speed up under the GIL, and tasks they do not. */
const HELPED = [
  "downloading 200 web pages",
  "reading 50 files from a network drive",
  "waiting on 30 database queries",
  "hashing 40 large byte strings with hashlib",
  "multiplying large NumPy arrays",
  "calling a model's API for 100 prompts",
];
const NOT_HELPED = [
  "a sieve of primes in pure Python",
  "parsing 10,000 small JSON strings",
  "a pure-Python loop that sums squares",
  "counting words in memory with a dict",
  "sorting many short lists of Python objects",
  "running a pure-Python simulation step by step",
];

/** A schedule of read, add and write steps for two threads that each add once, in words a learner can trace. */
const STEP_WORDS = ["reads", "adds", "writes"] as const;

function traceCode(schedule: string, start: number): string[] {
  const done: Record<string, number> = {};
  const out = [`count = ${start}`];
  for (const t of schedule) {
    const step = (done[t] ?? 0) % 3;
    const mine = t.toLowerCase();
    if (step === 0) out.push(`${mine} = count      # ${t} ${STEP_WORDS[0]}`);
    else if (step === 1) out.push(`${mine} = ${mine} + 1  # ${t} ${STEP_WORDS[1]}`);
    else out.push(`count = ${mine}      # ${t} ${STEP_WORDS[2]}`);
    done[t] = (done[t] ?? 0) + 1;
  }
  return out;
}

/** How many orders of A's `a` and B's `b` three-step additions lose nothing: those where no two additions overlap, one for each way of choosing which of the a + b whole additions are A's. */
const countSafe = (a: number, b: number) => choose(a + b, a);

const templates: Generator[] = [
  // Threads.
  quick({
    id: "conc.threads.orders",
    concept: "conc.threads",
    slot: "th-shared",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const m = rng.int(1, 6);
        const n = rng.int(1, 5);
        const answer = choose(m + n, m);
        const wrong = near(answer, [factorial(m + n), m * n, 2 ** (m + n), m + n, answer * 2]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Thread A takes ${counted(m, "step")} and thread B ${counted(n, "step")}, each always in its own order. In how many different orders can the ${m + n} steps run?`,
            answer,
            {
              check: `__import__("math").comb(${m + n}, ${m})`,
              explanation: `An order is fixed by which ${m} of the ${m + n} places are A's, so there are C(${m + n}, ${m}) = ${answer}. Any of them can happen, which is why a threaded program can behave differently from run to run.`,
              hints: ["Choose which places belong to A.", `C(${m + n}, ${m}).`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.threads.join",
    concept: "conc.threads",
    slot: "th-start",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const waits = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, rng.int(3, 4));
        const together = rng.int(0, 1) === 1;
        const total = waits.reduce((a, b) => a + b, 0);
        const longest = Math.max(...waits);
        const answer = together ? longest : total;
        const wrong = near(answer, [together ? total : longest, Math.min(...waits), waits.length, answer + 1]).filter(
          (w) => Number(w) > 0,
        );
        if (wrong.length < 3) return null;
        const loop = together
          ? ["for t in threads:", "    t.start()", "for t in threads:", "    t.join()"]
          : ["for t in threads:", "    t.start()", "    t.join()"];
        const program = [
          "import threading",
          "import time",
          "",
          "",
          "def work(seconds):",
          "    time.sleep(seconds)",
          "",
          "",
          `threads = [threading.Thread(target=work, args=(s,)) for s in [${waits.join(", ")}]]`,
          ...loop,
        ].join("\n");
        return {
          ...number(`About how many seconds does this program take?\n\n\`\`\`python\n${program}\n\`\`\``, answer, {
            check: together ? `max([${waits.join(", ")}])` : `sum([${waits.join(", ")}])`,
            explanation: together
              ? `Every thread starts before any is joined, so the sleeps overlap and the program takes as long as the longest, ${longest} seconds.`
              : `Each thread is joined straight after it starts, so the next does not start until it has finished: the sleeps run one after another, ${waits.join(" + ")} = ${total} seconds.`,
            hints: ["When does each thread start?", "Does the loop wait before starting the next thread?"],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.threads.three",
    concept: "conc.threads",
    slot: "th-shared",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      const [a, b, c] = [rng.int(2, 4), rng.int(2, 4), rng.int(2, 4)];
      const answer = factorial(a + b + c) / (factorial(a) * factorial(b) * factorial(c));
      return number(
        `Three threads take ${a}, ${b} and ${c} steps, each always in its own order. In how many different orders can all ${a + b + c} steps run?`,
        answer,
        {
          check: `__import__("math").factorial(${a + b + c}) // (__import__("math").factorial(${a}) * __import__("math").factorial(${b}) * __import__("math").factorial(${c}))`,
          explanation: `Choose the first thread's ${a} places among ${a + b + c}, then the second's ${b} among the ${b + c} left: C(${a + b + c}, ${a}) x C(${b + c}, ${b}) = ${a + b + c}! / (${a}! ${b}! ${c}!) = ${answer}.`,
          hints: [
            "Place one thread's steps, then the next one's in the places left.",
            "It is a multinomial coefficient.",
          ],
        },
      );
    },
  }),

  // The GIL.
  quick({
    id: "conc.gil.time",
    concept: "conc.gil",
    slot: "gil-when",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 8);
        const t = rng.int(1, 5);
        const kind = rng.pick(["cpu", "wait"] as const);
        const answer = kind === "cpu" ? n * t : t;
        const other = kind === "cpu" ? t : n * t;
        const wrong = near(answer, [other, n, n + t, answer * 2]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const work =
          kind === "cpu"
            ? `runs a pure-Python loop that takes ${counted(t, "second")} on its own`
            : `waits ${counted(t, "second")} for a reply from a server`;
        return {
          ...number(
            `${n} threads each ${work}. On a machine with ${n} cores, with the GIL on, about how many seconds do they take together?`,
            answer,
            {
              check: kind === "cpu" ? `${n} * ${t}` : `${t}`,
              explanation:
                kind === "cpu"
                  ? `Pure Python needs the GIL, so the threads take turns: ${n} x ${t} = ${answer} seconds, however many cores there are.`
                  : `A thread gives up the GIL while it waits, so the ${n} waits overlap: about ${counted(t, "second")} in all.`,
              hints: ["Does the work need the GIL?", "Waiting gives the GIL up; Python bytecode needs it."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.gil.which",
    concept: "conc.gil",
    slot: "gil-when",
    seconds: 35,
    make(rng) {
      const helped = rng.int(0, 1) === 1;
      const right = rng.pick(helped ? HELPED : NOT_HELPED);
      const wrong = rng.shuffle(helped ? NOT_HELPED : HELPED).slice(0, 3);
      return choice(
        rng,
        helped
          ? "With the GIL on, which of these runs markedly faster split across 8 threads?"
          : "With the GIL on, which of these does not run faster split across 8 threads?",
        right,
        wrong,
        {
          explanation: helped
            ? `${right[0].toUpperCase()}${right.slice(1)}: its threads spend their time waiting, or in C code that gives the GIL up, so they overlap. The others are pure Python, which runs one thread at a time.`
            : `${right[0].toUpperCase()}${right.slice(1)}: every step is Python bytecode, which needs the GIL, so the threads take turns. The others wait, or work in C that gives the GIL up.`,
          hints: ["Does it wait, or does it compute in Python?", "Waiting and some C libraries give the GIL up."],
        },
      );
    },
  }),
  quick({
    id: "conc.gil.turns",
    concept: "conc.gil",
    slot: "gil-when",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const ms = rng.pick([1, 2, 5, 10, 20, 50]);
        const k = rng.int(1, 10);
        const answer = (k * 1000) / ms;
        const wrong = near(answer, [k * ms, answer * 10, answer / 10, 1000 / ms]).filter(
          (w) => Number(w) > 0 && Number.isInteger(Number(w)),
        );
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A program calls \`sys.setswitchinterval(${ms / 1000})\`. One thread runs a pure-Python loop while another waits for the GIL. Over ${counted(k, "second")}, about how many times is the looping thread asked to hand the GIL over?`,
            answer,
            {
              check: `round(${k} / ${ms / 1000})`,
              explanation: `The switch interval is ${ms / 1000} seconds, so the running thread is asked about every ${ms} ms: ${k} / ${ms / 1000} = ${answer} times in ${counted(k, "second")}.`,
              hints: ["The interval is in seconds.", "Divide the time by the interval."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.gil.pool",
    concept: "conc.gil",
    slot: "gil-when",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const k = rng.int(10, 60);
        const m = rng.pick([2, 4, 5, 8, 10]);
        const w = rng.int(1, 3);
        if (k % m === 0) return null;
        const rounds = Math.ceil(k / m);
        return number(
          `A program has ${k} requests to send, each of which waits ${counted(w, "second")} for its reply and needs almost no Python. ${m} threads share them, each sending one request at a time and the next when its reply comes. About how many seconds does it take?`,
          rounds * w,
          {
            check: `__import__("math").ceil(${k} / ${m}) * ${w}`,
            explanation: `The waits overlap, ${m} at a time, so the requests go in rounds: ${k} / ${m} rounds up to ${rounds}, each ${counted(w, "second")}, so ${rounds * w} seconds.`,
            hints: ["How many requests are in flight at once?", "The last round is not full, but still takes as long."],
          },
        );
      });
    },
  }),

  // Races.
  quick({
    id: "conc.races.trace",
    concept: "conc.races",
    slot: "rc-lost",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const start = rng.int(0, 9);
        const places = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3);
        const schedule = [0, 1, 2, 3, 4, 5].map((i) => (places.includes(i) ? "A" : "B")).join("");
        const answer = race(schedule, start);
        const wrong = near(answer, [start + 2, start + 1, start, start + 3, 2 * start + 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            "Two threads each add 1 to `count`, in three steps each: read, add, write. The program below plays the order they ran in, each thread's own variable named after it. What is `count` at the end?",
            answer,
            {
              code: lines(traceCode(schedule, start)),
              run: { value: "count" },
              explanation:
                answer === start + 2
                  ? `One thread wrote before the other read, so both additions count: ${answer}.`
                  : `Both threads read ${start} before either wrote, so each wrote ${start + 1}: one addition was lost, and count is ${answer}.`,
              hints: ["What value does each thread read?", "The last write decides the count."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.races.lost",
    concept: "conc.races",
    slot: "rc-lost",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const k = rng.int(2, 6);
        const lost = rng.int(1, 2 * k - 2);
        const v = 2 * k - lost;
        const wrong = near(lost, [v, k, lost + 1, lost - 1, 2 * k]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Two threads each run \`count += 1\` ${counted(k, "time")}, from 0, with no lock, and count ends at ${v}. How many additions were lost?`,
            lost,
            {
              check: `(2 * ${k} - ${v}) if ${v} in ${raceFinals(k, k)} else None`,
              explanation: `${2 * k} additions were made, and count shows ${v} of them, so ${counted(lost, "addition was", "additions were")} lost: each a store that overwrote another thread's store with a value loaded before it.`,
              hints: ["How many additions were made in all?", "Each lost one leaves count one lower."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.races.oversold",
    concept: "conc.races",
    slot: "rc-check",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 9);
        const stock = rng.int(n, 2 * n - 1);
        const things = rng.pick(["items", "tickets", "seats", "GPU hours"]);
        const answer = stock - 2 * n;
        const wrong = [stock - n, stock, 0].map(String).filter((w) => w !== String(answer));
        if (new Set(wrong).size < 3) return null;
        const code = lines([
          `stock = ${stock}`,
          "",
          "# Each thread runs: if stock >= n: stock -= n",
          `a_ok = stock >= ${n}     # A checks`,
          `b_ok = stock >= ${n}     # B checks`,
          "if a_ok:",
          `    stock -= ${n}        # A acts`,
          "if b_ok:",
          `    stock -= ${n}        # B acts`,
        ]);
        return {
          ...number(
            `Two threads each sell ${n} ${things} with \`if stock >= n: stock -= n\`, and both check before either sells. The program below plays that order. What is \`stock\` at the end?`,
            answer,
            {
              code,
              run: { value: "stock" },
              explanation: `Both checks see ${stock}, which is at least ${n}, so both sell: ${stock} - ${n} - ${n} = ${answer}. Each check was true when made and false by the time the second thread acted: check-then-act.`,
              hints: ["What does each check see?", "Both checks happen before either subtraction."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.races.smallest",
    concept: "conc.races",
    slot: "rc-lost",
    seconds: 75,
    difficulty: 1,
    make(rng) {
      const a = rng.int(1, 6);
      const b = rng.int(1, 6);
      const answer = smallestFinal(a, b);
      return number(
        `Thread A runs \`count += 1\` ${counted(a, "time")} and thread B ${counted(b, "time")}, with count starting at 0. Over every interleaving, what is the smallest value count can end with?`,
        answer,
        {
          check: `${raceFinals(a, b)}[0]`,
          explanation:
            answer === 1
              ? `1: a thread that adds only once can load 0, wait while the other does all its additions, and then store 1, last.`
              : `2: the last store is the last addition of a thread that adds at least twice, so it loaded after that thread's first store, a value of at least 1, and stores at least 2. And 2 can happen: each thread can undo all but one of the other's additions.`,
          hints: [
            "The final count is whatever the last store writes.",
            "What could the thread making the last store have loaded?",
          ],
        },
      );
    },
  }),
  short({
    id: "conc.races.safe",
    concept: "conc.races",
    slot: "rc-lost",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      const a = rng.int(1, 6);
      const b = rng.int(1, 6);
      const all = choose(3 * (a + b), 3 * a);
      const safe = countSafe(a, b);
      return number(
        `Thread A adds 1 to a shared count ${counted(a, "time")} and thread B ${counted(b, "time")}, each addition three steps: read, add, write. Of the ${all.toLocaleString("en-IN")} orders their steps can run in, how many lose no addition?`,
        safe,
        {
          check: safeSchedules(a, b),
          explanation: `No addition is lost only when every read comes after the write of every addition before it, so additions never overlap. Those are the orders that put whole additions one after another, choosing which ${a} of the ${a + b} additions are A's: C(${a + b}, ${a}) = ${safe} of ${all.toLocaleString("en-IN")}. Every other order loses at least one.`,
          hints: [
            "An addition is lost when another thread reads between its read and its write.",
            "So whole additions must not overlap.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
