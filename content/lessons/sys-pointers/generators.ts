import "server-only";
import { mistakes } from "@/content/algebra";
import { cProgram, number, program, quick, retry, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given, after any functions it calls. */
const withMain = (body: string[], before: string[] = []) =>
  `#include <stdio.h>\n\n${before.length ? `${before.join("\n")}\n\n` : ""}int main(void) {\n${body.map((l) => `    ${l}`).join("\n")}\n    return 0;\n}\n`;
const main = (body: string[]) => withMain(body);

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
  // Pointers.
  quick({
    id: "sys.pointers.deref",
    concept: "sys.pointers",
    slot: "ptr-basics",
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
  quick({
    id: "sys.pointers.calls",
    concept: "sys.pointers",
    slot: "ptr-calls",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const a = rng.int(2, 20);
        const b = rng.int(2, 9);
        const op = rng.pick(["+", "*"] as const);
        const changed = op === "+" ? a + b : a * b;
        const answer = `${changed} ${b}`;
        const wrong = mistakes(answer, [`${a} ${b}`, `${changed} ${2 * b}`, `${a} ${2 * b}`, `${changed} ${changed}`]);
        if (wrong.length < 3) return null;
        return {
          ...cProgram(
            withMain(
              [`int a = ${a}, b = ${b};`, "update(&a, b);", 'printf("%d %d\\n", a, b);'],
              ["void update(int *p, int q) {", `    *p = *p ${op} q;`, "    q = q * 2;", "}"],
            ),
            answer,
            {
              explanation: `update is given the address of a, so *p is a itself, and a becomes ${a} ${op === "+" ? "+" : "×"} ${b} = ${changed}. q is only a copy of b, so doubling q leaves b at ${b}.`,
              hints: [
                "Which argument is an address, and which a copy?",
                "Changing a copy never changes the caller's variable.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "sys.pointers.out",
    concept: "sys.pointers",
    slot: "ptr-calls",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const n = rng.pick([1, -1]) * rng.int(12, 99);
        if (n % 10 === 0) return null;
        const t1 = cDiv(n, 10);
        const u1 = cMod(n, 10);
        const m = t1 * u1;
        const u2 = cDiv(m, 10);
        const t2 = cMod(m, 10);
        return cProgram(
          withMain(
            ["int t = 0, u = 0;", `split(${n}, &t, &u);`, "split(t * u, &u, &t);", 'printf("%d %d\\n", t, u);'],
            ["void split(int n, int *tens, int *units) {", "    *tens = n / 10;", "    *units = n % 10;", "}"],
          ),
          `${t2} ${u2}`,
          {
            explanation: `The first call writes ${n} / 10 = ${t1} into t and ${n} % 10 = ${u1} into u. The second is given ${t1} × ${u1} = ${m}, with the addresses the other way round, so its tens, ${u2}, go into u and its units, ${t2}, into t.`,
            hints: [
              "C's / and % drop the fraction towards zero, and % takes the sign of the left side.",
              "In the second call, which variable does tens point at?",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.pointers.write",
    concept: "sys.pointers",
    slot: "ptr-calls",
    make(rng) {
      const kind = rng.pick(["minmax", "sort3"] as const);
      if (kind === "minmax") {
        const xs = Array.from({ length: 5 }, () => rng.int(1, 99));
        const memory = [0, 0, 0, 0];
        memory[0] = Math.min(...xs);
        memory[2] = Math.max(...xs);
        return program(
          `A C function returns two answers by writing them through pointers. Model memory as a list and an address as an index into it. Define \`minmax(xs, memory, lo, hi)\` that writes the smallest of the non-empty list \`xs\` at address \`lo\` and the largest at address \`hi\`, in that order, and returns nothing. Then, with \`memory = [0, 0, 0, 0]\`, call \`minmax([${xs.join(", ")}], memory, 0, 2)\` and print \`memory\`.`,
          {
            fileName: "minmax.py",
            starterCode: `def minmax(xs, memory, lo, hi):\n    pass\n\n\nmemory = [0, 0, 0, 0]\n`,
            tests: `def test_writes_both():\n    memory = [0, 0, 0]\n    expect_equal(minmax([4, 1, 3], memory, 0, 2), None)\n    expect_equal(memory, [1, 0, 4])\n\n\ndef test_other_addresses():\n    memory = [9, 9, 9, 9]\n    minmax([5], memory, 3, 1)\n    expect_equal(memory, [9, 5, 9, 5])\n\n\ndef test_same_address():\n    memory = [0]\n    minmax([2, 8, 6], memory, 0, 0)\n    expect_equal(memory, [8])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${memory.join(", ")}]\n`)})\n`,
          },
          `def minmax(xs, memory, lo, hi):\n    memory[lo] = min(xs)\n    memory[hi] = max(xs)\n\n\nmemory = [0, 0, 0, 0]\nminmax([${xs.join(", ")}], memory, 0, 2)\nprint(memory)\n`,
          [
            "memory[lo] = ... writes at the address lo, as *lo = ... does in C.",
            "When lo and hi are the same address, the second write is the one that stays.",
          ],
        );
      }
      const values = rng.shuffle([rng.int(1, 30), rng.int(31, 60), rng.int(61, 99)]);
      const memory = [0, ...values];
      const sorted = [0, ...[...values].sort((x, y) => x - y)];
      return program(
        `Model memory as a list and an address as an index into it. Define \`swap(memory, p, q)\`, which swaps the values at addresses \`p\` and \`q\`, and \`sort3(memory, a, b, c)\`, which puts the values at the three addresses into increasing order using only calls to \`swap\`, as a C function given three pointers would. Then, with \`memory = ${JSON.stringify(memory).replace(/,/g, ", ")}\`, call \`sort3(memory, 1, 2, 3)\` and print \`memory\`.`,
        {
          fileName: "sort_three.py",
          starterCode: `def swap(memory, p, q):\n    pass\n\n\ndef sort3(memory, a, b, c):\n    pass\n\n\nmemory = ${JSON.stringify(memory).replace(/,/g, ", ")}\n`,
          tests: `def test_swap():\n    memory = [1, 2, 3]\n    swap(memory, 0, 2)\n    expect_equal(memory, [3, 2, 1])\n    swap(memory, 1, 1)\n    expect_equal(memory, [3, 2, 1])\n\n\ndef test_every_order():\n    for start in [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]:\n        memory = [0] + start\n        sort3(memory, 1, 2, 3)\n        expect_equal(memory, [0, 1, 2, 3])\n\n\ndef test_other_addresses():\n    memory = [9, 0, 5, 0, 1]\n    sort3(memory, 4, 0, 2)\n    expect_equal(memory, [5, 0, 9, 0, 1])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${sorted.join(", ")}]\n`)})\n`,
        },
        `def swap(memory, p, q):\n    memory[p], memory[q] = memory[q], memory[p]\n\n\ndef sort3(memory, a, b, c):\n    if memory[a] > memory[b]:\n        swap(memory, a, b)\n    if memory[b] > memory[c]:\n        swap(memory, b, c)\n    if memory[a] > memory[b]:\n        swap(memory, a, b)\n\n\nmemory = ${JSON.stringify(memory).replace(/,/g, ", ")}\nsort3(memory, 1, 2, 3)\nprint(memory)\n`,
        [
          "Compare the values at two addresses and swap them if they are out of order.",
          "Three compare-and-swaps, first and second, second and third, then first and second again, sort three values.",
        ],
      );
    },
  }),

  // Pointer arithmetic.
  quick({
    id: "sys.pointer-arithmetic.arith",
    concept: "sys.pointer-arithmetic",
    slot: "ptr-arith",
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
    id: "sys.pointer-arithmetic.address",
    concept: "sys.pointer-arithmetic",
    slot: "ptr-arith",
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
  short({
    id: "sys.pointer-arithmetic.grid",
    concept: "sys.pointer-arithmetic",
    slot: "ptr-arith",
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
    id: "sys.pointer-arithmetic.walk",
    concept: "sys.pointer-arithmetic",
    slot: "ptr-arrays",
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
    id: "sys.pointer-arithmetic.write",
    concept: "sys.pointer-arithmetic",
    slot: "ptr-arrays",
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
