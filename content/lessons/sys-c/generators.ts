import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given. */
const main = (body: string[]) =>
  `#include <stdio.h>\n\nint main(void) {\n${body.map((l) => `    ${l}`).join("\n")}\n    return 0;\n}\n`;

/** C's integer division and remainder: the quotient truncated towards zero. */
const cDiv = (a: number, b: number) => Math.trunc(a / b);
const cMod = (a: number, b: number) => a - cDiv(a, b) * b;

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
  // C programs, types, arrays and strings.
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
    id: "sys.c-basics.sizeof",
    concept: "sys.c-basics",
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
  quick({
    id: "sys.c-basics.char",
    concept: "sys.c-basics",
    slot: "c-arrays",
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
  short({
    id: "sys.c-basics.loop",
    concept: "sys.c-basics",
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
  slow({
    id: "sys.c-basics.write",
    concept: "sys.c-basics",
    slot: "c-types",
    make(rng) {
      const kind = rng.pick(["atoi", "average", "shift"] as const);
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
      if (kind === "average") {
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

  // Pointers.
  quick({
    id: "sys.pointers.arith",
    concept: "sys.pointers",
    slot: "c-pointers",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const xs = Array.from({ length: 6 }, (_, i) => (i + 1) * 10 + rng.int(1, 9));
        const k = rng.int(1, 3);
        const j = rng.pick([-1, 1, 2]);
        if (k + j < 0 || k + j > 5) return null;
        const answer = `${xs[k]} ${xs[k + j]}`;
        const wrong = mistakes(
          answer,
          [
            `${xs[k - 1]} ${xs[k + j - 1]}`,
            `${xs[k + 1]} ${xs[k + j + 1]}`,
            `${xs[k]} ${xs[j < 0 ? 0 : j]}`,
            `${xs[k] + j} ${xs[k + j]}`,
          ].filter((w) => !w.includes("undefined")),
        );
        if (wrong.length < 3) return null;
        return {
          ...cProgram(
            main([`int xs[6] = {${xs.join(", ")}};`, `int *p = xs + ${k};`, `printf("%d %d\\n", *p, p[${j}]);`]),
            answer,
            {
              explanation: `xs + ${k} points at xs[${k}], which is ${xs[k]}. p[${j}] is *(p ${j < 0 ? "−" : "+"} ${Math.abs(j)}), counted from where p points, so it is xs[${k + j}], which is ${xs[k + j]}.`,
              hints: [`Which element does xs + ${k} point at?`, "p[i] means *(p + i)."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "sys.pointers.address",
    concept: "sys.pointers",
    slot: "c-pointers",
    seconds: 45,
    make(rng) {
      const { type, size } = rng.pick(TYPES);
      const base = rng.pick([1000, 1200, 2000, 2400, 4000, 4096, 8000, 6000]);
      const i = rng.int(2, 9);
      const value = base + i * size;
      const item = number(
        `An array \`xs\` of \`${type}\` starts at address ${base}. At what address does \`xs[${i}]\` start?`,
        value,
        {
          check: `${base} + ${i} * ${size}`,
          explanation: `A ${type} takes ${size} ${size === 1 ? "byte" : "bytes"}, and xs[${i}] is ${i} elements after the start: ${base} + ${i} × ${size} = ${value}.`,
          hints: [`How many bytes does one ${type} take?`, "Indexes count elements from 0."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [base + i, base + (i + 1) * size, base + i * size * 2, base + (i - 1) * size].map(String),
        ),
      };
    },
  }),
  quick({
    id: "sys.pointers.deref",
    concept: "sys.pointers",
    slot: "c-pointers",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const a0 = rng.int(2, 9);
        const b0 = rng.int(2, 9);
        const m = rng.int(2, 4);
        const d = rng.int(1, 9);
        const a = a0 * m;
        const b = b0 + a;
        if (a0 === b0) return null;
        const answer = `${a} ${b + d}`;
        const wrong = mistakes(answer, [`${a0} ${b + d}`, `${a} ${b0 + d}`, `${a + d} ${b}`, `${a} ${b}`]);
        if (wrong.length < 3) return null;
        return {
          ...cProgram(
            main([
              `int a = ${a0}, b = ${b0};`,
              "int *p = &a;",
              `*p = *p * ${m};`,
              "p = &b;",
              "*p = *p + a;",
              `b = b + ${d};`,
              'printf("%d %d\\n", a, *p);',
            ]),
            answer,
            {
              explanation: `p first points at a, so *p = *p * ${m} makes a ${a}. Then p points at b, so *p = *p + a makes b ${b0} + ${a} = ${b}, and b = b + ${d} makes it ${b + d}. *p reads b, so the line prints ${a} and ${b + d}.`,
              hints: ["*p is whichever variable p points at just then.", "Follow a and b through each line."],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sys.pointers.grid",
    concept: "sys.pointers",
    slot: "c-pointers",
    seconds: 90,
    make(rng) {
      const rows = rng.int(3, 6);
      const cols = rng.int(3, 8);
      const { type, size } = rng.pick(TYPES.filter((t) => t.type !== "char"));
      const i = rng.int(1, rows - 1);
      const j = rng.int(0, cols - 1);
      const base = rng.pick([1000, 2000, 4000, 8000]);
      const value = base + (i * cols + j) * size;
      return number(
        `\`${type} grid[${rows}][${cols}];\` holds its ${type}s row after row, ${cols} to a row, starting at address ${base}. At what address does \`grid[${i}][${j}]\` start?`,
        value,
        {
          check: `${base} + (${i} * ${cols} + ${j}) * ${size}`,
          explanation: `Before grid[${i}][${j}] come ${i} whole ${i === 1 ? "row" : "rows"} of ${cols} and ${j} more: ${i} × ${cols} + ${j} = ${i * cols + j} elements of ${size} bytes, which is ${(i * cols + j) * size} bytes. So it starts at ${base} + ${(i * cols + j) * size} = ${value}.`,
          hints: [`How many elements come before grid[${i}][${j}]?`, `How many bytes does one ${type} take?`],
        },
      );
    },
  }),
  short({
    id: "sys.pointers.walk",
    concept: "sys.pointers",
    slot: "c-pointers",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const word = rng.pick(WORDS);
        const [x, y] = rng.shuffle([..."aeiort"]).slice(0, 2);
        const n = [...word].filter((c) => c === x || c === y).length;
        if (n === 0) return null;
        return cProgram(
          main([
            `char s[] = "${word}";`,
            "char *p = s;",
            "int n = 0;",
            "while (*p != '\\0') {",
            `    if (*p == '${x}' || *p == '${y}') {`,
            "        n++;",
            "    }",
            "    p++;",
            "}",
            'printf("%d %td\\n", n, p - s);',
          ]),
          `${n} ${word.length}`,
          {
            explanation: `p walks along "${word}" a char at a time until it reaches the zero byte, and n counts each ${x} and ${y} on the way: ${n}. The loop stops with p on the zero, ${word.length} chars after the start, so p − s is ${word.length}.`,
            hints: [
              "p++ moves p one char on, and the loop stops at the zero byte.",
              "p − s is how many chars p has moved.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.pointers.write",
    concept: "sys.pointers",
    slot: "c-calls",
    make(rng) {
      const kind = rng.pick(["memchr", "strcmp", "reverse"] as const);
      if (kind === "memchr") {
        const word = rng.pick(WORDS);
        const c = rng.pick([...word]);
        return program(
          `C's \`memchr(p, c, n)\` looks at the \`n\` bytes from address \`p\` and returns the address of the first that equals \`c\`, or NULL. With memory modelled as a \`bytearray\` and addresses as indexes, define \`memchr(memory, p, c, n)\` that does the same, returning \`None\` for NULL. Then, with \`memory = bytearray(b"..${word}")\`, print \`memchr(memory, 2, ord("${c}"), ${word.length})\`.`,
          {
            fileName: "memchr.py",
            starterCode: "def memchr(memory, p, c, n):\n    return None\n",
            tests: `def test_found():\n    memory = bytearray(b"abcabc")\n    expect_equal(memchr(memory, 0, ord("c"), 6), 2)\n    expect_equal(memchr(memory, 3, ord("a"), 3), 3)\n\n\ndef test_not_found():\n    memory = bytearray(b"abcabc")\n    expect_equal(memchr(memory, 0, ord("z"), 6), None)\n    expect_equal(memchr(memory, 0, ord("c"), 2), None)\n    expect_equal(memchr(memory, 1, ord("a"), 0), None)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${2 + word.indexOf(c)}\n`)})\n`,
          },
          `def memchr(memory, p, c, n):\n    for i in range(p, p + n):\n        if memory[i] == c:\n            return i\n    return None\n\n\nmemory = bytearray(b"..${word}")\nprint(memchr(memory, 2, ord("${c}"), ${word.length}))\n`,
          ["Look at the addresses p, p + 1, up to p + n − 1.", "Return the address, not the byte, of the first match."],
        );
      }
      if (kind === "strcmp") {
        const [a, b] = rng.shuffle([...WORDS]).slice(0, 2);
        let i = 0;
        while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
        const diff = (a.charCodeAt(i) || 0) - (b.charCodeAt(i) || 0);
        return program(
          `C's \`strcmp(a, b)\` walks two strings together and returns the difference of the first bytes that differ, the zero byte counting as 0, or 0 if they are equal. With memory modelled as a \`bytearray\` and addresses as indexes, define \`strcmp(memory, a, b)\` for C strings at the addresses \`a\` and \`b\`. Then, with \`memory = bytearray(b"${a}\\x00${b}\\x00")\`, print \`strcmp(memory, 0, ${a.length + 1})\`.`,
          {
            fileName: "strcmp.py",
            starterCode: "def strcmp(memory, a, b):\n    return 0\n",
            tests: `def test_equal():\n    memory = bytearray(b"cat\\x00cat\\x00")\n    expect_equal(strcmp(memory, 0, 4), 0)\n\n\ndef test_differ():\n    memory = bytearray(b"cat\\x00cot\\x00")\n    expect_equal(strcmp(memory, 0, 4), ord("a") - ord("o"))\n    expect_equal(strcmp(memory, 4, 0), ord("o") - ord("a"))\n\n\ndef test_prefix():\n    memory = bytearray(b"ca\\x00cat\\x00")\n    expect_equal(strcmp(memory, 0, 3), -ord("t"))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${diff}\n`)})\n`,
          },
          `def strcmp(memory, a, b):\n    while memory[a] != 0 and memory[a] == memory[b]:\n        a += 1\n        b += 1\n    return memory[a] - memory[b]\n\n\nmemory = bytearray(b"${a}\\x00${b}\\x00")\nprint(strcmp(memory, 0, ${a.length + 1}))\n`,
          [
            "Move both addresses on together while the bytes match and the first string has not ended.",
            "Then return the difference of the bytes where you stopped.",
          ],
        );
      }
      const xs = Array.from({ length: rng.int(5, 8) }, () => rng.int(1, 99));
      const i = rng.int(0, 1);
      const j = xs.length - 1 - rng.int(0, 1);
      const out = [...xs.slice(0, i), ...xs.slice(i, j + 1).reverse(), ...xs.slice(j + 1)];
      return program(
        `In C an array is reversed between two places with two pointers, one from each end, swapping and moving towards each other until they meet. Define \`reverse_between(xs, i, j)\` that reverses the elements of the list \`xs\` from index \`i\` to index \`j\`, both included, in place, the same way, with two indexes and no slicing. Then print \`xs\` after \`reverse_between(xs, ${i}, ${j})\`, with \`xs = [${xs.join(", ")}]\`.`,
        {
          fileName: "reverse.py",
          starterCode: `def reverse_between(xs, i, j):\n    pass\n\n\nxs = [${xs.join(", ")}]\n`,
          tests: `def test_whole():\n    ys = [1, 2, 3, 4]\n    reverse_between(ys, 0, 3)\n    expect_equal(ys, [4, 3, 2, 1])\n\n\ndef test_middle():\n    ys = [1, 2, 3, 4, 5]\n    reverse_between(ys, 1, 3)\n    expect_equal(ys, [1, 4, 3, 2, 5])\n\n\ndef test_one():\n    ys = [7, 8]\n    reverse_between(ys, 1, 1)\n    expect_equal(ys, [7, 8])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${out.join(", ")}]\n`)})\n`,
        },
        `def reverse_between(xs, i, j):\n    while i < j:\n        xs[i], xs[j] = xs[j], xs[i]\n        i += 1\n        j -= 1\n\n\nxs = [${xs.join(", ")}]\nreverse_between(xs, ${i}, ${j})\nprint(xs)\n`,
        ["Swap xs[i] and xs[j], then move i up and j down.", "Stop once i is no longer below j."],
      );
    },
  }),
];

export const generators = generated(templates);
