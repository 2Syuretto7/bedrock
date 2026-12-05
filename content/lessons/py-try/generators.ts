import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listRepr } from "@/lib/viz/python";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** Texts int can read, and texts it cannot, as a learner might meet them in a file. */
const GOOD = ["3", "5", "8", "12", "20", "7", "15", "4"];
const BAD = ["five", "1.5", "4x", "", "9O", "n/a", "two", "3 4"];

/** A list of texts with some int can read and some it cannot, in a random order. */
function texts(rng: Rng): { all: string[]; good: number[]; bad: string[] } {
  const good = rng.shuffle(GOOD).slice(0, rng.int(2, 3));
  const bad = rng.shuffle(BAD).slice(0, rng.int(1, 2));
  const all = rng.shuffle([...good, ...bad]);
  return { all, good: all.filter((t) => good.includes(t)).map(Number), bad: all.filter((t) => bad.includes(t)) };
}

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

const templates: Generator[] = [
  // try and except.
  quick({
    id: "py.try-except.tally",
    concept: "py.try-except",
    slot: "te-flow",
    seconds: 50,
    make(rng) {
      const { all, good, bad } = texts(rng);
      const right = `${sum(good)} ${bad.length}`;
      const item = output(
        lines([
          `texts = ${listRepr(all)}`,
          "total = 0",
          "bad = 0",
          "for t in texts:",
          "    try:",
          "        total += int(t)",
          "    except ValueError:",
          "        bad += 1",
          "print(total, bad)",
        ]),
        right,
        {
          explanation: `int reads ${good.join(", ")}, which add up to ${sum(good)}. It raises ValueError for ${listRepr(bad).slice(1, -1)}, so bad is ${bad.length}.`,
          hints: ["Which of the texts can int read as a whole number?", "Can int read a decimal, or an empty string?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${sum(good)} ${all.length}`,
          `${sum(good)} ${good.length}`,
          `${sum(good) + 1} ${bad.length}`,
          `0 ${bad.length}`,
          `${sum(good)} ${bad.length + 1}`,
        ]),
      };
    },
  }),
  quick({
    id: "py.try-except.lookup",
    concept: "py.try-except",
    slot: "te-catch",
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["dict", "list"] as const);
      if (kind === "dict") {
        const prices: [string, number][] = rng
          .shuffle([
            ["tea", 20],
            ["coffee", 35],
            ["milk", 15],
            ["jam", 40],
          ] as [string, number][])
          .slice(0, 2);
        const asked = rng.shuffle(["tea", "coffee", "milk", "jam"]).slice(0, 3);
        const fallback = rng.pick([0, -1]);
        const printed = asked.map((a) => String(prices.find(([k]) => k === a)?.[1] ?? fallback));
        const right = printed.join("\n");
        const item = output(
          lines([
            `prices = {${prices.map(([k, v]) => `"${k}": ${v}`).join(", ")}}`,
            `for item in ${listRepr(asked)}:`,
            "    try:",
            "        print(prices[item])",
            "    except KeyError:",
            `        print(${fallback})`,
          ]),
          right,
          {
            explanation: `A key that is in prices gives its price; a missing one raises KeyError, and the except prints ${fallback} instead.`,
            hints: ["Which of the items are keys of prices?", "What does looking up a missing key raise?"],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            asked.map((a) => String(prices.find(([k]) => k === a)?.[1] ?? "None")).join("\n"),
            printed.filter((p) => p !== String(fallback)).join("\n"),
            asked.map(() => String(fallback)).join("\n"),
          ]),
        };
      }
      const xs = rng.shuffle([2, 3, 5, 7, 9, 11]).slice(0, 3);
      const indexes = rng.shuffle([0, 1, 2, 3, 4, -1, -4]).slice(0, 3);
      // At least one index out of range, and at least one in range.
      const inRange = (i: number) => i >= -3 && i <= 2;
      if (indexes.every(inRange)) indexes[0] = 4;
      if (!indexes.some(inRange)) indexes[1] = 1;
      const fallback = rng.pick([0, -1]);
      const at = (i: number) => (i >= 0 ? xs[i] : xs[xs.length + i]);
      const printed = indexes.map((i) => (inRange(i) ? String(at(i)) : String(fallback)));
      const right = printed.join("\n");
      const item = output(
        lines([
          `xs = [${xs.join(", ")}]`,
          `for i in [${indexes.join(", ")}]:`,
          "    try:",
          "        print(xs[i])",
          "    except IndexError:",
          `        print(${fallback})`,
        ]),
        right,
        {
          explanation: `xs has three items, so the indexes 0 to 2 and -1 to -3 work. Any other raises IndexError, and the except prints ${fallback}.`,
          hints: ["Which indexes does a list of three items have?", "Which index does -1 give?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          indexes.map((i) => (i >= 0 && i <= 2 ? String(xs[i]) : String(fallback))).join("\n"),
          printed.filter((p) => p !== String(fallback)).join("\n"),
          indexes.map((i) => String(xs[((i % 3) + 3) % 3])).join("\n"),
        ]),
      };
    },
  }),
  short({
    id: "py.try-except.partial",
    concept: "py.try-except",
    slot: "te-flow",
    seconds: 75,
    make(rng) {
      const { all, good } = texts(rng);
      const k = rng.int(2, 4);
      // Each text adds 1 before int is tried, and that stays done when int fails.
      const steps = all.length + sum(good.map((g) => g * k));
      return number("What number does `n` hold after this runs?", steps, {
        code: lines([
          "n = 0",
          `for t in ${listRepr(all)}:`,
          "    try:",
          "        n += 1",
          `        n += int(t) * ${k}`,
          "    except ValueError:",
          "        pass",
        ]),
        explanation: `n += 1 runs for every text, ${all.length} times, before int is tried, and stays done when int fails. The texts int reads add ${good.map((g) => `${g} × ${k}`).join(" + ")}. So n is ${all.length} + ${sum(good) * k} = ${steps}.`,
        hints: ["Which line runs for every text, even the bad ones?", "Does an error undo the lines before it?"],
        run: { value: "n" },
      });
    },
  }),

  // Several excepts, as, else and finally.
  quick({
    id: "py.else-finally.paths",
    concept: "py.else-finally",
    slot: "te-else",
    seconds: 50,
    make(rng) {
      const text = rng.pick(["0", "x", "4", "5", "abc", "2", "8", "3", "-4", "ten", "1.5", "6"]);
      const top = rng.pick([20, 24, 36, 60, 100]);
      const n = Number(text);
      // int reads only whole numbers: "1.5" raises ValueError as "abc" does.
      const kind = !/^-?\d+$/.test(text) ? "value" : n === 0 ? "zero" : "ok";
      const out =
        kind === "value"
          ? ["not a number", "done"]
          : kind === "zero"
            ? ["zero", "done"]
            : [String(Math.floor(top / n)), "worked", "done"];
      const right = out.join("\n");
      const item = output(
        lines([
          `text = "${text}"`,
          "try:",
          `    print(${top} // int(text))`,
          "except ValueError:",
          '    print("not a number")',
          "except ZeroDivisionError:",
          '    print("zero")',
          "else:",
          '    print("worked")',
          "finally:",
          '    print("done")',
        ]),
        right,
        {
          explanation:
            kind === "ok"
              ? `int reads ${text} and the division works, so no except runs; else runs because nothing went wrong, then finally.`
              : kind === "zero"
                ? "int reads 0, and dividing by it raises ZeroDivisionError, caught by the second except. else is skipped after an error; finally runs anyway."
                : `int cannot read "${text}", so it raises ValueError, caught by the first except. else is skipped after an error; finally runs anyway.`,
          hints: ["Does the try block raise an error, and which?", "When does else run, and when does finally?"],
        },
      );
      const others = [
        ["not a number", "done"],
        ["zero", "done"],
        kind === "ok" ? [out[0], "done"] : ["worked", "done"],
        [...out.slice(0, -1)],
        kind === "ok" ? [out[0], "worked"] : [out[0], "worked", "done"],
      ].map((o) => o.join("\n"));
      return { ...item, wrong: mistakes(right, others) };
    },
  }),
  quick({
    id: "py.else-finally.order",
    concept: "py.else-finally",
    slot: "te-order",
    seconds: 45,
    make(rng) {
      const raise = rng.pick([
        { code: 'int("x")', error: "ValueError" },
        { code: "10 // 0", error: "ZeroDivisionError" },
        { code: "[1, 2][5]", error: "IndexError" },
      ]);
      const named = rng.shuffle(["ValueError", "ZeroDivisionError", "IndexError"]).slice(0, 2);
      const general = rng.pick([true, false]);
      // Exception catches all three, so where it sits decides which except runs.
      const excepts = general ? rng.shuffle([...named, "Exception"]) : named;
      const caughtBy = excepts.find((e) => e === raise.error || e === "Exception");
      // Every error here is caught, so the program prints the name of the except that runs.
      if (!caughtBy) excepts.push(raise.error);
      const runs = caughtBy ?? raise.error;
      const item = output(
        lines(["try:", `    ${raise.code}`, ...excepts.flatMap((e) => [`except ${e}:`, `    print("${e}")`])]),
        runs,
        {
          explanation: `${raise.code} raises ${raise.error}. Python checks the excepts in order and runs only the first that catches it: ${runs === "Exception" ? "except Exception catches every one of these errors" : `except ${runs}`}.`,
          hints: [
            `Which error does ${raise.code} raise?`,
            "Python runs the first except that catches it, and only that one.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(runs, [
          ...excepts.filter((e) => e !== runs),
          raise.error,
          "Exception",
          "ValueError",
          "ZeroDivisionError",
          "IndexError",
        ]),
      };
    },
  }),
  short({
    id: "py.else-finally.counts",
    concept: "py.else-finally",
    slot: "te-order",
    seconds: 75,
    make(rng) {
      const { all, good, bad } = texts(rng);
      return number("What number does `good * 10 + seen` hold after this runs?", good.length * 10 + all.length, {
        code: lines([
          "good = 0",
          "seen = 0",
          `for t in ${listRepr(all)}:`,
          "    try:",
          "        int(t)",
          "    except ValueError:",
          "        pass",
          "    else:",
          "        good += 1",
          "    finally:",
          "        seen += 1",
        ]),
        explanation: `else runs for the ${good.length} texts int can read, and finally for all ${all.length}, the ${bad.length} it cannot read included. So good * 10 + seen is ${good.length * 10} + ${all.length} = ${good.length * 10 + all.length}.`,
        hints: ["For which texts does else run?", "Does finally run after an error?"],
        run: { value: "good * 10 + seen" },
      });
    },
  }),
];

export const generators = generated(templates);
