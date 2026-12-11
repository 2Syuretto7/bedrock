import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A C program with stdio included: any lines before main, then main around the lines given. */
const main = (body: string[], before: string[] = []) =>
  `#include <stdio.h>\n\n${before.length ? before.join("\n") + "\n\n" : ""}int main(void) {\n${body
    .map((l) => (l.startsWith("#") ? l : `    ${l}`))
    .join("\n")}\n    return 0;\n}\n`;

const fenced = (lines: string[]) => "```c\n" + lines.join("\n") + "\n```";
const listing = (lines: string[]) => "```\n" + lines.join("\n") + "\n```";

const FUNCTIONS = ["area", "scale", "clamp", "parse", "render", "update", "hash", "lookup", "insert", "resize"];
const GLOBALS = ["total", "count", "limit", "width", "depth", "steps", "level", "errors"];

/** What nm lists for each kind of name a C file may hold, with the letter it lists and why. */
const KINDS = [
  { kind: "a function defined in the file", letter: "T", decl: (n: string) => `int ${n}(int x) {` },
  { kind: "a global with a value", letter: "D", decl: (n: string) => `int ${n} = 5;` },
  { kind: "a global with no value", letter: "B", decl: (n: string) => `int ${n};` },
  { kind: "a function only declared", letter: "U", decl: (n: string) => `int ${n}(int x);` },
  { kind: "an extern global", letter: "U", decl: (n: string) => `extern int ${n};` },
] as const;

const templates: Generator[] = [
  // From source to program.
  quick({
    id: "sys.compilation.macro",
    concept: "sys.compilation",
    slot: "cp-macros",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const x = rng.int(2, 9);
        const y = rng.int(2, 9);
        const k = rng.int(2, 6);
        const op = rng.pick(["*", "-"] as const);
        const [a, b] = rng.pick([
          ["WIDTH", "MARGIN"],
          ["ROWS", "EXTRA"],
          ["SIZE", "PAD"],
        ] as const);
        const total = op === "*" ? (x + y) * k : x + y - k;
        const loose = op === "*" ? x + y * k : x + y - k;
        const value = total;
        const wrong = mistakes(
          String(value),
          [op === "*" ? loose : (x + y) * k, x * k, value + y, value - x, x + y + k].filter((w) => w > 0).map(String),
        );
        if (value <= 0 || wrong.length < 3) return null;
        return {
          ...cProgram(
            main(
              [`printf("%d\\n", FULL ${op} ${k});`],
              [`#define ${a} ${x}`, `#define ${b} ${y}`, `#define FULL (${a} + ${b})`],
            ),
            String(value),
            {
              explanation: `The preprocessor replaces FULL by (${a} + ${b}), then ${a} by ${x} and ${b} by ${y}, so the compiler sees (${x} + ${y}) ${op} ${k} = ${value}. The brackets in FULL's definition keep its sum together${
                op === "*" ? `: without them it would be ${x} + ${y} * ${k} = ${loose}` : ""
              }.`,
              hints: ["Replace each macro by its text, one after another.", "Keep FULL's brackets."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sys.compilation.ifdef",
    concept: "sys.compilation",
    slot: "cp-macros",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const debug = rng.pick([true, false]);
        const verbose = rng.pick([true, false]);
        const n = rng.int(3, 12);
        const m = rng.int(2, 4);
        const add = rng.int(1, 9);
        const sub = rng.int(1, 5);
        const after = (d: boolean, v: boolean) => (d ? n * m : n + add) - (v ? 0 : sub);
        const value = after(debug, verbose);
        const wrong = mistakes(
          String(value),
          [after(!debug, verbose), after(debug, !verbose), after(!debug, !verbose), n].filter((w) => w > 0).map(String),
        );
        if (value <= 0 || wrong.length < 3) return null;
        const defines = [...(debug ? ["#define DEBUG"] : []), ...(verbose ? ["#define VERBOSE"] : [])];
        if (defines.length === 0) defines.push("#define QUIET");
        return {
          ...cProgram(
            main(
              [
                `int n = ${n};`,
                "#ifdef DEBUG",
                `n = n * ${m};`,
                "#else",
                `n = n + ${add};`,
                "#endif",
                "#ifndef VERBOSE",
                `n = n - ${sub};`,
                "#endif",
                'printf("%d\\n", n);',
              ],
              defines,
            ),
            String(value),
            {
              explanation: `The preprocessor keeps or drops lines before anything is compiled. DEBUG is ${
                debug
                  ? "defined, so n = n * " + m + " stays"
                  : "not defined, so the #else line, n = n + " + add + ", stays"
              }; VERBOSE is ${verbose ? "defined, so the #ifndef VERBOSE line is dropped" : "not defined, so the #ifndef VERBOSE line stays"}. n becomes ${value}.`,
              hints: [
                "#ifdef keeps its lines only if the name is defined, and #ifndef only if it is not.",
                "Which names does the file define?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sys.compilation.unsafe-macro",
    concept: "sys.compilation",
    slot: "cp-macros",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const kind = rng.pick(["twice", "half", "diff"] as const);
        const k = rng.int(2, 6);
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        if (kind === "twice") {
          // k * TWICE(a) is k * a + a, not 2ka.
          const value = k * a + a;
          return cProgram(main([`printf("%d\\n", ${k} * TWICE(${a}));`], ["#define TWICE(x) x + x"]), String(value), {
            explanation: `The macro pastes its text in place: ${k} * TWICE(${a}) becomes ${k} * ${a} + ${a}, and * comes before +, so it is ${k * a} + ${a} = ${value}, not ${2 * k * a}. Brackets round the macro's whole text would keep the sum together.`,
            hints: ["Write out exactly the text the preprocessor leaves.", "Then * comes before +."],
          });
        }
        if (kind === "half") {
          const even = 2 * rng.int(2, 9);
          const value = a + Math.trunc(even / 2);
          return cProgram(main([`printf("%d\\n", HALF(${a} + ${even}));`], ["#define HALF(x) x / 2"]), String(value), {
            explanation: `The argument is pasted in as text: HALF(${a} + ${even}) becomes ${a} + ${even} / 2, and / comes before +, so it is ${a} + ${even / 2} = ${value}, not ${Math.trunc((a + even) / 2)}.`,
            hints: ["Paste the argument in place of x exactly as written.", "Then / comes before +."],
          });
        }
        const big = rng.int(12, 30);
        const value = big - a + b;
        return cProgram(
          main([`printf("%d\\n", DIFF(${big}, ${a} + ${b}));`], ["#define DIFF(x, y) (x - y)"]),
          String(value),
          {
            explanation: `The whole text is in brackets, but y is not: DIFF(${big}, ${a} + ${b}) becomes (${big} - ${a} + ${b}), and - and + work from left to right, so it is ${big - a} + ${b} = ${value}, not ${big} - ${a + b} = ${big - a - b}. Brackets round each use of y would fix it.`,
            hints: ["Paste the arguments in exactly as written.", "- and + work from left to right."],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.compilation.write",
    concept: "sys.compilation",
    slot: "cp-steps",
    make(rng) {
      if (rng.pick([true, false])) {
        const [first, second] = rng.shuffle(["util.h", "shapes.h", "config.h"]).slice(0, 2);
        const line = rng.pick(["int area(int w, int h);", "double scale(double x);", "int clamp(int x);"]);
        const limit = rng.int(2, 99);
        const files = {
          "main.c": [`#include "${first}"`, `#include "${second}"`, "int main(void);"],
          [first]: [`#include "${second}"`, line],
          [second]: [`#define LIMIT ${limit}`],
        };
        const shown = `{${Object.entries(files)
          .map(([k, v]) => `"${k}": [${v.map((l) => (l.includes('"') ? `'${l}'` : `"${l}"`)).join(", ")}]`)
          .join(", ")}}`;
        const expected = [`#define LIMIT ${limit}`, line, "int main(void);"];
        return program(
          `The preprocessor replaces each line \`#include "name"\` with the lines of that file, themselves preprocessed. With an include guard in every header, a file already pasted in is pasted in no more. Define \`preprocess(files, name)\`, which takes a dictionary from each file's name to its list of lines, and returns the list of lines that file \`name\` becomes, each file included at most once. Then print \`preprocess(files, "main.c")\` with \`files = ${shown}\`.`,
          {
            fileName: "preprocess.py",
            starterCode: `def preprocess(files, name):\n    return files[name]\n\n\nfiles = ${shown}\n`,
            tests: `def test_no_includes():\n    expect_equal(preprocess({"a.c": ["int x;"]}, "a.c"), ["int x;"])\n\n\ndef test_nested():\n    files = {"a.c": ['#include "b.h"', "int a;"], "b.h": ['#include "c.h"', "int b;"], "c.h": ["int c;"]}\n    expect_equal(preprocess(files, "a.c"), ["int c;", "int b;", "int a;"])\n\n\ndef test_once():\n    files = {"a.c": ['#include "b.h"', '#include "b.h"', "int a;"], "b.h": ["int b;"]}\n    expect_equal(preprocess(files, "a.c"), ["int b;", "int a;"])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${JSON.stringify(expected).replace(/"/g, "'").replace(/','/g, "', '")}\n`)})\n`,
          },
          `def preprocess(files, name, seen=None):\n    if seen is None:\n        seen = set()\n    seen.add(name)\n    out = []\n    for line in files[name]:\n        if line.startswith('#include "'):\n            included = line.split('"')[1]\n            if included not in seen:\n                out += preprocess(files, included, seen)\n        else:\n            out.append(line)\n    return out\n\n\nfiles = ${shown}\nprint(preprocess(files, "main.c"))\n`,
          [
            "Call preprocess again for each included file, and add its lines in place of the #include.",
            "Keep a set of the files already included, shared by every call.",
          ],
        );
      }
      const defined = rng.pick([[], ["DEBUG"], ["FAST"], ["DEBUG", "FAST"]] as string[][]);
      const [a, b, c, d, e] = rng
        .shuffle(["start();", "check();", "log(n);", "trace(n);", "run(n);", "step();", "stop();", "save(n);"])
        .slice(0, 5);
      const lines = [a, "#ifdef DEBUG", b, "#else", c, "#endif", "#ifndef FAST", d, "#endif", e];
      const keep = (names: Set<string>) => [a, names.has("DEBUG") ? b : c, ...(names.has("FAST") ? [] : [d]), e];
      const expected = keep(new Set(defined));
      const shownLines = JSON.stringify(lines).replace(/","/g, '", "');
      const shownDefined = JSON.stringify(defined).replace(/","/g, '", "');
      return program(
        `The preprocessor keeps the lines between \`#ifdef NAME\` and its \`#else\` or \`#endif\` only if NAME is defined, and those between \`#else\` and \`#endif\` only if it is not; \`#ifndef NAME\` is the other way round. Define \`keep(lines, defined)\`, which returns the lines kept, without the directives, for a list of lines and a list of the names defined. Blocks may be nested. Then print \`keep(${shownLines}, ${shownDefined})\`.`,
        {
          fileName: "keep.py",
          starterCode: "def keep(lines, defined):\n    return lines\n",
          tests: `def test_plain():\n    expect_equal(keep(["x", "y"], []), ["x", "y"])\n\n\ndef test_ifdef():\n    lines = ["#ifdef A", "x", "#else", "y", "#endif"]\n    expect_equal(keep(lines, ["A"]), ["x"])\n    expect_equal(keep(lines, []), ["y"])\n\n\ndef test_ifndef():\n    expect_equal(keep(["#ifndef A", "x", "#endif", "z"], ["A"]), ["z"])\n\n\ndef test_nested():\n    lines = ["#ifdef A", "#ifdef B", "x", "#endif", "y", "#endif"]\n    expect_equal(keep(lines, ["B"]), [])\n    expect_equal(keep(lines, ["A"]), ["y"])\n    expect_equal(keep(lines, ["A", "B"]), ["x", "y"])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${JSON.stringify(expected).replace(/"/g, "'").replace(/','/g, "', '")}\n`)})\n`,
        },
        `def keep(lines, defined):\n    out = []\n    stack = []\n    for line in lines:\n        words = line.split()\n        if words and words[0] in ("#ifdef", "#ifndef"):\n            stack.append((words[1] in defined) == (words[0] == "#ifdef"))\n        elif line == "#else":\n            stack[-1] = not stack[-1]\n        elif line == "#endif":\n            stack.pop()\n        elif all(stack):\n            out.append(line)\n    return out\n\n\nprint(keep(${shownLines}, ${shownDefined}))\n`,
        [
          "Keep a stack with one entry for each open block: whether its lines are kept.",
          "A line is kept only if every open block keeps its lines.",
        ],
      );
    },
  }),

  // Linking.
  quick({
    id: "sys.linking.letter",
    concept: "sys.linking",
    slot: "ln-symbols",
    seconds: 45,
    make(rng) {
      const pick = rng.pick([...KINDS]);
      const name = pick.kind.includes("function") ? rng.pick(FUNCTIONS) : rng.pick(GLOBALS);
      const item = word(
        `A C file, \`part.c\`, holds this at the top level, and its other functions use \`${name}\`; nothing else in it has that name. After \`gcc -c part.c\`, which letter does \`nm part.o\` list for \`${name}\`?\n\n${fenced(
          [pick.decl(name) + (pick.letter === "T" ? "\n    return x + 1;\n}" : "")],
        )}`,
        pick.letter,
        {
          check: `{"function": "T", "with value": "D", "no value": "B", "declared": "U", "extern": "U"}[${JSON.stringify(
            pick.kind.includes("defined")
              ? "function"
              : pick.kind.includes("with a value")
                ? "with value"
                : pick.kind.includes("no value")
                  ? "no value"
                  : pick.kind.includes("extern")
                    ? "extern"
                    : "declared",
          )}]`,
          explanation: `${name} is ${pick.kind}, so nm lists it as ${pick.letter}: ${
            {
              T: "a function whose machine code is in this file's text section",
              D: "a global whose starting value this file holds, in its data section",
              B: "a global that starts at zero, so the file only notes its size, in the section called bss",
              U: "a name this file uses but does not define, left for the linker to find elsewhere",
            }[pick.letter]
          }.`,
          hints: [
            "Does the line define the name, or only say it exists?",
            "T is code, D and B are globals defined here, and U is used here but defined elsewhere.",
          ],
        },
      );
      return { ...item, wrong: ["T", "D", "B", "U"].filter((l) => l !== pick.letter) };
    },
  }),
  quick({
    id: "sys.linking.u-count",
    concept: "sys.linking",
    slot: "ln-symbols",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const names = rng.shuffle([...FUNCTIONS, ...GLOBALS]).slice(0, rng.int(5, 8));
        const letters = names.map(() => rng.pick(["T", "T", "U", "U", "D", "B", "t", "b"]));
        const rows = names
          .map((n, i) => ({ n, l: letters[i] }))
          .sort((p, q) => (p.n < q.n ? -1 : 1))
          .map(({ n, l }, i) =>
            l === "U" ? `${" ".repeat(16)} U ${n}` : `${(i * 16).toString(16).padStart(16, "0")} ${l} ${n}`,
          );
        const ask = rng.pick(["undefined", "visible"] as const);
        const value = letters.filter((l) => (ask === "undefined" ? l === "U" : "TDB".includes(l))).length;
        const capitals = letters.filter((l) => l === l.toUpperCase()).length;
        const wrong = mistakes(
          String(value),
          [names.length, capitals, names.length - value, value + 1, value - 1].filter((w) => w > 0).map(String),
        );
        if (wrong.length < 3 || value === 0) return null;
        const item = number(
          `\`nm geo.o\` lists:\n\n${listing(rows)}\n\n${
            ask === "undefined"
              ? "How many of these names must another object file or a library define for geo.o to link?"
              : "How many of these names does geo.o define for other object files to use?"
          }`,
          value,
          {
            check: `len([l for l in ${JSON.stringify(letters.join(""))} if ${ask === "undefined" ? 'l == "U"' : 'l in "TDB"'}])`,
            explanation:
              ask === "undefined"
                ? `Each name listed U is used in geo.o and defined elsewhere, and there are ${value}. The others are defined in geo.o.`
                : `Capital T, D and B mark names defined here that other files can use: ${value} of them. U is defined elsewhere, and a small letter is static, kept to geo.o.`,
            hints: [
              "U marks a name used here but defined elsewhere.",
              "A small letter marks a static name, which no other file can see.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.linking.resolve",
    concept: "sys.linking",
    slot: "ln-libraries",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const objects = rng.shuffle(["point.o", "line.o", "circle.o", "poly.o", "mesh.o", "grid.o"]).slice(0, 5);
        const fns = rng.shuffle([...FUNCTIONS]).slice(0, 5);
        // Each object file defines one function and may use one defined in another.
        const uses = objects.map((_, i) => (rng.int(0, 2) === 0 ? null : (i + rng.int(1, 4)) % 5));
        const called = rng.shuffle([0, 1, 2, 3, 4]).slice(0, rng.int(1, 2));
        const copied = new Set<number>();
        const todo = [...called];
        while (todo.length) {
          const i = todo.pop()!;
          if (copied.has(i)) continue;
          copied.add(i);
          if (uses[i] !== null) todo.push(uses[i]!);
        }
        const value = copied.size;
        if (value === called.length || value === 5) return null;
        const rows = objects.map(
          (o, i) => `${o.padEnd(9)} defines ${fns[i].padEnd(7)} uses ${uses[i] === null ? "nothing" : fns[uses[i]!]}`,
        );
        const lib = Object.fromEntries(objects.map((o, i) => [o, [[fns[i]], uses[i] === null ? [] : [fns[uses[i]!]]]]));
        const need = called.map((i) => fns[i]);
        return number(
          `A static library \`libgeo.a\` holds five object files, each defining one function:\n\n${listing(rows)}\n\nA program calls ${need.map((n) => `\`${n}\``).join(" and ")}, and nothing else from the library. How many of the library's object files does the linker copy into the program?`,
          value,
          {
            check: `len((lambda lib, need: __import__("functools").reduce(lambda got, _: got | {o for o, (d, u) in lib.items() if set(d) & (need | {x for g in got for x in lib[g][1]})}, range(len(lib)), set()))(${JSON.stringify(
              lib,
            )}, set(${JSON.stringify(need)})))`,
            explanation: `The linker copies an object file when it defines a name still needed, and that file's own uses become needed in turn. Starting from ${need.join(" and ")}, it copies ${[
              ...copied,
            ]
              .map((i) => objects[i])
              .join(", ")}: ${value} files. The rest define nothing the program needs.`,
            hints: [
              "Start from the object files that define the names the program calls.",
              "Each file copied may need another, which is copied too.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.linking.write",
    concept: "sys.linking",
    slot: "ln-libraries",
    make(rng) {
      if (rng.pick([true, false])) {
        const names = rng.shuffle([...FUNCTIONS]).slice(0, 4);
        const letters = rng.shuffle(["T", "U", "U", rng.pick(["D", "t", "B"])]);
        const text = names
          .map((n, i) => (letters[i] === "U" ? `${" ".repeat(16)} U ${n}` : `${"0".repeat(15)}${i} ${letters[i]} ${n}`))
          .join("\\n");
        const expected = names.filter((_, i) => letters[i] === "U").sort();
        return program(
          `\`nm\` prints a line for each symbol in an object file: an address, or spaces for one defined elsewhere, then its letter, then its name. Define \`undefined(listing)\`, which takes what nm prints and returns the sorted list of names marked \`U\`. Then print \`undefined(listing)\` with \`listing = "${text}"\`.`,
          {
            fileName: "undefined.py",
            starterCode: `def undefined(listing):\n    return []\n\n\nlisting = "${text}"\n`,
            tests: `def test_none():\n    expect_equal(undefined("0000000000000000 T main"), [])\n\n\ndef test_some():\n    text = "                 U puts\\n0000000000000000 T main\\n                 U exit\\n0000000000000010 t helper"\n    expect_equal(undefined(text), ["exit", "puts"])\n\n\ndef test_small_u_is_not_undefined():\n    expect_equal(undefined("0000000000000000 u odd\\n                 U f"), ["f"])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${JSON.stringify(expected).replace(/"/g, "'").replace(/','/g, "', '")}\n`)})\n`,
          },
          `def undefined(listing):\n    names = []\n    for line in listing.splitlines():\n        parts = line.split()\n        if len(parts) >= 2 and parts[-2] == "U":\n            names.append(parts[-1])\n    return sorted(names)\n\n\nlisting = "${text}"\nprint(undefined(listing))\n`,
          [
            "split() with no argument drops the leading spaces of a line marked U.",
            "The letter is always the word before the name, the last word.",
          ],
        );
      }
      const lib = {
        "a.o": [["f"], ["g"]],
        "b.o": [["g", "h"], []],
        "c.o": [["k"], ["h"]],
        "d.o": [["m"], []],
      };
      const need = rng.pick([["f"], ["k"], ["m"], ["f", "m"], ["k", "m"]]);
      const copied = new Set<string>();
      const todo = [...need];
      while (todo.length) {
        const n = todo.pop()!;
        const [o] = Object.entries(lib).find(([, [d]]) => d.includes(n))!;
        if (copied.has(o)) continue;
        copied.add(o);
        todo.push(...lib[o as keyof typeof lib][1]);
      }
      const expected = [...copied].sort();
      const shown = JSON.stringify(lib)
        .replace(/":\[/g, '": [')
        .replace(/\],"/g, '], "')
        .replace(/,\[/g, ", [")
        .replace(/","/g, '", "');
      return program(
        `A static library is given as a dictionary from each object file's name to a pair: the list of names it defines and the list of names it uses. Define \`pull(library, needed)\`, which returns the sorted list of object files the linker copies for a list of names the program needs: every file that defines a name still needed, and in turn the files its own uses need. A name no file defines raises \`ValueError\`. Then print \`pull(library, ${JSON.stringify(need).replace(/","/g, '", "')})\` with \`library = ${shown}\`.`,
        {
          fileName: "pull.py",
          starterCode: `def pull(library, needed):\n    return []\n\n\nlibrary = ${shown}\n`,
          tests: `LIB = {"x.o": (["p"], ["q"]), "y.o": (["q"], []), "z.o": (["r"], [])}\n\n\ndef test_none():\n    expect_equal(pull(LIB, []), [])\n\n\ndef test_chain():\n    expect_equal(pull(LIB, ["p"]), ["x.o", "y.o"])\n    expect_equal(pull(LIB, ["r", "q"]), ["y.o", "z.o"])\n\n\ndef test_missing():\n    with expect_raises(ValueError):\n        pull(LIB, ["s"])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${JSON.stringify(expected).replace(/"/g, "'").replace(/','/g, "', '")}\n`)})\n`,
        },
        `def pull(library, needed):\n    copied = set()\n    todo = list(needed)\n    while todo:\n        name = todo.pop()\n        for obj, (defines, uses) in library.items():\n            if name in defines:\n                if obj not in copied:\n                    copied.add(obj)\n                    todo += uses\n                break\n        else:\n            raise ValueError(f"undefined reference to {name}")\n    return sorted(copied)\n\n\nlibrary = ${shown}\nprint(pull(library, ${JSON.stringify(need).replace(/","/g, '", "')}))\n`,
        [
          "Keep a list of names still to find, and a set of the files copied.",
          "When you copy a file, add the names it uses to the list.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
