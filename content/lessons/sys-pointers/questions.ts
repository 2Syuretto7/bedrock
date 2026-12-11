import "server-only";
import { written } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given. */
const main = (body: string, before = "") =>
  `#include <stdio.h>\n\n${before}int main(void) {\n${body
    .replace(/\n$/, "")
    .split("\n")
    .map((l) => (l ? `    ${l}` : ""))
    .join("\n")}\n    return 0;\n}\n`;

/** The questions written for Pointers, each served as written. */
export const questions = [
  // Pointers.
  written({
    id: "p-deref",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ptr-basics",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('int x = 5;\nint *p = &x;\n*p = *p * 3;\nx = x + 1;\nprintf("%d %d\\n", x, *p);\n'),
    },
    key: { kind: "output", expected: "16 16" },
    wrong: ["15 16", "16 15", "6 15"],
    explanation:
      "p holds the address of x, so *p is x itself. *p = *p * 3 makes x 15, and x + 1 makes it 16. *p reads x again, so it is 16 too: they are one int, not two.",
    hints: ["*p and x are the same int.", "Follow x through each line."],
  }),
  written({
    id: "p-address-of",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ptr-basics",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('int x = 5;\nint *p = &x;\n*p += 3;\nprintf("%d %d\\n", x, *p);\n'),
    },
    key: { kind: "output", expected: "8 8" },
    wrong: ["5 8", "8 5", "5 5"],
    explanation:
      "p holds the address of x, so *p is x itself. *p += 3 adds 3 to x, making it 8, and reading x or *p reads the same int.",
    hints: ["Whose address does p hold?", "*p and x are the same four bytes."],
  }),
  written({
    id: "p-two-pointers",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ptr-basics",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('int a = 1, b = 2;\nint *p = &a, *q = &b;\n*p = *q;\n*q = 5;\nprintf("%d %d\\n", a, b);\n'),
    },
    key: { kind: "output", expected: "2 5" },
    wrong: ["5 5", "1 5", "2 2"],
    explanation:
      "*p = *q copies the int b holds, 2, into a; it does not make p point at b. Then *q = 5 sets b, and a keeps its 2.",
    hints: ["*p = *q copies a value, not an address.", "Which variable does each pointer reach?"],
  }),
  written({
    id: "p-write-memory",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 1,
    slot: "ptr-basics",
    prompt:
      "Memory is modelled as a `bytearray`, and an address as an index into it. Define `load_int(memory, address)` that returns the signed 4-byte little-endian int at `address`, as `*p` would for an int pointer, and `store_int(memory, address, value)` that writes one there. Then, with `memory = bytearray(16)`, store 7 at address 4 and -2 at address 8, and print `load_int(memory, 4) + load_int(memory, 8)` and `memory[8:12].hex()` on one line.",
    question: {
      kind: "code",
      fileName: "memory.py",
      starterCode:
        "def load_int(memory, address):\n    return 0\n\n\ndef store_int(memory, address, value):\n    pass\n\n\nmemory = bytearray(16)\n",
      tests: `def test_store():
    memory = bytearray(8)
    store_int(memory, 0, 258)
    expect_equal(memory[:4], bytearray(b"\\x02\\x01\\x00\\x00"))
    store_int(memory, 4, -1)
    expect_equal(memory[4:], bytearray(b"\\xff\\xff\\xff\\xff"))


def test_load():
    memory = bytearray(b"\\x00\\x10\\x00\\x00\\x00\\xfe\\xff\\xff\\xff")
    expect_equal(load_int(memory, 0), 4096)
    expect_equal(load_int(memory, 5), -2)


def test_round_trip():
    memory = bytearray(12)
    for value in [0, 1, -1, 2 ** 31 - 1, -(2 ** 31), 123456]:
        store_int(memory, 4, value)
        expect_equal(load_int(memory, 4), value)
        expect_equal(memory[:4], bytearray(4))


def test_program():
    expect_equal(output(), "5 feffffff\\n")
`,
    },
    solution: `def load_int(memory, address):
    return int.from_bytes(memory[address:address + 4], "little", signed=True)


def store_int(memory, address, value):
    memory[address:address + 4] = value.to_bytes(4, "little", signed=True)


memory = bytearray(16)
store_int(memory, 4, 7)
store_int(memory, 8, -2)
print(load_int(memory, 4) + load_int(memory, 8), memory[8:12].hex())
`,
    hints: [
      "An int at an address is the four bytes from that address, lowest first.",
      "int.from_bytes and to_bytes both take signed=True; assigning to a slice of a bytearray writes bytes in place.",
    ],
  }),
  written({
    id: "p-swap",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ptr-calls",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int x = 1, y = 2;\nswap_copies(x, y);\nprintf("%d %d ", x, y);\nswap(&x, &y);\nprintf("%d %d\\n", x, y);\n',
        "void swap_copies(int a, int b) {\n    int t = a;\n    a = b;\n    b = t;\n}\n\nvoid swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\n\n",
      ),
    },
    key: { kind: "output", expected: "1 2 2 1" },
    wrong: ["2 1 2 1", "1 2 1 2", "2 1 1 2"],
    explanation:
      "swap_copies is given copies of x and y and swaps the copies, which leaves x and y as they were: 1 2. swap is given their addresses, so *a and *b are x and y themselves, and it swaps them: 2 1.",
    hints: ["C passes every argument by value.", "Which function is given the addresses of x and y?"],
  }),
  written({
    id: "p-null",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ptr-calls",
    prompt: "A C program follows a pointer that holds `NULL`, and Linux stops it at once. What is this failure called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "segmentation fault", accept: ["segfault", "sigsegv", "seg fault"] },
    wrong: ["stack overflow", "buffer overflow", "null reference"],
    explanation:
      "NULL points nowhere, and the memory near address 0 belongs to no program. Touching it, or any address the program was not given, makes Linux stop the program with a segmentation fault.",
    hints: ["The program touched memory that is not its own.", "Linux names the failure after segments of memory."],
  }),
  written({
    id: "p-out",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ptr-calls",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int s = 0, d = 0;\nstats(5, 9, &s, &d);\nstats(d, s, &s, &d);\nprintf("%d %d\\n", s, d);\n',
        "void stats(int a, int b, int *sum, int *diff) {\n    *sum = a + b;\n    *diff = a - b;\n}\n\n",
      ),
    },
    key: { kind: "output", expected: "10 -18" },
    explanation:
      "The first call writes 14 into s and −4 into d. The second is given copies of d and s as they are then, so a is −4 and b is 14 for the whole call, even after it writes to s. It sets s to −4 + 14 = 10 and d to −4 − 14 = −18.",
    hints: [
      "Arguments are copied when the call starts.",
      "Writing through sum changes s, but not the copy b already holds.",
    ],
  }),
  written({
    id: "p-order",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ptr-calls",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int x = 9, y = 4, z = 6;\norder(&x, &y);\norder(&y, &z);\norder(&x, &y);\nprintf("%d %d %d\\n", x, y, z);\n',
        "void order(int *a, int *b) {\n    if (*a > *b) {\n        int t = *a;\n        *a = *b;\n        *b = t;\n    }\n}\n\n",
      ),
    },
    key: { kind: "output", expected: "4 6 9" },
    explanation:
      "order swaps the two ints it is given the addresses of when the first is the larger. x and y become 4 and 9, then y and z become 6 and 9, and then x and y, 4 and 6, are already in order: 4 6 9.",
    hints: ["order changes its caller's variables through the pointers.", "Follow x, y and z after each call."],
  }),

  // Pointer arithmetic.
  written({
    id: "p-arith",
    concept: "sys.pointer-arithmetic",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ptr-arith",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('int xs[5] = {10, 20, 30, 40, 50};\nint *p = xs + 1;\nprintf("%d %d %d\\n", *p, p[2], *(p + 3));\n'),
    },
    key: { kind: "output", expected: "20 40 50" },
    wrong: ["10 30 40", "20 30 40", "11 40 50"],
    explanation:
      "xs + 1 points at xs[1], which is 20. p[2] is *(p + 2), two elements further on, xs[3], which is 40, and *(p + 3) is xs[4], which is 50.",
    hints: ["Which element does xs + 1 point at?", "p[i] means *(p + i), counted from where p points."],
  }),
  written({
    id: "p-step",
    concept: "sys.pointer-arithmetic",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ptr-arith",
    prompt: "A pointer to an int, `p`, holds the address 1000, and an int is 4 bytes. What address does `p + 3` hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 1012 },
    wrong: ["1003", "1024", "1006"],
    explanation:
      "Adding to a pointer counts in elements, not bytes. Three ints on is 3 × 4 = 12 bytes on, so p + 3 holds 1012.",
    hints: ["p + 1 is the next int, not the next byte.", "How many bytes is three ints?"],
    check: "1000 + 3 * 4",
  }),
  written({
    id: "p-grid",
    concept: "sys.pointer-arithmetic",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ptr-arith",
    prompt:
      "`int grid[3][4];` holds 12 ints of 4 bytes, the first row's four, then the second row's, then the third's, starting at address 2000. At what address does `grid[2][1]` start?",
    question: { kind: "number" },
    key: { kind: "number", value: 2036 },
    explanation:
      "Before grid[2][1] come two whole rows of 4 ints and one more int: 2 × 4 + 1 = 9 ints, which is 36 bytes. So it starts at 2000 + 36 = 2036.",
    hints: ["How many ints come before grid[2][1] in memory?", "Each row has 4 ints, and each int is 4 bytes."],
    check: "2000 + (2 * 4 + 1) * 4",
  }),
  written({
    id: "p-reverse",
    concept: "sys.pointer-arithmetic",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ptr-arith",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int xs[4] = {1, 2, 3, 4};\nint *p = xs;\nint *q = xs + 3;\nwhile (p < q) {\n    int t = *p;\n    *p = *q;\n    *q = t;\n    p++;\n    q--;\n}\nprintf("%d %d %d %d\\n", xs[0], xs[1], xs[2], xs[3]);\n',
      ),
    },
    key: { kind: "output", expected: "4 3 2 1" },
    explanation:
      "p starts at the first element and q at the last. Each pass swaps the ints they point at and moves them towards each other, so xs[0] swaps with xs[3], then xs[1] with xs[2]. Then p is past q and the loop stops, the array reversed.",
    hints: ["Which elements do p and q point at on each pass?", "The loop stops once p is no longer before q."],
  }),
  written({
    id: "p-count",
    concept: "sys.pointer-arithmetic",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ptr-arrays",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        "char s[] = \"pointer\";\nchar *p = s;\nint n = 0;\nwhile (*p != '\\0') {\n    if (*p == 'o' || *p == 'e') {\n        n++;\n    }\n    p++;\n}\nprintf(\"%d %td\\n\", n, p - s);\n",
      ),
    },
    key: { kind: "output", expected: "2 7" },
    explanation:
      "p walks along the string a char at a time until it meets the zero byte, and n counts the o and the e on the way: 2. The loop stops with p on the zero, seven chars after the start, so p − s is 7, the string's length.",
    hints: [
      "p++ moves p one char on.",
      "Subtracting two pointers into an array gives how many elements apart they are.",
    ],
  }),
  written({
    id: "p-sizeof-param",
    concept: "sys.pointer-arithmetic",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ptr-arrays",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int xs[6] = {0};\nprintf("%zu %d\\n", sizeof xs, count(xs));\n',
        "int count(int *xs) {\n    return sizeof xs;\n}\n\n",
      ),
    },
    key: { kind: "output", expected: "24 8" },
    wrong: ["24 24", "6 6", "24 6"],
    explanation:
      "In main, xs is the array, six ints of 4 bytes, so sizeof xs is 24. Passed to count, it arrives as a pointer to its first element, and a pointer is 8 bytes on a 64-bit machine, so count returns 8. The function cannot see the array's length.",
    hints: ["sizeof gives bytes, not elements.", "What does an array become when it is passed to a function?"],
  }),
  written({
    id: "p-write-strcpy",
    concept: "sys.pointer-arithmetic",
    mode: "reasoning",
    difficulty: 1,
    slot: "ptr-arrays",
    prompt:
      'C\'s `strcpy(dst, src)` copies the string at address `src`, its zero byte included, to address `dst`, a byte at a time, and returns `dst`. With memory modelled as a `bytearray` and addresses as indexes, define `strcpy(memory, dst, src)` that does the same. Then, with `memory = bytearray(b"hello\\x00" + bytes(10))`, call `strcpy(memory, 8, 0)` and print `memory[8:14]`.',
    question: {
      kind: "code",
      fileName: "strcpy.py",
      starterCode: 'def strcpy(memory, dst, src):\n    return dst\n\n\nmemory = bytearray(b"hello\\x00" + bytes(10))\n',
      tests: `def test_copies():
    memory = bytearray(b"cat\\x00" + bytes(8))
    expect_equal(strcpy(memory, 4, 0), 4)
    expect_equal(memory[4:8], bytearray(b"cat\\x00"))


def test_copies_the_zero():
    memory = bytearray(b"ab\\x00" + b"\\xff" * 5)
    strcpy(memory, 4, 0)
    expect_equal(memory[4:8], bytearray(b"ab\\x00\\xff"))


def test_empty():
    memory = bytearray(b"\\x00\\x07")
    strcpy(memory, 1, 0)
    expect_equal(memory, bytearray(2))


def test_program():
    expect_equal(output(), "bytearray(b'hello\\\\x00')\\n")
`,
    },
    solution: `def strcpy(memory, dst, src):
    i = 0
    while True:
        memory[dst + i] = memory[src + i]
        if memory[src + i] == 0:
            break
        i += 1
    return dst


memory = bytearray(b"hello\\x00" + bytes(10))
strcpy(memory, 8, 0)
print(memory[8:14])
`,
    hints: ["Copy one byte at a time, moving both addresses on together.", "Copy the zero byte too, then stop."],
  }),
];
