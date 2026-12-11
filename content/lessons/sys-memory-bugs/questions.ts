import "server-only";
import { written } from "@/engine/learn/items";

/** A C program with stdio and stdlib included: functions before main, then main's lines. */
const program = (body: string, before = "") =>
  `#include <stdio.h>\n#include <stdlib.h>\n\n${before}int main(void) {\n${body
    .replace(/\n$/, "")
    .split("\n")
    .map((l) => (l ? `    ${l}` : ""))
    .join("\n")}\n    return 0;\n}\n`;

const fenced = (code: string) => "```c\n" + code.replace(/\n$/, "") + "\n```";
const report = (text: string) => "```\n" + text.replace(/\n$/, "") + "\n```";

/** The questions written for Memory bugs, each served as written. */
export const questions = [
  // Memory bugs.
  written({
    id: "hp-leak",
    concept: "sys.memory-bugs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mb-bugs",
    prompt:
      "A server calls `malloc` for every request and never calls `free`, so the memory it uses grows until it is stopped. What is this bug called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "memory leak", accept: ["leak"] },
    wrong: ["stack overflow", "double free", "use after free"],
    explanation:
      "Each block stays taken until it is freed. Never freeing them leaks memory: the blocks can no longer be used, yet are never given back.",
    hints: ["Nothing gives the blocks back.", "The memory drains away a little at a time."],
  }),
  written({
    id: "hp-use-after-free",
    concept: "sys.memory-bugs",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mb-bugs",
    prompt: `What is the bug in these lines called?\n\n${fenced('int *p = malloc(sizeof(int));\n*p = 7;\nfree(p);\nprintf("%d\\n", *p);\n')}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "use after free" },
    wrong: ["memory leak", "double free", "stack overflow"],
    explanation:
      "The block is given back by free, and then read through p. That is a use after free: the memory may already belong to something else, so the read may give anything.",
    hints: ["What does free do to the block?", "What happens to it on the last line?"],
  }),
  written({
    id: "mb-double-free",
    concept: "sys.memory-bugs",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mb-bugs",
    prompt: `What is the bug in these lines called?\n\n${fenced("char *name = malloc(16);\nchar *copy = name;\nfree(name);\nfree(copy);\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "double free" },
    wrong: ["use after free", "memory leak", "buffer overflow"],
    explanation:
      "copy holds the same address as name, so both frees give back the same block. Freeing a block twice is a double free, which can corrupt the allocator's own records.",
    hints: ["How many blocks are there?", "How many times is that block freed?"],
  }),
  written({
    id: "mb-overflow",
    concept: "sys.memory-bugs",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mb-bugs",
    prompt: `What is the bug in these lines called?\n\n${fenced("int *scores = malloc(3 * sizeof(int));\nfor (int i = 1; i <= 3; i++) {\n    scores[i] = 0;\n}\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "buffer overflow", accept: ["heap buffer overflow", "overflow"] },
    wrong: ["use after free", "memory leak", "double free"],
    explanation:
      "The block holds scores[0] to scores[2], but the loop runs i up to 3, so its last pass writes scores[3], just past the end of the block: a buffer overflow.",
    hints: ["Which indexes does the block have?", "Which indexes does the loop write?"],
  }),
  written({
    id: "mb-null-guard",
    concept: "sys.memory-bugs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mb-ownership",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int *p = malloc(sizeof(int));\n*p = 4;\nfree(p);\np = NULL;\nif (p == NULL) {\n    printf("freed\\n");\n} else {\n    printf("%d\\n", *p);\n}\nfree(p);\n',
      ),
    },
    key: { kind: "output", expected: "freed" },
    wrong: ["4", "0", "freed 4"],
    explanation:
      "Setting p to NULL straight after free means nothing can follow it to the freed block, and the test sees that it points nowhere. The second free(p) frees NULL, which free does nothing with, so it is not a double free.",
    hints: ["What does p hold after p = NULL?", "free(NULL) does nothing."],
  }),
  written({
    id: "mb-owner",
    concept: "sys.memory-bugs",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "mb-ownership",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int *a = squares(4);\nint *b = squares(3);\nprintf("%d %d\\n", a[3], a[2] + b[2]);\nfree(a);\nfree(b);\n',
        "int *squares(int n) {\n    int *xs = malloc(n * sizeof(int));\n    for (int i = 0; i < n; i++) {\n        xs[i] = i * i;\n    }\n    return xs;\n}\n\n",
      ),
    },
    key: { kind: "output", expected: "9 8" },
    wrong: ["16 8", "9 4", "9 13"],
    explanation:
      "Each call makes a block of its own and hands it, and the duty to free it, to the caller. a holds 0, 1, 4, 9 and b holds 0, 1, 4, so a[3] is 9 and a[2] + b[2] is 4 + 4 = 8. main frees each block once.",
    hints: ["squares(4) fills xs[0] to xs[3] with i * i.", "a and b are two separate blocks."],
  }),
  written({
    id: "mb-realloc-ok",
    concept: "sys.memory-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mb-ownership",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int *xs = malloc(2 * sizeof(int));\nxs[0] = 3;\nxs[1] = 4;\nxs = realloc(xs, 4 * sizeof(int));\nxs[2] = xs[0] + xs[1];\nxs[3] = xs[2] * 2;\nprintf("%d %d %d\\n", xs[0], xs[2], xs[3]);\nfree(xs);\n',
      ),
    },
    key: { kind: "output", expected: "3 7 14" },
    explanation:
      "realloc gives a block of four ints that starts with the old block's two, 3 and 4, wherever it now is, and xs is given its new address, so only xs is used afterwards. xs[2] is 3 + 4 = 7 and xs[3] is 14.",
    hints: ["realloc keeps the bytes the block already had.", "xs holds the address realloc returned."],
  }),
  written({
    id: "mb-leak-count",
    concept: "sys.memory-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mb-bugs",
    prompt: `How many bytes does this C program leak?\n\n${fenced("for (int i = 0; i < 5; i++) {\n    char *buf = malloc(64);\n    if (i % 2 == 0) {\n        free(buf);\n    }\n}\n")}`,
    question: { kind: "number" },
    key: { kind: "number", value: 128 },
    explanation:
      "Each pass asks for 64 bytes. The passes with i even, 0, 2 and 4, free their block; the passes with i 1 and 3 do not, and buf is overwritten on the next pass, so nothing points to those blocks any more. That is 2 × 64 = 128 bytes leaked.",
    hints: ["Which passes free their block?", "Count the passes that do not."],
    check: "sum(64 for i in range(5) if i % 2 != 0)",
  }),
  written({
    id: "mb-which-bug",
    concept: "sys.memory-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mb-ownership",
    prompt: `What is the bug in this program called?\n\n${fenced(
      'void finish(int *xs) {\n    printf("%d\\n", xs[0]);\n    free(xs);\n}\n\nint main(void) {\n    int *xs = malloc(8 * sizeof(int));\n    xs[0] = 1;\n    finish(xs);\n    xs[0] = 2;\n    return 0;\n}\n',
    )}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "use after free" },
    explanation:
      "finish frees the block it is given, but main still holds its address and writes xs[0] = 2 into the freed block: a use after free. The two functions disagree about who owns the block.",
    hints: ["Which function frees the block?", "What does main do with xs afterwards?"],
  }),
  written({
    id: "mb-realloc",
    concept: "sys.memory-bugs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "mb-ownership",
    prompt: `What is the bug in these lines called?\n\n${fenced("int *xs = malloc(4 * sizeof(int));\nint *first = xs;\nxs = realloc(xs, 1000 * sizeof(int));\nfirst[0] = 5;\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "use after free" },
    explanation:
      "To make room for 1000 ints, realloc may move the block: it copies the four ints to a new block and frees the old one. first still holds the old address, so first[0] = 5 writes into a freed block, a use after free.",
    hints: ["What does realloc do when the block cannot grow where it is?", "Which block does first point at?"],
  }),

  written({
    id: "hp-leak-time",
    concept: "sys.memory-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mb-bugs",
    prompt:
      "A server leaks 512 bytes on every request and handles 200 requests a second. After how many whole minutes has it leaked 1 GiB, which is 2³⁰ bytes?",
    question: { kind: "number" },
    key: { kind: "number", value: 174 },
    explanation:
      "It leaks 512 × 200 = 102400 bytes a second. 2 to the 30 is 1073741824, and 1073741824 / 102400 is about 10486 seconds, which is 174 whole minutes, nearly three hours.",
    hints: ["How many bytes does it leak each second?", "Divide 2 to the 30 by that, then by 60."],
    check: "2 ** 30 // (512 * 200) // 60",
  }),

  // Sanitisers.
  written({
    id: "sn-flag",
    concept: "sys.sanitisers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sn-asan",
    prompt: "Which gcc option, given when the program is compiled, turns on AddressSanitizer?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-fsanitize=address", accept: ["fsanitize=address"] },
    wrong: ["-Wall", "-O2", "-g"],
    explanation:
      "-fsanitize=address builds checks into the program around every memory access. -g adds the line numbers its reports use, -Wall turns on warnings, and -O2 optimises.",
    hints: ["The option names the sanitiser.", "It starts -fsanitize="],
  }),
  written({
    id: "sn-kind-uaf",
    concept: "sys.sanitisers",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sn-asan",
    prompt: `Compiled with \`-fsanitize=address\`, this program stops with \`ERROR: AddressSanitizer: ____\`. What error name fills the gap?\n\n${fenced("long *t = malloc(2 * sizeof(long));\nt[0] = 10;\nfree(t);\nt[1] = 20;\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "heap-use-after-free" },
    wrong: ["heap-buffer-overflow", "stack-buffer-overflow", "attempting double-free"],
    explanation:
      "t[1] is inside the block, but the block was freed on the line before. AddressSanitizer keeps freed blocks poisoned for a while, so it catches the write and names it heap-use-after-free.",
    hints: ["Is t[1] inside the block or past it?", "What happened to the block just before?"],
  }),
  written({
    id: "sn-kind-overflow",
    concept: "sys.sanitisers",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sn-asan",
    prompt: `Compiled with \`-fsanitize=address\`, this program stops with \`ERROR: AddressSanitizer: ____\`. What error name fills the gap?\n\n${fenced("char *s = malloc(4);\nfor (int i = 0; i <= 4; i++) {\n    s[i] = 'a';\n}\nfree(s);\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "heap-buffer-overflow" },
    wrong: ["heap-use-after-free", "stack-buffer-overflow", "attempting double-free"],
    explanation:
      "The block from malloc is on the heap and holds s[0] to s[3]; the last pass writes s[4], just past it, into the poisoned bytes AddressSanitizer keeps around every block: a heap-buffer-overflow.",
    hints: ["Where does the block come from?", "Which index is past its end?"],
  }),
  written({
    id: "sn-stack",
    concept: "sys.sanitisers",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sn-asan",
    prompt: `Compiled with \`-fsanitize=address\`, this program stops with \`ERROR: AddressSanitizer: ____\`. What error name fills the gap?\n\n${fenced("int digits[4];\nfor (int i = 0; i <= 4; i++) {\n    digits[i] = i;\n}\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "stack-buffer-overflow" },
    wrong: ["heap-buffer-overflow", "heap-use-after-free", "attempting double-free"],
    explanation:
      "digits is a local array, so it lives in the function's frame on the stack, not on the heap. Writing digits[4], past its end, is a stack-buffer-overflow.",
    hints: ["Where does a local array live?", "Which index is past the end?"],
  }),
  written({
    id: "sn-read-line",
    concept: "sys.sanitisers",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sn-asan",
    prompt: `Part of an AddressSanitizer report reads:\n\n${report(
      "ERROR: AddressSanitizer: heap-use-after-free on address 0x502000000010\nREAD of size 4 at 0x502000000010 thread T0\n    #0 0x55d1 in main prog.c:14\n\nfreed by thread T0 here:\n    #0 0x7f11 in free\n    #1 0x55d1 in main prog.c:11\n\npreviously allocated by thread T0 here:\n    #0 0x7f11 in malloc\n    #1 0x55d1 in main prog.c:6\n",
    )}\n\nOn which line of prog.c was the block freed?`,
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["14", "6", "1"],
    explanation:
      "Each part of the report is a stack of frames, the innermost first. Under freed by thread T0 here, frame #0 is free itself and frame #1 is the line that called it: prog.c:11. Line 14 is the bad read and line 6 the malloc.",
    hints: ["Find the part headed freed by.", "Frame #0 is inside free; the next frame is your code."],
    check: "11",
  }),
  written({
    id: "sn-valgrind",
    concept: "sys.sanitisers",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sn-tools",
    prompt:
      "Which tool checks the memory accesses of a program as it is, with no need to compile it again, by running it on a simulated processor many times more slowly?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Valgrind", accept: ["memcheck", "valgrind memcheck"] },
    wrong: ["AddressSanitizer", "gdb", "gcc"],
    explanation:
      "Valgrind runs the unchanged program on a simulated processor and checks every access, which makes it twenty or more times slower. AddressSanitizer needs the program compiled again with -fsanitize=address, and is much faster.",
    hints: ["It does not need -fsanitize=address.", "It is named after the gate of Valhalla."],
  }),
  written({
    id: "sn-located",
    concept: "sys.sanitisers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sn-asan",
    prompt: `A program writes \`xs[i]\` with \`int *xs = malloc(5 * sizeof(int));\`, and AddressSanitizer reports:\n\n${report(
      "WRITE of size 4 at 0x50200000002c thread T0\n0x50200000002c is located 8 bytes after 20-byte region [0x502000000010,0x502000000024)",
    )}\n\nWhat was \`i\`?`,
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The block is 20 bytes, five ints. 8 bytes after its end is 20 + 8 = 28 bytes from its start, and each int is 4 bytes, so the write was to xs[28 / 4] = xs[7].",
    hints: ["How far from the start of the block is the write?", "Divide that by the size of an int."],
    check: "(20 + 8) // 4",
  }),
  written({
    id: "sn-leak-report",
    concept: "sys.sanitisers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sn-tools",
    prompt: `A program ends with this report from LeakSanitizer:\n\n${report(
      "ERROR: LeakSanitizer: detected memory leaks\n\nDirect leak of 240 byte(s) in 3 object(s) allocated from:\n    #0 0x7f22 in malloc\n    #1 0x55a0 in load prog.c:9\n    #2 0x55a0 in main prog.c:21\n",
    )}\n\nThe three leaked blocks were the same size. How many bytes did \`malloc\` on line 9 ask for each time?`,
    question: { kind: "number" },
    key: { kind: "number", value: 80 },
    explanation:
      "The leak is 240 bytes in 3 blocks, all from the malloc on line 9, which load calls and main calls load. Blocks of one size: 240 / 3 = 80 bytes each.",
    hints: ["An object here is one block.", "Share the bytes between the blocks."],
    check: "240 // 3",
  }),
  written({
    id: "sn-write-checker",
    concept: "sys.sanitisers",
    mode: "reasoning",
    difficulty: 1,
    slot: "sn-tools",
    prompt:
      'A sanitiser keeps track of every block, so it can stop a program at its first memory bug. Define a class `CheckedHeap` whose `malloc(self, n)` returns a new block number, 1, 2, 3 and so on, for a block of `n` bytes; whose `free(self, b)` raises `ValueError("double free")` for a block already freed and `ValueError("invalid free")` for a number it never gave out; whose `read(self, b, i)` raises `ValueError("use after free")` for a freed block and `ValueError("overflow")` when `i` is not between 0 and the block\'s size less 1, and otherwise returns `None`; and whose `leaked(self)` returns the total bytes of blocks never freed. Then run `heap = CheckedHeap()`, `a = heap.malloc(16)`, `b = heap.malloc(8)`, `heap.free(a)`, and print `heap.leaked()`.',
    question: {
      kind: "code",
      fileName: "checked_heap.py",
      starterCode:
        "class CheckedHeap:\n    def malloc(self, n):\n        return 0\n\n    def free(self, b):\n        pass\n\n    def read(self, b, i):\n        return None\n\n    def leaked(self):\n        return 0\n",
      tests: `def raises(f, message):
    try:
        f()
    except ValueError as e:
        expect_equal(str(e), message)
    else:
        expect_equal("ValueError: " + message, "no error")


def test_numbers():
    heap = CheckedHeap()
    expect_equal(heap.malloc(4), 1)
    expect_equal(heap.malloc(4), 2)


def test_frees():
    heap = CheckedHeap()
    a = heap.malloc(4)
    heap.free(a)
    raises(lambda: heap.free(a), "double free")
    raises(lambda: heap.free(99), "invalid free")


def test_reads():
    heap = CheckedHeap()
    a = heap.malloc(4)
    expect_equal(heap.read(a, 0), None)
    expect_equal(heap.read(a, 3), None)
    raises(lambda: heap.read(a, 4), "overflow")
    raises(lambda: heap.read(a, -1), "overflow")
    heap.free(a)
    raises(lambda: heap.read(a, 0), "use after free")


def test_leaks():
    heap = CheckedHeap()
    heap.malloc(10)
    b = heap.malloc(20)
    heap.malloc(30)
    heap.free(b)
    expect_equal(heap.leaked(), 40)


def test_program():
    expect_equal(output(), "8\\n")
`,
    },
    solution: `class CheckedHeap:
    def __init__(self):
        self.sizes = {}
        self.freed = set()

    def malloc(self, n):
        b = len(self.sizes) + 1
        self.sizes[b] = n
        return b

    def free(self, b):
        if b not in self.sizes:
            raise ValueError("invalid free")
        if b in self.freed:
            raise ValueError("double free")
        self.freed.add(b)

    def read(self, b, i):
        if b in self.freed:
            raise ValueError("use after free")
        if not 0 <= i < self.sizes[b]:
            raise ValueError("overflow")
        return None

    def leaked(self):
        return sum(n for b, n in self.sizes.items() if b not in self.freed)


heap = CheckedHeap()
a = heap.malloc(16)
b = heap.malloc(8)
heap.free(a)
print(heap.leaked())
`,
    hints: [
      "Keep each block's size in a dictionary, and the freed blocks in a set.",
      "Check for a freed block before checking the index.",
    ],
  }),
];
