import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Wrong answers that are not the answer, none of them below zero. */
function others(answer: number, tries: number[]) {
  return mistakes(
    String(answer),
    tries.filter((t) => Number.isFinite(t) && t >= 0).map((t) => String(Math.round(t * 1000) / 1000)),
  );
}

/** When the last of `holds` finishes, each run in turn by whichever of `workers` is free first. */
function makespan(holds: number[], workers: number): number {
  const free = Array.from({ length: Math.min(workers, holds.length) }, () => 0);
  for (const hold of holds) {
    free.sort((a, b) => a - b);
    free[0] += hold;
  }
  return Math.max(...free);
}

/** Each call's finishing time, each run by whichever worker is free first. */
function finishes(holds: number[], workers: number): number[] {
  const free = Array.from({ length: Math.min(workers, holds.length) }, () => 0);
  return holds.map((hold) => {
    free.sort((a, b) => a - b);
    free[0] += hold;
    return free[0];
  });
}

/** In Python: when the last call finishes, handed out in order to whichever worker is free first. */
const MAKESPAN = (holds: number[], workers: number) =>
  `(lambda h, w: [heap := [0] * min(w, len(h)), [__import__("heapq").heappush(heap, __import__("heapq").heappop(heap) + d) for d in h], max(heap)][2])([${holds.join(", ")}], ${workers})`;

const templates: Generator[] = [
  // Producers and consumers.
  quick({
    id: "conc.producer-consumer.pipeline",
    concept: "conc.producer-consumer",
    slot: "pc-shutdown",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const names = ["download", "parse", "save"];
        const stages = names.map(() => ({ threads: rng.int(1, 4), seconds: rng.pick([0.1, 0.2, 0.25, 0.5, 1]) }));
        const rates = stages.map((s) => s.threads / s.seconds);
        const answer = Math.min(...rates);
        if (rates.filter((r) => r === answer).length > 1) return null;
        const wrong = others(answer, [Math.max(...rates), rates.reduce((a, b) => a + b, 0) / 3, ...rates]);
        if (wrong.length < 3) return null;
        const words = stages
          .map((s, i) => `${names[i]} with ${counted(s.threads, "thread")}, ${s.seconds} seconds an item each`)
          .join("; ");
        const slowest = names[rates.indexOf(answer)];
        return {
          ...number(
            `A pipeline's stages are joined by queues: ${words}. How many items a second can it keep up?`,
            answer,
            {
              check: `min(${stages.map((s) => `${s.threads} / ${s.seconds}`).join(", ")})`,
              explanation: `Each stage handles threads / seconds an item: ${rates.map((r, i) => `${names[i]} ${Math.round(r * 1000) / 1000}`).join(", ")} a second. The pipeline runs at its slowest stage, ${slowest}: ${answer} a second.`,
              hints: ["Work out each stage's items a second.", "Which stage holds the others up?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.producer-consumer.sentinels",
    concept: "conc.producer-consumer",
    slot: "pc-shutdown",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const consumers = rng.int(2, 8);
        const sentinels = rng.int(1, consumers - 1);
        const answer = consumers - sentinels;
        const wrong = others(answer, [sentinels, consumers, 0, answer + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `${consumers} consumer threads each loop until they take \`None\` from a queue. The producer puts its items and then ${counted(sentinels, "None", "Nones")}, and nothing else is ever put. Once the items are all handled, how many consumers are left waiting for ever?`,
            answer,
            {
              check: `${consumers} - ${sentinels}`,
              explanation: `Each None stops the one consumer that takes it, so ${counted(sentinels, "consumer stops", "consumers stop")} and ${answer} wait in get for an item that never comes. One sentinel for each consumer, or queue.shutdown(), stops them all.`,
              hints: ["How many consumers can one None stop?", "The rest wait in get."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.producer-consumer.pipeline-time",
    concept: "conc.producer-consumer",
    slot: "pc-queue",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      return retry(() => {
        const times = Array.from({ length: 3 }, () => rng.int(1, 5));
        const n = rng.int(3, 12);
        const slowest = Math.max(...times);
        const answer = times.reduce((a, b) => a + b, 0) + (n - 1) * slowest;
        if (new Set(times).size === 1) return null;
        return number(
          `${n} items go through a pipeline of three stages, one thread each, joined by unbounded queues. The stages take ${times.join(", ")} seconds an item, in order. How many seconds until the last item leaves the last stage?`,
          answer,
          {
            check: `sum([${times.join(", ")}]) + (${n} - 1) * max([${times.join(", ")}])`,
            explanation: `The first item takes ${times.join(" + ")} = ${times.reduce((a, b) => a + b, 0)} seconds to go through. After that the slowest stage, at ${slowest} seconds an item, lets one more out every ${slowest} seconds: ${n - 1} x ${slowest} more, ${answer} in all.`,
            hints: [
              "How long does the first item take to go through?",
              "After it, items leave at the slowest stage's pace.",
            ],
          },
        );
      });
    },
  }),

  // Thread pools and futures.
  quick({
    id: "conc.futures.wait",
    concept: "conc.futures",
    slot: "fu-submit",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const takes = rng.int(2, 12);
        const since = rng.int(0, takes + 2);
        const limit = rng.int(1, 8);
        const left = Math.max(0, takes - since);
        const answer = Math.min(limit, left);
        const raises = left > limit;
        const wrong = others(answer, [takes, limit, left, takes - limit, answer + 1]);
        if (wrong.length < 3 || left === limit) return null;
        return {
          ...number(
            `A call that takes ${counted(takes, "second")} in all was submitted to a pool ${counted(since, "second")} ago, and has been running since. The program now calls \`future.result(timeout=${limit})\`. How many seconds does \`result\` wait before it returns or raises?`,
            answer,
            {
              check: `min(${limit}, max(0, ${takes} - ${since}))`,
              explanation:
                left === 0
                  ? "The call has already finished, so result returns at once: 0 seconds."
                  : raises
                    ? `The call needs ${counted(left, "second")} more, longer than the timeout, so result waits ${counted(limit, "second")} and raises TimeoutError; the call itself carries on.`
                    : `The call needs ${counted(left, "second")} more, within the timeout, so result waits that long and returns its value.`,
              hints: ["How much longer does the call need?", "result waits at most the timeout."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.futures.completed",
    concept: "conc.futures",
    slot: "fu-pool",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const k = rng.int(4, 6);
        const workers = rng.int(2, 3);
        const holds = Array.from({ length: k }, () => rng.int(1, 12));
        const ends = finishes(holds, workers);
        if (new Set(ends).size < k) return null;
        const which = rng.int(1, k);
        const answer = [...ends].sort((a, b) => a - b).indexOf(ends[which - 1]) + 1;
        const wrong = others(answer, [which, k + 1 - answer, answer + 1, answer - 1]).filter((w) => Number(w) >= 1);
        if (wrong.length < 3) return null;
        const names = "ABCDEF".slice(0, k).split("");
        return {
          ...number(
            `Calls ${names.join(", ")}, taking ${holds.join(", ")} seconds, are submitted in that order to a thread pool of ${workers} workers, each call going to the first worker free. A loop reads their futures from \`as_completed\`. In which position, counting from 1, does ${names[which - 1]}'s future come out?`,
            answer,
            {
              check: `sorted(${JSON.stringify(ends)}).index(${ends[which - 1]}) + 1`,
              explanation: `Handing each call to the first worker free, the calls finish at ${ends.map((e, i) => `${names[i]} ${e}`).join(", ")} seconds. as_completed gives futures in finishing order, so ${names[which - 1]} comes out ${answer === 1 ? "first" : `in position ${answer}`}.`,
              hints: ["Work out when each call finishes.", "as_completed follows the finishing times."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.futures.makespan",
    concept: "conc.futures",
    slot: "fu-pool",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      return retry(() => {
        const k = rng.int(4, 7);
        const workers = rng.int(2, 3);
        const holds = Array.from({ length: k }, () => rng.int(1, 6));
        const answer = makespan(holds, workers);
        const naive = holds.reduce((a, b) => a + b, 0) / workers;
        if (answer === naive) return null;
        return number(
          `${counted(k, "call")} taking ${holds.join(", ")} seconds are submitted in that order to a pool of ${workers} threads, each call going to the first thread free. How many seconds until every call has finished?`,
          answer,
          {
            check: MAKESPAN(holds, workers),
            explanation: `Handing each call to the first thread free, the threads finish at ${finishes(holds, workers).join(", ")} seconds, call by call; the last ends at ${answer}. The work divided evenly would be ${Math.round(naive * 100) / 100}, which whole calls cannot reach.`,
            hints: ["Track when each thread is next free.", "Give each call to the thread free soonest."],
          },
        );
      });
    },
  }),

  // Semaphores.
  quick({
    id: "conc.semaphores.little",
    concept: "conc.semaphores",
    slot: "sm-little",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const each = rng.pick([0.2, 0.5, 1, 2, 4]);
        const rate = rng.pick([5, 10, 20, 25, 50, 100]);
        const flight = each * rate;
        if (!Number.isInteger(flight)) return null;
        const ask = rng.int(0, 2);
        const [prompt, answer, check] =
          ask === 0
            ? [
                `Requests take ${counted(each, "second")} each, and ${rate} must finish every second. How many must be in flight at once?`,
                flight,
                `${rate} * ${each}`,
              ]
            : ask === 1
              ? [
                  `A semaphore lets ${flight} requests be in flight at once, and each takes ${counted(each, "second")}. At most how many finish each second?`,
                  rate,
                  `${flight} / ${each}`,
                ]
              : [
                  `On average ${flight} requests are in flight and ${rate} finish each second. How many seconds does each take, on average?`,
                  each,
                  `${flight} / ${rate}`,
                ];
        const wrong = others(answer, [flight, rate, each, rate / each, each / rate, flight * each, answer * 2]);
        if (wrong.length < 3) return null;
        return {
          ...number(prompt, answer, {
            check,
            explanation: `Little's law: in flight = throughput x time each, ${flight} = ${rate} x ${each}, so the answer is ${answer}.`,
            hints: ["L = λW.", "Two of the three are given."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "conc.semaphores.tries",
    concept: "conc.semaphores",
    slot: "sm-limit",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const places = rng.int(1, 3);
        const ops = Array.from({ length: rng.int(5, 7) }, () => (rng.int(0, 2) > 0 ? "take" : "give"));
        let free = places;
        let got = 0;
        for (const op of ops) {
          if (op === "take") {
            if (free > 0) {
              free -= 1;
              got += 1;
            }
          } else free += 1;
        }
        const takes = ops.filter((o) => o === "take").length;
        if (got === takes) return null;
        const wrong = others(got, [takes, places, got + 1, got - 1]);
        if (wrong.length < 3) return null;
        const code = lines([
          "import threading",
          "",
          `places = threading.Semaphore(${places})`,
          "got = []",
          `for op in [${ops.map((o) => `"${o}"`).join(", ")}]:`,
          '    if op == "take":',
          "        got.append(places.acquire(blocking=False))",
          "    else:",
          "        places.release()",
        ]);
        return {
          ...number("How many of the `acquire` calls in this program succeed?", got, {
            code,
            run: { value: "sum(got)" },
            explanation: `The semaphore starts with ${counted(places, "place")}. Each take succeeds only if a place is free, and fails at once otherwise, since it may not wait; each give adds a place, even one never taken. ${counted(got, "take succeeds", "takes succeed")}.`,
            hints: ["Count the free places after each step.", "A plain Semaphore lets release add a place."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "conc.semaphores.makespan",
    concept: "conc.semaphores",
    slot: "sm-limit",
    seconds: 90,
    difficulty: 1,
    make(rng) {
      return retry(() => {
        const k = rng.int(4, 7);
        const limit = rng.int(2, 3);
        const holds = Array.from({ length: k }, () => rng.int(1, 6));
        const answer = makespan(holds, limit);
        if (answer === Math.max(...holds)) return null;
        return number(
          `${k} tasks are gathered, each holding \`asyncio.Semaphore(${limit})\` while it queries a database, for ${holds.join(", ")} seconds, in the order they started. A waiting task gets in when a place comes free, first come, first served. How many seconds until the last finishes?`,
          answer,
          {
            check: MAKESPAN(holds, limit),
            explanation: `The first ${limit} get in at once and the rest wait their turn, each taking the first place to come free: the tasks finish at ${finishes(holds, limit).join(", ")} seconds, so the last at ${answer}.`,
            hints: ["Track when each place comes free.", "Each waiting task takes the earliest free place."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
