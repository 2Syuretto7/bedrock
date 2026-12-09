import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from lo to hi, in a random order. */
function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return rng.shuffle(pool).slice(0, n);
}

const templates: Generator[] = [
  // raise.
  quick({
    id: "py.raise.guard",
    concept: "py.raise",
    slot: "ra-raise",
    seconds: 50,
    make(rng) {
      const lo = rng.int(0, 3);
      const hi = rng.int(8, 12);
      const k = rng.int(2, 5);
      // Some values pass the checks and some do not.
      const xs = [...distinct(rng, 2, lo, hi), rng.pick([lo - 1, lo - 2]), rng.pick([hi + 1, hi + 3])];
      const order = rng.shuffle(xs);
      const message = rng.pick(["out of range", "bad value", "no good"]);
      const printed = order.map((x) => (x < lo || x > hi ? message : String(x * k)));
      const right = printed.join("\n");
      const item = output(
        lines([
          "def scale(x):",
          `    if x < ${lo} or x > ${hi}:`,
          `        raise ValueError("${message}")`,
          `    return x * ${k}`,
          "",
          `for x in [${order.join(", ")}]:`,
          "    try:",
          "        print(scale(x))",
          "    except ValueError as e:",
          "        print(e)",
        ]),
        right,
        {
          explanation: `Values from ${lo} to ${hi} are scaled by ${k}; any other raises a ValueError whose message, ${message}, the except prints.`,
          hints: ["Which values fail the check?", "What does printing the error show?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          order.map((x) => String(x * k)).join("\n"),
          order.map((x) => (x < lo || x > hi ? "ValueError" : String(x * k))).join("\n"),
          printed.filter((p) => p !== message).join("\n"),
          order.map((x) => (x < lo || x > hi ? message : String(x))).join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.raise.stops",
    concept: "py.raise",
    slot: "ra-check",
    seconds: 45,
    make(rng) {
      const xs = distinct(rng, 4, 1, 9);
      const bad = rng.pick(xs.slice(1));
      const at = xs.indexOf(bad);
      const done = xs.slice(0, at);
      const right = [...done.map(String), `stopped at ${bad}`].join("\n");
      const item = output(
        lines([
          "def check(x):",
          `    if x == ${bad}:`,
          `        raise ValueError(f"stopped at {x}")`,
          "    return x",
          "",
          "try:",
          `    for x in [${xs.join(", ")}]:`,
          "        print(check(x))",
          "except ValueError as e:",
          "    print(e)",
        ]),
        right,
        {
          explanation: `The try is around the whole loop, so when check(${bad}) raises, the loop stops there: the numbers before it are printed, then the message, and the rest are never checked.`,
          hints: ["Is the try inside the loop or around it?", "What happens to the rest of the loop after the error?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          xs.map((x) => (x === bad ? `stopped at ${bad}` : String(x))).join("\n"),
          [...xs.filter((x) => x !== bad).map(String), `stopped at ${bad}`].join("\n"),
          `stopped at ${bad}`,
          [...done.map(String), String(bad)].join("\n"),
        ]),
      };
    },
  }),
  short({
    id: "py.raise.total",
    concept: "py.raise",
    slot: "ra-check",
    seconds: 75,
    make(rng) {
      const limit = rng.int(5, 9);
      const xs = rng.shuffle([...distinct(rng, 3, 1, limit), ...distinct(rng, 2, limit + 1, limit + 6)]);
      const fallback = rng.int(1, 3);
      const total = xs.reduce((s, x) => s + (x > limit ? fallback : x), 0);
      return number("What number does `total` hold after this runs?", total, {
        code: lines([
          "def check(x):",
          `    if x > ${limit}:`,
          '        raise ValueError("too big")',
          "    return x",
          "",
          "total = 0",
          `for x in [${xs.join(", ")}]:`,
          "    try:",
          "        total += check(x)",
          "    except ValueError:",
          `        total += ${fallback}`,
        ]),
        explanation: `Numbers up to ${limit} are added as they are; each bigger one raises, and the except adds ${fallback} instead. So total is ${xs.map((x) => (x > limit ? fallback : x)).join(" + ")} = ${total}.`,
        hints: [`Which numbers are more than ${limit}?`, "What is added for each of those?"],
        run: { value: "total" },
      });
    },
  }),

  // How errors travel.
  quick({
    id: "py.propagation.depth",
    concept: "py.propagation",
    slot: "ra-travel",
    seconds: 50,
    make(rng) {
      // The program calls a, a calls b, b calls c, and c raises. The try is in a, in b, or around the first call.
      const [a, b, c] = rng.shuffle(["load", "read", "parse", "check", "clean", "split", "count", "tidy"]).slice(0, 3);
      const place = rng.pick(["a", "b", "program"] as const);
      const where = place === "a" ? a : place === "b" ? b : "program";
      const body = (name: string, next: string | null) => {
        if (next === null) return [`def ${name}():`, `    print("${name} starts")`, '    raise ValueError("x")', ""];
        const call =
          where === name
            ? ["    try:", `        ${next}()`, "    except ValueError:", `        print("${name} caught")`]
            : [`    ${next}()`];
        return [`def ${name}():`, `    print("${name} starts")`, ...call, `    print("${name} ends")`, ""];
      };
      const first =
        place === "program" ? ["try:", `    ${a}()`, "except ValueError:", '    print("program caught")'] : [`${a}()`];
      const code = [...body(c, null), ...body(b, c), ...body(a, b), ...first, 'print("end")'];
      const starts = [`${a} starts`, `${b} starts`, `${c} starts`];
      const out = [...starts];
      if (place === "b") out.push(`${b} caught`, `${b} ends`, `${a} ends`);
      if (place === "a") out.push(`${a} caught`, `${a} ends`);
      if (place === "program") out.push("program caught");
      out.push("end");
      const right = out.join("\n");
      const item = output(lines(code), right, {
        explanation: `${c} raises and does not catch the error, so it goes back up the calls${place === "program" ? `, through ${b} and ${a}, to the try around ${a}()` : ` to the try in ${where}`}. Every function it leaves stops at the call that raised; the one that catches it carries on.`,
        hints: ["Which function has the try?", "Which lines after a call that raised still run?"],
      });
      return {
        ...item,
        wrong: mistakes(right, [
          [...starts, `${b} ends`, `${a} ends`, "end"].join("\n"),
          [...starts, `${where} caught`, `${b} ends`, `${a} ends`, "end"].join("\n"),
          [...starts, "end"].join("\n"),
          out.filter((l) => !l.endsWith("starts")).join("\n"),
        ]),
      };
    },
  }),
  quick({
    id: "py.propagation.which",
    concept: "py.propagation",
    slot: "ra-chain",
    seconds: 50,
    make(rng) {
      const errors = [
        { code: "int(text)", error: "ValueError" },
        { code: "{}[text]", error: "KeyError" },
        { code: "[text][1]", error: "IndexError" },
      ];
      const raised = rng.pick(errors);
      // Every error here is caught, by the inner function's except or by the one at the end, so the program ends normally.
      const caught = rng.pick(["inner", "outer"] as const);
      const other = rng.pick(errors.map((e) => e.error).filter((e) => e !== raised.error));
      const innerCatches = caught === "inner" ? raised.error : other;
      const outerCatches = caught === "outer" ? raised.error : other;
      const [inner, outer] = rng.shuffle(["get", "fetch", "find", "read", "look", "pick"]).slice(0, 2);
      const word = rng.pick(["tea", "jam", "x", "rice", "key", "abc", "ten"]);
      const out = caught === "inner" ? [`${inner} caught`, `${outer} done`] : ["program caught"];
      const right = out.join("\n");
      const item = output(
        lines([
          `def ${inner}(text):`,
          "    try:",
          `        return ${raised.code}`,
          `    except ${innerCatches}:`,
          `        print("${inner} caught")`,
          "",
          `def ${outer}():`,
          `    ${inner}("${word}")`,
          `    print("${outer} done")`,
          "",
          "try:",
          `    ${outer}()`,
          `except ${outerCatches}:`,
          '    print("program caught")',
        ]),
        right,
        {
          explanation: `${raised.code.replace("text", `"${word}"`)} raises ${raised.error}. ${caught === "inner" ? `${inner}'s except names it, so it is caught there, and ${outer} carries on.` : `${inner}'s except names ${innerCatches}, not ${raised.error}, so the error goes up through ${outer}, which stops, to the try around ${outer}().`}`,
          hints: [
            `Which error does ${raised.code} raise?`,
            `Which except names it, the one in ${inner} or the one at the end?`,
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${inner} caught\n${outer} done`,
          "program caught",
          `${inner} caught\nprogram caught`,
          `${outer} done\nprogram caught`,
          `${inner} caught`,
        ]),
      };
    },
  }),
  short({
    id: "py.propagation.count",
    concept: "py.propagation",
    slot: "ra-travel",
    seconds: 75,
    make(rng) {
      const inside = rng.pick([true, false]);
      // At least one value raises, and not the first, so where the try sits matters.
      let xs: number[], m: number, bad: number[];
      do {
        xs = distinct(rng, 5, 1, 12);
        m = rng.pick([3, 4, 5]);
        bad = xs.filter((x) => x % m === 0);
      } while (bad.length === 0 || xs[0] % m === 0);
      const first = xs.findIndex((x) => x % m === 0);
      const done = inside ? xs.length - bad.length + 10 * bad.length : first + 10;
      const code = inside
        ? [
            "done = 0",
            `for x in [${xs.join(", ")}]:`,
            "    try:",
            "        check(x)",
            "        done += 1",
            "    except ValueError:",
            "        done += 10",
          ]
        : [
            "done = 0",
            "try:",
            `    for x in [${xs.join(", ")}]:`,
            "        check(x)",
            "        done += 1",
            "except ValueError:",
            "    done += 10",
          ];
      return number("What number does `done` hold after this runs?", done, {
        code: lines([
          "def check(x):",
          `    if x % ${m} == 0:`,
          `        raise ValueError("multiple of ${m}")`,
          "    return x",
          "",
          ...code,
        ]),
        explanation: inside
          ? `The try is inside the loop, so the loop goes on after each error: ${counted(xs.length - bad.length, "value")} ${xs.length - bad.length === 1 ? "passes and adds" : "pass and add"} 1, and ${bad.length} ${bad.length === 1 ? "raises and adds" : "raise and add"} 10, so done is ${done}.`
          : `The try is around the whole loop, so the loop stops at the first multiple of ${m}, ${xs[first]}: ${counted(first, "value")} passed before it, and the except adds 10, so done is ${done}.`,
        hints: ["Is the try inside the loop or around it?", "Does the loop go on after the error is caught?"],
        run: { value: "done" },
      });
    },
  }),
];

export const generators = generated(templates);
