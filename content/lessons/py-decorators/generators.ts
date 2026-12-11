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
    id: "py.decorators.when",
    concept: "py.decorators",
    slot: "dk-decorators",
    seconds: 50,
    make(rng) {
      const names = ["f", "g", "h"].slice(0, rng.int(2, 3));
      const decorated = names.map(() => rng.int(0, 1) === 1);
      if (!decorated.some(Boolean)) decorated[rng.int(0, names.length - 1)] = true;
      const calls = Array.from({ length: rng.int(3, 6) }, () => rng.int(0, names.length - 1));
      const made = decorated.filter(Boolean).length;
      const wrapped = calls.filter((i) => decorated[i]).length;
      const value = made + wrapped;
      const right = String(value);
      const defs = names.flatMap((name, i) => [
        ...(decorated[i] ? ["@noted"] : []),
        `def ${name}(x):`,
        "    return x",
        "",
      ]);
      const item = number("What number does `n` hold after this runs?", value, {
        code: lines([
          "log = []",
          "",
          "def noted(f):",
          '    log.append("made")',
          "    def wrapper(x):",
          '        log.append("called")',
          "        return f(x)",
          "    return wrapper",
          "",
          ...defs,
          ...calls.map((i, k) => `${names[i]}(${k + 1})`),
          "n = len(log)",
        ]),
        run: { value: "n" },
        explanation: `noted runs once for each decorated def, adding "made" ${made} time${made === 1 ? "" : "s"}, and each call of a decorated function goes through its wrapper, adding "called" ${wrapped} time${wrapped === 1 ? "" : "s"}. A function without @noted adds nothing. So n = ${value}.`,
        hints: ["When does noted itself run, and when does wrapper run?", "Which functions are decorated?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [String(wrapped), String(made + calls.length), String(calls.length), String(made)]),
      };
    },
  }),
  short({
    id: "py.decorators.counted",
    concept: "py.decorators",
    slot: "dk-decorators",
    seconds: 75,
    make(rng) {
      const step = rng.int(2, 4);
      const start = rng.int(5, 16);
      const byAt = rng.int(0, 1) === 1;
      // down(x) calls itself on x - step until x is 0 or less.
      const depth = Math.ceil(start / step) + 1;
      const value = byAt ? depth : 1;
      const define = ["def down(x):", `    return x if x <= 0 else down(x - ${step})`];
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          "seen = []",
          "",
          "def counted(f):",
          "    def wrapper(x):",
          "        seen.append(x)",
          "        return f(x)",
          "    return wrapper",
          "",
          ...(byAt
            ? ["@counted", ...define, "", `down(${start})`]
            : [...define, "", "tracked = counted(down)", `tracked(${start})`]),
          "n = len(seen)",
        ]),
        run: { value: "n" },
        explanation: byAt
          ? `@counted makes the name down mean the wrapper, and the recursive calls use that name, so every call is counted: x goes ${Array.from({ length: depth }, (_, i) => start - i * step).join(", ")}, which is ${depth} calls.`
          : "tracked is the wrapper, but the name down still means the undecorated function, and that is what the recursive calls use. Only the first call goes through the wrapper: n = 1.",
        hints: [
          byAt
            ? "Which function does the name down mean after the decorator?"
            : "Did counted(down) change what the name down means?",
          "Which name do the recursive calls use?",
        ],
      });
    },
  }),
  quick({
    id: "py.decorators.cache-runs",
    concept: "py.decorator-tools",
    version: "2",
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
    concept: "py.decorator-tools",
    version: "2",
    slot: "dk-cache",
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
  quick({
    id: "py.decorator-tools.factory",
    concept: "py.decorator-tools",
    slot: "dk-args",
    seconds: 55,
    make(rng) {
      const k = rng.int(2, 4);
      const a = rng.int(1, 5);
      const d = rng.int(2, 6);
      const x = a + d;
      // The cap sits strictly between d and d * k, so the order of the two decorators matters.
      const top = rng.int(d + 1, d * k - 1);
      const capOuter = rng.int(0, 1) === 1;
      const value = capOuter ? top : d * k;
      const right = String(value);
      const item = output(
        lines([
          "def scale(k):",
          "    def decorate(f):",
          "        def wrapper(x):",
          "            return f(x) * k",
          "        return wrapper",
          "    return decorate",
          "",
          "def cap(top):",
          "    def decorate(f):",
          "        def wrapper(x):",
          "            return min(top, f(x))",
          "        return wrapper",
          "    return decorate",
          "",
          ...(capOuter ? [`@cap(${top})`, `@scale(${k})`] : [`@scale(${k})`, `@cap(${top})`]),
          "def less(x):",
          `    return x - ${a}`,
          "",
          `print(less(${x}))`,
        ]),
        right,
        {
          explanation: capOuter
            ? `less is cap(${top})'s wrapper around scale(${k})'s. less(${x}) is ${d}, scaled to ${d * k}, then capped at ${top}.`
            : `less is scale(${k})'s wrapper around cap(${top})'s. less(${x}) is ${d}, which the cap leaves alone, then scaled to ${d * k}.`,
          hints: [
            "Which decorator is applied first, nearest the def?",
            "Work out less itself, then each wrapper from the inside out.",
          ],
        },
      );
      return { ...item, wrong: mistakes(right, [String(capOuter ? d * k : top), String(d), String(top * k)]) };
    },
  }),
  slow({
    id: "py.decorators.write",
    concept: "py.decorators",
    slot: "dk-write",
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
  slow({
    id: "py.decorator-tools.write",
    concept: "py.decorator-tools",
    slot: "dk-write",
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(20, 60);
      const spec = rng.pick([
        {
          name: "at_most",
          param: "limit",
          ask: "returns the function's answer, or `limit` in its place when the answer is larger",
          target: "def total(*prices):\n    return sum(prices)",
          deco: `@at_most(${b})`,
          call: `print(total(${a}, ${a}), total(${b}, ${a}), total.__name__)`,
          printed: `${2 * a} ${b} total`,
          tests: `@at_most(10)\n    def add(a, b=0):\n        return a + b\n\n    expect_equal(add(3, b=4), 7)\n    expect_equal(add(30), 10)\n    expect_equal(add.__name__, "add")`,
          body: "return min(limit, f(*args, **kwargs))",
        },
        {
          name: "or_else",
          param: "fallback",
          ask: "returns the function's answer, or `fallback` in its place when the answer is None",
          target: "def first_even(*xs):\n    for x in xs:\n        if x % 2 == 0:\n            return x",
          deco: `@or_else(-1)`,
          call: `print(first_even(${2 * a + 1}, ${2 * a}), first_even(${2 * a + 1}), first_even.__name__)`,
          printed: `${2 * a} -1 first_even`,
          tests: `@or_else("none")\n    def find(d, key=None):\n        return d.get(key)\n\n    expect_equal(find({"a": 1}, key="a"), 1)\n    expect_equal(find({"a": 1}), "none")\n    expect_equal(find.__name__, "find")`,
          body: "answer = f(*args, **kwargs)\n            return fallback if answer is None else answer",
        },
        {
          name: "repeat",
          param: "times",
          ask: "calls the function `times` times with the same arguments and returns a list of the answers",
          target: 'def label(n, unit="kg"):\n    return f"{n} {unit}"',
          deco: `@repeat(2)`,
          call: `print(label(${a}), label(${b}, unit="g"), label.__name__)`,
          printed: `['${a} kg', '${a} kg'] ['${b} g', '${b} g'] label`,
          tests: `@repeat(3)\n    def same(x, y=0):\n        return x + y\n\n    expect_equal(same(1, y=1), [2, 2, 2])\n    expect_equal(same(5), [5, 5, 5])\n    expect_equal(same.__name__, "same")`,
          body: "return [f(*args, **kwargs) for _ in range(times)]",
        },
      ]);
      return program(
        `Define a decorator that takes an argument, \`${spec.name}(${spec.param})\`: the wrapper it puts round a function passes on any positional and keyword arguments and ${spec.ask}. Use \`functools.wraps\`, so the decorated function keeps its name. Then decorate this function with \`${spec.deco}\`:\n\n\`\`\`python\n${spec.target}\n\`\`\`\n\nand run \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `from functools import wraps\n\n\ndef ${spec.name}(${spec.param}):\n    pass\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `from functools import wraps\n\n\ndef ${spec.name}(${spec.param}):\n    def apply(f):\n        @wraps(f)\n        def inner(*args, **kwargs):\n            ${spec.body}\n        return inner\n    return apply\n\n\n${spec.deco}\n${spec.target}\n\n\n${spec.call}\n`,
        [
          `${spec.name}(${spec.param}) returns a decorator, which takes f and returns the wrapper.`,
          "Put @wraps(f) on the line above the wrapper's def.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
