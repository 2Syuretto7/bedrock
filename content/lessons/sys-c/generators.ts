import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given. */
const main = (body: string[]) =>
  `#include <stdio.h>\n\nint main(void) {\n${body.map((l) => `    ${l}`).join("\n")}\n    return 0;\n}\n`;

/** C's integer division and remainder: the quotient truncated towards zero. */
const cDiv = (a: number, b: number) => Math.trunc(a / b);
const cMod = (a: number, b: number) => a - cDiv(a, b) * b;

const minus = (x: number) => String(x).replace("-", "−");

/** C's signed integer types on 64-bit Linux, smallest first, with their bits. */
const C_TYPES = [
  ["char", 8],
  ["short", 16],
  ["int", 32],
  ["long", 64],
] as const;

const TYPES = [
  { type: "char", size: 1 },
  { type: "short", size: 2 },
  { type: "int", size: 4 },
  { type: "long", size: 8 },
  { type: "double", size: 8 },
] as const;

const WORDS = [
  "pointer",
  "memory",
  "address",
  "compiler",
  "process",
  "terminal",
  "register",
  "integer",
  "boolean",
  "overflow",
  "segment",
  "kernel",
];

const templates: Generator[] = [
  // C programs and their types.
  quick({
    id: "sys.c-basics.divide",
    concept: "sys.c-basics",
    slot: "c-types",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const a = rng.pick([1, -1]) * rng.int(10, 60);
        const b = rng.int(3, 9);
        if (a % b === 0) return null;
        const q = cDiv(a, b);
        const r = cMod(a, b);
        const answer = `${q} ${r}`;
        const floor = Math.floor(a / b);
        const wrong = mistakes(answer, [
          `${floor} ${a - floor * b}`,
          `${q} ${-r}`,
          `${floor} ${r}`,
          `${r} ${q}`,
          `${q + 1} ${r}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cProgram(main([`printf("%d %d\\n", ${a} / ${b}, ${a} % ${b});`]), answer, {
            explanation: `Between two ints, C's / drops the fraction towards zero: ${a} / ${b} is ${q}${
              a < 0 ? `, where Python's // would round down to ${floor}` : ""
            }. % gives what is left over, with the sign of the left side: ${a} − ${q} × ${b} = ${r}.`,
            hints: [
              "Both sides are ints, so the answer is an int.",
              "C drops the fraction towards zero, and (a / b) * b + a % b is a.",
            ],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sys.c-basics.format",
    concept: "sys.c-basics",
    slot: "c-types",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const kind = rng.pick(["hex", "char"] as const);
        if (kind === "hex") {
          const n = rng.int(26, 255);
          const hex = n.toString(16);
          if (!/[a-f]/.test(hex)) return null;
          const answer = `${n} ${hex}`;
          const wrong = mistakes(answer, [`${n} ${hex.toUpperCase()}`, `${n} 0x${hex}`, `${hex} ${n}`]);
          if (wrong.length < 3) return null;
          return {
            ...cProgram(main([`int n = ${n};`, 'printf("%d %x\\n", n, n);']), answer, {
              explanation: `printf replaces each code in its format with the next value: %d writes n in decimal, ${n}, and %x in hex with small letters and no 0x, ${hex}.`,
              hints: ["%d is decimal and %x is hex.", "%x writes the digits alone, with small letters."],
            }),
            wrong,
          };
        }
        const n = rng.pick([rng.int(65, 89), rng.int(97, 121)]);
        const c = String.fromCharCode(n);
        const other = n < 97 ? c.toLowerCase() : c.toUpperCase();
        const answer = `${n} ${c}`;
        const wrong = mistakes(answer, [
          `${n} ${String.fromCharCode(n + 1)}`,
          `${n} ${other}`,
          `${c} ${n}`,
          `${n} ${n}`,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...cProgram(main([`int n = ${n};`, 'printf("%d %c\\n", n, n);']), answer, {
            explanation: `%d writes the number, ${n}, and %c writes the character whose code it is: ${n} is ${c}${
              n < 97 ? ", a capital, since the capitals run from 65" : ", since the small letters run from 97"
            }.`,
            hints: ["%c writes a number as the character with that code.", "'A' is 65 and 'a' is 97."],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sys.c-basics.smallest",
    concept: "sys.c-basics",
    slot: "c-types",
    seconds: 45,
    make(rng) {
      const target = rng.int(1, 3);
      const [name, bits] = C_TYPES[target];
      const low = C_TYPES[target - 1][1];
      const top = Math.min(2 ** (bits - 1) - 1, 10 ** 12);
      const n = rng.pick([1, -1]) * rng.int(2 ** (low - 1) + 1, top);
      const item = word(
        `On 64-bit Linux, which is the smallest of C's signed types char, short, int and long that can hold ${minus(n)}?`,
        name,
        {
          check: `[t for t, b in [("char", 8), ("short", 16), ("int", 32), ("long", 64)] if -(2 ** (b - 1)) <= ${n} < 2 ** (b - 1)][0]`,
          explanation: `A signed type of b bits holds −2 to the b − 1 up to 2 to the b − 1, minus 1. ${minus(n)} is outside the ${low}-bit range of ${C_TYPES[target - 1][0]}, from ${minus(-(2 ** (low - 1)))} to ${2 ** (low - 1) - 1}, but inside the ${bits}-bit range of ${name}.`,
          hints: [
            "char, short, int and long are 1, 2, 4 and 8 bytes on 64-bit Linux.",
            "A signed 16-bit type holds −32768 to 32767.",
          ],
        },
      );
      return { ...item, wrong: C_TYPES.map(([t]) => t).filter((t) => t !== name) };
    },
  }),
  short({
    id: "sys.c-basics.mixed",
    concept: "sys.c-basics",
    slot: "c-types",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const b = rng.pick([2, 4, 5]);
        const a = rng.pick([1, -1]) * rng.int(b + 1, 60);
        if (a % b === 0) return null;
        const x = cDiv(a, b).toFixed(2);
        const y = (a / b).toFixed(2);
        return cProgram(
          main([
            `int a = ${a}, b = ${b};`,
            "double x = a / b * 1.0;",
            "double y = 1.0 * a / b;",
            'printf("%.2f %.2f\\n", x, y);',
          ]),
          `${x} ${y}`,
          {
            explanation: `C works from left to right. In x, a / b comes first, between two ints, so the fraction is dropped towards zero: ${cDiv(a, b)}. Only then does * 1.0 make it a double, ${x}. In y, 1.0 * a is a double first, so the division is exact: ${y}.`,
            hints: [
              "* and / work from left to right.",
              "A division between two ints drops its fraction, whatever comes after.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.c-basics.write",
    concept: "sys.c-basics",
    slot: "c-types",
    make(rng) {
      const kind = rng.pick(["average", "format"] as const);
      if (kind === "format") {
        const a = rng.int(1, 99);
        const b = rng.int(2, 40);
        return program(
          `C's \`printf\` replaces each \`%d\` in its format with the next of its values, and writes \`%%\` as one \`%\`. Define \`c_format(fmt, values)\` that does the same for a format and a list of ints, returning the text, without Python's own \`%\` formatting. Then print \`c_format("%d%% of %d", [${a}, ${b}])\`.`,
          {
            fileName: "c_format.py",
            starterCode: "def c_format(fmt, values):\n    return fmt\n",
            tests: `def test_plain():\n    expect_equal(c_format("no codes", []), "no codes")\n    expect_equal(c_format("%d", [7]), "7")\n\n\ndef test_several():\n    expect_equal(c_format("%d + %d = %d", [2, 3, 5]), "2 + 3 = 5")\n    expect_equal(c_format("%d,%d", [-1, 10]), "-1,10")\n\n\ndef test_percent():\n    expect_equal(c_format("100%%", []), "100%")\n    expect_equal(c_format("%d%%", [50]), "50%")\n    expect_equal(c_format("%%d", []), "%d")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${a}% of ${b}\n`)})\n`,
          },
          `def c_format(fmt, values):\n    out = ""\n    i = 0\n    k = 0\n    while i < len(fmt):\n        if fmt[i] == "%" and fmt[i + 1] == "d":\n            out += str(values[k])\n            k += 1\n            i += 2\n        elif fmt[i] == "%" and fmt[i + 1] == "%":\n            out += "%"\n            i += 2\n        else:\n            out += fmt[i]\n            i += 1\n    return out\n\n\nprint(c_format("%d%% of %d", [${a}, ${b}]))\n`,
          [
            "Walk along the format with an index, and look at the character after each %.",
            "Keep a second index for the next value to use.",
          ],
        );
      }
      const xs = Array.from({ length: 4 }, () => rng.pick([1, -1]) * rng.int(1, 30));
      const total = xs.reduce((s, x) => s + x, 0);
      return program(
        `A C function averages ints as \`total / n\`, both ints, so the answer is an int with its fraction dropped towards zero. Define \`c_average(xs)\` that gives the same answer for a list of ints, which is never empty. Then print \`c_average([${xs.join(", ")}])\`.`,
        {
          fileName: "average.py",
          starterCode: "def c_average(xs):\n    return sum(xs) // len(xs)\n",
          tests: `def test_exact():\n    expect_equal(c_average([2, 4, 6]), 4)\n\n\ndef test_positive():\n    expect_equal(c_average([1, 2]), 1)\n    expect_equal(c_average([5, 5, 6]), 5)\n\n\ndef test_negative():\n    expect_equal(c_average([-1, -2]), -1)\n    expect_equal(c_average([-7, 0]), -3)\n    expect_equal(c_average([3, -10]), -3)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${cDiv(total, xs.length)}\n`)})\n`,
        },
        `def c_average(xs):\n    total = sum(xs)\n    n = len(xs)\n    q = abs(total) // n\n    return -q if total < 0 else q\n\n\nprint(c_average([${xs.join(", ")}]))\n`,
        [
          "Python's // rounds down, which differs from C's / when the total is negative.",
          "Divide the size of the total, then put the sign back.",
        ],
      );
    },
  }),

  // Arrays and strings.
  quick({
    id: "sys.c-arrays.sizeof",
    concept: "sys.c-arrays",
    slot: "c-arrays",
    seconds: 40,
    make(rng) {
      const { type, size } = rng.pick(TYPES);
      const n = rng.int(3, 24);
      const value = n * size;
      const item = number(`On 64-bit Linux, what is \`sizeof xs\` after \`${type} xs[${n}];\`?`, value, {
        check: `${n} * ${size}`,
        explanation: `sizeof gives bytes, not elements. A ${type} takes ${size} ${size === 1 ? "byte" : "bytes"} on 64-bit Linux, so ${n} of them take ${value}.`,
        hints: [`How many bytes does one ${type} take?`, "sizeof counts bytes."],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [n, value * 2, n * (size === 4 ? 8 : 4), value + size].map(String)),
      };
    },
  }),
  short({
    id: "sys.c-arrays.loop",
    concept: "sys.c-arrays",
    slot: "c-arrays",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const xs = Array.from({ length: 6 }, () => rng.int(1, 20));
        const kind = rng.pick(["even", "above", "odd index"] as const);
        const t = rng.int(6, 14);
        const test = { even: "xs[i] % 2 == 0", above: `xs[i] > ${t}`, "odd index": "i % 2 == 1" }[kind];
        const keep = xs.filter((x, i) => ({ even: x % 2 === 0, above: x > t, "odd index": i % 2 === 1 })[kind]);
        if (keep.length < 2 || keep.length > 4) return null;
        const total = keep.reduce((s, x) => s + x, 0);
        return cProgram(
          main([
            `int xs[] = {${xs.join(", ")}};`,
            "int n = sizeof xs / sizeof xs[0];",
            "int total = 0;",
            "for (int i = 0; i < n; i++) {",
            `    if (${test}) {`,
            "        total += xs[i];",
            "    }",
            "}",
            'printf("%d %d\\n", n, total);',
          ]),
          `6 ${total}`,
          {
            explanation: `n is the array's bytes over one int's bytes, 24 / 4 = 6. The loop visits i from 0 to 5 and adds each element where ${test}: ${keep.join(" + ")} = ${total}.`,
            hints: ["sizeof xs / sizeof xs[0] is the number of elements.", `Which elements pass the test ${test}?`],
          },
        );
      });
    },
  }),
  quick({
    id: "sys.c-arrays.char",
    concept: "sys.c-arrays",
    slot: "c-strings",
    seconds: 50,
    make(rng) {
      const start = rng.int(0, 19);
      const k = rng.int(1, 6);
      const from = String.fromCharCode(97 + start);
      const to = String.fromCharCode(97 + start + k);
      const code = 97 + start + k;
      const answer = `${to} ${code}`;
      const wrong = mistakes(answer, [
        `${String.fromCharCode(code - 1)} ${code - 1}`,
        `${to.toUpperCase()} ${code - 32}`,
        `${from} ${97 + start}`,
        `${String.fromCharCode(code + 1)} ${code + 1}`,
      ]);
      return {
        ...cProgram(main([`char c = '${from}' + ${k};`, 'printf("%c %d\\n", c, c);']), answer, {
          explanation: `A char is a small integer: '${from}' is ${97 + start}, so c is ${code}, the code of ${to}. %c prints it as the character and %d as the number.`,
          hints: ["'a' is 97, and the letters follow in order.", "%c prints a number as its character."],
        }),
        wrong,
      };
    },
  }),
  slow({
    id: "sys.c-arrays.write",
    concept: "sys.c-arrays",
    slot: "c-strings",
    make(rng) {
      const kind = rng.pick(["atoi", "shift"] as const);
      if (kind === "atoi") {
        const text = rng.pick(["  42abc", "-17 apples", "+8", "300px", "  -5", "7.5", "12 34", "0x1F"]);
        const m = /^\s*([+-]?)(\d*)/.exec(text)!;
        const value = m[2] ? Number(m[1] + m[2]) : 0;
        return program(
          `C's \`atoi\` reads a whole number from the start of a string: it skips spaces, takes one optional + or − sign, then as many digits as follow, and stops at the first character that is not a digit, giving 0 if there are no digits. Define \`atoi(text)\` that does the same with a Python string, without \`int()\` on the whole of it. Then print \`atoi(${JSON.stringify(text)})\`.`,
          {
            fileName: "atoi.py",
            starterCode: "def atoi(text):\n    return 0\n",
            tests: `def test_plain():\n    expect_equal(atoi("123"), 123)\n    expect_equal(atoi("0"), 0)\n\n\ndef test_stops_at_a_non_digit():\n    expect_equal(atoi("12ab"), 12)\n    expect_equal(atoi("9 lives"), 9)\n    expect_equal(atoi("abc"), 0)\n    expect_equal(atoi(""), 0)\n\n\ndef test_spaces_and_signs():\n    expect_equal(atoi("   7"), 7)\n    expect_equal(atoi("-45x"), -45)\n    expect_equal(atoi("+3"), 3)\n    expect_equal(atoi("- 3"), 0)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${value}\n`)})\n`,
          },
          `def atoi(text):\n    i = 0\n    while i < len(text) and text[i] == " ":\n        i += 1\n    sign = 1\n    if i < len(text) and text[i] in "+-":\n        if text[i] == "-":\n            sign = -1\n        i += 1\n    value = 0\n    while i < len(text) and "0" <= text[i] <= "9":\n        value = value * 10 + ord(text[i]) - ord("0")\n        i += 1\n    return sign * value\n\n\nprint(atoi(${JSON.stringify(text)}))\n`,
          [
            "Keep an index i, and move it past the spaces, then past a sign.",
            "Each digit makes the value ten times bigger plus the digit, as C does with c - '0'.",
          ],
        );
      }
      const k = rng.int(1, 25);
      const word = rng.pick(WORDS);
      const shifted = [...word].map((c) => String.fromCharCode(97 + ((c.charCodeAt(0) - 97 + k) % 26))).join("");
      return program(
        `In C a letter is shifted along the alphabet as \`'a' + (c - 'a' + k) % 26\`, treating each char as its code. Define \`shift(text, k)\` that shifts every letter of a text of small letters a to z by \`k\` places this way, with \`ord\` and \`chr\`, wrapping from z back to a. Then print \`shift("${word}", ${k})\`.`,
        {
          fileName: "shift.py",
          starterCode: "def shift(text, k):\n    return text\n",
          tests: `def test_small_shifts():\n    expect_equal(shift("abc", 1), "bcd")\n    expect_equal(shift("hal", 1), "ibm")\n\n\ndef test_wraps():\n    expect_equal(shift("xyz", 3), "abc")\n    expect_equal(shift("z", 1), "a")\n\n\ndef test_back_again():\n    expect_equal(shift(shift("pointer", 7), 19), "pointer")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${shifted}\n`)})\n`,
        },
        `def shift(text, k):\n    out = ""\n    for c in text:\n        out += chr(ord("a") + (ord(c) - ord("a") + k) % 26)\n    return out\n\n\nprint(shift("${word}", ${k}))\n`,
        ['ord(c) - ord("a") is the letter\'s place, 0 to 25.', 'Add k, take it modulo 26, and add ord("a") back.'],
      );
    },
  }),
];

export const generators = generated(templates);
