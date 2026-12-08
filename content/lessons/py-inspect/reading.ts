import "server-only";
import { GAP, gapOf, quick, retry, type Fill } from "@/content/make";
import { strRepr } from "@/lib/viz/python";
import type { Generator } from "@/engine/learn/items";

/**
 * Reading questions on print debugging that running the code cannot answer,
 * as Arnav asked: each program has a gap, and the output says what fills it.
 */
const VARIABLES = ["total", "count", "best", "step", "score", "n"];
const TEXTS = ["Asha", "Ravi", "yes", "done", "it's", "ok"];

export const reading: Generator[] = [
  quick({
    id: "py.print-debugging.gap-repr",
    concept: "py.print-debugging",
    slot: "pd-repr",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 99);
        const both = (shown: string, repr: string) => `${shown}\n${repr}`;
        const fills: Fill[] = [
          { fill: `"${n}"`, prints: both(String(n), `'${n}'`) },
          { fill: String(n), prints: both(String(n), String(n)) },
          { fill: `"${n} "`, prints: both(`${n} `, `'${n} '`) },
          { fill: `" ${n}"`, prints: both(` ${n}`, `' ${n}'`) },
          { fill: `${n}.0`, prints: both(`${n}.0`, `${n}.0`) },
          { fill: `[${n}]`, prints: both(`[${n}]`, `[${n}]`) },
          { fill: `["${n}"]`, prints: both(`['${n}']`, `['${n}']`) },
          { fill: `"'${n}'"`, prints: both(`'${n}'`, `"'${n}'"`) },
        ];
        const [right, ...others] = rng.shuffle(fills);
        return gapOf(rng, `x = ${GAP}\nprint(x)\nprint(repr(x))\n`, right, others, {
          explanation: `print shows a string's characters with no quotes, so "${n}" and ${n} look the same there; repr shows the value as you would type it, quotes and spaces and all. Here repr shows ${right.prints!.split("\n")[1]}, so x is ${right.fill}.`,
          hints: ["Look at the second line: does repr show quotes?", "Is there a space inside the quotes?"],
        });
      });
    },
  }),
  quick({
    id: "py.print-debugging.gap-equals",
    concept: "py.print-debugging",
    slot: "pd-probe",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [a, b] = rng.shuffle(VARIABLES);
        const n = rng.int(2, 99);
        const text = rng.pick(TEXTS);
        const fills: Fill[] = [
          { fill: `f"{${a}=} {${b}=}"`, prints: `${a}=${n} ${b}=${strRepr(text)}` },
          { fill: `f"{${a}} {${b}}"`, prints: `${n} ${text}` },
          { fill: `f"${a}={${a}} ${b}={${b}}"`, prints: `${a}=${n} ${b}=${text}` },
          { fill: `f"{${a}=}, {${b}=}"`, prints: `${a}=${n}, ${b}=${strRepr(text)}` },
          { fill: `"{${a}=} {${b}=}"`, prints: `{${a}=} {${b}=}` },
          { fill: `f"{${a} = } {${b} = }"`, prints: `${a} = ${n} ${b} = ${strRepr(text)}` },
          { fill: `f"${a}={${a}!r} ${b}={${b}!r}"`, prints: `${a}=${n} ${b}=${strRepr(text)}` },
        ];
        const [right, ...others] = rng.shuffle(fills);
        return gapOf(rng, `${a} = ${n}\n${b} = ${JSON.stringify(text)}\nprint(${GAP})\n`, right, others, {
          explanation: `In an f-string, {x=} shows the name, an equals sign and the value as repr writes it, so a string keeps its quotes; spaces around the = are kept as typed. Without the f, braces are printed as they are. \`${right.fill}\` prints ${right.prints}.`,
          hints: ["Does the output show the names, or only the values?", "Is the string's value in quotes?"],
        });
      });
    },
  }),
  quick({
    id: "py.print-debugging.gap-type",
    concept: "py.print-debugging",
    slot: "pd-repr",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const [p, q] = [rng.int(2, 9), rng.int(2, 9)];
        const typed = (name: string) => `<class '${name}'>`;
        const fills: Fill[] = [
          { fill: "parts[0]", prints: typed("str") },
          { fill: "int(parts[0])", prints: typed("int") },
          { fill: "parts", prints: typed("list") },
          { fill: "float(parts[1])", prints: typed("float") },
          { fill: "len(parts)", prints: typed("int") },
          { fill: `parts[0] == "${p}"`, prints: typed("bool") },
          { fill: "(parts[0], parts[1])", prints: typed("tuple") },
          { fill: "print(parts)", prints: `['${p}', '${q}']\n${typed("NoneType")}` },
        ];
        const [right, ...others] = rng.shuffle(fills);
        return gapOf(rng, `parts = "${p},${q}".split(",")\nx = ${GAP}\nprint(type(x))\n`, right, others, {
          explanation: `split gives a list of strings, so parts[0] is the string "${p}", not a number, until int or float turns it into one, and print gives back None. So x is a value of the type shown when it is \`${right.fill}\`.`,
          hints: ["What does split give back: numbers or strings?", "What type does each function give back?"],
        });
      });
    },
  }),
];
