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
];

export const generators = generated([...templates, ...reading]);
