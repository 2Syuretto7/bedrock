import "server-only";
import { written } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given, after any declarations. */
const main = (body: string, before = "") =>
  `#include <stdio.h>\n\n${before}int main(void) {\n${body
    .replace(/\n$/, "")
    .split("\n")
    .map((l) => (l ? `    ${l}` : ""))
    .join("\n")}\n    return 0;\n}\n`;

const POINT = "struct point {\n    int x;\n    int y;\n};\n\n";

/** A Python expression for a C struct built with ctypes, which lays it out as C does on the machine it runs on. */
const struct = (fields: [string, string][]) =>
  `type("S", (__import__("ctypes").Structure,), {"_fields_": [${fields
    .map(([name, type]) => `("${name}", __import__("ctypes").${type})`)
    .join(", ")}]})`;
const sizeofStruct = (fields: [string, string][]) => `__import__("ctypes").sizeof(${struct(fields)})`;

/** The questions written for Structs and memory layout, each served as written. */
export const questions = [
  // Structs.
  written({
    id: "st-dot",
    concept: "sys.structs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "st-structs",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('struct point p = {3, 4};\np.x += p.y;\nprintf("%d %d\\n", p.x, p.y);\n', POINT),
    },
    key: { kind: "output", expected: "7 4" },
    wrong: ["3 4", "7 7", "3 7"],
    explanation:
      "The initialiser gives the fields their values in the order they are declared, so p.x is 3 and p.y is 4. p.x += p.y makes p.x 7 and leaves p.y as it was.",
    hints: ["{3, 4} gives x then y.", "Only p.x is assigned to."],
  }),
  written({
    id: "st-copy",
    concept: "sys.structs",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "st-structs",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('struct point a = {1, 2};\nstruct point b = a;\nb.x = 9;\nprintf("%d %d\\n", a.x, b.x);\n', POINT),
    },
    key: { kind: "output", expected: "1 9" },
    wrong: ["9 9", "1 1", "9 1"],
    explanation:
      "Assigning a struct copies all its bytes, so b is a second point with its own x and y. Changing b.x leaves a.x at 1. Two Python names for one object would share the change; two C structs never do.",
    hints: ["Is b another name for a, or a copy of it?", "Assigning a struct copies every field."],
  }),
  written({
    id: "st-nested",
    concept: "sys.structs",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "st-structs",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'struct rect r = {{1, 2}, {7, 5}};\nprintf("%d %d\\n", r.br.x - r.tl.x, r.br.y - r.tl.y);\n',
        `${POINT}struct rect {\n    struct point tl;\n    struct point br;\n};\n\n`,
      ),
    },
    key: { kind: "output", expected: "6 3" },
    wrong: ["-6 -3", "3 6", "6 -3"],
    explanation:
      "A field can itself be a struct. r.tl is the point {1, 2} and r.br the point {7, 5}, so r.br.x − r.tl.x is 7 − 1 = 6 and r.br.y − r.tl.y is 5 − 2 = 3.",
    hints: ["The inner braces give tl, then br.", "r.br.x is the x of the point r.br."],
  }),
  written({
    id: "st-sizeof-triple",
    concept: "sys.structs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "st-structs",
    prompt:
      "On 64-bit Linux, where an int is 4 bytes, what is `sizeof(struct triple)` for `struct triple { int a; int b; int c; };`?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["3", "4", "24"],
    explanation:
      "A struct's fields sit side by side, in the order they are declared. Three ints of 4 bytes take 12, and since each starts at a multiple of 4 already, nothing is added between them.",
    hints: ["sizeof counts bytes.", "How many bytes do three ints take?"],
    check: sizeofStruct([
      ["a", "c_int"],
      ["b", "c_int"],
      ["c", "c_int"],
    ]),
  }),
  written({
    id: "st-array",
    concept: "sys.structs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "st-structs",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'struct point ps[3] = {{1, 2}, {3, 4}, {5, 6}};\nint total = 0;\nfor (int i = 0; i < 3; i++) {\n    total += ps[i].x * ps[i].y;\n}\nprintf("%d %zu\\n", total, sizeof ps);\n',
        POINT,
      ),
    },
    key: { kind: "output", expected: "44 24" },
    explanation:
      "ps[i] is the i-th point and ps[i].x its x. The loop adds 1 × 2 + 3 × 4 + 5 × 6 = 2 + 12 + 30 = 44. The array holds three points of two 4-byte ints each, side by side: 3 × 8 = 24 bytes.",
    hints: ["ps[1] is the point {3, 4}.", "How many bytes is one point?"],
  }),
  written({
    id: "st-arrow",
    concept: "sys.structs",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "st-pointers",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'struct point p = {5, 6};\nstruct point *q = &p;\nq->y = q->x * 2;\nprintf("%d %d\\n", p.x, p.y);\n',
        POINT,
      ),
    },
    key: { kind: "output", expected: "5 10" },
    wrong: ["5 6", "10 10", "10 6"],
    explanation: "q holds the address of p, so q->x is p.x, 5, and q->y = q->x * 2 sets p.y to 10 without naming p.",
    hints: ["q->y means (*q).y.", "Which struct does q point at?"],
  }),
  written({
    id: "st-by-value",
    concept: "sys.structs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "st-pointers",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'struct point p = {4, 5};\ngrow(p);\ngrow_at(&p);\nprintf("%d %d\\n", p.x, p.y);\n',
        `${POINT}void grow(struct point p) {\n    p.x = p.x * 2;\n}\n\nvoid grow_at(struct point *p) {\n    p->y = p->y * 3;\n}\n\n`,
      ),
    },
    key: { kind: "output", expected: "4 15" },
    explanation:
      "A struct passed to a function is copied, like any argument, so grow doubles the x of its own copy and the caller's p keeps 4. grow_at is given p's address and triples p.y itself: 15.",
    hints: [
      "Which function is given a copy, and which an address?",
      "Changing a copy never changes the caller's struct.",
    ],
  }),
  written({
    id: "st-write-list",
    concept: "sys.structs",
    mode: "reasoning",
    difficulty: 1,
    slot: "st-pointers",
    prompt:
      "A C linked list is made of `struct node { int value; struct node *next; }`, each node's `next` holding the address of the node after it, or NULL after the last. Model memory as a dict from addresses to `(value, next)` tuples, with NULL as 0. Define `list_sum(memory, head)`, which adds up the values of the list that starts at the address `head`, following each `next` as `p = p->next` does, and `list_length(memory, head)`. Then print `list_sum(memory, 1000)` and `list_length(memory, 1000)` on one line, with `memory = {1000: (5, 1032), 1016: (99, 0), 1032: (7, 1048), 1048: (-2, 0)}`.",
    question: {
      kind: "code",
      fileName: "linked.py",
      starterCode:
        "def list_sum(memory, head):\n    return 0\n\n\ndef list_length(memory, head):\n    return 0\n\n\nmemory = {1000: (5, 1032), 1016: (99, 0), 1032: (7, 1048), 1048: (-2, 0)}\n",
      tests: `def test_empty():
    expect_equal(list_sum({}, 0), 0)
    expect_equal(list_length({}, 0), 0)


def test_one():
    expect_equal(list_sum({8: (4, 0)}, 8), 4)
    expect_equal(list_length({8: (4, 0)}, 8), 1)


def test_follows_next():
    memory = {16: (1, 48), 32: (100, 16), 48: (2, 0)}
    expect_equal(list_sum(memory, 32), 103)
    expect_equal(list_length(memory, 16), 2)


def test_program():
    expect_equal(output(), "10 3\\n")
`,
    },
    solution: `def list_sum(memory, head):
    total = 0
    p = head
    while p != 0:
        value, p = memory[p]
        total += value
    return total


def list_length(memory, head):
    n = 0
    p = head
    while p != 0:
        n += 1
        p = memory[p][1]
    return n


memory = {1000: (5, 1032), 1016: (99, 0), 1032: (7, 1048), 1048: (-2, 0)}
print(list_sum(memory, 1000), list_length(memory, 1000))
`,
    hints: [
      "Keep an address p, starting at head, and stop when it is 0.",
      "memory[p] is the node at p: its value, and the address of the next node.",
    ],
  }),

  // Alignment and padding.
  written({
    id: "al-sizeof",
    concept: "sys.alignment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "al-padding",
    prompt: "On 64-bit Linux, what is `sizeof(struct a)` for `struct a { char c; int n; };`?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["5", "4", "6"],
    explanation:
      "c takes offset 0. n is an int, aligned to 4, so it cannot start at 1: three bytes of padding come first and n starts at 4. 4 + 4 = 8, already a multiple of 4.",
    hints: ["An int must start at a multiple of 4.", "Count the padding after c."],
    check: sizeofStruct([
      ["c", "c_char"],
      ["n", "c_int"],
    ]),
  }),
  written({
    id: "al-offset",
    concept: "sys.alignment",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "al-padding",
    prompt: "On 64-bit Linux, at what offset does `x` start in `struct b { char tag; double x; };`?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["1", "4", "2"],
    explanation:
      "A double is 8 bytes and aligned to 8, so after tag at offset 0 the next multiple of 8 is 8: seven bytes of padding, then x.",
    hints: ["What is a double's alignment?", "The first multiple of 8 after offset 0 is ..."],
    check: `${struct([
      ["tag", "c_char"],
      ["x", "c_double"],
    ])}.x.offset`,
  }),
  written({
    id: "al-trailing",
    concept: "sys.alignment",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "al-padding",
    prompt: "On 64-bit Linux, what is `sizeof(struct c)` for `struct c { double d; short s; };`?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["10", "12", "8"],
    explanation:
      "d takes offsets 0 to 7 and s 8 and 9, with no gap. But the size is rounded up to a multiple of 8, the largest alignment, so that in an array the next struct's d is aligned too: 10 becomes 16.",
    hints: [
      "The fields take 10 bytes with no gap between them.",
      "A struct's size is a multiple of its largest alignment.",
    ],
    check: sizeofStruct([
      ["d", "c_double"],
      ["s", "c_short"],
    ]),
  }),
  written({
    id: "al-padding-count",
    concept: "sys.alignment",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "al-padding",
    prompt:
      "On 64-bit Linux, how many bytes of padding does `struct e { short s; int i; char c; double d; };` hold, between its fields and at its end?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "s takes 0 and 1; i needs a multiple of 4, so 2 bytes of padding and i at 4 to 7; c at 8; d needs a multiple of 8, so 7 bytes of padding and d at 16 to 23. The size, 24, is a multiple of 8 already. The fields take 2 + 4 + 1 + 8 = 15 bytes, so 24 − 15 = 9 are padding.",
    hints: [
      "Place each field in turn at the next multiple of its size.",
      "Padding is the size less the fields' bytes.",
    ],
    check: `${sizeofStruct([
      ["s", "c_short"],
      ["i", "c_int"],
      ["c", "c_char"],
      ["d", "c_double"],
    ])} - 15`,
  }),
  written({
    id: "al-stride",
    concept: "sys.alignment",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "al-padding",
    prompt:
      "On 64-bit Linux, `struct f { int n; char c; } xs[10];` is an array of ten structs. How many bytes after the start of `xs` does `xs[3].c` start?",
    question: { kind: "number" },
    key: { kind: "number", value: 28 },
    explanation:
      "Each struct is n at 0 to 3 and c at 4, which is 5 bytes, rounded up to 8 so that the next one's n is aligned. xs[3] starts 3 × 8 = 24 bytes in, and its c 4 bytes after that: 28.",
    hints: ["First work out sizeof(struct f), padding at the end included.", "Then find c within the fourth struct."],
    check: `3 * ${sizeofStruct([
      ["n", "c_int"],
      ["c", "c_char"],
    ])} + ${struct([
      ["n", "c_int"],
      ["c", "c_char"],
    ])}.c.offset`,
  }),
  written({
    id: "al-reorder",
    concept: "sys.alignment",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "al-order",
    prompt:
      "On 64-bit Linux, `struct d { char a; long b; char c; int d; };` takes 24 bytes. What is the smallest size it can have with its fields put in another order?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "Largest alignment first, b, d, a, c, needs no padding between fields: b at 0, d at 8, a at 12 and c at 13, which is 14 bytes. Rounded up to a multiple of 8 that is 16, and no order can do better, since 14 bytes of fields need at least 16.",
    hints: ["Put the fields with the largest alignment first.", "The size is still a multiple of 8."],
    check: `min(__import__("ctypes").sizeof(type("S", (__import__("ctypes").Structure,), {"_fields_": list(p)})) for p in __import__("itertools").permutations([("a", __import__("ctypes").c_char), ("b", __import__("ctypes").c_long), ("c", __import__("ctypes").c_char), ("d", __import__("ctypes").c_int)]))`,
  }),
  written({
    id: "al-native",
    concept: "sys.alignment",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "al-order",
    prompt:
      'In Python on 64-bit Linux, what is `struct.calcsize("@ib")`, where `@`, the default, lays fields out with C\'s alignment?',
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["8", "6", "4"],
    explanation:
      "The int takes 0 to 3, and a byte needs no alignment, so b is at 4. struct's native mode pads between fields as C does but adds nothing at the end, so the size is 5, where C's sizeof for the same struct is 8.",
    hints: ["Does b need any padding before it?", "struct adds no padding at the end of a format."],
    check: '__import__("struct").calcsize("@ib")',
  }),
  written({
    id: "al-write-layout",
    concept: "sys.alignment",
    mode: "reasoning",
    difficulty: 1,
    slot: "al-order",
    prompt:
      "C lays out a struct's fields in order, each at the first offset that is a multiple of its alignment, and rounds the struct's size up to a multiple of its largest alignment. For fields whose alignment is their size, 1, 2, 4 or 8 bytes, define `c_layout(sizes)`, which returns the list of the fields' offsets and the struct's size as a tuple. Then print `c_layout([1, 8, 2])`.",
    question: {
      kind: "code",
      fileName: "layout.py",
      starterCode: "def c_layout(sizes):\n    return [], 0\n",
      tests: `def test_no_padding():
    expect_equal(c_layout([4, 4]), ([0, 4], 8))
    expect_equal(c_layout([8, 4, 2, 1]), ([0, 8, 12, 14], 16))


def test_padding_between():
    expect_equal(c_layout([1, 4]), ([0, 4], 8))
    expect_equal(c_layout([2, 1, 2]), ([0, 2, 4], 6))


def test_padding_at_the_end():
    expect_equal(c_layout([8, 1]), ([0, 8], 16))
    expect_equal(c_layout([1]), ([0], 1))


def test_program():
    expect_equal(output(), "([0, 8, 16], 24)\\n")
`,
    },
    solution: `def c_layout(sizes):
    offsets = []
    at = 0
    for size in sizes:
        at = (at + size - 1) // size * size
        offsets.append(at)
        at += size
    align = max(sizes)
    total = (at + align - 1) // align * align
    return offsets, total


print(c_layout([1, 8, 2]))
`,
    hints: [
      "Rounding n up to a multiple of a is (n + a − 1) // a * a.",
      "Round each field's offset up to its size, and the end up to the largest size.",
    ],
  }),
];
