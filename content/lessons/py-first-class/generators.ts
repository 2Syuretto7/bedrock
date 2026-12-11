import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";
import { listRepr, strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const WORDS = ["fig", "kiwi", "pear", "plum", "apple", "mango", "lime", "date", "guava", "melon", "grape", "peach"];

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

/** A stable sort by a numeric or string key, as Python's sorted is. */
function sortBy<T>(xs: readonly T[], key: (x: T) => number | string, reverse = false): T[] {
  return [...xs].sort((a, b) => {
    const [p, q] = reverse ? [key(b), key(a)] : [key(a), key(b)];
    return p < q ? -1 : p > q ? 1 : 0;
  });
}

const templates: Generator[] = [
  // Functions as values.
  quick({
    id: "py.first-class.sort-key",
    concept: "py.key-functions",
    version: "2",
    slot: "fc-key",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["len", "last", "abs", "neg"] as const);
      if (kind === "abs" || kind === "neg") {
        const xs = distinct(rng, 5, -9, 9).filter((x) => x !== 0);
        const key = kind === "abs" ? (x: number) => Math.abs(x) : (x: number) => -x;
        const code = kind === "abs" ? "abs" : "lambda x: -x";
        const right = listText(sortBy(xs, key));
        const item = output(lines([`xs = ${listText(xs)}`, `print(sorted(xs, key=${code}))`]), right, {
          explanation: `The keys are ${xs.map((x) => key(x)).join(", ")}, and the items are put in the order of their keys: ${right}. The items themselves come back unchanged.`,
          hints: ["Work out each item's key.", "Is it the keys or the items that are printed?"],
        });
        return {
          ...item,
          wrong: mistakes(right, [
            listText([...xs].sort((a, b) => a - b)),
            listText(sortBy(xs, key).map(key)),
            listText(sortBy(xs, key).reverse()),
            listText(xs),
          ]),
        };
      }
      const words = rng.shuffle(WORDS).slice(0, 5);
      const key = kind === "len" ? (w: string) => w.length : (w: string) => w[w.length - 1];
      const code = kind === "len" ? "len" : "lambda w: w[-1]";
      const right = listRepr(sortBy(words, key));
      const item = output(lines([`words = ${listRepr(words)}`, `print(sorted(words, key=${code}))`]), right, {
        explanation: `The keys are ${words.map((w) => (kind === "len" ? String(key(w)) : strRepr(String(key(w))))).join(", ")}. The words are put in the order of their keys, and words with equal keys keep the order they came in: ${right}.`,
        hints: ["Work out each word's key.", "Words with equal keys keep their order."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listRepr([...words].sort()),
          listRepr(sortBy(words, key, true)),
          listRepr(sortBy([...words].reverse(), key)),
          listRepr(words),
        ]),
      };
    },
  }),
  quick({
    id: "py.first-class.best",
    concept: "py.key-functions",
    version: "2",
    slot: "fc-key",
    seconds: 45,
    make(rng) {
      const names = rng.shuffle(["asha", "ravi", "meena", "kabir", "zoya", "dev"]).slice(0, 4);
      const scores = distinct(rng, 4, 40, 99);
      const which = rng.pick(["max", "min"] as const);
      const kind = rng.pick(["dict", "len"] as const);
      if (kind === "dict") {
        const best = names[scores.indexOf(which === "max" ? Math.max(...scores) : Math.min(...scores))];
        const item = output(
          lines([
            `scores = {${names.map((n, i) => `"${n}": ${scores[i]}`).join(", ")}}`,
            `print(${which}(scores, key=scores.get))`,
          ]),
          best,
          {
            explanation: `${which} goes over the keys, compared by their scores. ${best} has the ${which === "max" ? "highest" : "lowest"}, ${scores[names.indexOf(best)]}, and ${which} returns the key itself.`,
            hints: ["What does the key compare?", "Is the name or the score returned?"],
          },
        );
        const other = names[scores.indexOf(which === "max" ? Math.min(...scores) : Math.max(...scores))];
        return {
          ...item,
          wrong: mistakes(best, [
            String(scores[names.indexOf(best)]),
            other,
            which === "max" ? ([...names].sort().at(-1) ?? "") : [...names].sort()[0],
            names[0],
          ]),
        };
      }
      const words = rng.shuffle(WORDS).slice(0, 5);
      const lengths = words.map((w) => w.length);
      const target = which === "max" ? Math.max(...lengths) : Math.min(...lengths);
      const best = words[lengths.indexOf(target)];
      const item = output(lines([`words = ${listRepr(words)}`, `print(${which}(words, key=len))`]), best, {
        explanation: `The ${which === "max" ? "longest" : "shortest"} words have ${target} letters. When keys tie, ${which} gives the first of them: ${best}.`,
        hints: ["Which words have the most or fewest letters?", "Which of them comes first?"],
      });
      return {
        ...item,
        wrong: mistakes(best, [
          String(target),
          words[lengths.lastIndexOf(target)],
          which === "max" ? ([...words].sort().at(-1) ?? "") : [...words].sort()[0],
          words[lengths.indexOf(which === "max" ? Math.min(...lengths) : Math.max(...lengths))],
        ]),
      };
    },
  }),
  short({
    id: "py.first-class.pipeline",
    concept: "py.first-class",
    slot: "fc-values",
    seconds: 75,
    make(rng) {
      const steps = rng
        .shuffle([
          { code: `lambda x: x + ${rng.int(2, 9)}`, of: (x: number, c: number) => x + c },
          { code: `lambda x: x * ${rng.int(2, 4)}`, of: (x: number, c: number) => x * c },
          { code: `lambda x: x - ${rng.int(1, 6)}`, of: (x: number, c: number) => x - c },
          { code: `lambda x: x // ${rng.int(2, 3)}`, of: (x: number, c: number) => Math.floor(x / c) },
        ])
        .slice(0, 3);
      const start = rng.int(3, 12);
      const backwards = rng.int(0, 1) === 1;
      const order = backwards ? [...steps].reverse() : steps;
      let x = start;
      const trace = [start];
      for (const s of order) {
        x = s.of(x, Number(s.code.split(" ").at(-1)));
        trace.push(x);
      }
      return number("What number does `x` hold after this runs?", x, {
        code: lines([
          `steps = [${steps.map((s) => s.code).join(", ")}]`,
          `x = ${start}`,
          `for f in ${backwards ? "reversed(steps)" : "steps"}:`,
          "    x = f(x)",
        ]),
        run: { value: "x" },
        explanation: `The loop calls each function in turn on the value so far${backwards ? ", from the last in the list to the first" : ""}: x goes ${trace.join(", then ")}.`,
        hints: [
          "Each pass replaces x with f(x).",
          backwards ? "reversed goes through the list from the end." : "Take the functions in the order of the list.",
        ],
      });
    },
  }),
  slow({
    id: "py.first-class.write",
    concept: "py.first-class",
    slot: "fc-write",
    make(rng) {
      const xs = Array.from({ length: 6 }, () => rng.int(-9, 15));
      const n = rng.int(2, 4);
      const words = rng.shuffle(WORDS).slice(0, 5);
      const spec = rng.pick([
        {
          name: "count_if",
          params: "test, xs",
          ask: "returns how many items `x` of the list `xs` make `test(x)` true",
          call: `count_if(lambda x: x > ${n}, ${listText(xs)})`,
          printed: String(xs.filter((x) => x > n).length),
          tests: `expect_equal(count_if(lambda x: x % 2 == 0, [1, 2, 4]), 2)\n    expect_equal(count_if(str.isupper, ["A", "b"]), 1)\n    expect_equal(count_if(bool, []), 0)`,
          body: "count = 0\n    for x in xs:\n        if test(x):\n            count += 1\n    return count",
          start: "return 0",
        },
        {
          name: "apply_n",
          params: "f, n, x",
          ask: "returns the result of calling `f` on `x`, then on that, `n` times in all, so `apply_n(f, 0, x)` is `x`",
          call: `apply_n(lambda v: v * 2 + 1, ${n}, ${xs[0]})`,
          printed: String(Array.from({ length: n }).reduce<number>((v) => v * 2 + 1, xs[0])),
          tests: `expect_equal(apply_n(lambda v: v + 3, 4, 0), 12)\n    expect_equal(apply_n(str.upper, 1, "a"), "A")\n    expect_equal(apply_n(len, 0, 7), 7)`,
          body: "for _ in range(n):\n        x = f(x)\n    return x",
          start: "return f(x)",
        },
        {
          name: "by_last_letter",
          params: "words",
          ask: "returns a new list of the words sorted by their last letter, words with the same last letter in the order they came in",
          call: `by_last_letter(${listRepr(words)})`,
          printed: listRepr(sortBy(words, (w) => w[w.length - 1])),
          tests: `expect_equal(by_last_letter(["ab", "ba", "ca"]), ["ba", "ca", "ab"])\n    expect_equal(by_last_letter([]), [])`,
          body: "return sorted(words, key=lambda w: w[-1])",
          start: "return sorted(words)",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "The function you are given is a value: call it with brackets.",
          "Try your function on the examples by hand first.",
        ],
      );
    },
  }),

  quick({
    id: "py.first-class.apply",
    concept: "py.first-class",
    slot: "fc-values",
    seconds: 50,
    make(rng) {
      const x = rng.pick([-7, -4, -2, 3, 5, 8, 0]);
      const k = rng.int(2, 4);
      const pool = [
        { code: "abs", of: (v: number) => String(Math.abs(v)), name: "abs" },
        { code: "str", of: (v: number) => strRepr(String(v)), name: "str" },
        { code: "bool", of: (v: number) => (v !== 0 ? "True" : "False"), name: "bool" },
        { code: `lambda v: v * ${k}`, of: (v: number) => String(v * k), name: "the lambda" },
        { code: "lambda v: -v", of: (v: number) => String(-v), name: "the lambda" },
      ];
      const fs = rng.shuffle(pool.slice(0, 3)).concat(rng.pick(pool.slice(3)));
      const chosen = rng.shuffle(fs).slice(0, 3);
      const right = `[${chosen.map((f) => f.of(x)).join(", ")}]`;
      const item = output(
        lines([`fs = [${chosen.map((f) => f.code).join(", ")}]`, `print([f(${x}) for f in fs])`]),
        right,
        {
          explanation: `The list holds three functions, and the comprehension calls each on ${x} in turn: ${chosen.map((f) => `${f.name} gives ${f.of(x)}`).join(", ")}.`,
          hints: ["What does each function give for the value?", "str gives a string, which a list shows in quotes."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `[${chosen.map((f) => f.of(x).replace(/'/g, "")).join(", ")}]`,
          `[${chosen.map(() => chosen[0].of(x)).join(", ")}]`,
          `[${chosen.map(() => String(x)).join(", ")}]`,
          `[${[...chosen]
            .reverse()
            .map((f) => f.of(x))
            .join(", ")}]`,
        ]),
      };
    },
  }),
  short({
    id: "py.key-functions.rank",
    concept: "py.key-functions",
    slot: "kf-several",
    seconds: 90,
    make(rng) {
      const names = rng.shuffle(["asha", "ravi", "meena", "kabir", "zoya", "dev"]).slice(0, 5);
      const scores = names.map(() => rng.int(6, 9) * 10);
      const rows = names.map((n, i) => [n, scores[i]] as [string, number]);
      const descending = rng.int(0, 1) === 1;
      // Ties broken by name, upwards, as the tuple key does.
      const ordered = [...rows].sort((p, q) => {
        const a = descending ? -p[1] : p[1];
        const b = descending ? -q[1] : q[1];
        return a - b || (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0);
      });
      const asked = rng.pick(names);
      const value = ordered.findIndex((r) => r[0] === asked);
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          `rows = [${rows.map(([n, sc]) => `("${n}", ${sc})`).join(", ")}]`,
          `ranked = sorted(rows, key=lambda r: (${descending ? "-r[1]" : "r[1]"}, r[0]))`,
          `n = [name for name, _ in ranked].index("${asked}")`,
        ]),
        run: { value: "n" },
        explanation: `The key sorts by score, ${descending ? "highest first, as the scores are negated" : "lowest first"}, and breaks ties by name: ${ordered.map((r) => r[0]).join(", ")}. ${asked} is at index ${value}, counting from 0.`,
        hints: ["Write out each row's key.", "index counts from 0."],
      });
    },
  }),
  slow({
    id: "py.key-functions.write",
    concept: "py.key-functions",
    slot: "fc-write",
    make(rng) {
      const names = rng.shuffle(["asha", "ravi", "meena", "kabir", "zoya", "dev"]).slice(0, 4);
      const ages = names.map(() => rng.int(20, 23));
      const people = names.map((n, i) => [n, ages[i]] as [string, number]);
      const words = rng.shuffle(["Fig", "apple", "Date", "kiwi", "banana", "Plum"]).slice(0, 5);
      const spec = rng.pick([
        {
          name: "by_age",
          params: "people",
          ask: "takes a list of (name, age) tuples and returns a new list of them sorted oldest first, people of the same age in order of name",
          call: `by_age(${`[${people.map(([n, a]) => `("${n}", ${a})`).join(", ")}]`})`,
          printed: `[${[...people]
            .sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))
            .map(([n, a]) => `('${n}', ${a})`)
            .join(", ")}]`,
          tests: `expect_equal(by_age([("b", 1), ("a", 1), ("c", 2)]), [("c", 2), ("a", 1), ("b", 1)])\n    expect_equal(by_age([]), [])\n    rows = [("x", 5)]\n    by_age(rows)\n    expect_equal(rows, [("x", 5)])`,
          body: "return sorted(people, key=lambda p: (-p[1], p[0]))",
          start: "return people",
        },
        {
          name: "youngest",
          params: "people",
          ask: "takes a non-empty list of (name, age) tuples and returns the name of the youngest, the first of them in the list if several share the lowest age",
          call: `youngest(${`[${people.map(([n, a]) => `("${n}", ${a})`).join(", ")}]`})`,
          printed: people.find(([, a]) => a === Math.min(...ages))![0],
          tests: `expect_equal(youngest([("b", 3), ("a", 1), ("c", 1)]), "a")\n    expect_equal(youngest([("z", 9)]), "z")`,
          body: "return min(people, key=lambda p: p[1])[0]",
          start: "return people[0][0]",
        },
        {
          name: "ignoring_case",
          params: "words",
          ask: "returns a new list of the words sorted as if every letter were lower case, words that are equal ignoring case keeping the order they came in",
          call: `ignoring_case(${listRepr(words)})`,
          printed: listRepr(sortBy(words, (w) => w.toLowerCase())),
          tests: `expect_equal(ignoring_case(["b", "A", "a"]), ["A", "a", "b"])\n    expect_equal(ignoring_case(["Zed", "apple"]), ["apple", "Zed"])\n    expect_equal(ignoring_case([]), [])`,
          body: "return sorted(words, key=str.lower)",
          start: "return sorted(words)",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Use a key function. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        [
          "A key can return a tuple: the first item sorts, the next breaks ties.",
          "Negate a number to sort it downwards while the rest sort upwards.",
        ],
      );
    },
  }),

  // Any number of arguments.
  quick({
    id: "py.star-args.gather",
    concept: "py.star-args",
    slot: "sa-args",
    seconds: 45,
    make(rng) {
      const count = rng.int(2, 5);
      const args = distinct(rng, count, 1, 20);
      const named = rng.int(0, 1) === 1;
      const right = `${args[0]} ${args.length > 1 ? `(${args.slice(1).join(", ")}${args.length === 2 ? "," : ""})` : "()"}${named ? " x" : ""}`;
      const item = output(
        lines([
          "def f(first, *rest, tag=None):",
          named ? "    print(first, rest, tag)" : "    print(first, rest)",
          "",
          `f(${args.join(", ")}${named ? ', tag="x"' : ""})`,
        ]),
        right,
        {
          explanation: `first takes ${args[0]}, and the other positional arguments are gathered into the tuple rest${args.length === 2 ? ", a tuple of one, written with a comma" : ""}.${named ? " tag is given by name." : ""}`,
          hints: ["Which argument does first take?", "What type does *rest gather into?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${args[0]} [${args.slice(1).join(", ")}]${named ? " x" : ""}`,
          `(${args.join(", ")})${named ? " x" : ""}`,
          `${args[0]} (${args.slice(1).join(", ")})${named ? " x" : ""}`,
          `${args[0]} ${args.slice(1).join(" ")}${named ? " x" : ""}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.star-args.spread",
    concept: "py.star-args",
    slot: "sa-unpack",
    seconds: 45,
    make(rng) {
      const [a, b, c] = distinct(rng, 3, 2, 9);
      const kind = rng.pick(["list", "dict", "both"] as const);
      const call =
        kind === "list"
          ? `f(*[${a}, ${b}])`
          : kind === "dict"
            ? `f(**{"b": ${b}, "a": ${a}})`
            : `f(${a}, **{"c": ${c}, "b": ${b}})`;
      const cv = kind === "both" ? c : 1;
      const value = a * 100 + b * 10 + cv;
      const right = String(value);
      const item = output(
        lines(["def f(a, b, c=1):", "    return a * 100 + b * 10 + c", "", `print(${call})`]),
        right,
        {
          explanation:
            kind === "list"
              ? `*[${a}, ${b}] spreads the list into a=${a} and b=${b}, in order; c keeps its default, 1. So ${right}.`
              : kind === "dict"
                ? `** matches each key to the parameter of that name, whatever order the dictionary lists them in: a=${a}, b=${b}, and c is 1. So ${right}.`
                : `a=${a} comes by position, and ** gives c=${c} and b=${b} by name. So ${right}.`,
          hints: ["Match each value to its parameter.", "** goes by name, * by position."],
        },
      );
      const swapped = b * 100 + a * 10 + cv;
      return {
        ...item,
        wrong: mistakes(right, [
          String(swapped),
          String(a * 100 + b * 10),
          String(a * 100 + b * 10 + (kind === "both" ? 1 : c)),
          String(a + b + cv),
        ]),
      };
    },
  }),
  short({
    id: "py.star-args.count",
    concept: "py.star-args",
    slot: "sa-args",
    seconds: 75,
    make(rng) {
      const pos = rng.int(1, 5);
      const kw = rng.int(0, 3);
      const given = ["x", "y", "z"].slice(0, kw);
      const usesSep = rng.int(0, 1) === 1;
      const args = [
        ...Array.from({ length: pos }, (_, i) => String(i * 3 + 1)),
        ...given.map((g, i) => `${g}=${i}`),
        ...(usesSep ? ['sep="-"'] : []),
      ];
      const value = (pos - 1) * 10 + kw;
      return number("What number does `n` hold after this runs?", value, {
        code: lines([
          'def f(first, *rest, sep=" ", **opts):',
          "    return len(rest) * 10 + len(opts)",
          "",
          `n = f(${[...args.slice(0, pos), ...rng.shuffle(args.slice(pos))].join(", ")})`,
        ]),
        run: { value: "n" },
        explanation: `first takes the first positional argument, so rest has the other ${pos - 1}. ${usesSep ? "sep names a parameter, so it is not gathered. " : ""}${kw === 0 ? "No other keyword arguments are given, so opts is empty" : `The keyword ${kw === 1 ? "argument" : "arguments"} ${given.join(" and ")} name no parameter, so opts has ${kw}`}. n = ${pos - 1} × 10 + ${kw} = ${value}.`,
        hints: ["Count the positional arguments after the first.", "Which keyword arguments name a parameter of f?"],
      });
    },
  }),
  slow({
    id: "py.star-args.write",
    concept: "py.star-args",
    slot: "fc-write",
    make(rng) {
      const nums = distinct(rng, rng.int(3, 5), 1, 40);
      const parts = rng.shuffle(WORDS).slice(0, 3);
      const d = Object.fromEntries(
        rng
          .shuffle(["lr", "steps", "seed", "batch"])
          .slice(0, 3)
          .map((k, i) => [k, nums[i]]),
      );
      const wanted = [Object.keys(d)[0], "warmup", Object.keys(d)[2]];
      const spec = rng.pick([
        {
          name: "largest",
          params: "*nums",
          ask: "returns the largest of any number of numbers, or `None` when it is given none",
          call: `largest(${nums.join(", ")})`,
          printed: String(Math.max(...nums)),
          tests: `expect_equal(largest(3, 9, 2), 9)\n    expect_equal(largest(-5), -5)\n    expect_equal(largest(), None)`,
          body: "if not nums:\n        return None\n    return max(nums)",
          start: "return max(nums)",
          starterParams: "nums",
        },
        {
          name: "joined",
          params: '*parts, sep="-"',
          ask: 'returns its positional arguments, which are strings, joined with `sep` between them, `sep` being a keyword-only parameter that is `"-"` unless it is given',
          call: `joined(${parts.map((p) => `"${p}"`).join(", ")}, sep="+")`,
          printed: parts.join("+"),
          tests: `expect_equal(joined("a", "b"), "a-b")\n    expect_equal(joined("a", "b", "c", sep=""), "abc")\n    expect_equal(joined(), "")`,
          body: "return sep.join(parts)",
          start: 'return "-".join(parts)',
          starterParams: 'parts, sep="-"',
        },
        {
          name: "only",
          params: "settings, *keys",
          ask: "returns a new dictionary of the pairs of the dictionary `settings` whose keys are among `keys`, in the order of `keys`, leaving out a key that `settings` does not have",
          call: `only(${JSON.stringify(d).replace(/,/g, ", ").replace(/:/g, ": ")}, ${wanted.map((w) => `"${w}"`).join(", ")})`,
          printed: `{${wanted
            .filter((w) => w in d)
            .map((w) => `'${w}': ${d[w]}`)
            .join(", ")}}`,
          tests: `expect_equal(only({"a": 1, "b": 2}, "b"), {"b": 2})\n    expect_equal(only({"a": 1}, "z", "a"), {"a": 1})\n    expect_equal(only({"a": 1}), {})`,
          body: "out = {}\n    for k in keys:\n        if k in settings:\n            out[k] = settings[k]\n    return out",
          start: "return settings",
          starterParams: "settings, keys",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`${spec.call}\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.starterParams}):\n    ${spec.start}\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${strRepr(spec.printed + "\n")})\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(${spec.call})\n`,
        ["A starred parameter gathers what is left into a tuple.", "Check the case where nothing is given."],
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
