import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { listText } from "@/lib/viz/collections";
import { floatRepr, strRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** fib(k) as written in the lessons, and how many calls it makes without a cache. */
const fibCalls = (k: number): number => (k < 2 ? 1 : 1 + fibCalls(k - 1) + fibCalls(k - 2));

const templates: Generator[] = [
  // Closures.
  quick({
    id: "py.closures.made",
    concept: "py.closures",
    slot: "cz-closures",
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["add", "times", "power"] as const);
      const [a, b] = kind === "power" ? [rng.int(2, 3), 2] : [rng.int(2, 6), rng.int(2, 6)];
      const x = kind === "power" ? rng.int(2, 3) : rng.int(1, 5);
      const op = {
        add: (v: number, k: number) => v + k,
        times: (v: number, k: number) => v * k,
        power: (v: number, k: number) => v ** k,
      }[kind];
      const sym = { add: "+", times: "*", power: "**" }[kind];
      const name = { add: "make_adder", times: "make_multiplier", power: "make_power" }[kind];
      const first = op(x, a);
      const second = op(first, b);
      const right = `${first} ${second}`;
      const item = output(
        lines([
          `def ${name}(k):`,
          "    def f(v):",
          `        return v ${sym} k`,
          "    return f",
          "",
          `p = ${name}(${a})`,
          `q = ${name}(${b})`,
          `print(p(${x}), q(p(${x})))`,
        ]),
        right,
        {
          explanation: `p keeps k = ${a} and q keeps k = ${b}, each its own. p(${x}) is ${first}, and q of that is ${second}.`,
          hints: ["Which k does each function keep?", "Work out the inner call first."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${first} ${op(first, a)}`,
          `${op(x, b)} ${op(op(x, b), a)}`,
          `${first} ${op(x, b)}`,
          `${op(x, b)} ${second}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.closures.loop",
    concept: "py.late-binding",
    version: "2",
    slot: "cz-late",
    seconds: 50,
    make(rng) {
      const lo = rng.int(0, 3);
      const hi = lo + rng.int(2, 4);
      const x = rng.int(2, 9);
      const fixed = rng.int(0, 1) === 1;
      const op = rng.pick(["+", "*"] as const);
      const apply = (i: number) => (op === "+" ? x + i : x * i);
      const values = Array.from({ length: hi - lo }, (_, j) => lo + j);
      const last = hi - 1;
      const result = fixed ? values.map(apply) : values.map(() => apply(last));
      const right = listText(result);
      const item = output(
        lines([
          `fs = [lambda x${fixed ? ", i=i" : ""}: x ${op} i for i in range(${lo}, ${hi})]`,
          `print([f(${x}) for f in fs])`,
        ]),
        right,
        {
          explanation: fixed
            ? `The default i=i is worked out as each lambda is made, so each keeps its own i, ${values.join(", ")}: ${right}.`
            : `The lambdas share the one name i, and look it up when they are called, after the loop has left i at ${last}: ${right}.`,
          hints: [
            "When does each lambda find the value of i?",
            fixed ? "When is a default value worked out?" : "What is i when the calls happen?",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          listText(fixed ? values.map(() => apply(last)) : values.map(apply)),
          listText(values.map(() => apply(lo))),
          listText([...result].reverse()),
          listText(values.map(() => apply(hi))),
        ]),
      };
    },
  }),
  short({
    id: "py.closures.nonlocal",
    concept: "py.closures",
    slot: "cz-closures",
    seconds: 90,
    make(rng) {
      const start = rng.int(0, 20);
      const step = rng.int(2, 7);
      const cap = start + step * rng.int(2, 4) + rng.int(0, step - 1);
      const calls = rng.int(3, 6);
      let value = start;
      const seen: number[] = [];
      for (let i = 0; i < calls; i++) {
        if (value + step <= cap) value += step;
        seen.push(value);
      }
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          `def make_counter(start, step, cap):`,
          "    count = start",
          "    def tick():",
          "        nonlocal count",
          "        if count + step <= cap:",
          "            count += step",
          "        return count",
          "    return tick",
          "",
          `tick = make_counter(${start}, ${step}, ${cap})`,
          ...Array.from({ length: calls - 1 }, () => "tick()"),
          "n = tick()",
        ]),
        run: { value: "n" },
        explanation: `count starts at ${start} and goes up by ${step} on each call while that keeps it at most ${cap}. After each of the ${calls} calls it is ${seen.join(", ")}.`,
        hints: ["Follow count call by call.", "What happens once a step would pass the cap?"],
      });
    },
  }),
  quick({
    id: "py.closures.counter",
    concept: "py.closures",
    slot: "cz-closures",
    seconds: 50,
    make(rng) {
      const sa = rng.int(1, 4);
      const sb = rng.int(5, 9);
      const calls = rng.shuffle(["a", "a", "b", rng.pick(["a", "b"])]);
      const count: Record<string, number> = { a: 0, b: 0 };
      const step: Record<string, number> = { a: sa, b: sb };
      const seen = calls.map((who) => (count[who] += step[who]));
      const right = seen.join(" ");
      const item = output(
        lines([
          "def make_counter(step):",
          "    count = 0",
          "    def tick():",
          "        nonlocal count",
          "        count += step",
          "        return count",
          "    return tick",
          "",
          `a = make_counter(${sa})`,
          `b = make_counter(${sb})`,
          `print(${calls.map((c) => `${c}()`).join(", ")})`,
        ]),
        right,
        {
          explanation: `a and b each keep their own count, started at 0, and their own step. The calls run left to right: ${calls.map((c, i) => `${c}() gives ${seen[i]}`).join(", ")}.`,
          hints: ["Does b share a's count?", "The arguments of print are worked out left to right."],
        },
      );
      let shared = 0;
      const together = calls.map((c) => (shared += step[c]));
      return {
        ...item,
        wrong: mistakes(right, [
          together.join(" "),
          calls.map((c) => step[c]).join(" "),
          calls.map((c) => count[c]).join(" "),
        ]),
      };
    },
  }),
  slow({
    id: "py.closures.write",
    concept: "py.closures",
    slot: "cz-write",
    make(rng) {
      const n = rng.int(1, 5);
      const start = rng.int(1, 9);
      const step = rng.int(2, 5);
      const values = Array.from({ length: 5 }, () => rng.int(1, 30));
      const spec = rng.pick([
        {
          name: "make_limiter",
          params: "limit",
          ask: "returns a function `allow()` that returns True the first `limit` times it is called and False every time after",
          use: `allow = make_limiter(${n})\nprint([allow() for _ in range(${n + 2})])`,
          printed: listText([...Array.from({ length: n }, () => "True"), "False", "False"]).replace(/'/g, ""),
          tests: `allow = make_limiter(2)\n    expect_equal([allow(), allow(), allow()], [True, True, False])\n    other = make_limiter(1)\n    expect_equal(other(), True)\n    expect_equal(make_limiter(0)(), False)`,
          body: "used = 0\n\n    def allow():\n        nonlocal used\n        used += 1\n        return used <= limit\n\n    return allow",
          start: "def allow():\n        return True\n    return allow",
        },
        {
          name: "make_counter",
          params: "start, step",
          ask: "returns a function `tick()` that returns `start` the first time it is called, and each time after returns `step` more than the time before",
          use: `tick = make_counter(${start}, ${step})\nprint([tick() for _ in range(4)])`,
          printed: listText([0, 1, 2, 3].map((i) => start + i * step)),
          tests: `tick = make_counter(10, 5)\n    expect_equal([tick(), tick(), tick()], [10, 15, 20])\n    other = make_counter(0, 1)\n    expect_equal(other(), 0)`,
          body: "current = start - step\n\n    def tick():\n        nonlocal current\n        current += step\n        return current\n\n    return tick",
          start: "def tick():\n        return start\n    return tick",
        },
        {
          name: "make_history",
          params: "size",
          ask: "returns a function `add(x)` that remembers the values it is given and returns a list of the last `size` of them, oldest first",
          use: `add = make_history(${n})\nfor x in ${listText(values)}:\n    last = add(x)\nprint(last)`,
          printed: listText(values.slice(-n)),
          tests: `add = make_history(2)\n    expect_equal(add(1), [1])\n    expect_equal(add(2), [1, 2])\n    expect_equal(add(3), [2, 3])\n    other = make_history(3)\n    expect_equal(other(9), [9])`,
          body: "seen = []\n\n    def add(x):\n        seen.append(x)\n        return seen[-size:]\n\n    return add",
          start: "def add(x):\n        return [x]\n    return add",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Each function it returns keeps its own state. Then run:\n\n\`\`\`python\n${spec.use}\n\`\`\``,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\n${spec.use}\n`,
        [
          "Keep the state in a name of the outer function.",
          "An inner function that assigns to it needs nonlocal; one that only appends to a list does not.",
        ],
      );
    },
  }),
  // Functions made in a loop.
  quick({
    id: "py.late-binding.defaults",
    concept: "py.late-binding",
    slot: "lb-fix",
    seconds: 55,
    make(rng) {
      const items = rng.shuffle(["pen", "cup", "ink", "map", "key"]).slice(0, 3);
      const fresh = rng.int(0, 2);
      // The default list is one list, shared by every call that leaves bag out.
      const shared: string[] = [];
      const results: string[][] = items.map((item, i) => {
        if (i === fresh) return [item];
        shared.push(item);
        return shared;
      });
      const shown = results.map((r) => listText(r === shared ? shared : r));
      const right = shown.join(" ");
      const item = output(
        lines([
          "def add(item, bag=[]):",
          "    bag.append(item)",
          "    return bag",
          "",
          ...items.map((it, i) => `r${i + 1} = add("${it}"${i === fresh ? ", []" : ""})`),
          "print(r1, r2, r3)",
        ]),
        right,
        {
          explanation: `The default list is made once, when def runs, and every call that leaves bag out appends to it and returns it. The call given [] works on a new list of its own. So the names given the default all name one list, which holds ${listText(shared)} by the time it is printed.`,
          hints: ["When is the default list made?", "Which results are names for the same list?"],
        },
      );
      let grown: string[] = [];
      const asCalled = items.map((it, i) => {
        if (i === fresh) return listText([it]);
        grown = [...grown, it];
        return listText(grown);
      });
      return {
        ...item,
        wrong: mistakes(right, [
          asCalled.join(" "),
          items.map((it) => listText([it])).join(" "),
          items.map(() => listText(items)).join(" "),
        ]),
      };
    },
  }),
  short({
    id: "py.late-binding.sum",
    concept: "py.late-binding",
    slot: "cz-late",
    seconds: 75,
    make(rng) {
      const n = rng.int(3, 5);
      const x = rng.int(2, 9);
      const fixed = rng.int(0, 2);
      const op = rng.pick(["+", "*"] as const);
      const apply = (i: number) => (op === "+" ? x + i : x * i);
      const maker =
        fixed === 0
          ? `lambda x: x ${op} i`
          : fixed === 1
            ? `lambda x, i=i: x ${op} i`
            : `partial(lambda i, x: x ${op} i, i)`;
      const values = Array.from({ length: n }, (_, i) => (fixed === 0 ? apply(n - 1) : apply(i)));
      const value = values.reduce((p, q) => p + q, 0);
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          ...(fixed === 2 ? ["from functools import partial", ""] : []),
          "fs = []",
          `for i in range(${n}):`,
          `    fs.append(${maker})`,
          `n = sum([f(${x}) for f in fs])`,
        ]),
        run: { value: "n" },
        explanation:
          fixed === 0
            ? `Every lambda reads the loop's one i when called, after the loop, when i is ${n - 1}. So each gives ${apply(n - 1)}, and ${n} of them sum to ${value}.`
            : `${fixed === 1 ? "The default i=i is worked out as each lambda is made" : "partial fixes i's value as each function is made"}, so the functions keep ${Array.from({ length: n }, (_, i) => i).join(", ")} and give ${values.join(", ")}, which sum to ${value}.`,
        hints: [
          "Is i's value fixed when each function is made, or looked up when it is called?",
          "Then add up what each gives.",
        ],
      });
    },
  }),
  slow({
    id: "py.late-binding.write",
    concept: "py.late-binding",
    slot: "cz-write",
    make(rng) {
      const limits = Array.from({ length: 3 }, () => rng.int(1, 9)).sort((a, b) => a - b);
      const x = rng.int(1, 10);
      const names = rng.shuffle(["asha", "ravi", "meena", "dev"]).slice(0, 2);
      const powers = [rng.int(1, 2), 3];
      const spec = rng.pick([
        {
          name: "make_checks",
          params: "limits",
          ask: "returns a list of functions, one for each number in `limits`, each of which takes `x` and returns whether `x` is above its own limit",
          buggy: "fs = []\n    for limit in limits:\n        fs.append(lambda x: x > limit)\n    return fs",
          fixed:
            "fs = []\n    for limit in limits:\n        fs.append(lambda x, limit=limit: x > limit)\n    return fs",
          call: `[f(${x}) for f in make_checks(${listText(limits)})]`,
          printed: `[${limits.map((l) => (x > l ? "True" : "False")).join(", ")}]`,
          tests:
            "fs = make_checks([1, 5])\n    expect_equal([f(3) for f in fs], [True, False])\n    expect_equal(make_checks([]), [])",
        },
        {
          name: "make_greeters",
          params: "names",
          ask: 'returns a dictionary from each name in `names` to a function of no arguments that returns `"hi "` followed by that name',
          buggy:
            'greeters = {}\n    for name in names:\n        greeters[name] = lambda: "hi " + name\n    return greeters',
          fixed:
            'greeters = {}\n    for name in names:\n        greeters[name] = lambda name=name: "hi " + name\n    return greeters',
          call: `make_greeters(${listText(names)})[${strRepr(names[0])}]()`,
          printed: `hi ${names[0]}`,
          tests:
            'g = make_greeters(["a", "b"])\n    expect_equal(g["a"](), "hi a")\n    expect_equal(g["b"](), "hi b")',
        },
        {
          name: "make_powers",
          params: "exps",
          ask: "returns a list of functions, one for each number in `exps`, each of which raises its argument to its own power",
          buggy: "fs = []\n    for e in exps:\n        fs.append(lambda x: x ** e)\n    return fs",
          fixed: "fs = []\n    for e in exps:\n        fs.append(lambda x, e=e: x ** e)\n    return fs",
          call: `[f(${x}) for f in make_powers(${listText(powers)})]`,
          printed: `[${powers.map((p) => x ** p).join(", ")}]`,
          tests:
            "fs = make_powers([1, 2, 3])\n    expect_equal([f(2) for f in fs], [2, 4, 8])\n    expect_equal(make_powers([]), [])",
        },
      ]);
      return program(
        `\`${spec.name}(${spec.params})\` should return ${spec.ask.replace(/^returns /, "")}. As written, every function uses the last value of the loop. Fix it, and print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.buggy}\n`,
          tests: `def test_each_keeps_its_own():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.fixed}\n\n\nprint(${spec.call})\n`,
        [
          "Every function made in the loop reads the loop's one name when it is called.",
          "Give each function a name of its own: a default, a factory, or functools.partial.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
