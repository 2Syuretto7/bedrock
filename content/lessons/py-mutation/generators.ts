import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

const sum = (xs: readonly number[]) => xs.reduce((s, v) => s + v, 0);

/** One change to a list, as code and as what it does. */
type Step = { code: string; apply: (xs: number[]) => void; say: string };

/** A change that makes sense for a list of n items, using values not yet in it. */
function step(rng: Rng, xs: readonly number[], fresh: () => number): Step {
  const n = xs.length;
  const kind = rng.pick(
    n > 2 ? (["append", "insert", "pop", "pop-at", "remove", "set"] as const) : (["append", "insert"] as const),
  );
  if (kind === "append") {
    const v = fresh();
    return {
      code: `xs.append(${v})`,
      apply: (ys) => {
        ys.push(v);
      },
      say: `append puts ${v} on the end`,
    };
  }
  if (kind === "insert") {
    const i = rng.int(0, n - 1);
    const v = fresh();
    return {
      code: `xs.insert(${i}, ${v})`,
      apply: (ys) => {
        ys.splice(i, 0, v);
      },
      say: `insert puts ${v} in at index ${i}, moving the later items along`,
    };
  }
  if (kind === "pop")
    return {
      code: "xs.pop()",
      apply: (ys) => {
        ys.pop();
      },
      say: "pop() takes the last item off",
    };
  if (kind === "pop-at") {
    const i = rng.int(0, n - 2);
    return {
      code: `xs.pop(${i})`,
      apply: (ys) => {
        ys.splice(i, 1);
      },
      say: `pop(${i}) takes the item at index ${i} out`,
    };
  }
  if (kind === "remove") {
    const v = rng.pick(xs);
    return {
      code: `xs.remove(${v})`,
      apply: (ys) => {
        ys.splice(ys.indexOf(v), 1);
      },
      say: `remove(${v}) takes out the item equal to ${v}`,
    };
  }
  const i = rng.int(0, n - 1);
  const v = fresh();
  return {
    code: `xs[${i}] = ${v}`,
    apply: (ys) => {
      ys[i] = v;
    },
    say: `xs[${i}] = ${v} replaces the item at index ${i}`,
  };
}

/** A starting list and a few changes to it, with the list after each. */
function changes(rng: Rng, count: number) {
  const start = distinct(rng, rng.int(3, 5), 1, 9);
  const used = new Set(start);
  const fresh = () => {
    for (;;) {
      const v = rng.int(10, 60);
      if (!used.has(v)) {
        used.add(v);
        return v;
      }
    }
  };
  const xs = [...start];
  const steps: Step[] = [];
  const states: number[][] = [];
  for (let k = 0; k < count; k++) {
    const s = step(rng, xs, fresh);
    s.apply(xs);
    steps.push(s);
    states.push([...xs]);
  }
  return { start, steps, states, end: xs };
}

const templates: Generator[] = [
  // Changing a list where it stands.
  quick({
    id: "py.list-methods.sequence",
    concept: "py.list-methods",
    slot: "mu-methods",
    seconds: 50,
    make(rng) {
      const { start, steps, states, end } = changes(rng, 2);
      const right = listText(end);
      const item = output(lines([`xs = ${listText(start)}`, ...steps.map((s) => s.code), "print(xs)"]), right, {
        explanation: `Each line changes the one list: ${steps.map((s) => s.say).join(", then ")}, leaving ${right}.`,
        hints: [
          "Work through the lines one at a time, writing the list down after each.",
          "insert and pop move the later items along.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(states[0]),
          listText(start),
          listText([...end].reverse()),
          listText(end.slice(1)),
          listText(end.slice(0, -1)),
        ]),
      };
    },
  }),
  quick({
    id: "py.list-methods.returns",
    concept: "py.list-methods",
    slot: "mu-none",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, rng.int(4, 6), 1, 40);
      const kind = rng.pick(["pop", "pop-at", "sort", "append", "reverse"] as const);
      const n = xs.length;
      if (kind === "pop" || kind === "pop-at") {
        const i = kind === "pop" ? n - 1 : rng.int(0, n - 2);
        const call = kind === "pop" ? "xs.pop()" : `xs.pop(${i})`;
        const right = `${xs[i]} ${n - 1}`;
        const item = output(lines([`xs = ${listText(xs)}`, `r = ${call}`, "print(r, len(xs))"]), right, {
          explanation: `pop is the one method here that hands an item back: it takes ${xs[i]} out of the list and returns it, so the list is left with ${n - 1} items.`,
          hints: ["Which item does this pop take?", "Is the item still in the list afterwards?"],
        });
        return {
          ...item,
          wrong: mistakes(right, [
            `${xs[i]} ${n}`,
            `None ${n - 1}`,
            `${xs[kind === "pop" ? 0 : i + 1]} ${n - 1}`,
            `${listText(xs.filter((_, k) => k !== i))} ${n - 1}`,
          ]),
        };
      }
      const v = rng.int(41, 60);
      const call = kind === "sort" ? "xs.sort()" : kind === "reverse" ? "xs.reverse()" : `xs.append(${v})`;
      const changed =
        kind === "sort" ? [...xs].sort((a, b) => a - b) : kind === "reverse" ? [...xs].reverse() : [...xs, v];
      const right = `None ${changed[0]}`;
      const item = output(lines([`xs = ${listText(xs)}`, `r = ${call}`, "print(r, xs[0])"]), right, {
        explanation: `${call} changes the list itself and hands back None, so r is None and xs now starts with ${changed[0]}.`,
        hints: ["What does a method that changes a list hand back?", "Has xs itself changed?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${listText(changed)} ${changed[0]}`,
          `None ${xs[0]}`,
          `${listText(changed)} ${xs[0]}`,
          `${changed[0]} ${changed[0]}`,
        ]),
      };
    },
  }),
  short({
    id: "py.list-methods.trace",
    concept: "py.list-methods",
    slot: "mu-methods",
    seconds: 90,
    make(rng) {
      const { start, steps, end } = changes(rng, 3);
      const ask = rng.pick(["sum", "len", "first"] as const);
      const [expr, value, say] =
        ask === "sum"
          ? ["sum(xs)", sum(end), `adds up to ${sum(end)}`]
          : ask === "len"
            ? [
                "len(xs) * 10 + xs[-1]",
                end.length * 10 + end[end.length - 1],
                `has ${end.length} items and ends with ${end[end.length - 1]}`,
              ]
            : [
                "xs[0] + xs[-1]",
                end[0] + end[end.length - 1],
                `starts with ${end[0]} and ends with ${end[end.length - 1]}`,
              ];
      return number("What number does `n` hold after this runs?", value, {
        code: lines([`xs = ${listText(start)}`, ...steps.map((s) => s.code), `n = ${expr}`]),
        run: { value: "n" },
        explanation: `${steps.map((s) => s.say).join(", then ")}. The list ends as ${listText(end)}, which ${say}.`,
        hints: ["Write the list down after each line.", "pop and remove take an item out; insert and append add one."],
      });
    },
  }),
  slow({
    id: "py.list-methods.write",
    concept: "py.list-methods",
    slot: "mu-write",
    make(rng) {
      const xs = distinct(rng, rng.int(4, 6), 1, 30);
      const limit = rng.int(8, 20);
      const spec = rng.pick([
        {
          name: "double_all",
          params: "xs",
          ask: "doubles every item of `xs` where it stands, and returns nothing, so after `double_all(nums)` the list `nums` holds twice each item it held",
          call: "double_all(nums)",
          end: xs.map((v) => 2 * v),
          tests: `ys = [1, 5, -2]\n    expect_equal(double_all(ys), None)\n    expect_equal(ys, [2, 10, -4])\n    zs = []\n    double_all(zs)\n    expect_equal(zs, [])`,
          body: "for i in range(len(xs)):\n        xs[i] = xs[i] * 2",
          hint: "A loop over the indexes, range(len(xs)), lets you replace each item where it stands.",
        },
        {
          name: "clamp_all",
          params: `xs, top`,
          ask: "changes every item of `xs` that is greater than `top` to `top`, where it stands, and returns nothing",
          call: `clamp_all(nums, ${limit})`,
          end: xs.map((v) => Math.min(v, limit)),
          tests: `ys = [3, 12, 7, 30]\n    expect_equal(clamp_all(ys, 10), None)\n    expect_equal(ys, [3, 10, 7, 10])\n    zs = [1, 2]\n    clamp_all(zs, 5)\n    expect_equal(zs, [1, 2])`,
          body: "for i in range(len(xs)):\n        if xs[i] > top:\n            xs[i] = top",
          hint: "A loop over the indexes, range(len(xs)), lets you replace each item where it stands.",
        },
        {
          name: "move_to_front",
          params: "xs, i",
          ask: "takes the item at index `i` of `xs` out and puts it in at the front, where the list stands, and returns nothing, so `[4, 5, 6]` with `i` of 2 becomes `[6, 4, 5]`",
          call: "move_to_front(nums, 2)",
          end: [xs[2], ...xs.slice(0, 2), ...xs.slice(3)],
          tests: `ys = [4, 5, 6]\n    expect_equal(move_to_front(ys, 2), None)\n    expect_equal(ys, [6, 4, 5])\n    zs = [7, 8]\n    move_to_front(zs, 0)\n    expect_equal(zs, [7, 8])`,
          body: "item = xs.pop(i)\n    xs.insert(0, item)",
          hint: "pop(i) hands back the item it takes out, and insert(0, item) puts it in at the front.",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then set \`nums = ${listText(xs)}\`, call \`${spec.call}\`, and print \`nums\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    pass\n`,
          tests: `def test_changes_the_list():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), "${listText(spec.end)}\\n")\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nnums = ${listText(xs)}\n${spec.call}\nprint(nums)\n`,
        ["The function changes the list it is given, so it needs no return.", spec.hint],
      );
    },
  }),

  // Two names for one list.
  quick({
    id: "py.aliasing.share-or-copy",
    concept: "py.aliasing",
    slot: "al-copy",
    seconds: 45,
    make(rng) {
      const a = distinct(rng, rng.int(3, 4), 1, 9);
      const how = rng.pick(["b = a", "b = a.copy()", "b = a[:]", "b = list(a)"] as const);
      const v = rng.int(10, 40);
      const change = rng.pick(["append", "set", "pop"] as const);
      const line = change === "append" ? `b.append(${v})` : change === "set" ? `b[0] = ${v}` : "b.pop()";
      const changed = change === "append" ? [...a, v] : change === "set" ? [v, ...a.slice(1)] : a.slice(0, -1);
      const shared = how === "b = a";
      const right = listText(shared ? changed : a);
      const item = output(lines([`a = ${listText(a)}`, how, line, "print(a)"]), right, {
        explanation: shared
          ? `b = a gives the same list a second name, so the change made through b shows through a: ${right}.`
          : `${how.slice(4)} makes a new list with the same items, so the change made through b leaves a as it was: ${right}.`,
        hints: [
          "After the second line, how many lists are there?",
          "Does the third line change a list, or make a new one?",
        ],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          listText(shared ? a : changed),
          listText([...a, v]),
          listText([v, ...a.slice(1)]),
          listText(a.slice(0, -1)),
          listText(a.slice(1)),
        ]),
      };
    },
  }),
  quick({
    id: "py.aliasing.call",
    concept: "py.aliasing",
    slot: "al-call",
    seconds: 50,
    make(rng) {
      const xs = distinct(rng, rng.int(2, 4), 1, 9);
      const v = rng.int(10, 40);
      const name = rng.pick(["grow", "tweak", "extend_by", "bump"]);
      const kind = rng.pick(["append", "set", "plus", "rebind"] as const);
      const inside =
        kind === "append"
          ? [`    items.append(${v})`]
          : kind === "set"
            ? [`    items[-1] = ${v}`]
            : kind === "plus"
              ? [`    items = items + [${v}]`]
              : [`    items = [${v}]`];
      const changed = kind === "append" ? [...xs, v] : kind === "set" ? [...xs.slice(0, -1), v] : [...xs];
      const right = listText(changed);
      const item = output(
        lines([`def ${name}(items):`, ...inside, "", `mine = ${listText(xs)}`, `${name}(mine)`, "print(mine)"]),
        right,
        {
          explanation:
            kind === "append" || kind === "set"
              ? `items stands for the very list mine names, so the change made inside ${name} is a change to mine: ${right}.`
              : `The assignment points the local name items at a new list; it changes no list, so mine is still ${right}.`,
          hints: [
            "A parameter is given the list itself, not a copy.",
            "Does the line inside the function change a list, or point a name at a new one?",
          ],
        },
      );
      const other =
        kind === "append" || kind === "set" ? listText(xs) : kind === "plus" ? listText([...xs, v]) : `[${v}]`;
      return { ...item, wrong: mistakes(right, [other, listText([...xs, v]), `[${v}]`, "None", listText([v, ...xs])]) };
    },
  }),
  short({
    id: "py.aliasing.trace",
    concept: "py.aliasing",
    slot: "al-copy",
    seconds: 90,
    make(rng) {
      const a = distinct(rng, rng.int(2, 4), 1, 9);
      const u = rng.int(10, 30);
      const w = rng.int(31, 50);
      const copy = rng.pick(["a.copy()", "a[:]"]);
      const order = rng.pick(["b-first", "c-first"] as const);
      // b shares a's list, c is a copy of it as it stood.
      const shared = [...a];
      const copied = [...a];
      const body: string[] = [`a = ${listText(a)}`, "b = a", `c = ${copy}`];
      if (order === "b-first") {
        body.push(`b.append(${u})`, `c.append(${w})`);
        shared.push(u);
        copied.push(w);
      } else {
        body.push(`c.append(${w})`, `b.insert(0, ${u})`);
        copied.push(w);
        shared.unshift(u);
      }
      body.push("n = len(a) * 100 + sum(a)");
      const value = shared.length * 100 + sum(shared);
      return number("What number does `n` hold after this runs?", value, {
        code: lines(body),
        run: { value: "n" },
        explanation: `b is a second name for a's list, so ${u} goes into that list; c is a separate copy, so ${w} goes into the copy alone. a is ${listText(shared)}: ${shared.length} items adding up to ${sum(shared)}.`,
        hints: [
          "How many lists are there, and which names stand for each?",
          "A change made through c never reaches a.",
        ],
      });
    },
  }),
  slow({
    id: "py.aliasing.write",
    concept: "py.aliasing",
    slot: "mu-write",
    make(rng) {
      const xs = distinct(rng, rng.int(4, 6), 1, 30);
      const v = rng.int(31, 60);
      const spec = rng.pick([
        {
          name: "with_item",
          params: "xs, i, value",
          ask: "returns a new list like `xs` but with the item at index `i` replaced by `value`, so `with_item([1, 2, 3], 0, 9)` is `[9, 2, 3]`",
          call: `with_item(nums, 1, ${v})`,
          value: [xs[0], v, ...xs.slice(2)],
          tests: `expect_equal(with_item([1, 2, 3], 0, 9), [9, 2, 3])\n    expect_equal(with_item([4, 5], 1, 0), [4, 0])`,
          leave: "with_item(ys, 1, 0)",
          body: "out = xs.copy()\n    out[i] = value\n    return out",
        },
        {
          name: "inserted",
          params: "xs, i, value",
          ask: "returns a new list like `xs` but with `value` put in at index `i`, so `inserted([1, 2, 3], 1, 9)` is `[1, 9, 2, 3]`",
          call: `inserted(nums, 2, ${v})`,
          value: [...xs.slice(0, 2), v, ...xs.slice(2)],
          tests: `expect_equal(inserted([1, 2, 3], 1, 9), [1, 9, 2, 3])\n    expect_equal(inserted([], 0, 4), [4])`,
          leave: "inserted(ys, 0, 0)",
          body: "out = list(xs)\n    out.insert(i, value)\n    return out",
        },
        {
          name: "without_last",
          params: "xs",
          ask: "returns a new list of every item of `xs` but the last, so `without_last([1, 2, 3])` is `[1, 2]`",
          call: "without_last(nums)",
          value: xs.slice(0, -1),
          tests: `expect_equal(without_last([1, 2, 3]), [1, 2])\n    expect_equal(without_last([8]), [])`,
          leave: "without_last(ys)",
          body: "out = xs[:]\n    out.pop()\n    return out",
        },
      ]);
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. It must leave \`xs\` itself unchanged. Then set \`nums = ${listText(xs)}\` and print \`${spec.call}\` and \`nums\` on one line.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `def ${spec.name}(${spec.params}):\n    return xs\n`,
          tests: `def test_examples():\n    ${spec.tests}\n\n\ndef test_leaves_the_argument_alone():\n    ys = [5, 6, 7]\n    ${spec.leave}\n    expect_equal(ys, [5, 6, 7])\n\n\ndef test_program():\n    expect_equal(output(), "${listText(spec.value)} ${listText(xs)}\\n")\n`,
        },
        `def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nnums = ${listText(xs)}\nprint(${spec.call}, nums)\n`,
        [
          "Changing xs inside the function would change the caller's list too.",
          "Make a copy first, then change the copy and return it.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
