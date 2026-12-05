import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { stateAt, timesReached } from "@/content/trace";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";
/** Items in a sentence: "4", "4 and 7", "4, 7 and 2". */
const joinAnd = (xs: number[]) =>
  xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

const templates: Generator[] = [
  // The state at a line.
  quick({
    id: "py.program-state.total",
    concept: "py.program-state",
    slot: "ps-line",
    seconds: 40,
    make(rng) {
      const xs = distinct(rng, rng.int(4, 5), 1, 15);
      const k = rng.int(2, xs.length);
      const name = rng.pick(["total", "acc", "running"]);
      const code = lines([`${name} = 0`, `for x in [${xs.join(", ")}]:`, `    ${name} += x`, `print(${name})`]);
      const value = sum(xs.slice(0, k - 1));
      const item = number(
        `When Python reaches the line \`${name} += x\` for the ${ORDINALS[k - 1]} time, before running it, what does \`${name}\` hold?`,
        value,
        {
          code,
          explanation: `${k === 2 ? "The first pass adds" : `The first ${k - 1} passes add`} ${joinAnd(xs.slice(0, k - 1))}, so ${name} is ${value}. The ${xs[k - 1]} of this pass is not added yet, as the line has not run.`,
          hints: [
            `Which numbers have been added before the ${ORDINALS[k - 1]} pass?`,
            "The state is taken before the line runs.",
          ],
          run: { value: stateAt(code, 3, k, name) },
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(sum(xs.slice(0, k))),
          String(xs[k - 1]),
          String(sum(xs)),
          String(sum(xs.slice(0, Math.max(0, k - 2)))),
        ]),
      };
    },
  }),
  quick({
    id: "py.program-state.reached",
    concept: "py.program-state",
    slot: "ps-line",
    seconds: 40,
    make(rng) {
      if (rng.pick([true, false])) {
        const n = rng.int(3, 6);
        const items = rng.shuffle(["red", "green", "blue", "gold", "grey", "pink", "teal"]).slice(0, n);
        const code = lines([
          "letters = 0",
          `for colour in [${items.map((c) => `"${c}"`).join(", ")}]:`,
          "    letters += len(colour)",
          "print(letters)",
        ]);
        const item = number("How many times does Python reach the line that starts `for colour in`?", n + 1, {
          code,
          explanation: `The list has ${n} items, so the body runs ${n} times. Python reaches the for line before each pass and once more after the last, to find the list used up: ${n + 1} times.`,
          hints: ["How many passes does the loop make?", "Does Python come back to the for line after the last pass?"],
          run: { value: timesReached(code, 2) },
        });
        return { ...item, wrong: mistakes(String(n + 1), [String(n), String(n + 2), "1"]) };
      }
      const step = rng.int(2, 5);
      const start = rng.int(7, 30);
      const passes = Math.ceil(start / step);
      const code = lines([`n = ${start}`, "while n > 0:", `    n -= ${step}`, "print(n)"]);
      const item = number("How many times does Python reach the line `while n > 0:`?", passes + 1, {
        code,
        explanation: `n starts at ${start} and drops by ${step} a pass, so it is above 0 for ${passes} checks and the loop makes ${passes} passes. The condition is checked once more, and found False, so the line is reached ${passes + 1} times.`,
        hints: ["How many passes until n is 0 or less?", "The last check is the one that is False."],
        run: { value: timesReached(code, 2) },
      });
      return { ...item, wrong: mistakes(String(passes + 1), [String(passes), String(passes + 2), String(start)]) };
    },
  }),
  quick({
    id: "py.program-state.call",
    concept: "py.program-state",
    slot: "ps-calls",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, rng.int(3, 4), 1, 9);
      const m = rng.int(2, 5);
      const c = rng.int(1, 9);
      const k = rng.int(2, xs.length);
      const fn = rng.pick(["score", "price", "weight"]);
      const code = lines([
        `def ${fn}(x):`,
        `    y = x * ${m} + ${c}`,
        "    return y",
        "",
        "total = 0",
        `for x in [${xs.join(", ")}]:`,
        `    total += ${fn}(x)`,
        "print(total)",
      ]);
      const ys = xs.map((x) => x * m + c);
      if (rng.pick([true, false])) {
        const value = ys[k - 1];
        const item = number(
          `When Python reaches the line \`return y\` for the ${ORDINALS[k - 1]} time, what does \`y\` hold?`,
          value,
          {
            code,
            explanation: `The ${ORDINALS[k - 1]} call is ${fn}(${xs[k - 1]}), whose own y is ${xs[k - 1]} × ${m} + ${c} = ${value}.`,
            hints: [`Which value of x does the ${ORDINALS[k - 1]} call get?`, "Each call has its own y."],
            run: { value: stateAt(code, 3, k, "y") },
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [
            String(sum(ys.slice(0, k))),
            String(ys[k - 2]),
            String(xs[k - 1] * m),
            String(sum(ys.slice(0, k - 1))),
          ]),
        };
      }
      const value = sum(ys.slice(0, k - 1));
      const item = number(
        `When Python reaches the line \`y = x * ${m} + ${c}\` for the ${ORDINALS[k - 1]} time, what does the program's \`total\` hold at that moment?`,
        value,
        {
          code,
          explanation: `${k === 2 ? "The first call has" : `The first ${k - 1} calls have`} returned ${joinAnd(ys.slice(0, k - 1))}, so total is ${value}. The ${ORDINALS[k - 1]} call has not returned yet, so its value is not added.`,
          hints: [
            `Which calls have returned by the ${ORDINALS[k - 1]} one?`,
            "The line that adds to total is waiting for this call.",
          ],
          run: { value: stateAt(code, 2, k, "total") },
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(sum(ys.slice(0, k))), String(ys[k - 1]), String(sum(ys))]),
      };
    },
  }),
  short({
    id: "py.program-state.counts",
    concept: "py.program-state",
    slot: "ps-line",
    seconds: 75,
    make(rng) {
      const word = rng.pick(["banana", "cocoa", "papaya", "abracadabra", "bandana", "cascade", "panorama"]);
      const letter = rng.pick([...new Set(word)].filter((ch) => word.split(ch).length > 2));
      const k = rng.int(3, word.length);
      const code = lines([
        "counts = {}",
        `for ch in "${word}":`,
        "    counts[ch] = counts.get(ch, 0) + 1",
        "print(counts)",
      ]);
      const value = [...word.slice(0, k - 1)].filter((ch) => ch === letter).length;
      return number(
        `When Python reaches the line \`counts[ch] = counts.get(ch, 0) + 1\` for the ${ORDINALS[k - 1] ?? `${k}th`} time, what is \`counts.get("${letter}", 0)\`?`,
        value,
        {
          code,
          explanation: `Before the ${ORDINALS[k - 1] ?? `${k}th`} arrival the loop has counted the letters of "${word.slice(0, k - 1)}", which has ${value} "${letter}"${value === 1 ? "" : "s"}.`,
          hints: [
            `Which letters of "${word}" have been counted before this arrival?`,
            "The line about to run has not counted its own letter yet.",
          ],
          run: { value: `(${stateAt(code, 3, k, "counts")}).get("${letter}", 0)` },
        },
      );
    },
  }),

  // Loop invariants.
  quick({
    id: "py.invariants.prefix",
    concept: "py.invariants",
    slot: "iv-keep",
    seconds: 40,
    make(rng) {
      const xs = distinct(rng, 5, 1, 12);
      const i = rng.int(1, 4);
      const code = lines([
        `xs = [${xs.join(", ")}]`,
        "total = 0",
        "for i in range(len(xs)):",
        "    total += xs[i]",
        "print(total)",
      ]);
      const value = sum(xs.slice(0, i));
      const item = number(
        `At the start of every pass, \`total\` is the sum of \`xs[:i]\`. What does \`total\` hold when Python reaches the line \`total += xs[i]\` with \`i\` equal to ${i}?`,
        value,
        {
          code,
          explanation: `xs[:${i}] is [${xs.slice(0, i).join(", ")}], so the invariant says total is ${value}. xs[${i}], the ${xs[i]}, is not added yet.`,
          hints: [`What is xs[:${i}]?`, "The invariant tells you total without tracing."],
          run: { value: stateAt(code, 4, i + 1, "total") },
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(sum(xs.slice(0, i + 1))), String(xs[i]), String(sum(xs))]),
      };
    },
  }),
  quick({
    id: "py.invariants.power",
    concept: "py.invariants",
    slot: "iv-keep",
    seconds: 40,
    make(rng) {
      const b = rng.int(2, 5);
      const stop = rng.int(4, 6);
      const k = rng.int(2, stop);
      const code = lines([
        "result = 1",
        "k = 0",
        `while k < ${stop}:`,
        `    result = result * ${b}`,
        "    k += 1",
        "print(result)",
      ]);
      const value = b ** k;
      const item = number(
        `Each time Python reaches the line \`while k < ${stop}:\`, \`result\` equals \`${b} ** k\`. What does \`result\` hold when Python reaches that line with \`k\` equal to ${k}?`,
        value,
        {
          code,
          explanation: `The invariant says result is ${b} ** ${k}, which is ${value}.`,
          hints: ["Use the invariant rather than tracing.", `What is ${b} to the power ${k}?`],
          run: { value: stateAt(code, 3, k + 1, "result") },
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(b ** (k + 1)), String(b ** (k - 1)), String(b * k)]),
      };
    },
  }),
  quick({
    id: "py.invariants.count",
    concept: "py.invariants",
    slot: "iv-keep",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, 6, 1, 20);
      const t = rng.int(6, 14);
      const i = rng.int(2, 5);
      const code = lines([
        `xs = [${xs.join(", ")}]`,
        "count = 0",
        "for i in range(len(xs)):",
        `    if xs[i] > ${t}:`,
        "        count += 1",
        "print(count)",
      ]);
      const value = xs.slice(0, i).filter((x) => x > t).length;
      const item = number(
        `At the start of every pass, \`count\` is how many items of \`xs[:i]\` are more than ${t}. What does \`count\` hold when Python reaches the line \`if xs[i] > ${t}:\` with \`i\` equal to ${i}?`,
        value,
        {
          code,
          explanation: `xs[:${i}] is [${xs.slice(0, i).join(", ")}], of which ${value} ${value === 1 ? "is" : "are"} more than ${t}.`,
          hints: [`What is xs[:${i}]?`, `How many of those are more than ${t}?`],
          run: { value: stateAt(code, 4, i + 1, "count") },
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(xs.slice(0, i + 1).filter((x) => x > t).length),
          String(xs.filter((x) => x > t).length),
          String(i),
          String(value + 1),
        ]),
      };
    },
  }),
  short({
    id: "py.invariants.triangle",
    concept: "py.invariants",
    slot: "iv-end",
    seconds: 75,
    make(rng) {
      const n = rng.int(10, 40);
      const value = (n * (n + 1)) / 2;
      return number(
        `Each time Python reaches the line \`while k < ${n}:\`, \`total\` equals \`k * (k + 1) // 2\`. What number does \`total\` hold when the loop stops?`,
        value,
        {
          code: lines(["total = 0", "k = 0", `while k < ${n}:`, "    k += 1", "    total += k", "print(total)"]),
          explanation: `The loop stops when k first reaches ${n}, and the invariant still holds then, so total is ${n} × ${n + 1} ÷ 2 = ${value}.`,
          hints: ["What is k when the loop stops?", "The invariant holds when the loop stops too."],
          run: { value: "total" },
        },
      );
    },
  }),
];

export const generators = generated(templates);
