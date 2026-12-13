import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, retry, short } from "@/content/make";
import { profiledCalls } from "@/content/tpd";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const NAMES = [
  "load",
  "parse",
  "clean",
  "score",
  "embed",
  "collate",
  "train",
  "step",
  "log",
  "save",
  "decode",
  "forward",
];

/** Wrong options for a choice: distinct, not the answer, and never negative. */
const wrongs = (answer: number, candidates: number[]) =>
  mistakes(String(answer), candidates.filter((c) => c >= 0 && Number.isInteger(c)).map(String)).slice(0, 3);

/** A recursive function, how it is called, and how many calls that makes in all. */
type Recursion = { code: (f: string) => string; call: (f: string) => string; calls: number };

function recursion(rng: Rng): Recursion {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const n = rng.int(3, 12);
    return {
      code: (f) => lines([`def ${f}(n):`, "    if n == 0:", "        return 0", `    return 1 + ${f}(n - 1)`]),
      call: (f) => `${f}(${n})`,
      calls: n + 1,
    };
  }
  if (kind === 1) {
    const n = rng.int(2, 7);
    const count = (k: number): number => (k < 2 ? 1 : 1 + count(k - 1) + count(k - 2));
    return {
      code: (f) => lines([`def ${f}(n):`, "    if n < 2:", "        return 1", `    return ${f}(n - 1) + ${f}(n - 2)`]),
      call: (f) => `${f}(${n})`,
      calls: count(n),
    };
  }
  const n = rng.int(5, 200);
  return {
    code: (f) => lines([`def ${f}(n):`, "    if n <= 1:", "        return 0", `    return 1 + ${f}(n // 2)`]),
    call: (f) => `${f}(${n})`,
    calls: Math.floor(Math.log2(n)) + 1,
  };
}

/** A sampler's stacks, folded: main, the functions it calls, and theirs, each line with its count, in alphabetical order. */
type Folded = { text: string; rows: { stack: string[]; count: number }[]; inner: string[] };

function folded(rng: Rng): Folded {
  const names = rng.shuffle(NAMES);
  const children = names.slice(0, rng.int(2, 3));
  const grand = names.slice(3);
  const rows: { stack: string[]; count: number }[] = [];
  const inner: string[] = [];
  let g = 0;
  if (rng.int(0, 1) === 1) rows.push({ stack: ["main"], count: rng.int(1, 9) });
  for (const c of children) {
    const kids = rng.int(0, 2);
    if (kids > 0) inner.push(c);
    if (kids === 0 || rng.int(0, 1) === 1) rows.push({ stack: ["main", c], count: rng.int(2, 40) });
    for (let k = 0; k < kids; k++) rows.push({ stack: ["main", c, grand[g++]], count: rng.int(5, 300) });
  }
  rows.sort((a, b) => (a.stack.join(";") < b.stack.join(";") ? -1 : 1));
  return { text: rows.map((r) => `${r.stack.join(";")} ${r.count}`).join("\n"), rows, inner };
}

const foldedPython = (text: string) => `${JSON.stringify(text)}.splitlines()`;

/** Allocations and frees in MB, each free of something allocated earlier, with what is allocated at the end and at the peak. */
function memorySteps(rng: Rng): { words: string; current: number; peak: number; allocated: number } {
  const things = rng.shuffle([
    "a batch",
    "the activations",
    "the gradients",
    "a copy of the weights",
    "a buffer",
    "the logits",
  ]);
  const live: { name: string; mb: number }[] = [];
  const said: string[] = [];
  let current = 0;
  let peak = 0;
  let allocated = 0;
  let used = 0;
  const steps = rng.int(4, 6);
  for (let k = 0; k < steps; k++) {
    const free = live.length > 0 && (k === steps - 1 || rng.int(0, 2) === 0);
    if (free) {
      const gone = live.splice(rng.int(0, live.length - 1), 1)[0];
      current -= gone.mb;
      said.push(`frees ${gone.name}`);
    } else {
      const mb = rng.int(1, 9) * 50;
      const name = things[used++];
      live.push({ name, mb });
      current += mb;
      allocated += mb;
      peak = Math.max(peak, current);
      said.push(`allocates ${mb} MB for ${name}`);
    }
  }
  const words = said.length > 1 ? `${said.slice(0, -1).join(", then ")}, then ${said[said.length - 1]}` : said[0];
  return { words, current, peak, allocated };
}

const templates: Generator[] = [
  // cProfile.
  quick({
    id: "test.cprofile.ncalls",
    concept: "test.cprofile",
    slot: "pf-cprofile",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const [a, b, c] = rng.shuffle(NAMES).slice(0, 3);
        const n = rng.int(2, 9);
        const m = rng.int(2, 6);
        const askInner = rng.int(0, 1) === 1;
        const code = lines([
          `def ${c}(x):`,
          "    return x + 1",
          "",
          "",
          `def ${b}(x):`,
          `    return [${c}(x) for _ in range(${m})]`,
          "",
          "",
          `def ${a}(n):`,
          `    return [${b}(k) for k in range(n)]`,
        ]);
        const target = askInner ? c : b;
        const answer = askInner ? n * m : n;
        const wrong = wrongs(answer, askInner ? [n, m, n * m + n, n + m] : [n * m, m, n + 1, 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(`cProfile profiles a call of \`${a}(${n})\`. What is ncalls for ${target}?`, answer, {
            code,
            run: { value: `int(${profiledCalls(code, `${a}(${n})`)}[${JSON.stringify(target)}])` },
            explanation: askInner
              ? `${a}(${n}) calls ${b} ${n} times, and each of those calls ${c} ${m} times: ${n} × ${m} = ${answer}.`
              : `${a}(${n}) calls ${b} once for each k in range(${n}): ${n} times. ncalls counts calls, not what they do.`,
            hints: ["Count the calls from the outside in.", `How many times does each call of ${b} loop?`],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.cprofile.recursive",
    concept: "test.cprofile",
    slot: "pf-cprofile",
    seconds: 50,
    make(rng) {
      const f = rng.pick(["walk", "count", "depth", "halve", "split", "visit"]);
      const r = recursion(rng);
      const code = r.code(f);
      const answer = `${r.calls}/1`;
      return {
        ...number(`cProfile profiles a call of \`${r.call(f)}\`. ncalls for ${f} reads \`a/1\`. What is a?`, r.calls, {
          code,
          run: { value: `int(${profiledCalls(code, r.call(f))}[${JSON.stringify(f)}].split("/")[0])` },
          explanation: `ncalls reads ${answer}: ${r.calls} calls in all, of which 1, the first, came from outside ${f}.`,
          hints: ["Count every call, the first included.", "Trace the calls down to the base case."],
        }),
        wrong: wrongs(r.calls, [r.calls - 1, r.calls + 1, 1, r.calls * 2]),
      };
    },
  }),
  short({
    id: "test.cprofile.own",
    concept: "test.cprofile",
    slot: "pf-cprofile",
    seconds: 60,
    make(rng) {
      const [parent, ...kids] = rng.shuffle(NAMES).slice(0, 4);
      if (rng.int(0, 1) === 1) {
        const own = rng.int(1, 20);
        const children = kids.slice(0, rng.int(2, 3)).map((k) => ({ name: k, tenths: rng.int(5, 99) }));
        const cum = own + children.reduce((t, c) => t + c.tenths, 0);
        const show = (t: number) => (t / 10).toFixed(1);
        const list = children.map((c) => `${c.name} ${show(c.tenths)} s`);
        return number(
          `${parent} calls only ${children.map((c) => c.name).join(" and ")}, and nothing else calls them. cProfile shows ${parent} with a cumtime of ${show(cum)} s, and ${list.join(", ")}. What is ${parent}'s tottime, in seconds?`,
          own / 10,
          {
            check: `round(${show(cum)} - ${children.map((c) => show(c.tenths)).join(" - ")}, 1)`,
            explanation: `cumtime is a function's own time plus its callees' cumtime, so ${parent}'s own time is ${show(cum)} - ${children.map((c) => show(c.tenths)).join(" - ")} = ${show(own)} s.`,
            hints: ["cumtime = tottime + the callees' cumtime.", "Take the callees away."],
          },
        );
      }
      const k = rng.pick([2, 4, 5, 10]);
      const fast = rng.int(1, 9) * k * 10;
      const slow = rng.int(1, 9) * 50;
      const [part, other] = rng
        .shuffle(["loading data", "the model", "writing logs", "the optimiser step"])
        .slice(0, 2);
      const total = fast + slow;
      return number(
        `A training step takes ${total} ms: ${fast} ms in ${part} and ${slow} ms in ${other}. You make ${part} ${k} times as fast. How many milliseconds does a step take now?`,
        slow + fast / k,
        {
          check: `${slow} + ${fast} / ${k}`,
          explanation: `${other} still takes ${slow} ms, and ${part} now takes ${fast} / ${k} = ${fast / k}: ${slow + fast / k} ms. However fast ${part} became, the step could never go below ${slow}.`,
          hints: [`Only ${part} changes.`, `Divide its part by ${k}.`],
        },
      );
    },
  }),

  // Sampling profilers.
  quick({
    id: "test.sampling-profilers.width",
    concept: "test.sampling-profilers",
    slot: "pf-sampling",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const f = folded(rng);
        if (f.inner.length === 0) return null;
        const name = rng.pick(f.inner);
        const mine = f.rows.filter((r) => r.stack[1] === name);
        const width = mine.reduce((t, r) => t + r.count, 0);
        const total = f.rows.reduce((t, r) => t + r.count, 0);
        const own = mine.filter((r) => r.stack.length === 2).reduce((t, r) => t + r.count, 0);
        const wrong = wrongs(
          width,
          [Math.max(...mine.map((r) => r.count)), total, width - own, total - width].filter((c) => c > 0),
        );
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A sampler's stacks, folded, each with its number of samples:\n\n\`\`\`\n${f.text}\n\`\`\`\n\nHow many samples wide is ${name}'s frame in the flame graph?`,
            width,
            {
              check: `sum(int(l.rsplit(" ", 1)[1]) for l in ${foldedPython(f.text)} if l.split(" ")[0].split(";")[:2] == ["main", ${JSON.stringify(name)}])`,
              explanation: `A frame is as wide as every sample it is in: ${mine.map((r) => `${r.stack.join(";")} ${r.count}`).join(", ")}, ${width} in all.`,
              hints: [`Add every line whose stack passes through ${name}.`, "Its own line counts too, if it has one."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.sampling-profilers.self",
    concept: "test.sampling-profilers",
    slot: "pf-sampling",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const f = folded(rng);
        const candidates = f.inner.filter((n) => f.rows.some((r) => r.stack.length === 2 && r.stack[1] === n));
        if (candidates.length === 0) return null;
        const name = rng.pick(candidates);
        const mine = f.rows.filter((r) => r.stack[1] === name);
        const own = mine.find((r) => r.stack.length === 2)!.count;
        const width = mine.reduce((t, r) => t + r.count, 0);
        const wrong = wrongs(own, [
          width,
          width - own,
          ...mine.filter((r) => r.stack.length === 3).map((r) => r.count),
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A sampler's stacks, folded, each with its number of samples:\n\n\`\`\`\n${f.text}\n\`\`\`\n\nIn how many samples was ${name} running its own lines, with nothing it called on top of it?`,
            own,
            {
              check: `sum(int(l.rsplit(" ", 1)[1]) for l in ${foldedPython(f.text)} if l.split(" ")[0] == ${JSON.stringify(`main;${name}`)})`,
              explanation: `Only the stack that ends at ${name}, main;${name} ${own}, has ${name} on top. The other ${width - own} samples are time in the functions it calls.`,
              hints: ["Its own time is the stacks that end with it.", `Find the line that stops at ${name}.`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.sampling-profilers.seconds",
    concept: "test.sampling-profilers",
    slot: "pf-sampling",
    seconds: 60,
    make(rng) {
      const kind = rng.int(0, 2);
      const rate = rng.pick([50, 100, 200, 250]);
      const name = rng.pick(NAMES);
      if (kind === 0) {
        const seconds = rng.int(2, 60);
        return number(
          `py-spy samples a process ${rate} times a second, and ${name} is on the stack in ${seconds * rate} of the samples. About how many seconds did the process spend with ${name} on the stack?`,
          seconds,
          {
            check: `${seconds * rate} / ${rate}`,
            explanation: `Each sample stands for 1/${rate} of a second, so ${seconds * rate} samples are about ${seconds} seconds.`,
            hints: ["How much time does one sample stand for?", `Divide by ${rate}.`],
          },
        );
      }
      if (kind === 1) {
        const duration = rng.int(2, 12) * 10;
        const share = rng.int(1, 19) * 5;
        const total = rate * duration;
        const seen = (total * share) / 100;
        return number(
          `py-spy samples a process ${rate} times a second for ${duration} seconds, and ${name} is on the stack in ${seen} of the samples. About what percentage of the time was ${name} on the stack?`,
          share,
          {
            check: `100 * ${seen} / (${rate} * ${duration})`,
            explanation: `${rate} × ${duration} = ${total} samples were taken, and ${seen} of ${total} is ${share} per cent.`,
            hints: ["How many samples were taken in all?", "What share of them saw it?"],
          },
        );
      }
      const share = rng.pick([1, 2, 4, 5, 10, 20, 25]);
      const sightings = rng.int(2, 20) * 10;
      return number(
        `A function is on the stack ${share} per cent of the time. On average, how many samples must a profiler take to see it on the stack ${sightings} times?`,
        (sightings * 100) / share,
        {
          check: `round(${sightings} / (${share} / 100))`,
          explanation: `Each sample sees it with chance ${share / 100}, so ${sightings} sightings take about ${sightings} / ${share / 100} = ${(sightings * 100) / share} samples.`,
          hints: ["What share of samples see it?", "Divide the sightings you want by that share."],
        },
      );
    },
  }),

  // Memory.
  quick({
    id: "test.memory-profiling.current",
    concept: "test.memory-profiling",
    slot: "pf-memory",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const s = memorySteps(rng);
        if (s.peak === s.current) return null;
        const wrong = wrongs(s.current, [s.peak, s.allocated, s.peak - s.current]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `With tracemalloc running, a step ${s.words}. In MB above where it started, what is the first number \`get_traced_memory()\` gives at the end?`,
            s.current,
            {
              check: `${s.current}`,
              explanation: `get_traced_memory() gives (current, peak), and the first is what is still allocated: ${s.current} MB. The peak was ${s.peak} MB.`,
              hints: ["The pair is (current, peak).", "Add what is allocated and take away what is freed."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.memory-profiling.per-step",
    concept: "test.memory-profiling",
    slot: "pf-memory",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const steps = rng.pick([10, 20, 50, 100, 200, 500]);
        const each = rng.int(2, 60) * rng.pick([1, 10, 100]);
        const before = rng.int(1, 400);
        const growth = steps * each;
        const file = rng.pick(["cache.py", "loader.py", "metrics.py", "hooks.py"]);
        const line = rng.int(10, 200);
        const wrong = wrongs(each, [growth, Math.round((growth + before) / steps), each * 10]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A program takes a snapshot, runs the same step ${steps} times, takes another, and prints \`compare_to\`. One line reads:\n\n\`\`\`\n${file}:${line}: size=… (+…), count=${growth + before} (+${growth}), average=56 B\n\`\`\`\n\nOn average, how many objects does each step leave behind on that line?`,
            each,
            {
              check: `${growth} // ${steps}`,
              explanation: `The bracket is the change: ${growth} more objects over ${steps} steps is ${each} a step, a steady growth that is a leak.`,
              hints: ["The number in brackets is the change.", "Share it between the steps."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.memory-profiling.peak",
    concept: "test.memory-profiling",
    slot: "pf-memory",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const s = memorySteps(rng);
        if (s.peak === s.current || s.peak === s.allocated) return null;
        return number(`A step ${s.words}. What is its peak, in MB above where it started?`, s.peak, {
          check: `${s.peak}`,
          explanation: `Keep a running total of what is allocated: its largest value, ${s.peak} MB, is the peak, though the step ends at ${s.current}.`,
          hints: ["Keep a running total.", "The peak is the largest the total ever is."],
        });
      });
    },
  }),

  // Leaks.
  quick({
    id: "test.leaks.alive",
    concept: "test.leaks",
    slot: "pf-leaks",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(4, 12);
        const m = rng.int(2, 4);
        const r = rng.int(0, m - 1);
        const drop = rng.int(0, 1) === 1;
        const thing = rng.pick(["Batch", "Tensor", "Frame", "Shard"]);
        const kept = Array.from({ length: n }, (_, k) => k).filter((k) => k % m === r);
        const last = n - 1;
        const answer = kept.length + (!drop && !kept.includes(last) ? 1 : 0);
        const code = lines([
          "import weakref",
          "",
          "",
          `class ${thing}:`,
          "    pass",
          "",
          "",
          "kept = []",
          "watches = []",
          `for step in range(${n}):`,
          `    x = ${thing}()`,
          "    watches.append(weakref.ref(x))",
          `    if step % ${m} == ${r}:`,
          "        kept.append(x)",
          ...(drop ? ["del x"] : []),
        ]);
        const wrong = wrongs(
          answer,
          [kept.length, kept.length + 1, n, 1, 0].filter((w) => w !== answer),
        );
        if (wrong.length < 3) return null;
        return {
          ...number(
            `After this runs, how many of the weak references in \`watches\` still return a ${thing}?`,
            answer,
            {
              code,
              run: { value: "sum(w() is not None for w in watches)" },
              explanation: `kept holds ${kept.length}, those from steps ${kept.join(", ")}. ${drop ? "x is deleted at the end, so nothing else keeps one alive" : kept.includes(last) ? `x still refers to the last, from step ${last}, which kept holds already` : `x still refers to the last, from step ${last}, so it is alive too`}: ${answer}.`,
              hints: ["Which ones does kept hold?", "After the loop, does any name still refer to one?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "test.leaks.collect",
    concept: "test.leaks",
    slot: "pf-leaks",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const sizes = Array.from({ length: rng.int(2, 4) }, () => rng.int(1, 6));
        const keep = rng.int(0, sizes.length - 1);
        const chain = rng.int(0, 1) === 1 ? rng.int(2, 5) : 0;
        const answer = sizes.reduce((t, s, i) => (i === keep ? t : t + s), 0);
        const code = lines([
          "import gc",
          "",
          "",
          "class Node:",
          "    def __init__(self):",
          "        self.next = None",
          "",
          "",
          "def ring(size):",
          "    nodes = [Node() for _ in range(size)]",
          "    for a, b in zip(nodes, nodes[1:] + nodes[:1]):",
          "        a.next = b",
          "    return nodes[0]",
          "",
          "",
          "gc.collect()",
          "gc.disable()",
          `rings = [ring(size) for size in ${JSON.stringify(sizes).replaceAll(",", ", ")}]`,
          `keep = rings[${keep}]`,
          ...(chain
            ? [
                `line = [Node() for _ in range(${chain})]`,
                "for a, b in zip(line, line[1:]):",
                "    a.next = b",
                "del rings, line, a, b",
              ]
            : ["del rings"]),
        ]);
        const total = sizes.reduce((t, s) => t + s, 0);
        const wrong = wrongs(answer, [total, total + chain, answer + chain, sizes[keep], answer + 1]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            "After this runs, the program calls `gc.collect()`. How many unreachable objects does it report?",
            answer,
            {
              code,
              run: { value: "[__import__('gc').collect(), __import__('gc').enable()][0]" },
              explanation: `Each ring is a cycle, so its nodes never reach a count of zero and wait for the collector. keep still reaches the ring of ${sizes[keep]}, so ${sizes.length === 2 ? `the other ring's ${answer === 1 ? "one node is" : `${answer} nodes are`}` : `the others, ${sizes.filter((_, i) => i !== keep).join(" + ")} = ${answer} nodes, are`} found.${chain ? " The line of nodes has no cycle, so counting freed it as soon as it was deleted." : ""}`,
              hints: [
                "Which nodes are in a cycle that nothing reaches?",
                "A ring that a name still reaches is not garbage.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "test.leaks.rate",
    concept: "test.leaks",
    slot: "pf-leaks",
    seconds: 60,
    make(rng) {
      const per = rng.int(1, 20);
      const first = rng.int(1, 9) * 10;
      const gap = rng.pick([50, 100, 200, 400, 1000]);
      const start = rng.int(5, 40) * 100;
      if (rng.int(0, 1) === 1) {
        return number(
          `A process uses ${start} MB after ${first} training steps and ${start + per * gap} MB after ${first + gap}. If it grows steadily, how many MB does each step leak?`,
          per,
          {
            check: `(${start + per * gap} - ${start}) / (${first + gap} - ${first})`,
            explanation: `${per * gap} MB over ${gap} steps is ${per} MB a step.`,
            hints: ["How much did it grow, over how many steps?", "Divide."],
          },
        );
      }
      const limit = rng.pick([16, 32, 40, 64, 80]) * 1000;
      const steps = Math.floor((limit - start) / per);
      return number(
        `A process uses ${start} MB now and leaks ${per} MB every training step. The machine kills it when it passes ${limit} MB. How many more steps can it take without passing ${limit} MB?`,
        steps,
        {
          check: `(${limit} - ${start}) // ${per}`,
          explanation: `It has ${limit - start} MB to spare, and ${per} MB a step fits ${steps} whole steps into it.`,
          hints: ["How much room is left?", "Whole steps only: round down."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
