import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const bool = (b: boolean) => (b ? "True" : "False");

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

/** What a for loop that removes some items from the list it walks leaves, as Python runs it. */
function removeWhileLooping(xs: number[], drop: (x: number) => boolean): number[] {
  const list = [...xs];
  for (let i = 0; i < list.length; i++) {
    const x = list[i];
    if (drop(x)) list.splice(list.indexOf(x), 1);
  }
  return list;
}

const templates: Generator[] = [
  // Wrong answers with no error.
  quick({
    id: "py.silent-bugs.text",
    concept: "py.silent-bugs",
    slot: "sb-spot",
    seconds: 35,
    make(rng) {
      const a = rng.int(10, 99);
      const b = rng.int(2, 9);
      const k = rng.int(2, 3);
      const [p, q] = rng.pick([
        ["x", "y"],
        ["first", "second"],
        ["left", "right"],
      ]);
      const sa = String(a);
      const sb = String(b);
      const right = `${sa + sb} ${sa.repeat(k)} ${bool(sa < sb)}`;
      const item = output(
        lines([`${p} = "${a}"`, `${q} = "${b}"`, `print(${p} + ${q}, ${p} * ${k}, ${p} < ${q})`]),
        right,
        {
          explanation: `Both are text. + joins them, ${sa + sb}; * ${k} repeats ${p}, ${sa.repeat(k)}; and < compares character by character. ${
            sa[0] === sb
              ? `The first characters are both "${sb}", and "${sb}" is shorter, so it comes first: ${p} < ${q} is False.`
              : `The first characters, "${sa[0]}" and "${sb}", differ, so they decide: ${bool(sa < sb)}.`
          }`,
          hints: [`Are ${p} and ${q} numbers or text?`, "What do +, * and < do to text?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${a + b} ${a * k} ${bool(a < b)}`,
          `${sa + sb} ${a * k} ${bool(sa < sb)}`,
          `${a + b} ${sa.repeat(k)} ${bool(sa < sb)}`,
          `${sa + sb} ${sa.repeat(k)} ${bool(a < b)}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.silent-bugs.replaced",
    concept: "py.silent-bugs",
    slot: "sb-spot",
    seconds: 40,
    make(rng) {
      const xs = distinct(rng, rng.int(3, 5), 1, 20);
      const m = rng.pick([1, 1, 2, 3, 10]);
      const name = rng.pick(["total", "acc", "running"]);
      const step = m === 1 ? "x" : `x * ${m}`;
      const code = lines([`${name} = 0`, `for x in ${listText(xs)}:`, `    ${name} = ${step}`, `print(${name})`]);
      const sum = xs.reduce((s, x) => s + x, 0);
      const last = xs[xs.length - 1];
      const right = String(last * m);
      const item = output(code, right, {
        explanation: `${name} = ${step} replaces ${name} on every pass instead of adding to it, so only the last pass counts: ${last}${m === 1 ? "" : ` × ${m}`} = ${last * m}. With += it would print ${sum * m}.`,
        hints: [`Does the loop add to ${name}, or replace it?`, "Which pass is the last to set it?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [String(sum * m), String(xs[0] * m), String(sum), String(last), "0"]),
      };
    },
  }),
  quick({
    id: "py.silent-bugs.sorted",
    concept: "py.silent-bugs",
    slot: "sb-spot",
    seconds: 40,
    make(rng) {
      const nums = rng.shuffle([rng.int(2, 9), rng.int(10, 19), rng.int(20, 99), rng.int(100, 300)]);
      const texts = nums.map(String);
      const right = listText([...texts].sort());
      const item = output(lines([`print(sorted(${listText(texts)}))`]), right, {
        explanation: `The items are text, so they sort character by character, as in a dictionary, not by size: ${right}.`,
        hints: ["Are the items numbers or text?", "Compare the first characters first."],
      });
      const bySize = [...nums].sort((x, y) => x - y);
      return {
        ...item,
        wrong: mistakes(right, [
          listText(bySize.map(String)),
          listText(bySize),
          listText([...texts].sort().reverse()),
          listText(texts),
        ]),
      };
    },
  }),
  quick({
    id: "py.silent-bugs.early-return",
    concept: "py.silent-bugs",
    slot: "sb-spot",
    seconds: 45,
    make(rng) {
      const t = rng.int(10, 50);
      const xs = distinct(rng, 4, 1, 90);
      const name = rng.pick(["any_over", "has_big", "passes"]);
      const right = bool(xs[0] > t);
      const meant = bool(xs.some((x) => x > t));
      const item = output(
        lines([
          `def ${name}(xs):`,
          "    for x in xs:",
          `        if x > ${t}:`,
          "            return True",
          "        return False",
          "",
          `print(${name}(${listText(xs)}))`,
        ]),
        right,
        {
          explanation: `return False is inside the loop, so the first item decides: ${xs[0]} > ${t} is ${right}, and the function returns that before looking at the rest.${meant !== right ? ` The answer meant was ${meant}.` : ""}`,
          hints: ["How far does the loop get?", "Which return is inside the loop?"],
        },
      );
      return { ...item, wrong: mistakes(right, [bool(xs[0] <= t), "None", `${right}\n${bool(xs[0] <= t)}`]) };
    },
  }),
  short({
    id: "py.silent-bugs.no-effect",
    concept: "py.silent-bugs",
    slot: "sb-fix",
    seconds: 75,
    make(rng) {
      const prices = distinct(rng, rng.int(2, 4), 5, 60);
      const off = rng.int(2, 9);
      const op = rng.pick([
        { line: `total - ${off}`, meant: "total -= " + off },
        { line: `total * 0.9`, meant: "total *= 0.9" },
        { line: `round(total / 2)`, meant: "total = round(total / 2)" },
      ]);
      const value = prices.reduce((s, p) => s + p, 0);
      return number("What number does this program print?", value, {
        code: lines([
          "def total_price(prices):",
          "    total = 0",
          "    for p in prices:",
          "        total += p",
          `    ${op.line}`,
          "    return total",
          "",
          `result = total_price(${listText(prices)})`,
          "print(result)",
        ]),
        explanation: `${op.line} works out a value and throws it away, as nothing stores it, so total is still ${value}. ${op.meant} was meant.`,
        hints: [`Does the line ${op.line} change total?`, "Which line would store the result?"],
        run: { value: "result" },
      });
    },
  }),

  // Shared state.
  quick({
    id: "py.shared-state.default",
    concept: "py.shared-state",
    slot: "ss-default",
    seconds: 45,
    make(rng) {
      const words = rng.shuffle(["red", "tea", "sun", "map", "owl", "ink"]).slice(0, 3);
      const own = rng.int(0, 2);
      const shared: string[] = [];
      const printed: string[] = [];
      words.forEach((w, i) => {
        if (i === own) printed.push(listText([w]));
        else {
          shared.push(w);
          printed.push(listText([...shared]));
        }
      });
      const right = printed.join("\n");
      const item = output(
        lines([
          "def add(item, items=[]):",
          "    items.append(item)",
          "    return items",
          "",
          ...words.map((w, i) => (i === own ? `print(add("${w}", []))` : `print(add("${w}"))`)),
        ]),
        right,
        {
          explanation: `The default list is made once, when def runs, and every call without a list appends to it. The call that passes [] gets a list of its own.`,
          hints: ["When is the default list made?", "Which calls share it?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          words.map((w) => listText([w])).join("\n"),
          words.map((_, i) => listText(words.slice(0, i + 1))).join("\n"),
          printed.map(() => listText(shared)).join("\n"),
          words.map((w, i) => (i === own ? listText([w]) : listText(words.slice(0, i + 1)))).join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.shared-state.alias",
    concept: "py.shared-state",
    slot: "ss-alias",
    seconds: 35,
    make(rng) {
      const xs = distinct(rng, 3, 1, 9);
      const extra = rng.int(10, 20);
      const how = rng.pick(["b = a", "b = a[:]", "b = list(a)", "b = a"]);
      const copied = how !== "b = a";
      const right = `${listText(copied ? xs : [...xs, extra])} ${xs.length + 1}`;
      const item = output(lines([`a = ${listText(xs)}`, how, `b.append(${extra})`, "print(a, len(b))"]), right, {
        explanation: copied
          ? `${how} makes a new list, so appending to b leaves a as it was; b has ${xs.length + 1} items.`
          : `b = a gives the one list a second name, so appending through b changes the list a names too.`,
        hints: ["How many lists are there?", `What does ${how} make?`],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${listText(copied ? [...xs, extra] : xs)} ${xs.length + 1}`,
          `${listText(xs)} ${xs.length}`,
          `${listText([...xs, extra])} ${xs.length}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.shared-state.remove",
    concept: "py.shared-state",
    slot: "ss-default",
    seconds: 50,
    make(rng) {
      const rule = rng.pick([
        { test: "n % 2 == 0", drop: (x: number) => x % 2 === 0, say: "even number" },
        { test: "n < 10", drop: (x: number) => x < 10, say: "number under 10" },
        { test: "n % 3 == 0", drop: (x: number) => x % 3 === 0, say: "multiple of 3" },
      ]);
      const pool = Array.from({ length: 30 }, (_, i) => i + 1);
      const yes = rng.shuffle(pool.filter(rule.drop));
      const no = rng.shuffle(pool.filter((x) => !rule.drop(x)));
      // Two to drop side by side, so the loop steps over the second.
      const xs = rng.pick([
        [yes[0], yes[1], no[0], no[1], yes[2]],
        [no[0], yes[0], yes[1], no[1]],
        [yes[0], yes[1], yes[2], no[0]],
      ]);
      const left = removeWhileLooping(xs, rule.drop);
      const right = listText(left);
      const item = output(
        lines([
          `nums = ${listText(xs)}`,
          "for n in nums:",
          `    if ${rule.test}:`,
          "        nums.remove(n)",
          "print(nums)",
        ]),
        right,
        {
          explanation: `Removing an item moves every later item one place left, and the loop goes on to the next position, so it steps over the item that slid into the gap. What is left is ${right}, not the list with every ${rule.say} gone.`,
          hints: ["What happens to the later items when one is removed?", "Track the position the loop is at."],
        },
        `The loop is meant to remove every ${rule.say}. What does this program print?`,
      );
      return {
        ...item,
        wrong: mistakes(right, [
          listText(xs.filter((x) => !rule.drop(x))),
          listText(xs),
          listText(xs.filter(rule.drop)),
        ]),
      };
    },
  }),
  short({
    id: "py.shared-state.grid",
    concept: "py.shared-state",
    slot: "ss-alias",
    seconds: 90,
    make(rng) {
      const rows = rng.int(2, 3);
      const cols = rng.int(2, 4);
      const i = rng.int(0, rows - 1);
      const j = rng.int(0, cols - 1);
      const v = rng.int(1, 9);
      const row = Array.from({ length: cols }, (_, k) => (k === j ? v : 0));
      const right = `[${Array.from({ length: rows }, () => listText(row)).join(", ")}]`;
      return output(lines([`grid = [[0] * ${cols}] * ${rows}`, `grid[${i}][${j}] = ${v}`, "print(grid)"]), right, {
        explanation: `[[0] * ${cols}] * ${rows} repeats one inner list ${rows} times, so every row is the same list, and the change through grid[${i}] shows in every row.`,
        hints: [`How many inner lists does * ${rows} make?`, "Is each row a copy or the same list?"],
      });
    },
  }),
];

export const generators = generated(templates);
