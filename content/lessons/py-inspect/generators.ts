import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, nth, number, output, quick, short } from "@/content/make";
import { stateAt, timesReached } from "@/content/trace";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";
import { strRepr } from "@/lib/viz/python";
import { reading } from "./reading";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

/** Values a probe might meet, each with how print, repr and type show it. */
type Shown = { code: string; print: string; repr: string; type: string; hint?: string };
const VALUES: ((rng: Rng) => Shown)[] = [
  (rng) => {
    const s = String(rng.int(2, 99));
    return { code: `"${s}"`, print: s, repr: strRepr(s), type: "str" };
  },
  (rng) => {
    const n = rng.int(2, 99);
    return {
      code: String(n),
      print: String(n),
      repr: String(n),
      type: "int",
      hint: "Are there quotes round the digits?",
    };
  },
  (rng) => {
    const w = rng.pick(["yes", "no", "cat", "red"]);
    const s = `${w} `;
    return { code: `"${s}"`, print: s, repr: strRepr(s), type: "str" };
  },
  (rng) => {
    const parts = [rng.int(1, 9), rng.int(10, 30)].map(String);
    return {
      code: `"${parts.join(" ")}".split()`,
      print: listText(parts),
      repr: listText(parts),
      type: "list",
      hint: "What does split give back?",
    };
  },
  () => ({ code: "None", print: "None", repr: "None", type: "NoneType", hint: "What is the type of None?" }),
  (rng) => {
    const n = rng.int(2, 9);
    return { code: `${n * 2} / 2`, print: `${n}.0`, repr: `${n}.0`, type: "float", hint: "What does / always give?" };
  },
];

/** Text values, where print and repr differ; none ends in a space, which output never shows. */
const TEXTS: ((rng: Rng) => Shown)[] = [
  VALUES[0],
  (rng) => {
    const s = `${rng.int(1, 9)}.${rng.int(1, 9)}`;
    return { code: `"${s}"`, print: s, repr: strRepr(s), type: "str" };
  },
  (rng) => {
    const s = rng.pick(["it's", "don't", "o'clock"]);
    return { code: `"${s}"`, print: s, repr: strRepr(s), type: "str" };
  },
];

/** The middles a halving loop checks over indexes 0 to n − 1 when the first bad one is `first`. */
function middles(n: number, first: number): number[] {
  let lo = 0;
  let hi = n - 1;
  const seen: number[] = [];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    seen.push(mid);
    if (mid >= first) hi = mid;
    else lo = mid + 1;
  }
  return seen;
}

/** The list left by removing one item at a time while `fails` still holds. */
function shrinkFromEnd(xs: number[], fails: (ys: number[]) => boolean): number[] {
  for (let i = xs.length - 1; i >= 0; i -= 1) {
    const smaller = [...xs.slice(0, i), ...xs.slice(i + 1)];
    if (fails(smaller)) xs = smaller;
  }
  return xs;
}

const templates: Generator[] = [
  // Probes.
  quick({
    id: "py.print-debugging.repr",
    concept: "py.print-debugging",
    slot: "pd-repr",
    seconds: 35,
    make(rng) {
      const v = rng.pick(TEXTS)(rng);
      const name = rng.pick(["x", "value", "item", "got"]);
      const right = `${v.print}\n${v.repr}`;
      const item = output(lines([`${name} = ${v.code}`, `print(${name})`, `print(repr(${name}))`]), right, {
        explanation: `A plain print shows the text as it is, with nothing to mark where it starts or ends; repr writes it as a program would, in quotes: ${v.repr}.`,
        hints: [`What type is ${name}?`, "repr writes a value as it would appear in a program."],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${v.print}\n${v.print}`,
          `${v.repr}\n${v.repr}`,
          `${v.repr}\n${v.print}`,
          `${v.print}\n"${v.print}"`,
        ]),
      };
    },
  }),
  quick({
    id: "py.print-debugging.type",
    concept: "py.print-debugging",
    slot: "pd-repr",
    seconds: 35,
    make(rng) {
      const v = rng.pick(VALUES)(rng);
      const name = rng.pick(["x", "result", "best", "count"]);
      const right = `<class '${v.type}'>`;
      const item = output(lines([`${name} = ${v.code}`, `print(type(${name}))`]), right, {
        explanation: `${name} holds ${v.repr}, a value of type ${v.type}, and type shows it as ${right}.`,
        hints: [
          v.hint ?? "Text in quotes is a str, whatever it holds.",
          "What kind of value does the right-hand side make?",
        ],
      });
      const others = ["str", "int", "float", "list", "NoneType"].filter((t) => t !== v.type);
      return { ...item, wrong: mistakes(right, [...rng.shuffle(others).map((t) => `<class '${t}'>`), v.type]) };
    },
  }),
  quick({
    id: "py.print-debugging.equals",
    concept: "py.print-debugging",
    slot: "pd-repr",
    seconds: 40,
    make(rng) {
      const a = rng.pick([...TEXTS, VALUES[1]])(rng);
      const b = rng.pick([...TEXTS, VALUES[1]])(rng);
      const [p, q] = rng.pick([
        ["total", "name"],
        ["count", "word"],
        ["low", "high"],
      ]);
      const right = `${p}=${a.repr} ${q}=${b.repr}`;
      const item = output(lines([`${p} = ${a.code}`, `${q} = ${b.code}`, `print(f"{${p}=} {${q}=}")`]), right, {
        explanation: `An = after a name in braces prints the name, an equals sign and the value's repr, with no spaces: ${right}.`,
        hints: ["What does = after a name in braces add?", "Is the value shown as print or as repr shows it?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          `${p}=${a.print} ${q}=${b.print}`,
          `${a.repr} ${b.repr}`,
          `${p} = ${a.repr} ${q} = ${b.repr}`,
          `{${p}=} {${q}=}`,
        ]),
      };
    },
  }),
  short({
    id: "py.print-debugging.probe",
    concept: "py.print-debugging",
    slot: "pd-probe",
    seconds: 75,
    make(rng) {
      const xs = distinct(rng, 5, 1, 9);
      const k = rng.int(2, 5);
      const name = rng.pick(["total", "acc", "score"]);
      const op = rng.pick([
        { code: `${name} += x * x`, step: (x: number) => x * x, say: "adds the square of its item" },
        { code: `${name} += 2 * x`, step: (x: number) => 2 * x, say: "adds twice its item" },
        { code: `${name} += x - 1`, step: (x: number) => x - 1, say: "adds one less than its item" },
      ]);
      const code = lines([
        `${name} = 0`,
        `for i, x in enumerate(${listText(xs)}):`,
        `    print(f"{i=} {${name}=}")`,
        `    ${op.code}`,
      ]);
      const value = xs.slice(0, k - 1).reduce((s, x) => s + op.step(x), 0);
      return number(
        `The probe prints the state at the top of each pass. What number does it show for \`${name}\` on its ${nth(k)} line?`,
        value,
        {
          code,
          explanation: `The ${nth(k)} line comes before pass ${k} has added anything, so it shows what ${k === 2 ? "the first pass has" : `the first ${k - 1} passes have`} added. Each pass ${op.say}: ${value}.`,
          hints: ["Which passes have run before this line is printed?", "Write down the state pass by pass."],
          run: { value: stateAt(code, 3, k, name) },
        },
      );
    },
  }),

  // assert.
  quick({
    id: "py.assertions.batch",
    concept: "py.assertions",
    slot: "ck-assert",
    seconds: 45,
    make(rng) {
      const n = rng.pick([0, 3, 4, 5]);
      const items = distinct(rng, n, 1, 20);
      const size = n === 0 ? rng.int(1, 3) : rng.pick([0, -1, n + 1, n + 2, rng.int(1, n)]);
      const messages = ["no items", "size must be positive", "size too big"];
      const right =
        n === 0 ? messages[0] : size <= 0 ? messages[1] : size > n ? messages[2] : listText(items.slice(0, size));
      const item = output(
        lines([
          "def take(items, size):",
          `    assert len(items) > 0, "${messages[0]}"`,
          `    assert size > 0, "${messages[1]}"`,
          `    assert size <= len(items), "${messages[2]}"`,
          "    return items[:size]",
          "",
          "try:",
          `    print(take(${listText(items)}, ${size}))`,
          "except AssertionError as e:",
          "    print(e)",
        ]),
        right,
        {
          explanation:
            right === messages[0]
              ? "The list is empty, so the first check fails and its message is printed."
              : right === messages[1]
                ? `A size of ${size} is not positive, so the second check fails.`
                : right === messages[2]
                  ? `A size of ${size} is more than the ${n} items, so the third check fails.`
                  : `All three checks pass, so take returns the first ${counted(size, "item")}: ${right}.`,
          hints: [
            "Try the checks in order; the first that fails stops the call.",
            "Printing a caught error shows its message.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          ...messages,
          listText(items.slice(0, Math.max(0, size))),
          "AssertionError",
          `AssertionError: ${right}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.assertions.stops",
    concept: "py.assertions",
    slot: "ck-assert",
    seconds: 45,
    make(rng) {
      const rule = rng.pick([
        { test: "x % 2 == 0", ok: (x: number) => x % 2 === 0, say: "is odd" },
        { test: "x < 50", ok: (x: number) => x < 50, say: "is too big" },
        { test: "x % 3 != 0", ok: (x: number) => x % 3 !== 0, say: "is a multiple of 3" },
      ]);
      const pool = Array.from({ length: 98 }, (_, i) => i + 2);
      const good = rng.shuffle(pool.filter(rule.ok));
      const bad = rng.shuffle(pool.filter((x) => !rule.ok(x)));
      const k = rng.int(1, 3);
      const xs = [...good.slice(0, k), bad[0], good[k]];
      const shown = [...xs.slice(0, k).map(String), `stopped: ${bad[0]} ${rule.say}`];
      const right = shown.join("\n");
      const item = output(
        lines([
          "try:",
          `    for x in ${listText(xs)}:`,
          `        assert ${rule.test}, f"{x} ${rule.say}"`,
          "        print(x)",
          "except AssertionError as e:",
          '    print("stopped:", e)',
        ]),
        right,
        {
          explanation: `The first ${k} ${k === 1 ? "number passes" : "numbers pass"} the check and ${k === 1 ? "is" : "are"} printed. ${bad[0]} fails it, so the loop stops there, and ${good[k]} is never reached.`,
          hints: ["Which number is the first to fail the check?", "Does the loop go on after the assert fails?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          xs.map(String).join("\n"),
          [...shown, String(good[k])].join("\n"),
          shown.slice(-1).join("\n"),
          [...xs.slice(0, k).map(String), String(bad[0]), `stopped: ${bad[0]} ${rule.say}`].join("\n"),
        ]),
      };
    },
  }),
  short({
    id: "py.assertions.invariant",
    concept: "py.assertions",
    slot: "ck-where",
    seconds: 75,
    make(rng) {
      const c = rng.int(2, 9);
      const n = rng.int(5, 7);
      const p = rng.int(1, n - 2);
      const xs = Array.from({ length: n }, (_, i) => (i === p ? c + rng.pick([-1, 1, 2]) : c));
      const code = lines([
        `xs = ${listText(xs)}`,
        "total = 0",
        "try:",
        "    for i in range(len(xs)):",
        `        assert total == ${c} * i, f"pass {i}"`,
        "        total += xs[i]",
        "except AssertionError as e:",
        "    print(e)",
      ]);
      return number(
        `The assert checks that \`total\` is \`${c} * i\` at the top of each pass. What number does the printed message show?`,
        p + 1,
        {
          code,
          explanation: `Every item should be ${c}. The one at index ${p} is ${xs[p]}, and the check first sees the difference at the top of the next pass, with i at ${p + 1}.`,
          hints: ["Which item is not like the others?", "Is the check before or after that item is added?"],
          run: { value: `${timesReached(code, 5)} - 1` },
        },
      );
    },
  }),
  // Halving.
  quick({
    id: "py.bisect-debugging.checks",
    concept: "py.bisect-debugging",
    slot: "nb-halve",
    seconds: 35,
    make(rng) {
      const k = rng.int(5, 14);
      const n = 2 ** (k - 1) + rng.int(1, 2 ** (k - 1));
      const what = rng.pick(["steps", "commits", "saved states", "lines of a log"]);
      const item = number(
        `Among ${n} ${what}, one goes wrong and every later one stays wrong. Checking by halving, what is the most checks needed to find the first bad one?`,
        k,
        {
          explanation: `Each check halves what is in doubt. 2^${k - 1} = ${2 ** (k - 1)} is fewer than ${n}, and 2^${k} = ${2 ** k} is at least ${n}, so ${k} checks always leave one.`,
          hints: [`How many halvings take ${n} down to 1?`, `Which power of 2 first reaches ${n}?`],
          check: `__import__('math').ceil(__import__('math').log2(${n}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(k), [String(k - 1), String(k + 1), String(Math.ceil(n / 2)), String(n)]),
      };
    },
  }),
  quick({
    id: "py.bisect-debugging.left",
    concept: "py.bisect-debugging",
    slot: "nb-halve",
    seconds: 40,
    make(rng) {
      const lo = rng.int(1, 40);
      const hi = lo + rng.int(30, 160);
      const good = rng.int(lo + 5, Math.floor((lo + hi) / 2));
      const bad = rng.int(good + 5, hi - 2);
      const value = bad - good;
      const item = number(
        `Steps ${lo} to ${hi} are in doubt. A check after step ${good} is good, and then a check after step ${bad} is bad. How many steps are still in doubt?`,
        value,
        {
          explanation: `Good after ${good} means the first bad step is ${good + 1} or later; bad after ${bad} means it is ${bad} or earlier. Steps ${good + 1} to ${bad} are left: ${bad} − ${good + 1} + 1 = ${value}.`,
          hints: ["Which steps does each check rule out?", `Count from ${good + 1} to ${bad}, both included.`],
          check: `len(range(${good + 1}, ${bad} + 1))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(value - 1), String(value + 1), String(hi - good), String(bad - lo)]),
      };
    },
  }),
  quick({
    id: "py.bisect-debugging.first",
    concept: "py.bisect-debugging",
    slot: "nb-code",
    seconds: 45,
    make(rng) {
      const n = rng.pick([16, 32, 50, 64, 100]);
      const first = rng.int(2, n - 3);
      const word = rng.pick(["bad", "broken", "failed"]);
      const right = String(first);
      const item = output(
        lines([
          `${word} = [n >= ${first} for n in range(${n})]`,
          `lo, hi = 0, ${n - 1}`,
          "while lo < hi:",
          "    mid = (lo + hi) // 2",
          `    if ${word}[mid]:`,
          "        hi = mid",
          "    else:",
          "        lo = mid + 1",
          "print(lo)",
        ]),
        right,
        {
          explanation: `The loop keeps the first True index from lo to hi, and stops when they meet. ${word} is True from index ${first} on, so it prints ${first}.`,
          hints: [`What is the first index where ${word} is True?`, "What does the loop keep true on every pass?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [String(first - 1), String(first + 1), String(n - 1), String(Math.floor((n - 1) / 2))]),
      };
    },
  }),
  short({
    id: "py.bisect-debugging.prints",
    concept: "py.bisect-debugging",
    slot: "nb-code",
    seconds: 90,
    make(rng) {
      const n = rng.pick([16, 20, 32, 40, 64]);
      const first = rng.int(1, n - 1);
      const seen = middles(n, first);
      return number("How many lines does this program print?", seen.length, {
        code: lines([
          `bad = [n >= ${first} for n in range(${n})]`,
          `lo, hi = 0, ${n - 1}`,
          "while lo < hi:",
          "    mid = (lo + hi) // 2",
          "    print(mid)",
          "    if bad[mid]:",
          "        hi = mid",
          "    else:",
          "        lo = mid + 1",
        ]),
        explanation: `It checks ${seen.join(", ")}, one printed line each, and then lo and hi meet at ${first}: ${seen.length} lines.`,
        hints: ["Trace lo and hi pass by pass.", "The loop stops when lo equals hi."],
        run: "lines",
      });
    },
  }),

  // The smallest failing case.
  quick({
    id: "py.minimal-case.halves",
    concept: "py.minimal-case",
    slot: "mc-shrink",
    seconds: 35,
    make(rng) {
      const k = rng.int(3, 7);
      const left = rng.int(3, 40);
      const n = left * 2 ** k;
      const item = number(
        `An input of ${n} records makes a program crash, and the crash needs just one of them. Each time you keep the half that still crashes. How many records are left after ${k} halvings?`,
        left,
        {
          explanation: `${k} halvings divide by 2^${k} = ${2 ** k}, and ${n} ÷ ${2 ** k} = ${left}.`,
          hints: [`What do ${k} halvings divide by?`, `Work out ${n} ÷ ${2 ** k}.`],
          check: `${n} // 2 ** ${k}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(left), [
          String(Math.round(n / (2 * k))),
          String(left + 1),
          String(n - k),
          String(left * 2),
        ]),
      };
    },
  }),
  quick({
    id: "py.minimal-case.keep-half",
    concept: "py.minimal-case",
    slot: "mc-shrink",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, rng.pick([8, 16]), 1, 60);
      const target = rng.pick(xs);
      let ys = xs;
      while (ys.length > 1) {
        const half = Math.floor(ys.length / 2);
        ys = ys.slice(0, half).includes(target) ? ys.slice(0, half) : ys.slice(half);
      }
      const right = listText(ys);
      const item = output(
        lines([
          "def fails(xs):",
          `    return ${target} in xs`,
          "",
          `xs = ${listText(xs)}`,
          "while len(xs) > 1:",
          "    half = len(xs) // 2",
          "    xs = xs[:half] if fails(xs[:half]) else xs[half:]",
          "print(xs)",
        ]),
        right,
        {
          explanation: `Each pass keeps the half that still fails, the half holding ${target}, until one item is left: the list ${right}.`,
          hints: ["Which half does each pass keep?", "The program prints a list."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [listText([xs[0]]), listText([xs.at(-1)!]), String(target), listText(xs.slice(0, 2))]),
      };
    },
  }),
  quick({
    id: "py.minimal-case.longest",
    concept: "py.minimal-case",
    slot: "mc-shrink",
    seconds: 45,
    make(rng) {
      const k = rng.int(1, 5);
      const back = rng.pick([true, false]);
      const name = rng.pick(["pick", "grab", "late"]);
      const index = back ? `-${k + 1}` : String(k);
      const value = k;
      const code = lines([`def ${name}(xs):`, `    return xs[${index}] * 2`]);
      const item = number(`What is the length of the longest list on which \`${name}\` raises an IndexError?`, value, {
        code,
        explanation: back
          ? `xs[-${k + 1}] needs at least ${k + 1} items, so every list of ${k} or fewer raises IndexError, and ${k} is the longest.`
          : `xs[${k}] needs at least ${k + 1} items, indexes 0 to ${k}, so every list of ${k} or fewer raises IndexError, and ${k} is the longest.`,
        hints: ["How many items does the index need?", "Try a list one shorter than that."],
        run: {
          value: `(lambda g: (exec(${JSON.stringify(
            `def _fails(n):\n    try:\n        ${name}(list(range(n)))\n        return False\n    except IndexError:\n        return True\n`,
          )}, g), max(n for n in range(0, 20) if g["_fails"](n)))[1])(globals())`,
        },
      });
      return { ...item, wrong: mistakes(String(value), [String(k + 1), String(k - 1), String(k + 2), "0"]) };
    },
  }),
  short({
    id: "py.minimal-case.one-at-a-time",
    concept: "py.minimal-case",
    slot: "mc-test",
    seconds: 120,
    make(rng) {
      const xs = distinct(rng, 5, 1, 9);
      const total = xs.reduce((s, x) => s + x, 0);
      const bound = rng.int(Math.max(4, Math.floor(total / 3)), total - 3);
      const right = listText(shrinkFromEnd(xs, (ys) => ys.reduce((s, y) => s + y, 0) > bound));
      return output(
        lines([
          "def fails(xs):",
          `    return sum(xs) > ${bound}`,
          "",
          `xs = ${listText(xs)}`,
          "i = len(xs) - 1",
          "while i >= 0:",
          "    smaller = xs[:i] + xs[i + 1:]",
          "    if fails(smaller):",
          "        xs = smaller",
          "    i -= 1",
          "print(xs)",
        ]),
        right,
        {
          explanation: `From the last item to the first, each item whose removal leaves a sum still over ${bound} goes, and the others stay. What is left is ${right}, which still fails.`,
          hints: ["Track xs and i after each pass.", "Removing item i does not move the items before it."],
        },
        "The loop tries taking out one item at a time, from the last to the first, keeping each removal after which the list still fails. What does this program print?",
      );
    },
  }),
];

export const generators = generated([...templates, ...reading]);
