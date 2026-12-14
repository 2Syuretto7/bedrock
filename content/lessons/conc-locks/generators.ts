import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong whole-number answers that are not the answer, none of them below zero. */
function near(answer: number, tries: number[]) {
  return mistakes(String(answer), tries.map(String)).filter((w) => Number(w) >= 0);
}

const NAMES = ["T1", "T2", "T3", "T4", "T5", "T6"];

/** The threads on a cycle of waiting, each waiting for the thread named, or for nobody. */
function onCycle(waits: Record<string, string | null>): string[] {
  const found = new Set<string>();
  for (const start of Object.keys(waits)) {
    const path: string[] = [];
    let at: string | null = start;
    while (at !== null && !path.includes(at)) {
      path.push(at);
      at = waits[at] ?? null;
    }
    if (at !== null) for (const t of path.slice(path.indexOf(at))) found.add(t);
  }
  return [...found].sort();
}

const ON_CYCLE = `def _on_cycle(waits):
    found = set()
    for start in waits:
        path, at = [], start
        while at is not None and at not in path:
            path.append(at)
            at = waits.get(at)
        if at is not None:
            found.update(path[path.index(at):])
    return found
`;

/** In Python, after \`waits_for\` is defined: how many threads lie on a cycle of waiting. */
const CYCLE_CHECK = `[exec(${JSON.stringify(ON_CYCLE)}, globals()), len(_on_cycle(waits_for))][1]`;

const FIRST_WAIT = `def _first_wait(buf, ops):
    for i, op in enumerate(ops, 1):
        try:
            if op == "put":
                buf.put_nowait(0)
            else:
                buf.get_nowait()
        except (queue.Full, queue.Empty):
            return i
`;

const templates: Generator[] = [
  // Locks.
  quick({
    id: "conc.locks.serial",
    concept: "conc.locks",
    slot: "lk-guard",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 10);
        const w = rng.int(2, 6);
        const u = rng.pick([0.1, 0.2, 0.5]);
        const answer = Math.round((w + n * u) * 10) / 10;
        const wrong = [n * (w + u), w + u, n * w]
          .map((x) => String(Math.round(x * 10) / 10))
          .filter((x) => x !== String(answer));
        if (new Set(wrong).size < 3) return null;
        return {
          ...number(
            `${n} threads start together. Each waits ${counted(w, "second")} for a reply from a server, with no lock held, and then holds one shared lock for ${u} seconds to record the reply. About how many seconds until all are done?`,
            answer,
            {
              check: `round(${w} + ${n} * ${u}, 1)`,
              explanation: `The waits overlap, since no lock is held, so after about ${w} seconds all ${n} replies are in. The recording happens under the lock, one thread at a time: ${n} x ${u} more seconds, ${answer} in all.`,
              hints: ["Which part can overlap?", "Critical sections run one at a time."],
            },
          ),
          wrong: [...new Set(wrong)],
        };
      });
    },
  }),
  quick({
    id: "conc.locks.stripes",
    concept: "conc.locks",
    slot: "lk-guard",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const k = rng.pick([2, 3, 4, 5, 8]);
        const keys = rng.shuffle([...Array(40).keys()].map((i) => i + 1)).slice(0, 8);
        const key = keys[0];
        const answer = keys.slice(1).filter((x) => x % k === key % k).length;
        const wrong = near(answer, [answer + 1, keys.length - 1 - answer, answer + 2, k]);
        if (wrong.length < 3) return null;
        const code = lines([
          `locks = [threading.Lock() for _ in range(${k})]`,
          "",
          "",
          "def lock_for(key):",
          `    return locks[key % ${k}]`,
          "",
          "",
          `keys = [${keys.join(", ")}]`,
        ]);
        return {
          ...number(
            `A dict is guarded by ${k} locks, a key's lock chosen by \`lock_for\`. How many of the other keys in \`keys\` share key ${key}'s lock, and so must wait for a thread updating it?`,
            answer,
            {
              code: `import threading\n\n${code}`,
              run: { value: `sum(1 for x in keys[1:] if lock_for(x) is lock_for(${key}))` },
              explanation: `${key} % ${k} is ${key % k}, so key ${key} shares a lock with every other key leaving remainder ${key % k}: ${counted(answer, "key")}. Keys on different locks can be updated at the same moment.`,
              hints: [`Work out each key % ${k}.`, `Which match ${key} % ${k}?`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.locks.contention",
    concept: "conc.locks",
    slot: "lk-critical",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const k = rng.pick([2, 3, 4]);
        const keys = rng.shuffle([...Array(30).keys()].map((i) => i + 1)).slice(0, rng.int(5, 8));
        const u = rng.pick([10, 20, 50]);
        const counts = new Map<number, number>();
        for (const x of keys) counts.set(x % k, (counts.get(x % k) ?? 0) + 1);
        const busiest = Math.max(...counts.values());
        if (busiest === keys.length) return null;
        return number(
          `${keys.length} threads start together, each updating one key of a dict for ${u} ms under that key's lock, chosen as \`locks[key % ${k}]\`. The keys are ${keys.join(", ")}. How many milliseconds until every update is done, if nothing else takes time?`,
          busiest * u,
          {
            check: `max(__import__("collections").Counter(x % ${k} for x in [${keys.join(", ")}]).values()) * ${u}`,
            explanation: `Updates under different locks run at once; those under the same lock queue. The busiest lock guards ${counted(busiest, "key")}, so its updates take ${busiest} x ${u} = ${busiest * u} ms, and the rest finish sooner. One lock for the whole dict would take ${keys.length * u} ms.`,
            hints: [`Group the keys by key % ${k}.`, "The largest group decides it."],
          },
        );
      });
    },
  }),

  // Deadlock.
  quick({
    id: "conc.deadlock.cycle",
    concept: "conc.deadlock",
    slot: "dl-cycle",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(4, 6);
        const names = NAMES.slice(0, n);
        const waits: Record<string, string | null> = {};
        for (const t of names) {
          const others = names.filter((o) => o !== t);
          waits[t] = rng.int(0, 4) === 0 ? null : rng.pick(others);
        }
        const answer = onCycle(waits).length;
        if (answer === 0) return null;
        const stuck = names.filter((t) => {
          let at: string | null = t;
          const seen = new Set<string>();
          while (at !== null && !seen.has(at)) {
            seen.add(at);
            at = waits[at];
          }
          return at !== null;
        }).length;
        const wrong = near(answer, [stuck, n, answer + 1, answer - 1, n - answer]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const literal = names.map((t) => `    "${t}": ${waits[t] === null ? "None" : `"${waits[t]}"`},`);
        return {
          ...number(
            "`waits_for` gives, for each thread of a hung program, the thread holding the lock it waits for, or `None` if it is not waiting. How many threads lie on a cycle of waiting?",
            answer,
            {
              code: lines(["waits_for = {", ...literal, "}"]),
              run: { value: CYCLE_CHECK },
              explanation: `Following the arrows from each thread: ${onCycle(waits).join(", ")} lead round back to themselves, so ${counted(answer, "thread lies", "threads lie")} on a cycle. A thread that waits for one on a cycle is stuck too, but is not on it.`,
              hints: [
                "Follow each thread's arrow until it stops or comes back.",
                "Only threads you come back to are on a cycle.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.deadlock.pairs",
    concept: "conc.deadlock",
    slot: "dl-order",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 5);
        const orders = Array.from({ length: n }, () => rng.shuffle(["A", "B", "C"]).slice(0, 2));
        let answer = 0;
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++)
            if (orders[i][0] === orders[j][1] && orders[i][1] === orders[j][0]) answer += 1;
        const pairs = (n * (n - 1)) / 2;
        const wrong = near(answer, [answer + 1, pairs - answer, pairs, answer + 2]);
        if (wrong.length < 3) return null;
        const code = lines(["takes = {", ...orders.map((o, i) => `    "T${i + 1}": ["${o[0]}", "${o[1]}"],`), "}"]);
        return {
          ...number(
            "Each thread in `takes` takes its two locks in the order shown, holding the first while it takes the second. How many pairs of threads could deadlock with each other?",
            answer,
            {
              code,
              run: {
                value:
                  "sum(1 for i, a in enumerate(takes.values()) for b in list(takes.values())[i + 1:] if a == b[::-1])",
              },
              explanation:
                answer === 0
                  ? "No two threads take the same two locks in opposite orders, so no pair can each hold what the other wants."
                  : `Two threads deadlock only if they take the same two locks in opposite orders: each can hold its first and wait for its second. ${counted(answer, "pair does", "pairs do")} here.`,
              hints: ["Which pairs take the same two locks?", "Of those, which take them in opposite orders?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.deadlock.next-lock",
    concept: "conc.deadlock",
    slot: "dl-order",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      const held = rng
        .shuffle([...Array(20).keys()].map((i) => i + 1))
        .slice(0, rng.int(1, 3))
        .sort((a, b) => a - b);
      const answer = Math.max(...held) + 1;
      return number(
        `A program's locks are numbered 1 to 30, and every thread takes the locks it needs in increasing order of number. A thread holds ${held.length === 1 ? `lock ${held[0]}` : `locks ${held.join(" and ")}`}. What is the lowest-numbered lock it could be waiting for?`,
        answer,
        {
          check: `max([${held.join(", ")}]) + 1`,
          explanation: `Under the rule a thread never takes a lock while holding a later one, so anything it waits for is later than every lock it holds: at least ${Math.max(...held)} + 1 = ${answer}. That is why no cycle of waiting can form.`,
          hints: ["The order rule: never take a lock while holding a later one.", "Later than every lock it holds."],
        },
      );
    },
  }),

  // Condition variables.
  quick({
    id: "conc.conditions.wakes",
    concept: "conc.conditions",
    slot: "cv-notify",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const k = rng.int(2, 9);
        const call = rng.pick(["notify()", "notify(n)", "notify_all()"] as const);
        const n = rng.int(1, 12);
        const answer = call === "notify()" ? 1 : call === "notify(n)" ? Math.min(k, n) : k;
        const shown = call === "notify(n)" ? `notify(${n})` : call;
        const wrong = near(answer, [k, 1, n, answer + 1, 0]).filter((w) => Number(w) !== answer);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `${k} threads are waiting on a condition. Another thread, holding it, calls \`cond.${shown}\`. How many of the waiting threads are woken?`,
            answer,
            {
              check: call === "notify()" ? "1" : call === "notify(n)" ? `min(${k}, ${n})` : `${k}`,
              explanation:
                call === "notify()"
                  ? "notify() wakes one waiting thread, and the rest sleep on."
                  : call === "notify(n)"
                    ? `notify(${n}) wakes up to ${n}, and ${counted(k, "thread is", "threads are")} waiting: ${answer}.`
                    : `notify_all() wakes every waiting thread: all ${k}. Each rechecks its condition, and those that cannot go on wait again.`,
              hints: ["notify wakes one by default.", "notify_all wakes them all."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.conditions.buffer",
    concept: "conc.conditions",
    slot: "cv-wait",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const size = rng.int(1, 3);
        const ops: string[] = [];
        let count = 0;
        let first = -1;
        for (let i = 0; i < 7; i++) {
          const put = rng.int(0, 2) > 0;
          ops.push(put ? "put" : "get");
          if (first === -1) {
            if (put && count === size) first = i + 1;
            else if (!put && count === 0) first = i + 1;
            else count += put ? 1 : -1;
          }
        }
        if (first < 3) return null;
        const wrong = near(first, [first + 1, first - 1, 7, size + 1]).filter((w) => Number(w) > 0);
        if (wrong.length < 3) return null;
        const code = lines([
          "import queue",
          "",
          `buf = queue.Queue(maxsize=${size})`,
          `ops = [${ops.map((o) => `"${o}"`).join(", ")}]`,
        ]);
        return {
          ...number(
            `A thread runs the operations in \`ops\` in turn on \`buf\`, a bounded buffer: each \`put\` adds an item and each \`get\` takes one. Counting from 1, which operation is the first that would have to wait?`,
            first,
            {
              code,
              run: { value: `[exec(${JSON.stringify(FIRST_WAIT)}, globals()), _first_wait(buf, ops)][1]` },
              explanation: `The buffer holds at most ${size}. Counting items as the operations go, the first put onto a full buffer or get from an empty one is operation ${first}, which would wait there for another thread.`,
              hints: [`It holds at most ${size}.`, "Count the items after each operation."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.conditions.back-to-sleep",
    concept: "conc.conditions",
    slot: "cv-notify",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 10);
        const k = rng.int(1, n - 1);
        return number(
          `${n} consumer threads wait in \`while not items: cond.wait()\`. A producer adds ${counted(k, "item")} to \`items\` and calls \`cond.notify_all()\` once. Each consumer that finds an item takes one. How many consumers go back to waiting?`,
          n - k,
          {
            check: `${n} - ${k}`,
            explanation: `notify_all wakes all ${n}. They retake the lock one at a time; the first ${k} each find an item and take it, and the other ${n - k} find the list empty again and wait once more, which the while loop is there for.`,
            hints: ["How many does notify_all wake?", "How many items are there to take?"],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
