import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A loop whose body's runs are counted, with the count and the slips a learner makes in counting it. */
type Counted = { code: string[]; count: number; wrong: number[]; why: string };

function loopFor(rng: Rng): Counted {
  const kind = rng.pick(["grid", "below", "from", "stride", "halving", "doubling", "after"] as const);
  const a = rng.int(5, 12);
  const b = rng.int(3, 9);
  const counted = (body: string[]) => ["count = 0", ...body, "print(count)"];
  switch (kind) {
    case "grid":
      return {
        code: counted([`for i in range(${a}):`, `    for j in range(${b}):`, "        count += 1"]),
        count: a * b,
        wrong: [a + b, a * (b + 1), (a - 1) * b],
        why: `The inner loop runs ${b} times for each of the ${a} values of i: ${a} × ${b} = ${a * b}.`,
      };
    case "below":
      return {
        code: counted([`for i in range(${a}):`, "    for j in range(i):", "        count += 1"]),
        count: (a * (a - 1)) / 2,
        wrong: [(a * (a + 1)) / 2, a * a, (a - 1) * (a - 1)],
        why: `For i = 0 to ${a - 1} the inner loop runs i times: 0 + 1 + ⋯ + ${a - 1} = ${a} × ${a - 1} / 2 = ${(a * (a - 1)) / 2}.`,
      };
    case "from":
      return {
        code: counted([`for i in range(${a}):`, `    for j in range(i, ${a}):`, "        count += 1"]),
        count: (a * (a + 1)) / 2,
        wrong: [(a * (a - 1)) / 2, a * a, a * (a + 1)],
        why: `For i = 0 the inner loop runs ${a} times, for i = 1 it runs ${a - 1}, and so on down to 1: ${a} + ${a - 1} + ⋯ + 1 = ${a} × ${a + 1} / 2 = ${(a * (a + 1)) / 2}.`,
      };
    case "stride": {
      const step = rng.int(2, 4);
      const top = rng.int(10, 30);
      const inner = Math.ceil(top / step);
      return {
        code: counted([`for i in range(${a}):`, `    for j in range(0, ${top}, ${step}):`, "        count += 1"]),
        count: a * inner,
        wrong: [
          a * Math.floor(top / step) === a * inner ? a * (inner + 1) : a * Math.floor(top / step),
          a * top,
          a + inner,
        ],
        why: `range(0, ${top}, ${step}) gives ${inner} values, 0 up to ${(inner - 1) * step}, so the body runs ${inner} times for each of the ${a} values of i: ${a * inner}.`,
      };
    }
    case "halving": {
      const n = rng.int(20, 1000);
      const count = Math.floor(Math.log2(n));
      const path: number[] = [n];
      while (path[path.length - 1] > 1) path.push(Math.floor(path[path.length - 1] / 2));
      return {
        code: [`n = ${n}`, "count = 0", "while n > 1:", "    n = n // 2", "    count += 1", "print(count)"],
        count,
        wrong: [count + 1, count - 1, Math.floor(n / 2)],
        why: `n runs ${path.join(", ")}: ${count} halvings to reach 1.`,
      };
    }
    case "doubling": {
      const n = rng.int(20, 1000);
      const count = Math.ceil(Math.log2(n));
      const path: number[] = [1];
      while (path[path.length - 1] < n) path.push(path[path.length - 1] * 2);
      return {
        code: [`n = ${n}`, "count = 0", "i = 1", "while i < n:", "    i = i * 2", "    count += 1", "print(count)"],
        count,
        wrong: [count + 1, count - 1, Math.floor(n / 2)],
        why: `i runs ${path.join(", ")}: it doubles ${count} times before it is no longer below ${n}.`,
      };
    }
    case "after":
      return {
        code: counted([`for i in range(${a}):`, "    count += 1", `for j in range(${b}):`, "    count += 1"]),
        count: a + b,
        wrong: [a * b, a + b + 2, Math.max(a, b)],
        why: `The loops run one after the other, not one inside the other: ${a} + ${b} = ${a + b}.`,
      };
  }
}

/** A list operation, the steps it takes on a list of n items, and the slips a learner makes in counting them. */
function costFor(rng: Rng): { prompt: string; count: number; wrong: number[]; why: string; check: string } {
  const n = rng.int(50, 5000);
  const kind = rng.pick(["present", "absent", "insert", "pop"] as const);
  const setup = `\`xs = list(range(${n}))\` holds the ${n} numbers from 0 to ${n - 1}, in order.`;
  if (kind === "present") {
    const p = rng.int(1, n - 2);
    return {
      prompt: `${setup} \`v in xs\` compares \`v\` with the items from the start until one is equal. How many comparisons does \`${p} in xs\` make?`,
      count: p + 1,
      wrong: [p, n, n - p],
      why: `${p} is at position ${p}, so the search compares it with the items at positions 0 to ${p}: ${p + 1} comparisons.`,
      check: `next(i for i, x in enumerate(range(${n})) if x == ${p}) + 1`,
    };
  }
  if (kind === "absent") {
    const v = rng.pick([-1, n, n + rng.int(1, 50)]);
    return {
      prompt: `${setup} \`v in xs\` compares \`v\` with the items from the start until one is equal. How many comparisons does \`${v} in xs\` make?`,
      count: n,
      wrong: [n - 1, 1, Math.floor(n / 2)],
      why: `${v} is not in the list, so the search compares it with every item before it can say False: ${n} comparisons. A missing value is the worst case.`,
      check: `sum(1 for x in range(${n}))`,
    };
  }
  const k = rng.int(0, Math.min(40, n - 2));
  if (kind === "insert")
    return {
      prompt: `${setup} \`xs.insert(k, v)\` makes room by shifting each item from position \`k\` to the end one place to the right. How many items does \`xs.insert(${k}, -1)\` shift?`,
      count: n - k,
      wrong: [n - k - 1, k, n],
      why: `The items at positions ${k} to ${n - 1} each shift one place: ${n} − ${k} = ${n - k} of them.`,
      check: `len(range(${k}, ${n}))`,
    };
  return {
    prompt: `${setup} \`xs.pop(k)\` closes the gap by shifting each item after position \`k\` one place to the left. How many items does \`xs.pop(${k})\` shift?`,
    count: n - k - 1,
    wrong: [n - k, k, n - 1],
    why: `The items at positions ${k + 1} to ${n - 1} each shift one place: ${n} − ${k} − 1 = ${n - k - 1} of them.`,
    check: `len(range(${k + 1}, ${n}))`,
  };
}

/** A recursive function whose calls are counted, for one input. */
function callsFor(rng: Rng): { code: string[]; calls: number; why: string } {
  const kind = rng.pick(["twice", "once", "halves", "thirds", "fib"] as const);
  const head = ["calls = 0", "", "def f(n):", "    global calls", "    calls += 1"];
  if (kind === "twice") {
    const n = rng.int(3, 9);
    return {
      code: [...head, "    if n > 0:", "        f(n - 1)", "        f(n - 1)", "", `f(${n})`, "print(calls)"],
      calls: 2 ** (n + 1) - 1,
      why: `Each call on n > 0 makes two calls on n − 1, so there are 1, 2, 4, …, 2^${n} calls on ${n}, ${n - 1}, …, 0: 2^${n + 1} − 1 = ${2 ** (n + 1) - 1} in all.`,
    };
  }
  if (kind === "once") {
    const n = rng.int(10, 60);
    return {
      code: [...head, "    if n > 0:", "        f(n - 1)", "", `f(${n})`, "print(calls)"],
      calls: n + 1,
      why: `There is one call on each of ${n}, ${n - 1}, …, 0: ${n + 1} calls.`,
    };
  }
  if (kind === "halves" || kind === "thirds") {
    const parts = kind === "halves" ? 2 : 3;
    const n = rng.int(10, 200);
    const count = (m: number): number => (m > 1 ? 1 + parts * count(Math.floor(m / parts)) : 1);
    const inner = Array.from({ length: parts }, () => `        f(n // ${parts})`);
    return {
      code: [...head, "    if n > 1:", ...inner, "", `f(${n})`, "print(calls)"],
      calls: count(n),
      why: `Each call on n > 1 makes ${parts} calls on n // ${parts}. Following ${n} down level by level, the calls add to ${count(n)}: a tree with only about log n levels.`,
    };
  }
  const n = rng.int(5, 14);
  const count = (m: number): number => (m < 2 ? 1 : 1 + count(m - 1) + count(m - 2));
  const runs = Array.from({ length: n + 1 }, (_, m) => count(m));
  return {
    code: [...head, "    if n >= 2:", "        f(n - 1)", "        f(n - 2)", "", `f(${n})`, "print(calls)"],
    calls: count(n),
    why: `The calls for n are 1 + the calls for n − 1 + the calls for n − 2. From n = 0 they run ${runs.join(", ")}, so ${count(n)}: they grow like the Fibonacci numbers, exponentially.`,
  };
}

const WORDS = ["loss", "step", "grad", "lr", "seed", "batch", "epoch", "eval", "warmup", "decay"];

/** The sizes at which an array that starts with room `start` and grows by `grow` copies, appending n items. */
function copiedAt(start: number, grow: (room: number) => number, n: number): number[] {
  const at: number[] = [];
  let room = start;
  for (let size = 0; size < n; size++) {
    if (size === room) {
      at.push(size);
      room = grow(room);
    }
  }
  return at;
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** How many 1s there are in n's binary digits. */
const ones = (n: number) => n.toString(2).replace(/0/g, "").length;

const templates: Generator[] = [
  // Running time.
  quick({
    id: "ds.running-time.loops",
    concept: "ds.running-time",
    slot: "cx-steps",
    seconds: 45,
    make(rng) {
      const loop = loopFor(rng);
      const item = output(lines(loop.code), String(loop.count), {
        explanation: loop.why,
        hints: ["Count how many times the line inside runs, loop by loop.", "Is one loop inside the other?"],
      });
      return { ...item, wrong: mistakes(String(loop.count), loop.wrong.map(String)) };
    },
  }),
  quick({
    id: "ds.running-time.cost",
    concept: "ds.running-time",
    slot: "cx-costs",
    seconds: 50,
    make(rng) {
      const cost = costFor(rng);
      const item = number(cost.prompt, cost.count, {
        check: cost.check,
        explanation: cost.why,
        hints: ["Which items does the operation have to touch?", "Count positions from 0."],
      });
      return { ...item, wrong: mistakes(String(cost.count), cost.wrong.map(String)) };
    },
  }),
  short({
    id: "ds.running-time.calls",
    concept: "ds.running-time",
    slot: "cx-write",
    seconds: 90,
    make(rng) {
      const c = callsFor(rng);
      return output(lines(c.code), String(c.calls), {
        explanation: c.why,
        hints: ["Draw the tree of calls for a small n first.", "Count the calls level by level."],
      });
    },
  }),
  slow({
    id: "ds.running-time.write",
    concept: "ds.running-time",
    slot: "cx-write",
    make(rng) {
      const xs = Array.from({ length: 8 }, () => rng.pick(WORDS.slice(0, 5)));
      const ys = rng.shuffle(WORDS).slice(0, 3);
      const spec = rng.pick([
        {
          name: "dedupe",
          params: "xs",
          ask: "returns a new list of the items of `xs` with each kept only the first time it appears, in their order. Go through `xs` once, keeping a set of the items already kept, so that it takes about `len(xs)` steps however many repeats there are",
          call: `dedupe(${listText(xs)})`,
          printed: listText([...new Set(xs)]),
          tests: `expect_equal(dedupe([3, 1, 3, 2, 1]), [3, 1, 2])\n    expect_equal(dedupe([]), [])\n    expect_equal(dedupe(list(range(5000)) * 2), list(range(5000)))`,
          body: "kept = []\n    met = set()\n    for x in xs:\n        if x not in met:\n            met.add(x)\n            kept.append(x)\n    return kept",
          start: "return xs",
        },
        {
          name: "has_common",
          params: "a, b",
          ask: "returns True when the lists `a` and `b` have an item in common, and False otherwise, in about `len(a) + len(b)` steps: make a set of one list, then go through the other once",
          call: `has_common(${listText(xs)}, ${listText(ys)})`,
          printed: xs.some((x) => ys.includes(x)) ? "True" : "False",
          tests: `expect_equal(has_common([1, 2, 3], [4, 3]), True)\n    expect_equal(has_common([1, 2], [3, 4]), False)\n    expect_equal(has_common([], [1]), False)\n    expect_equal(has_common(list(range(5000)), list(range(4999, 10000))), True)`,
          body: "seen = set(a)\n    for y in b:\n        if y in seen:\n            return True\n    return False",
          start: "return False",
        },
        {
          name: "most_common",
          params: "xs",
          ask: "returns the item of the non-empty list `xs` that appears most often, the one that appears first in `xs` if several tie. Go through `xs` once, counting each item in a dictionary, then once more to pick the winner",
          call: `most_common(${listText(xs)})`,
          printed: (() => {
            const counts = new Map<string, number>();
            for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
            const best = Math.max(...counts.values());
            return xs.find((x) => counts.get(x) === best)!;
          })(),
          tests: `expect_equal(most_common([3, 1, 3, 2]), 3)\n    expect_equal(most_common([1, 2, 2, 1]), 1)\n    expect_equal(most_common(["a"]), "a")\n    expect_equal(most_common(list(range(5000)) + [4999]), 4999)`,
          body: "counts = {}\n    for x in xs:\n        counts[x] = counts.get(x, 0) + 1\n    best = max(counts.values())\n    for x in xs:\n        if counts[x] == best:\n            return x",
          start: "return xs[0]",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        ["Which lookup inside the loop would cost a pass over a list?", "A set or a dictionary answers `in` at once."],
      );
    },
  }),

  // Big O.
  quick({
    id: "ds.big-o.ratio",
    concept: "ds.big-o",
    slot: "cx-ladder",
    seconds: 50,
    make(rng) {
      const k = rng.int(0, 3);
      const a = rng.int(2, 9);
      // Lower terms, highest power first.
      const lower = [
        k >= 3 ? `${rng.int(10, 90)}n^2` : null,
        k >= 2 ? `${rng.int(10, 900)}n` : null,
        k >= 1 ? `${rng.int(100, 9000)}` : null,
      ].filter((t): t is string => t !== null);
      const lead = k === 0 ? `${a * 100}` : k === 1 ? `${a}n` : `${a}n^${k}`;
      const tex = [lead, ...lower.slice(0, 2)].join(" + ");
      const value = 2 ** k;
      const item = number(
        `A program takes $T(n) = ${tex}$ steps on $n$ items. About how many times as many steps does it take on 2,000,000 items as on 1,000,000?`,
        value,
        {
          check: `round((lambda T: T(2 * 10 ** 6) / T(10 ** 6))(lambda n: ${tex.replace(/\^/g, " ** ").replace(/(\d)n/g, "$1 * n")}))`,
          explanation:
            k === 0
              ? `T(n) does not depend on n at all, so it takes the same number of steps: 1 times as many.`
              : `For n in the millions the ${lead.replace(/\^(\d)/, (_, d) => "⁰¹²³"[Number(d)])} term swamps the rest, and doubling n multiplies n^${k} by 2^${k} = ${value}.`,
          hints: ["Which term matters when n is a million?", "Double n in that term."],
        },
      );
      const wrong = k === 0 ? [2, 3, 4] : [2 ** (k + 1), 2 ** (k - 1), 2 * k + 1];
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  quick({
    id: "ds.big-o.n0",
    concept: "ds.big-o",
    slot: "cx-big-o",
    seconds: 55,
    make(rng) {
      const a = rng.int(2, 6);
      const c = a + rng.int(1, 3);
      const b = rng.int(10, 120);
      const quadratic = rng.int(0, 1) === 1;
      const value = Math.max(1, Math.ceil(b / (c - a)));
      const tex = quadratic ? `${a}n^2 + ${b}n \\le ${c}n^2` : `${a}n + ${b} \\le ${c}n`;
      const python = quadratic ? `${a} * n * n + ${b} * n <= ${c} * n * n` : `${a} * n + ${b} <= ${c} * n`;
      const item = number(
        `What is the smallest whole number $n_0 \\ge 1$ for which $${tex}$ for every $n \\ge n_0$?`,
        value,
        {
          check: `min(m for m in range(1, 2000) if all(${python} for n in range(m, 4000)))`,
          explanation: quadratic
            ? `Dividing by n, it is ${a}n + ${b} ≤ ${c}n, that is ${b} ≤ ${c - a}n, or n ≥ ${b}/${c - a}. The smallest whole such n is ${value}.`
            : `It is ${b} ≤ ${c - a}n, or n ≥ ${b}/${c - a}. The smallest whole such n is ${value}.`,
          hints: ["Gather the n terms on one side.", "Round up, and check that the boundary itself is allowed."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [value + 1, value - 1, Math.floor(b / c), b].filter((w) => w >= 1).map(String)),
      };
    },
  }),
  short({
    id: "ds.big-o.doubling",
    concept: "ds.big-o",
    slot: "cx-ladder",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["power", "power", "nlogn"] as const);
      const t = rng.int(2, 9);
      if (kind === "nlogn") {
        return number(
          `A program's running time is $\\Theta(n \\log n)$. It takes ${t} milliseconds on $2^{10}$ items. About how many milliseconds does it take on $2^{20}$ items?`,
          t * 2048,
          {
            check: `${t} * (2 ** 20 * 20) / (2 ** 10 * 10)`,
            explanation: `n grows by 2^10 = 1024 and log₂ n from 10 to 20, twice as large, so n log n grows 1024 × 2 = 2048 times: ${t} × 2048 = ${t * 2048}.`,
            hints: ["How many times larger is n? And log₂ n?", "Multiply the two factors."],
          },
        );
      }
      const k = rng.int(1, 3);
      const factor = rng.pick([2, 3, 4, 10]);
      const n = rng.pick([1000, 2000, 5000, 10000]);
      const value = t * factor ** k;
      return number(
        `A program's running time is $\\Theta(n^${k})$. It takes ${t} seconds on ${n.toLocaleString("en-GB")} items. About how many seconds does it take on ${(n * factor).toLocaleString("en-GB")} items?`,
        value,
        {
          check: `${t} * (${n * factor} / ${n}) ** ${k}`,
          explanation: `The input is ${factor} times as large, so the time is ${factor}^${k} = ${factor ** k} times as long: ${t} × ${factor ** k} = ${value}.`,
          hints: ["By what factor does n grow?", `Raise that factor to the power ${k}.`],
        },
      );
    },
  }),
  short({
    id: "ds.big-o.crossover",
    concept: "ds.big-o",
    slot: "cx-ladder",
    seconds: 100,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const a = rng.int(1, 4);
        const b = a * rng.pick([10, 20, 30, 50, 100]);
        let k = 1;
        while (!(b * k < a * 2 ** k)) k++;
        const value = 2 ** k;
        return number(
          `Algorithm A takes $${a === 1 ? "" : a}n^2$ steps and algorithm B takes $${b} \\, n \\log_2 n$ steps. Among the powers of 2, what is the smallest $n$ for which B takes fewer steps than A?`,
          value,
          {
            check: `next(2 ** k for k in range(1, 40) if ${b} * 2 ** k * k < ${a} * (2 ** k) ** 2)`,
            explanation: `${b} n log₂ n < ${a === 1 ? "" : a}n² is the same as ${b} log₂ n < ${a === 1 ? "" : a}n. At n = ${value / 2} it fails, ${b * (k - 1)} against ${a * (value / 2)}, and at n = ${value} it holds, ${b * k} against ${a * value}.`,
            hints: ["Divide both sides by n.", "Try powers of 2 near where they cross."],
          },
        );
      }
      const a = rng.int(1, 5);
      const b = a * rng.int(20, 400) + rng.int(0, a - 1);
      const value = Math.floor(b / a) + 1;
      return number(
        `Algorithm A takes $${a === 1 ? "" : a}n^3$ steps and algorithm B takes $${b}n^2$ steps. What is the smallest whole number $n$ for which B takes fewer steps than A?`,
        value,
        {
          check: `next(n for n in range(1, 10000) if ${b} * n ** 2 < ${a} * n ** 3)`,
          explanation: `${b}n² < ${a === 1 ? "" : a}n³ is the same as ${b} < ${a === 1 ? "" : a}n, or n > ${b}/${a}. The smallest whole such n is ${value}.`,
          hints: ["Divide both sides by n².", "The inequality is strict."],
        },
      );
    },
  }),
  // Amortised cost.
  quick({
    id: "ds.amortised.copies",
    concept: "ds.amortised",
    slot: "am-doubling",
    seconds: 55,
    make(rng) {
      const start = rng.pick([1, 2, 4, 3, 5]);
      const factor = rng.pick([2, 3]);
      const n = rng.int(20, 400);
      const at = copiedAt(start, (r) => r * factor, n);
      const copies = sum(at);
      const room = at.length === 0 ? start : at[at.length - 1] * factor;
      const item = number(
        `An array starts with room for ${start} ${start === 1 ? "item" : "items"} and ${factor === 2 ? "doubles" : "triples"} its room whenever an append finds it full, copying every item it holds. How many items are copied in appending ${n} items to it, from empty?`,
        copies,
        {
          check: `sum(${start} * ${factor} ** j for j in range(64) if ${start} * ${factor} ** j < ${n})`,
          explanation: `It is full, and copies, when it holds ${at.join(", ")} ${at.length === 1 ? "item" : "items"}: ${at.join(" + ")} = ${copies}. With room for ${room} it takes the last append without copying again.`,
          hints: [
            "At which sizes does an append find it full?",
            `The room goes ${start}, ${start * factor}, ${start * factor * factor} and so on.`,
          ],
        },
      );
      const next = at.length === 0 ? start : at[at.length - 1] * factor;
      return {
        ...item,
        wrong: mistakes(String(copies), [copies + next, copies - (at[at.length - 1] ?? 0), n, copies + n].map(String)),
      };
    },
  }),
  quick({
    id: "ds.amortised.trace",
    concept: "ds.amortised",
    slot: "am-doubling",
    seconds: 55,
    make(rng) {
      const start = rng.int(1, 3);
      const fixed = rng.int(0, 2) === 0;
      const step = rng.int(3, 5);
      const n = rng.int(12, 40);
      const grow = (r: number) => (fixed ? r + step : r * 2);
      const at = copiedAt(start, grow, n);
      const code = lines([
        `room = ${start}`,
        "grew = []",
        `for size in range(${n}):`,
        "    if size == room:",
        "        grew.append(size)",
        `        room = ${fixed ? `room + ${step}` : "room * 2"}`,
        "print(grew, room)",
      ]);
      const room = at.length === 0 ? start : grow(at[at.length - 1]);
      const shown = `${listText(at)} ${room}`;
      const item = output(code, shown, {
        explanation: `The room starts at ${start} and ${fixed ? `grows by ${step}` : "doubles"} each time size reaches it, at sizes ${at.join(", ")}. The loop stops at size ${n - 1}, leaving room for ${room}.`,
        hints: ["Follow room and size together.", `size runs from 0 to ${n - 1}.`],
      });
      const withEnd = copiedAt(start, grow, n + 1);
      const roomEnd = withEnd.length === 0 ? start : grow(withEnd[withEnd.length - 1]);
      return {
        ...item,
        wrong: mistakes(shown, [
          `${listText(withEnd)} ${roomEnd}`,
          `${listText(at.map((a) => a + 1))} ${room}`,
          `${listText(at.slice(0, -1))} ${at.length > 0 ? at[at.length - 1] : start}`,
          `${listText([start, ...at])} ${room}`,
        ]),
      };
    },
  }),
  quick({
    id: "ds.amortised.flips",
    concept: "ds.amortised",
    slot: "am-counter",
    seconds: 55,
    make(rng) {
      const n = rng.int(9, 70);
      const value = 2 * n - ones(n);
      const item = number(
        `A binary counter starts at 0 and counts up to ${n}, adding 1 at a time. Each increment changes the 1s at its right-hand end and the 0 before them. How many bit changes are there in all?`,
        value,
        {
          check: `sum(bin(k ^ (k + 1)).count("1") for k in range(${n}))`,
          explanation: `The last bit changes on all ${n} increments, the one before it on every second, the next on every fourth, and so on: ${[...Array(Math.floor(Math.log2(n)) + 1)].map((_, j) => Math.floor(n / 2 ** j)).join(" + ")} = ${value}, fewer than 2 × ${n}.`,
          hints: [
            "How often does each bit change?",
            "Bit j, counting from 0 at the right, changes once in every 2 to the j increments.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [2 * n, n, value + 1, 2 * n - 1, n + Math.floor(n / 2)].map(String)),
      };
    },
  }),
  short({
    id: "ds.amortised.fixed",
    concept: "ds.amortised",
    slot: "am-growth",
    seconds: 90,
    make(rng) {
      const step = rng.pick([4, 5, 8, 10, 25, 100]);
      const k = rng.int(4, 9);
      const n = step * k + rng.int(1, step);
      const at = copiedAt(step, (r) => r + step, n);
      const copies = sum(at);
      return number(
        `An array starts with room for ${step} items and grows by ${step} more places whenever an append finds it full, copying every item it holds. How many items are copied in appending ${n} items to it, from empty?`,
        copies,
        {
          check: `sum(range(${step}, ${n}, ${step}))`,
          explanation: `It copies when it holds ${at.join(", ")} items, ${at.length} times: ${step} × (1 + 2 + ⋯ + ${at.length}) = ${copies}. Growing by a fixed amount, the copies grow like the square of the number of appends.`,
          hints: ["List the sizes at which an append finds it full.", "They form an arithmetic series."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
