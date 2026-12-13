import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A number as a learner would type it: whole, or to at most three places. */
const typed = (x: number) => String(Math.round(x * 1000) / 1000);

/** Wrong options for a choice: distinct, positive, and none equal to the answer. */
const wrongs = (answer: number, candidates: number[]) =>
  mistakes(
    typed(answer),
    candidates.filter((c) => Number.isFinite(c) && c > 0 && Math.abs(c - answer) > 1e-9).map(typed),
  ).slice(0, 3);

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

const templates: Generator[] = [
  // Timing a run.
  quick({
    id: "test.benchmarks.best-timing",
    concept: "test.benchmarks",
    slot: "bm-timing",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const unit = rng.pick(["usec", "nsec"] as const);
        // Whole thousandths of a millisecond at most, so the answer needs no rounding.
        const loops = rng.pick(unit === "usec" ? [100, 200, 500, 1000, 2000, 5000, 10000] : [1000, 2000, 5000, 10000]);
        const repeat = rng.int(3, 9);
        const each = unit === "usec" ? rng.int(2, 900) : rng.int(20, 900);
        const ms = unit === "usec" ? (loops * each) / 1000 : (loops * each) / 1e6;
        const wrong = wrongs(ms, [
          loops * each,
          ms * repeat,
          unit === "usec" ? each / 1000 : each / 1e6,
          ms * 1000,
          ms / 1000,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `\`python -m timeit\` prints \`${loops} loop${loops === 1 ? "" : "s"}, best of ${repeat}: ${each} ${unit} per loop\`. How many milliseconds did the best of the ${repeat} timings take in all?`,
            ms,
            {
              check: `${loops} * ${each} / ${unit === "usec" ? "1000" : "1e6"}`,
              explanation: `Each timing runs ${loops} loops, so the best took ${loops} × ${each} ${unit === "usec" ? "µs" : "ns"} = ${typed(ms)} ms. The other ${repeat - 1} timings were slower.`,
              hints: [
                "Per loop, times the loops in one timing.",
                unit === "usec" ? "1,000 µs make a millisecond." : "1,000,000 ns make a millisecond.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.benchmarks.median",
    concept: "test.benchmarks",
    slot: "bm-timing",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const warm = rng.int(1, 3);
        const base = rng.int(10, 80);
        const runs = [
          ...Array.from({ length: warm }, () => base + rng.int(15, 60)),
          ...Array.from({ length: rng.pick([5, 7, 9]) }, () => base + rng.int(0, 6)),
        ];
        const rest = runs.slice(warm);
        const answer = median(rest);
        const wrong = wrongs(answer, [
          median(runs),
          Math.min(...rest),
          Math.max(...rest),
          rest.reduce((t, x) => t + x, 0) / rest.length,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `${runs.length} runs took, in milliseconds and in order: ${runs.join(", ")}. Leaving out the first ${warm === 1 ? "run" : `${warm}`} as warm-up, what is the median of the rest?`,
            answer,
            {
              check: `__import__("statistics").median(${JSON.stringify(rest)})`,
              explanation: `The ${rest.length} left, sorted, are ${[...rest].sort((a, b) => a - b).join(", ")}, and the middle one is ${answer}.`,
              hints: [`Drop the first ${warm === 1 ? "run" : `${warm} runs`}.`, "Sort the rest and take the middle."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.benchmarks.calls",
    concept: "test.benchmarks",
    slot: "bm-timing",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const name = rng.pick(["step", "tokenise", "encode", "lookup", "batch"]);
        const once = rng.pick([10, 20, 50, 100, 200, 500]);
        const number_ = rng.pick([5, 10, 20, 25, 50]);
        const repeat = rng.int(2, 7);
        const answer = once + number_ * repeat;
        const code = lines([
          "import timeit",
          "",
          "count = 0",
          "",
          "",
          `def ${name}():`,
          "    global count",
          "    count += 1",
          "",
          "",
          `timeit.timeit(${name}, number=${once})`,
          `timeit.repeat(${name}, number=${number_}, repeat=${repeat})`,
        ]);
        const wrong = wrongs(answer, [once + number_, once + repeat, once + number_ + repeat, once * repeat + number_]);
        if (wrong.length < 3) return null;
        return {
          ...number(`How many times is ${name} called in all?`, answer, {
            code,
            run: { value: "count" },
            explanation: `timeit calls it number = ${once} times; repeat calls it number = ${number_} times in each of ${repeat} timings, ${number_ * repeat} more: ${answer}.`,
            hints: ["number is the calls in one timing.", "repeat takes that many timings."],
          }),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.benchmarks.rate",
    concept: "test.benchmarks",
    slot: "bm-timing",
    seconds: 60,
    make(rng) {
      const batch = rng.pick([16, 32, 64, 128, 256, 512]);
      const ms = rng.pick([10, 20, 25, 40, 50, 80, 100, 125, 200, 250]);
      const things = rng.pick(["sequences", "images", "requests", "documents"]);
      const rate = (batch * 1000) / ms;
      if (rng.int(0, 1) === 1)
        return number(
          `A batch of ${batch} ${things} takes ${ms} ms. What is the throughput, in ${things} a second?`,
          rate,
          {
            check: `${batch} / (${ms} / 1000)`,
            explanation: `${batch} ${things} in ${ms / 1000} seconds is ${batch} / ${ms / 1000} = ${typed(rate)} a second.`,
            hints: ["Throughput is items over time.", "Put the time in seconds first."],
          },
        );
      return number(
        `A model handles ${typed(rate)} ${things} a second, in batches of ${batch}. How many milliseconds does one batch take?`,
        ms,
        {
          check: `round(${batch} / ${typed(rate)} * 1000, 6)`,
          explanation: `A batch is ${batch} ${things}, and at ${typed(rate)} a second that takes ${batch} / ${typed(rate)} seconds, ${ms} ms.`,
          hints: ["Time is items over throughput.", "Then turn seconds into milliseconds."],
        },
      );
    },
  }),

  // Comparing two versions.
  quick({
    id: "test.microbenchmarks.speed-up",
    concept: "test.microbenchmarks",
    slot: "bm-compare",
    seconds: 35,
    make(rng) {
      return retry(() => {
        const ratio = rng.pick([1.25, 1.5, 2, 2.5, 3, 4, 5]);
        const fresh = rng.int(2, 40) * 4;
        const old = fresh * ratio;
        if (!Number.isInteger(old)) return null;
        const wrong = wrongs(ratio, [Math.round((fresh / old) * 100) / 100, old - fresh, ratio - 1, ratio + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The old version takes ${old} ms and the new one ${fresh} ms. How many times as fast is the new one?`,
            ratio,
            {
              check: `${old} / ${fresh}`,
              explanation: `Speed-up is old over new: ${old} / ${fresh} = ${ratio}.`,
              hints: ["Old time divided by new.", "Not the difference."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.microbenchmarks.drift",
    concept: "test.microbenchmarks",
    slot: "bm-compare",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const t = rng.int(20, 90);
        const d = rng.int(1, 4);
        const n = rng.int(3, 8);
        const alternate = rng.int(0, 1) === 1;
        const answer = alternate ? d : n * d;
        const wrong = wrongs(answer, [alternate ? n * d : d, (2 * n - 1) * d, n, 2 * d]);
        if (wrong.length < 3) return null;
        const order = alternate ? `A, B, A, B and so on, ${n} runs of each` : `A ${n} times and then B ${n} times`;
        return {
          ...number(
            `Versions A and B both truly take ${t} ms, but the machine slows by ${d} ms with every run: run 0 takes ${t}, run 1 takes ${t + d}, and so on. You run ${order}. By how many milliseconds do their means differ?`,
            answer,
            {
              check: `abs(sum(${t} + ${d} * i for i in ${alternate ? `range(1, ${2 * n}, 2)` : `range(${n}, ${2 * n})`}) / ${n} - sum(${t} + ${d} * i for i in ${alternate ? `range(0, ${2 * n}, 2)` : `range(${n})`}) / ${n})`,
              explanation: alternate
                ? `Each of B's runs comes just after one of A's, so it is ${d} ms slower: the means differ by ${d}, though the versions are the same.`
                : `Each of B's runs comes ${n} runs after the matching one of A's, so it is ${n} × ${d} = ${answer} ms slower: B looks slower, though the versions are the same.`,
              hints: ["Which runs does each version get?", "Compare each of B's runs with the matching one of A's."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.microbenchmarks.scale",
    concept: "test.microbenchmarks",
    slot: "bm-compare",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 5);
      const b = rng.int(a + 1, 12);
      const n0 = rng.pick([10, 20, 50]);
      if (rng.int(0, 1) === 1) {
        const factor = rng.pick([10, 20, 50, 100]);
        const n1 = n0 * factor;
        const ratio = (a * factor * factor) / (b * factor);
        return number(
          `At n = ${n0}, version A takes ${a} µs and B takes ${b} µs. A's time grows with n², B's in proportion to n. At n = ${n1.toLocaleString("en-IN")}, how many times as fast as A is B?`,
          ratio,
          {
            check: `(${a} * (${n1} / ${n0}) ** 2) / (${b} * (${n1} / ${n0}))`,
            explanation: `n is ${factor} times larger, so A takes ${a} × ${factor}² = ${a * factor * factor} µs and B ${b} × ${factor} = ${b * factor} µs: B is ${typed(ratio)} times as fast, though at n = ${n0} it was slower.`,
            hints: ["How many times larger is n?", "Square that for A."],
          },
        );
      }
      // A = a (n / n0)², B = b (n / n0): equal where n / n0 = b / a.
      const k = rng.int(2, 6);
      const bb = a * k;
      return number(
        `At n = ${n0}, version A takes ${a} µs and B takes ${bb} µs. A's time grows with n², B's in proportion to n. At what n do they take the same time?`,
        n0 * k,
        {
          check: `${n0} * ${bb} / ${a}`,
          explanation: `At n = ${n0} × r, A takes ${a}r² and B ${bb}r. They are equal when r = ${bb} / ${a} = ${k}, at n = ${n0 * k}; above it B is faster.`,
          hints: [`Write n as ${n0} times r.`, "Set the two times equal and solve for r."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
