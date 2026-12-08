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
    concept: "py.closures",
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

  // Decorators.
  quick({
    id: "py.decorators.stack",
    concept: "py.decorators",
    slot: "dk-decorators",
    seconds: 50,
    make(rng) {
      const a = rng.int(1, 9);
      const m = rng.int(2, 4);
      const x = rng.int(1, 9);
      const plusFirst = rng.int(0, 1) === 1;
      // The decorator nearest the def is applied first, so its change happens nearest the function.
      const value = plusFirst ? x * m + a : (x + a) * m;
      const right = String(value);
      const order = plusFirst ? ["@plus", "@times"] : ["@times", "@plus"];
      const item = output(
        lines([
          "def plus(f):",
          `    return lambda x: f(x) + ${a}`,
          "",
          "def times(f):",
          `    return lambda x: f(x) * ${m}`,
          "",
          ...order,
          "def same(x):",
          "    return x",
          "",
          `print(same(${x}))`,
        ]),
        right,
        {
          explanation: plusFirst
            ? `same is plus(times(same)). The inner wrapper multiplies ${x} by ${m}, then the outer one adds ${a}: ${value}.`
            : `same is times(plus(same)). The inner wrapper adds ${a} to ${x}, then the outer one multiplies by ${m}: ${value}.`,
          hints: ["Which decorator is applied first?", "Write same as one decorator applied to the other."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          String(plusFirst ? (x + a) * m : x * m + a),
          String(x + a + m),
          String(x * m),
          String(x + a),
        ]),
      };
    },
  }),
  quick({
    id: "py.decorators.cache-runs",
    concept: "py.decorators",
    slot: "dk-cache",
    seconds: 50,
    make(rng) {
      const pool = Array.from({ length: rng.int(2, 4) }, () => rng.int(1, 9));
      const calls = Array.from({ length: rng.int(5, 8) }, () => rng.pick(pool));
      const cached = rng.int(0, 1) === 1;
      const value = cached ? new Set(calls).size : calls.length;
      const item = number("What number does `n` hold after this runs?", value, {
        code: lines([
          "from functools import cache",
          "",
          "ran = []",
          "",
          ...(cached ? ["@cache"] : []),
          "def cube(k):",
          "    ran.append(k)",
          "    return k ** 3",
          "",
          `for k in ${listText(calls)}:`,
          "    cube(k)",
          "n = len(ran)",
        ]),
        run: { value: "n" },
        explanation: cached
          ? `The body runs once for each different argument, ${[...new Set(calls)].join(", ")}; the repeats are answered by the cache. So n = ${value}.`
          : `There is no cache on cube, so its body runs on every one of the ${value} calls.`,
        hints: ["Is cube decorated?", "When does a cached function run its body?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(cached ? calls.length : new Set(calls).size),
          String(value - 1),
          String(value + 1),
          "1",
        ]),
      };
    },
  }),
  short({
    id: "py.decorators.fib-calls",
    concept: "py.decorators",
    slot: "dk-decorators",
    seconds: 90,
    make(rng) {
      const k = rng.int(2, 8);
      const cached = rng.int(0, 1) === 1;
      const twice = rng.int(0, 1) === 1;
      const value = cached ? k + 1 : fibCalls(k) * (twice ? 2 : 1);
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "from functools import cache",
          "",
          "seen = []",
          "",
          ...(cached ? ["@cache"] : []),
          "def fib(k):",
          "    seen.append(k)",
          "    return k if k < 2 else fib(k - 1) + fib(k - 2)",
          "",
          `fib(${k})`,
          ...(twice ? [`fib(${k})`] : []),
          "n = len(seen)",
        ]),
        run: { value: "n" },
        explanation: cached
          ? `With the cache, the body runs once for each k from ${k} down to 0, as each is first asked for: ${k + 1} times.${twice ? " The second call is answered by the cache." : ""}`
          : `Without a cache, every call makes two more until k is below 2. Calls of fib(k) are 1 for k below 2 and 1 + calls(k − 1) + calls(k − 2) after: ${fibCalls(k)} for k = ${k}.${twice ? ` The second call makes them all again: ${value}.` : ""}`,
        hints: [
          cached
            ? "Which values of k does the body ever run for?"
            : "Count the calls of fib(2), fib(3) and so on in turn.",
          "The recursive calls use the name fib.",
        ],
      });
    },
  }),
  slow({
    id: "py.decorators.write",
    concept: "py.decorators",
    slot: "cz-write",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(10, 30);
      const spec = rng.pick([
        {
          name: "never_negative",
          ask: "whose wrapper passes on any positional and keyword arguments to `f`, and returns 0 in place of any negative answer",
          target: "def gap(a, b):\n    return a - b",
          call: `print(gap(${a}, ${b}), gap(${b}, b=${a}))`,
          printed: `0 ${b - a}`,
          tests: `@never_negative\n    def less(a, b=0):\n        return a - b\n\n    expect_equal(less(1, 5), 0)\n    expect_equal(less(5, b=1), 4)\n    expect_equal(less(3), 3)`,
          body: "def inner(*args, **kwargs):\n        return max(0, f(*args, **kwargs))\n    return inner",
        },
        {
          name: "safe",
          ask: "whose wrapper passes on any positional and keyword arguments to `f`, returns its answer, and returns None instead if `f` raises a ValueError",
          target: "def as_number(text, base=10):\n    return int(text, base)",
          call: `print(as_number("${a}${a}"), as_number("x${a}"), as_number("ff", base=16))`,
          printed: `${a}${a} None 255`,
          tests: `@safe\n    def half(n):\n        if n % 2:\n            raise ValueError("odd")\n        return n // 2\n\n    expect_equal(half(8), 4)\n    expect_equal(half(7), None)\n    expect_equal(safe(int)("12", base=3), 5)`,
          body: "def inner(*args, **kwargs):\n        try:\n            answer = f(*args, **kwargs)\n        except ValueError:\n            answer = None\n        return answer\n    return inner",
        },
        {
          name: "rounded",
          ask: "whose wrapper passes on any positional and keyword arguments to `f` and returns its answer rounded to 2 decimal places with `round`",
          target: "def share(total, people=3):\n    return total / people",
          call: `print(share(${b}), share(${a}, people=7))`,
          printed: `${floatRepr(Math.round((b / 3) * 100) / 100)} ${floatRepr(Math.round((a / 7) * 100) / 100)}`,
          tests: `@rounded\n    def ratio(a, b=3):\n        return a / b\n\n    expect_equal(ratio(1), 0.33)\n    expect_equal(ratio(2, b=3), 0.67)\n    expect_equal(ratio(1, 4), 0.25)`,
          body: "def inner(*args, **kwargs):\n        return round(f(*args, **kwargs), 2)\n    return inner",
        },
      ]);
      const [head] = spec.target.split("\n");
      return program(
        `Define a decorator \`${spec.name}(f)\` ${spec.ask}. Then decorate this function with it:\n\n\`\`\`python\n${spec.target}\n\`\`\`\n\nand run \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(f):\n    return f\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(f):\n    ${spec.body}\n\n\n@${spec.name}\n${head}\n${spec.target.split("\n").slice(1).join("\n")}\n\n\n${spec.call}\n`,
        [
          "The wrapper takes *args and **kwargs and passes them on unchanged.",
          "Return the wrapper from the decorator.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
