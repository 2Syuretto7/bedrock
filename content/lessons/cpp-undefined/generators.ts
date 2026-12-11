import "server-only";
import { mistakes } from "@/content/algebra";
import { cppMain, lineOf } from "@/content/cpp";
import { cppError, cppLine, cppProgram, quick, retry, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const LOW = -(2 ** 31);
const HIGH = 2 ** 31 - 1;
const wrap32 = (x: number) => Number(BigInt.asIntN(32, BigInt(x)));
const wrapU = (x: number, bits: number) => Number(BigInt.asUintN(bits, BigInt(x)));

const templates: Generator[] = [
  // Undefined behaviour.
  quick({
    id: "cpp.undefined-behaviour.result",
    concept: "cpp.undefined-behaviour",
    slot: "ub-what",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const kind = rng.pick(["int+", "int*", "unsigned+", "unsigned-", "shift"] as const);
        let text: string;
        let truth: number;
        let answer: string;
        if (kind === "int+") {
          const a = rng.int(1, 21) * 100_000_000;
          const b = rng.int(1, 9) * 50_000_000;
          text = `int a = ${a}, b = ${b};\n// a + b`;
          truth = a + b;
          answer = truth > HIGH ? "undefined" : String(truth);
        } else if (kind === "int*") {
          const a = rng.int(2, 9) * 10_000;
          const b = rng.int(2, 9) * 10_000;
          text = `int a = ${a}, b = ${b};\n// a * b`;
          truth = a * b;
          answer = truth > HIGH ? "undefined" : String(truth);
        } else if (kind === "unsigned+") {
          const a = HIGH * 2 + 1 - rng.int(0, 9);
          const b = rng.int(1, 20);
          text = `unsigned a = ${a}u, b = ${b}u;\n// a + b`;
          truth = a + b;
          answer = String(wrapU(truth, 32));
        } else if (kind === "unsigned-") {
          const a = rng.int(0, 9);
          const b = rng.int(a + 1, 20);
          text = `unsigned a = ${a}u, b = ${b}u;\n// a - b`;
          truth = a - b;
          answer = String(wrapU(truth, 32));
        } else {
          const n = rng.int(28, 35);
          text = `int n = ${n};\n// 1 << n`;
          truth = 2 ** n;
          answer = n >= 32 ? "undefined" : String(wrap32(truth));
        }
        // Mistakes a learner makes, never a negative number, since the question shows none.
        const n = Math.log2(truth);
        const candidates =
          kind === "unsigned+"
            ? ["undefined", String(truth), String(Number(answer) + 1), String(HIGH)]
            : kind === "unsigned-"
              ? ["undefined", String(-truth), String(Number(answer) + 1), String(2 ** 31 + truth)]
              : kind === "shift"
                ? n >= 32
                  ? ["0", "1", String(truth)]
                  : [
                      "undefined",
                      String(2 ** (n + 1)),
                      String(2 ** n === truth && n === 31 ? 0 : 2 ** (n - 1)),
                      "2147483648",
                    ]
                : answer === "undefined"
                  ? [String(truth), String(HIGH), "0"]
                  : ["undefined", String(truth + 1), String(HIGH)];
        const wrong = mistakes(answer, candidates).filter((w) => w !== answer && !w.startsWith("-"));
        if (wrong.length < 3) return null;
        return {
          ...word(
            `In C++20, with 32-bit \`int\` and \`unsigned\`, what is the value of the commented expression? Answer \`undefined\` if it is undefined behaviour.\n\n\`\`\`cpp\n${text}\n\`\`\``,
            answer,
            {
              explanation:
                kind === "unsigned+" || kind === "unsigned-"
                  ? `Unsigned arithmetic wraps modulo 2^32 by definition: the true result ${truth} becomes ${answer}.`
                  : kind === "shift"
                    ? answer === "undefined"
                      ? "Shifting a 32-bit int by 32 or more is undefined."
                      : `A shift by less than 32 is defined in C++20, even into the sign bit: 2^${Math.log2(truth)} wrapped to 32 bits is ${answer}.`
                    : answer === "undefined"
                      ? `The true result, ${truth}, is more than an int's largest value, 2,147,483,647: signed overflow is undefined.`
                      : `${truth} fits in an int, so that is the value.`,
              hints: ["Is the type signed or unsigned?", "Does the true result fit in 32 bits?"],
              check:
                kind === "unsigned+" || kind === "unsigned-"
                  ? `str((${truth}) % 2**32)`
                  : kind === "shift"
                    ? `"undefined" if ${Math.log2(truth)} >= 32 else str(((1 << ${Math.log2(truth)}) + 2**31) % 2**32 - 2**31)`
                    : `"undefined" if not ${LOW} <= ${truth} <= ${HIGH} else str(${truth})`,
            },
          ),
          wrong: wrong.slice(0, 3),
        };
      });
    },
  }),
  quick({
    id: "cpp.undefined-behaviour.wrapping",
    concept: "cpp.undefined-behaviour",
    slot: "ub-what",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const start = rng.int(200, 255);
        const add = rng.int(10, 90);
        const u = rng.int(1, 9);
        const v = rng.int(u + 1, 30);
        const c = wrapU(start + add, 8);
        const d = wrapU(u - v, 32);
        const answer = `${c} ${d}`;
        const wrong = mistakes(answer, [`${start + add} ${d}`, `${c} ${u - v}`, `${start + add} ${u - v}`, `255 ${d}`]);
        if (wrong.length < 3) return null;
        return {
          ...cppProgram(
            cppMain(
              ["cstdint", "cstdio"],
              [
                `std::uint8_t c = ${start};`,
                `c += ${add};`,
                `unsigned u = ${u};`,
                `u -= ${v};`,
                'std::printf("%u %u\\n", static_cast<unsigned>(c), u);',
              ],
            ),
            answer,
            {
              explanation: `Unsigned types wrap by definition. ${start} + ${add} = ${start + add}, modulo 256 for 8 bits, is ${c}. ${u} − ${v} modulo 2^32 is ${d}. Nothing here is undefined.`,
              hints: [
                "Work c modulo 256 and u modulo 2^32.",
                "Unsigned arithmetic never overflows in the undefined sense.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),

  // Catching it.
  quick({
    id: "cpp.ub-sanitiser.error",
    concept: "cpp.ub-sanitiser",
    slot: "san-ubsan",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["overflow", "shift", "bounds", "divide"] as const);
      if (kind === "overflow") {
        const a = rng.int(6, 9) * 10_000 + rng.int(0, 999);
        const b = rng.int(4, 9) * 10_000;
        return {
          ...cppError(
            "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
            cppMain(["cstdio"], [`int a = ${a};`, `int b = ${b};`, "int c = a * b;", 'std::printf("%d\\n", c);']),
            "signed integer overflow",
            {
              explanation: `${a} × ${b} = ${a * b}, more than an int's 2,147,483,647, so the multiplication is signed overflow.`,
              hints: ["How big is the product?", "What is the largest int?"],
            },
          ),
          wrong: ["heap-buffer-overflow", "division by zero", "shift exponent too large"],
        };
      }
      if (kind === "shift") {
        const n = rng.int(32, 45);
        return {
          ...cppError(
            "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
            cppMain(["cstdio"], [`int n = ${n};`, "int x = 1 << n;", 'std::printf("%d\\n", x);']),
            "shift exponent too large",
            {
              explanation: `Shifting a 32-bit int by ${n}, 32 or more, is undefined; UBSan reports shift exponent ${n} is too large for 32-bit type 'int', a shift exponent too large.`,
              hints: ["How wide is an int?", "UBSan checks each shift's count."],
              accept: [`shift exponent ${n} is too large`, "shift exponent is too large", "shift too large"],
            },
          ),
          wrong: ["signed integer overflow", "shift exponent negative", "index out of bounds"],
        };
      }
      if (kind === "bounds") {
        const size = rng.int(3, 8);
        const index = size + rng.int(0, 3);
        return {
          ...cppError(
            "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report first?",
            cppMain(
              ["cstdio"],
              [
                `int values[${size}] = {${Array.from({ length: size }, (_, i) => i + 1).join(", ")}};`,
                `int k = ${index};`,
                'std::printf("%d\\n", values[k]);',
              ],
            ),
            "index out of bounds",
            {
              explanation: `values has ${size} elements, indices 0 to ${size - 1}, so values[${index}] is out of bounds. UBSan knows the array's size and reports index ${index} out of bounds for type 'int [${size}]'.`,
              hints: [`What is the largest valid index of ${size} elements?`, "UBSan knows the array's size."],
              accept: [`index ${index} out of bounds`, "out of bounds"],
            },
          ),
          wrong: ["stack-buffer-overflow", "heap-buffer-overflow", "signed integer overflow"],
        };
      }
      const a = rng.int(10, 99);
      return {
        ...cppError(
          "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
          cppMain(["cstdio"], [`int total = ${a};`, "int count = 0;", 'std::printf("%d\\n", total / count);']),
          "division by zero",
          {
            explanation: "count is 0, and dividing an int by zero is undefined: UBSan reports division by zero.",
            hints: ["What is count?", "Integer division has one value it may never divide by."],
          },
        ),
        wrong: ["signed integer overflow", "floating-point exception", "shift exponent too large"],
      };
    },
  }),
  quick({
    id: "cpp.ub-sanitiser.which-tool",
    concept: "cpp.ub-sanitiser",
    slot: "san-warnings",
    seconds: 35,
    make(rng) {
      const cases: [string, string, string][] = [
        [
          "reading `v[i]` of a `std::vector` after it was freed",
          "AddressSanitizer",
          "UBSan does not track which memory is allocated.",
        ],
        [
          "writing one past the end of a block from `new int[n]`",
          "AddressSanitizer",
          "it poisons the bytes around every heap block.",
        ],
        [
          "a signed `int` addition that overflows",
          "UBSan",
          "it checks every signed addition, which AddressSanitizer never looks at.",
        ],
        ["a shift by 40 of a 32-bit `int`", "UBSan", "it checks every shift's count against the type's width."],
        [
          "memory never freed by the time the program exits",
          "LeakSanitizer",
          "it runs as the program ends, and comes with AddressSanitizer.",
        ],
        [
          "falling off the end of a function that returns `int`",
          "UBSan",
          "it checks the end of every function that must return a value.",
        ],
        [
          "freeing the same block twice",
          "AddressSanitizer",
          "it keeps freed blocks in quarantine and knows they are free.",
        ],
        ["dividing an `int` by zero", "UBSan", "it checks the divisor of every integer division."],
      ];
      const [what, tool, why] = rng.pick(cases);
      const names = ["AddressSanitizer", "UBSan", "LeakSanitizer"];
      const extra = rng.pick(["-Wall", "Valgrind", "-O0"]);
      const name = rng.pick(["parse", "load", "step", "merge", "resize"]);
      return {
        ...word(
          `A test of \`${name}\` has a bug: ${what}. Which tool reports it while the test runs: AddressSanitizer, UBSan or LeakSanitizer?`,
          tool,
          {
            explanation: `${tool}: ${why}`,
            hints: [
              "AddressSanitizer watches memory; UBSan watches operations.",
              "LeakSanitizer looks only at what is left at exit.",
            ],
            check: `${JSON.stringify(Object.fromEntries(cases.map(([w, t]) => [w, t])))}[${JSON.stringify(what)}]`,
          },
        ),
        wrong: [...names.filter((n) => n !== tool), extra].slice(0, 3),
      };
    },
  }),
  short({
    id: "cpp.ub-sanitiser.line",
    concept: "cpp.ub-sanitiser",
    slot: "san-ubsan",
    seconds: 70,
    make(rng) {
      return retry(() => {
        // Several products, one of which overflows an int.
        const names = rng.shuffle(["rows", "cols", "pixels", "bytes", "frames", "voxels", "cells"]).slice(0, 4);
        const values = names.map(() => rng.int(2, 9) * 1000 + rng.int(0, 999));
        const lines = [`int scale = ${rng.int(20, 60)};`];
        const products: string[] = [];
        let bad = -1;
        names.forEach((n, i) => {
          const big = rng.next() < 0.35 && bad === -1;
          const factor = big ? rng.int(300, 900) * 1000 : rng.int(2, 99);
          const product = values[i] * factor;
          if (product > HIGH && bad === -1) bad = i;
          products.push(`int ${n} = ${values[i]} * ${factor};`);
        });
        if (bad === -1) return null;
        lines.push(...products, `std::printf("%d\\n", (${names.join(" + ")}) / scale);`);
        // The sum may overflow too: keep only programs where the bad product is the first overflow.
        const code = cppMain(["cstdio"], lines);
        return cppLine(
          "This program is built with `-fsanitize=undefined` and run. On which line does UBSan report its first error? Count the `#include` as line 1.",
          code,
          lineOf(code, products[bad]),
          {
            explanation: `${products[bad].replace(/;$/, "")} is ${values[bad]} times a factor large enough that the product passes 2,147,483,647, so that line, ${lineOf(code, products[bad])}, overflows first. The products before it fit in an int.`,
            hints: ["Estimate each product.", "The largest int is about 2.1 billion."],
          },
        );
      });
    },
  }),
];

export const generators = generated(templates);
