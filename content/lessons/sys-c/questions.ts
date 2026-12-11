import "server-only";
import { written } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given. */
const main = (body: string, before = "") =>
  `#include <stdio.h>\n\n${before}int main(void) {\n${body
    .replace(/\n$/, "")
    .split("\n")
    .map((l) => (l ? `    ${l}` : ""))
    .join("\n")}\n    return 0;\n}\n`;

/** The questions written for C: types, arrays and pointers, each served as written. */
export const questions = [
  // C programs, types, arrays and strings.
  written({
    id: "c-divide",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: { kind: "output", lang: "c", code: main('printf("%d %d %d\\n", 23 / 4, 23 % 4, -23 / 4);\n') },
    key: { kind: "output", expected: "5 3 -5" },
    wrong: ["5 3 -6", "5.75 3 -5.75", "5 3 5"],
    explanation:
      "Between two ints, / drops the fraction towards zero: 23 / 4 is 5 and −23 / 4 is −5, not −6 as Python's // would give. 23 % 4 is what is left over, 3.",
    hints: ["Both sides of each / are ints, so the answer is an int.", "C drops the fraction towards zero."],
  }),
  written({
    id: "c-unsigned-wrap",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('unsigned char c = 250;\nc = c + 10;\nunsigned int u = 0;\nu = u - 1;\nprintf("%d %u\\n", c, u);\n'),
    },
    key: { kind: "output", expected: "4 4294967295" },
    wrong: ["260 -1", "4 -1", "260 4294967295"],
    explanation:
      "Unsigned types wrap round. An unsigned char is one byte, so 260 is kept modulo 256, which is 4. An unsigned int is four bytes, so 0 − 1 wraps to 2 to the 32, minus 1, which is 4294967295.",
    hints: ["How many bytes does each type take?", "Unsigned arithmetic is done modulo 2 to the number of bits."],
  }),
  written({
    id: "c-sizeof",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "c-arrays",
    prompt: "On 64-bit Linux, where an int is 4 bytes, what is `sizeof xs` after `int xs[10];`?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["10", "80", "4"],
    explanation:
      "sizeof gives a size in bytes, not a count of elements. Ten ints of 4 bytes each take 40 bytes. The length is sizeof xs / sizeof xs[0], which is 10.",
    hints: ["sizeof counts bytes.", "How many bytes do ten ints take?"],
    check: "10 * 4",
  }),
  written({
    id: "c-char",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "c-arrays",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main("char c = 'a' + 2;\nprintf(\"%c %d %c\\n\", c, c, c - 32);\n"),
    },
    key: { kind: "output", expected: "c 99 C" },
    wrong: ["c 99 c", "99 c C", "b 98 B"],
    explanation:
      "A char is a small integer: 'a' is 97, so c is 99, which %c prints as c and %d as 99. Each capital letter's code is 32 below its small letter's, so c − 32 is 67, which is C.",
    hints: ["'a' is 97.", "%c prints a number as the character with that code, and %d as the number."],
  }),
  written({
    id: "c-string-len",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "c-arrays",
    prompt: 'How many bytes does `char s[] = "Bedrock";` set aside?',
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["7", "9", "14"],
    explanation:
      "The array holds the seven bytes of the text and the zero byte after them that marks its end: 8 bytes. strlen would give 7, the bytes before the zero.",
    hints: ["Every C string ends with one more byte.", "That byte is the zero that marks the end."],
    check: 'len(b"Bedrock") + 1',
  }),
  written({
    id: "c-string-cut",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "c-arrays",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('char word[] = "systems";\nword[3] = \'\\0\';\nprintf("%s %zu\\n", word, sizeof word);\n'),
    },
    key: { kind: "output", expected: "sys 8" },
    wrong: ["sys 3", "systems 8", "sys 7"],
    explanation:
      "%s prints bytes up to the first zero, and word[3] is now zero, so it prints sys. The array is still the 8 bytes it was declared with, seven letters and a zero, so sizeof word is 8.",
    hints: ["Where does %s stop?", "Does changing a byte change the array's size?"],
  }),
  written({
    id: "c-best",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "c-arrays",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int xs[] = {3, 1, 4, 1, 5, 9};\nint n = sizeof xs / sizeof xs[0];\nint best = 0;\nfor (int i = 1; i < n; i++) {\n    if (xs[i] > xs[best]) {\n        best = i;\n    }\n}\nprintf("%d %d\\n", n, best);\n',
      ),
    },
    key: { kind: "output", expected: "6 5" },
    explanation:
      "The array has 24 bytes and an int has 4, so n is 6. The loop keeps the index of the largest element seen so far, and the largest, 9, is at index 5.",
    hints: ["sizeof xs / sizeof xs[0] is the number of elements.", "best is an index, not a value."],
  }),
  written({
    id: "c-mixed",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('int a = 7, b = 2;\ndouble x = a / b;\ndouble y = (double) a / b;\nprintf("%.1f %.1f\\n", x, y);\n'),
    },
    key: { kind: "output", expected: "3.0 3.5" },
    explanation:
      "a / b divides two ints, giving 3, and only then is the 3 stored in a double, as 3.0. (double) a turns a into 7.0 first, so the division is between a double and an int and is exact: 3.5. %.1f prints one decimal place.",
    hints: [
      "The type of a division is fixed by the types of its two sides, not by where the answer goes.",
      "(double) a converts a before the division.",
    ],
  }),
  written({
    id: "c-sign-compare",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int n = -1;\nunsigned int m = 1;\nif (n < m) {\n    printf("less\\n");\n} else {\n    printf("not less\\n");\n}\n',
      ),
    },
    key: { kind: "output", expected: "not less" },
    explanation:
      "To compare an int with an unsigned int, C first turns the int unsigned. −1's 32 bits are all ones, which read unsigned are 4294967295, and that is not less than 1.",
    hints: ["Before comparing, C makes both sides the same type.", "What is −1 read as an unsigned int?"],
  }),
  written({
    id: "c-write-divide",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "c-types",
    prompt:
      "Define `c_div(a, b)` and `c_mod(a, b)` that give what C's `/` and `%` give for two ints, `b` not 0: the quotient with its fraction dropped towards zero, and the remainder with the sign of `a`, so that `c_div(a, b) * b + c_mod(a, b) == a`. Then print `c_div(-17, 5)` and `c_mod(-17, 5)` on one line.",
    question: {
      kind: "code",
      fileName: "c_division.py",
      starterCode: "def c_div(a, b):\n    return a // b\n\n\ndef c_mod(a, b):\n    return a % b\n",
      tests: `def test_same_signs():
    expect_equal(c_div(17, 5), 3)
    expect_equal(c_mod(17, 5), 2)
    expect_equal(c_div(-17, -5), 3)
    expect_equal(c_mod(-17, -5), -2)


def test_opposite_signs():
    expect_equal(c_div(-7, 2), -3)
    expect_equal(c_mod(-7, 2), -1)
    expect_equal(c_div(7, -2), -3)
    expect_equal(c_mod(7, -2), 1)


def test_rule():
    for a in range(-20, 21):
        for b in [-7, -3, -1, 1, 2, 5]:
            expect_equal(c_div(a, b) * b + c_mod(a, b), a)
            expect_equal(abs(c_mod(a, b)) < abs(b), True)


def test_program():
    expect_equal(output(), "-3 -2\\n")
`,
    },
    solution: `def c_div(a, b):
    q = abs(a) // abs(b)
    if (a < 0) != (b < 0):
        q = -q
    return q


def c_mod(a, b):
    return a - c_div(a, b) * b


print(c_div(-17, 5), c_mod(-17, 5))
`,
    hints: [
      "Divide the sizes, abs(a) // abs(b), then give the answer a minus sign when exactly one of a and b is negative.",
      "The remainder follows from the rule: a − c_div(a, b) × b.",
    ],
  }),
  written({
    id: "c-write-string",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "c-arrays",
    prompt:
      'Memory is modelled as a `bytearray`, and an address as an index into it. Define `read_c_string(memory, address)` that returns the text of the C string that starts at `address`: its bytes up to, not including, the next zero byte, decoded as UTF-8. Then print `read_c_string(bytearray(b"\\x00hi\\x00there\\x00"), 4)`.',
    question: {
      kind: "code",
      fileName: "c_string.py",
      starterCode: 'def read_c_string(memory, address):\n    return ""\n',
      tests: `def test_examples():
    memory = bytearray(b"cat\\x00dog\\x00")
    expect_equal(read_c_string(memory, 0), "cat")
    expect_equal(read_c_string(memory, 4), "dog")
    expect_equal(read_c_string(memory, 1), "at")


def test_empty():
    expect_equal(read_c_string(bytearray(b"\\x00\\x00"), 0), "")


def test_utf8():
    memory = bytearray("café".encode() + b"\\x00")
    expect_equal(read_c_string(memory, 0), "café")


def test_program():
    expect_equal(output(), "there\\n")
`,
    },
    solution: `def read_c_string(memory, address):
    end = address
    while memory[end] != 0:
        end += 1
    return memory[address:end].decode()


print(read_c_string(bytearray(b"\\x00hi\\x00there\\x00"), 4))
`,
    hints: [
      "Walk forward from the address until the byte there is 0.",
      "Slice out the bytes from the start up to that point, and decode them.",
    ],
  }),

  // Pointers.
  written({
    id: "p-deref",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "c-pointers",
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
    id: "p-arith",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "c-pointers",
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
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "c-pointers",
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
    id: "p-swap",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "c-calls",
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
    id: "p-sizeof-param",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "c-calls",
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
    id: "p-null",
    concept: "sys.pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "c-calls",
    prompt: "A C program follows a pointer that holds `NULL`, and Linux stops it at once. What is this failure called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "segmentation fault", accept: ["segfault", "sigsegv", "seg fault"] },
    wrong: ["stack overflow", "buffer overflow", "null reference"],
    explanation:
      "NULL points nowhere, and the memory near address 0 belongs to no program. Touching it, or any address the program was not given, makes Linux stop the program with a segmentation fault.",
    hints: ["The program touched memory that is not its own.", "Linux names the failure after segments of memory."],
  }),
  written({
    id: "p-count",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "c-pointers",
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
    id: "p-reverse",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "c-pointers",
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
    id: "p-grid",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "c-pointers",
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
    id: "p-write-memory",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 1,
    slot: "c-pointers",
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
    id: "p-write-strcpy",
    concept: "sys.pointers",
    mode: "reasoning",
    difficulty: 1,
    slot: "c-calls",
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
