import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong answers that are not the answer, none of them below zero. */
function others(answer: number, tries: number[]) {
  return mistakes(
    String(answer),
    tries.filter((t) => Number.isFinite(t) && t >= 0).map((t) => String(Math.round(t * 100) / 100)),
  );
}

const pyList = (xs: (string | number)[]) => `[${xs.map((x) => (typeof x === "string" ? `'${x}'` : x)).join(", ")}]`;
const seconds = (t: number) => counted(t, "second");
const LETTERS = ["a", "b", "c", "d"];

const templates: Generator[] = [
  // The event loop.
  quick({
    id: "conc.event-loop.blocking",
    concept: "conc.event-loop",
    slot: "ev-blocking",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const k = rng.int(2, 4);
        const waits = Array.from({ length: k }, () => rng.int(1, 6));
        const blocking = rng.int(0, 1) === 1;
        const sum = waits.reduce((a, b) => a + b, 0);
        const most = Math.max(...waits);
        if (sum === most) return null;
        const answer = blocking ? sum : most;
        const wrong = others(answer, [blocking ? most : sum, answer + 1, Math.min(...waits), answer - 1]);
        if (wrong.length < 3) return null;
        const call = blocking ? "time.sleep(d)" : "await asyncio.sleep(d)";
        return {
          ...number(
            `${k} coroutines are gathered on one event loop, and each runs \`${call}\` with its own \`d\`: ${waits.join(", ")}. Ignoring everything else, how many seconds until the gather finishes?`,
            answer,
            {
              check: blocking ? `sum([${waits.join(", ")}])` : `max([${waits.join(", ")}])`,
              explanation: blocking
                ? `time.sleep holds the loop's one thread, so no other coroutine can run while one sleeps: the sleeps happen one after another, ${waits.join(" + ")} = ${seconds(answer)}, gathered or not.`
                : `Each await asyncio.sleep hands the loop back, so the sleeps overlap and the gather takes as long as the longest: ${seconds(answer)}.`,
              hints: ["Does this sleep hand the loop back?", "Overlapping waits take as long as the longest."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.event-loop.awaited",
    concept: "conc.event-loop",
    slot: "ev-coroutines",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 4);
        const made = LETTERS.slice(0, n);
        const awaited = rng.shuffle([...made]).slice(0, rng.int(1, n - 1));
        const unawaited = made.filter((m) => !awaited.includes(m));
        const answer = pyList(awaited);
        const wrong = mistakes(answer, [
          pyList(made.filter((m) => awaited.includes(m))),
          pyList(made),
          pyList([...awaited].reverse()),
          pyList(unawaited),
        ]);
        if (wrong.length < 3) return null;
        const names = ["first", "second", "third", "fourth"];
        const code = lines([
          "import asyncio",
          "",
          "log = []",
          "",
          "",
          "async def note(text):",
          "    log.append(text)",
          "",
          "",
          "async def main():",
          ...made.map((m, i) => `    ${names[i]} = note("${m}")`),
          ...awaited.map((m) => `    await ${names[made.indexOf(m)]}`),
          ...unawaited.map((m) => `    ${names[made.indexOf(m)]}.close()`),
          "    print(log)",
          "",
          "",
          "asyncio.run(main())",
        ]);
        return {
          ...word("What does this program print?", answer, {
            code,
            run: "stdout",
            explanation: `Calling note makes a coroutine and runs none of it; each runs only when awaited, in the order of the awaits. ${unawaited.length === 1 ? "The one never awaited is" : "Those never awaited are"} closed without running, so the log holds ${answer}.`,
            hints: ["When does a coroutine's body run?", "Follow the awaits in order."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.event-loop.turns",
    concept: "conc.event-loop",
    slot: "ev-coroutines",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const k = rng.int(2, 3);
        const steps = Array.from({ length: k }, () => rng.int(1, 4));
        const order: string[] = [];
        for (let round = 0; round < Math.max(...steps); round++)
          for (let w = 0; w < k; w++) if (round < steps[w]) order.push(`${LETTERS[w]} ${round}`);
        const target = rng.pick(order.slice(1));
        const answer = order.indexOf(target) + 1;
        const code = lines([
          "import asyncio",
          "",
          "log = []",
          "",
          "",
          "async def worker(name, steps):",
          "    for i in range(steps):",
          '        log.append(f"{name} {i}")',
          "        await asyncio.sleep(0)",
          "",
          "",
          "async def main():",
          `    await asyncio.gather(${steps.map((s, w) => `worker("${LETTERS[w]}", ${s})`).join(", ")})`,
          "",
          "",
          "asyncio.run(main())",
        ]);
        return number(
          `Counting from 1, at which position in \`log\` is \`"${target}"\` once this program has run?`,
          answer,
          {
            code,
            run: { value: `log.index("${target}") + 1` },
            explanation: `Each worker logs, then awaits sleep(0), which sends it to the back of the loop's queue, so the workers take turns, and one that has finished drops out. The log runs ${order.join(", ")}, so "${target}" is at position ${answer}.`,
            hints: ["The workers take turns, one step each.", "Write out the log round by round."],
          },
        );
      });
    },
  }),

  // Tasks.
  quick({
    id: "conc.tasks.time",
    concept: "conc.tasks",
    slot: "tk-tasks",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const [x, y, z] = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3);
        const shape = rng.int(0, 3);
        const shapes: [string, number][] = [
          [`awaits \`asyncio.sleep(${x})\`, then awaits \`asyncio.sleep(${y})\``, x + y],
          [`gathers \`asyncio.sleep(${x})\`, \`asyncio.sleep(${y})\` and \`asyncio.sleep(${z})\``, Math.max(x, y, z)],
          [
            `gathers \`asyncio.sleep(${x})\` and \`asyncio.sleep(${y})\`, then awaits \`asyncio.sleep(${z})\``,
            Math.max(x, y) + z,
          ],
          [
            `makes a task of \`asyncio.sleep(${x})\` with \`create_task\`, awaits \`asyncio.sleep(${y})\`, then awaits the task`,
            Math.max(x, y),
          ],
        ];
        const [words, answer] = shapes[shape];
        const wrong = others(answer, [x + y, x + y + z, Math.max(x, y), Math.max(x, y, z), answer + 1]);
        if (wrong.length < 3) return null;
        const checks = [`${x} + ${y}`, `max(${x}, ${y}, ${z})`, `max(${x}, ${y}) + ${z}`, `max(${x}, ${y})`];
        return {
          ...number(`A coroutine ${words}. How many seconds does it take?`, answer, {
            check: checks[shape],
            explanation:
              shape === 0
                ? `Each await waits for its sleep to finish before the next starts, so they add up: ${x} + ${y} = ${answer}.`
                : shape === 1
                  ? `Gathered, the sleeps wait at the same time, so it takes the longest: ${answer}.`
                  : shape === 2
                    ? `The gathered sleeps overlap, taking ${Math.max(x, y)}; the last starts only after, adding ${z}: ${answer}.`
                    : `The task starts sleeping as soon as the coroutine awaits, so its ${x} seconds overlap the ${y}: ${answer} in all.`,
            hints: ["Which waits happen at the same time?", "Waits awaited one after another add up."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.tasks.results",
    concept: "conc.tasks",
    slot: "tk-gather",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const k = rng.int(3, 4);
        const values = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
        const delays = rng.shuffle([1, 2, 3, 4, 5]).slice(0, k);
        const finished = values.map((v, i) => [v, delays[i]]).sort((a, b) => a[1] - b[1]);
        const finishOrder = finished.map(([v]) => v);
        if (finishOrder.every((v, i) => v === values[i])) return null;
        const answer = pyList(values);
        const wrong = mistakes(answer, [
          pyList(finishOrder),
          pyList([...values].sort((a, b) => a - b)),
          pyList([...values].reverse()),
          pyList(delays),
        ]);
        if (wrong.length < 3) return null;
        const code = lines([
          "import asyncio",
          "",
          "",
          "async def job(value, delay):",
          "    await asyncio.sleep(delay / 100)",
          "    return value",
          "",
          "",
          "async def main():",
          `    print(await asyncio.gather(${values.map((v, i) => `job(${v}, ${delays[i]})`).join(", ")}))`,
          "",
          "",
          "asyncio.run(main())",
        ]);
        return {
          ...word("What does this program print?", answer, {
            code,
            run: "stdout",
            explanation: `The jobs finish in the order ${finishOrder.join(", ")}, but gather gives the results in the order it was given the coroutines: ${answer}.`,
            hints: ["Does gather follow the finishing order?", "Read the arguments in order."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.tasks.as-completed",
    concept: "conc.tasks",
    slot: "tk-gather",
    seconds: 60,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const k = rng.int(3, 5);
        const values = rng.shuffle([10, 20, 30, 40, 50, 60, 70, 80]).slice(0, k);
        const delays = rng.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, k);
        const at = rng.int(1, k);
        const order = values.map((v, i) => [v, delays[i]]).sort((a, b) => a[1] - b[1]);
        const answer = order[at - 1][0];
        if (answer === values[at - 1]) return null;
        const jobs = values.map((v, i) => `${v} after ${seconds(delays[i])}`).join(", ");
        const nth = ["first", "second", "third", "fourth", "fifth"][at - 1];
        return number(
          `A coroutine loops over \`asyncio.as_completed\` on ${k} coroutines, given in this order, that return ${jobs}. What is the ${nth} result it gets?`,
          answer,
          {
            check: `sorted(zip([${delays.join(", ")}], [${values.join(", ")}]))[${at - 1}][1]`,
            explanation: `as_completed gives results in the order they finish, by their waits: ${order.map(([v]) => v).join(", ")}. The ${nth} is ${answer}. gather would have kept the order given.`,
            hints: ["Sort the coroutines by how long they wait.", "Then count along."],
          },
        );
      });
    },
  }),

  // Cancellation.
  quick({
    id: "conc.cancellation.deadlines",
    concept: "conc.cancellation",
    slot: "cn-timeout",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const k = rng.int(4, 6);
        const pairs = Array.from({ length: k }, () => [rng.int(1, 9), rng.int(1, 9)] as const).filter(
          ([d, t]) => d !== t,
        );
        if (pairs.length < 4) return null;
        const answer = pairs.filter(([d, t]) => d < t).length;
        const wrong = others(answer, [pairs.length - answer, pairs.length, answer + 1, answer - 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A program runs \`await asyncio.wait_for(job(d), timeout=t)\` for each of these pairs, where \`job(d)\` would take \`d\` seconds: ${pairs.map(([d, t]) => `(d=${d}, t=${t})`).join(", ")}. How many of the calls return a result, rather than raising \`TimeoutError\`?`,
            answer,
            {
              check: `sum(1 for d, t in [${pairs.map(([d, t]) => `(${d}, ${t})`).join(", ")}] if d < t)`,
              explanation: `A call returns when its job finishes before its timeout, d < t: ${counted(answer, "call does", "calls do")}. The rest are cancelled when their time runs out, and wait_for raises TimeoutError.`,
              hints: ["Compare each job's time with its timeout.", "Which finish first?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.cancellation.group",
    concept: "conc.cancellation",
    slot: "cn-cancel",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const k = rng.int(4, 6);
        const times = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
        const failer = rng.int(0, k - 1);
        const fail = times[failer];
        const rest = times.filter((_, i) => i !== failer);
        const answer = rest.filter((t) => t < fail).length;
        const wrong = others(answer, [k - 1, k - 1 - answer, answer + 1, 0]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `${k} tasks run in an \`asyncio.TaskGroup\`, and would finish their work after ${times.join(", ")} seconds, except that the one timed at ${fail} seconds raises \`ValueError\` then instead. How many of the other tasks finish their work?`,
            answer,
            {
              check: `sum(1 for t in [${rest.join(", ")}] if t < ${fail})`,
              explanation: `When a task fails the group cancels every task still running, so only those that finished before ${seconds(fail)} complete: ${counted(answer, "task")}. The block then raises an ExceptionGroup holding the ValueError.`,
              hints: ["What does a TaskGroup do when one of its tasks fails?", "Which finished before that?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.cancellation.retries",
    concept: "conc.cancellation",
    slot: "cn-timeout",
    seconds: 75,
    difficulty: 0.5,
    make(rng) {
      return retry(() => {
        const limit = rng.pick([1, 2, 3, 5]);
        const attempts = rng.int(2, 4);
        const tries = Array.from({ length: attempts }, () => rng.pick([0.5, 1, 1.5, 2, 4, 6, 8]));
        const first = tries.findIndex((d) => d < limit);
        if (first === -1 || tries.some((d) => d === limit)) return null;
        const answer = first * limit + tries[first];
        return number(
          `A request is tried up to ${attempts} times, each try cancelled if it takes longer than ${seconds(limit)}, and the next started at once. The tries would take ${tries.join(", ")} seconds in turn. How many seconds until a result comes back?`,
          answer,
          {
            check: `${first} * ${limit} + ${tries[first]}`,
            explanation:
              first === 0
                ? `The first try takes ${seconds(tries[0])}, within the limit, so the result comes back then.`
                : `${counted(first, "try is", "tries are")} cancelled at the limit, ${first} x ${seconds(limit)}, and try ${first + 1} returns after ${seconds(tries[first])}: ${seconds(answer)} in all.`,
            hints: ["A try over the limit costs the limit, not its own time.", "Stop at the first try within it."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
