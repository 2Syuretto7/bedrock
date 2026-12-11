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

/** The questions written for The stack and the heap, each served as written. */
export const questions = [
  // The stack.
  written({
    id: "st-frames",
    concept: "sys.stack",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mem-frames",
    prompt: "`main` calls `f`, `f` calls `g`, and `g` calls `h`. While `h` runs, how many frames are on the stack?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "1", "5"],
    explanation:
      "Each call still running has a frame, and none of them has returned: main, f, g and h. That is 4, with h's on top.",
    hints: ["A frame is popped only when its call returns.", "Count main too."],
    check: "len(['main', 'f', 'g', 'h'])",
  }),
  written({
    id: "st-locals",
    concept: "sys.stack",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mem-frames",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int x = 5;\nint y = bump(x);\nprintf("%d %d\\n", x, y);\n',
        "int bump(int x) {\n    x = x + 1;\n    return x * 2;\n}\n\n",
      ),
    },
    key: { kind: "output", expected: "5 12" },
    wrong: ["6 12", "5 10", "6 14"],
    explanation:
      "bump's x is a parameter in bump's own frame, a copy of main's 5. It becomes 6 and bump returns 12, but main's x, in main's frame, is still 5.",
    hints: ["Each call has its own frame with its own variables.", "Does changing bump's x change main's x?"],
  }),
  written({
    id: "st-frame-bytes",
    concept: "sys.stack",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mem-frames",
    prompt:
      "A function's local variables are `int a;`, `long b;` and `char name[12];`. Leaving out padding, how many bytes do they take in its frame on 64-bit Linux?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["3", "20", "16"],
    explanation: "An int takes 4 bytes, a long 8, and an array of 12 chars 12: 4 + 8 + 12 = 24.",
    hints: ["How many bytes is each type?", "An array of chars takes one byte for each char."],
    check: "4 + 8 + 12",
  }),
  written({
    id: "st-return",
    concept: "sys.stack",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mem-frames",
    prompt: "Which of these can a C function safely return for its caller to read through?",
    question: {
      kind: "choice",
      options: [
        "A pointer it got from `malloc`",
        "The address of one of its local variables",
        "A pointer to a local array",
        "The address of one of its parameters",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "A block from malloc lives on the heap until it is freed, so it outlasts the call. Locals, local arrays and parameters all live in the function's frame, which is popped when it returns, so their addresses dangle.",
    hints: ["What happens to a function's frame when it returns?", "Which of these is not in the frame?"],
  }),
  written({
    id: "st-recursion-depth",
    concept: "sys.stack",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mem-depth",
    prompt:
      "`fact(n)` calls `fact(n - 1)` until `n` is 1. `main` calls `fact(6)`. While `fact(1)` runs, how many frames of `fact` are on the stack?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["5", "7", "1"],
    explanation:
      "fact(6), fact(5), fact(4), fact(3), fact(2) and fact(1) are all running, each waiting on the next, so there are 6 frames of fact, with main's beneath them.",
    hints: ["Which calls of fact have started and not yet returned?", "List them from fact(6) down."],
    check: "len(range(1, 7))",
  }),
  written({
    id: "st-overflow",
    concept: "sys.stack",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mem-depth",
    prompt:
      "A recursive function with no base case calls itself until there is no room left for another frame, and the program is stopped. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "stack overflow" },
    wrong: ["heap overflow", "memory leak", "buffer overflow"],
    explanation:
      "Each call pushes a frame, and none ever returns, so the frames fill the stack's fixed few megabytes and run past its end: a stack overflow. Linux stops the program with a segmentation fault; Python stops it sooner, with RecursionError.",
    hints: ["Where are the frames kept?", "That region has a fixed size."],
  }),
  written({
    id: "st-count",
    concept: "sys.stack",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mem-depth",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'count(3);\nprintf("\\n");\n',
        'void count(int n) {\n    if (n == 0) {\n        return;\n    }\n    printf("%d ", n);\n    count(n - 1);\n    printf("%d ", n);\n}\n\n',
      ),
    },
    key: { kind: "output", expected: "3 2 1 1 2 3" },
    explanation:
      "Each call prints its n, then calls count(n − 1) and waits. Going down, the frames print 3, 2 and 1; count(0) returns at once. Then the frames finish in the reverse order, each printing its own n again: 1, 2, 3.",
    hints: [
      "Each call has its own n, kept in its frame while it waits.",
      "The second printf of each call runs only after the calls below it have returned.",
    ],
  }),
  written({
    id: "st-halving",
    concept: "sys.stack",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mem-depth",
    prompt:
      "`int f(int n) { if (n == 0) return 0; return 1 + f(n / 2); }` is called as `f(100)`. At its deepest, how many frames of `f` are on the stack?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "The calls are f(100), f(50), f(25), f(12), f(6), f(3), f(1) and f(0), each still running when the next starts: n / 2 drops the half. f(0) returns at once, so the deepest point has 8 frames of f.",
    hints: ["List the values of n, halving and dropping any half each time.", "Count f(0) too."],
    check: "(lambda f: f(f, 100))(lambda f, n: 1 if n == 0 else 1 + f(f, n // 2))",
  }),
  written({
    id: "st-stack-bytes",
    concept: "sys.stack",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mem-depth",
    prompt:
      "Each call of a recursive function takes a frame of 48 bytes, and the stack holds 8 MiB, which is 8 × 1024 × 1024 bytes. How many whole frames fit?",
    question: { kind: "number" },
    key: { kind: "number", value: 174762 },
    explanation:
      "8 MiB is 8388608 bytes, and 8388608 / 48 = 174762.67, so 174762 whole frames fit: recursion about 175 thousand calls deep overflows the stack, while a loop doing the same work would need one frame.",
    hints: ["Work out 8 × 1024 × 1024.", "Divide by the size of a frame and keep the whole part."],
    check: "8 * 1024 * 1024 // 48",
  }),
  written({
    id: "st-write-depth",
    concept: "sys.stack",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mem-depth",
    prompt:
      'A trace of a program lists its events in order, each `"call <name>"` or `"return"`, starting with only `main` on the stack. Define `max_depth(events)` that returns the most frames the stack ever held, `main`\'s included. Then print `max_depth(["call f", "call g", "return", "call h", "call k", "return", "return", "return"])`.',
    question: {
      kind: "code",
      fileName: "depth.py",
      starterCode: "def max_depth(events):\n    return 1\n",
      tests: `def test_no_calls():
    expect_equal(max_depth([]), 1)


def test_one_call():
    expect_equal(max_depth(["call f", "return"]), 2)


def test_chain():
    expect_equal(max_depth(["call a", "call b", "call c", "return", "return", "return"]), 4)


def test_siblings():
    expect_equal(max_depth(["call a", "return", "call b", "return", "call c", "return"]), 2)


def test_program():
    expect_equal(output(), "4\\n")
`,
    },
    solution: `def max_depth(events):
    depth = 1
    deepest = 1
    for event in events:
        if event == "return":
            depth -= 1
        else:
            depth += 1
            deepest = max(deepest, depth)
    return deepest


print(max_depth(["call f", "call g", "return", "call h", "call k", "return", "return", "return"]))
`,
    hints: ["Keep the current depth: a call pushes a frame and a return pops one.", "Remember the largest depth seen."],
  }),
  written({
    id: "st-write-flatten",
    concept: "sys.stack",
    mode: "reasoning",
    difficulty: 1,
    slot: "mem-depth",
    prompt:
      "A recursive `flatten` of a list nested 5000 deep would run out of Python's stack. Define `flatten(nested)` that returns all the numbers in a list of numbers and lists, nested to any depth, in order, without recursion: keep your own stack of the lists you are part way through. Then print `flatten([1, [2, [3, [4]], 5], [], 6])`.",
    question: {
      kind: "code",
      fileName: "flatten.py",
      starterCode: "def flatten(nested):\n    return []\n",
      tests: `def test_flat():
    expect_equal(flatten([]), [])
    expect_equal(flatten([1, 2, 3]), [1, 2, 3])


def test_nested():
    expect_equal(flatten([[1, 2], [3, [4, [5]]]]), [1, 2, 3, 4, 5])
    expect_equal(flatten([[], [[]], 7]), [7])


def test_very_deep():
    deep = [0]
    for i in range(1, 5000):
        deep = [deep, i]
    expect_equal(flatten(deep), list(range(5000)))


def test_program():
    expect_equal(output(), "[1, 2, 3, 4, 5, 6]\\n")
`,
    },
    solution: `def flatten(nested):
    out = []
    stack = [iter(nested)]
    while stack:
        for x in stack[-1]:
            if isinstance(x, list):
                stack.append(iter(x))
                break
            out.append(x)
        else:
            stack.pop()
    return out


print(flatten([1, [2, [3, [4]], 5], [], 6]))
`,
    hints: [
      "Keep a stack of where you are in each list: iter(xs) remembers its place.",
      "On meeting a list, push an iterator over it and carry on from there; when an iterator runs out, pop it.",
    ],
  }),

  // The heap.
  written({
    id: "hp-malloc-size",
    concept: "sys.heap",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mem-heap",
    prompt: "With `n` equal to 25, how many bytes does `malloc(n * sizeof(int))` ask for on 64-bit Linux?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["25", "200", "29"],
    explanation: "malloc counts bytes, and an int is 4 of them, so room for 25 ints is 25 × 4 = 100 bytes.",
    hints: ["How big is an int?", "malloc's argument is a number of bytes."],
    check: "25 * 4",
  }),
  written({
    id: "hp-sum",
    concept: "sys.heap",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mem-heap",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int n = 5;\nint *xs = malloc(n * sizeof(int));\nfor (int i = 0; i < n; i++) {\n    xs[i] = 2 * i + 1;\n}\nint total = 0;\nfor (int i = 0; i < n; i++) {\n    total += xs[i];\n}\nfree(xs);\nprintf("%d\\n", total);\n',
      ),
    },
    key: { kind: "output", expected: "25" },
    wrong: ["20", "30", "15"],
    explanation:
      "The block holds 1, 3, 5, 7 and 9, the first five odd numbers, which add to 25. total is a local on the stack, so printing it after free is safe.",
    hints: ["What is 2 * i + 1 for i from 0 to 4?", "Add them up."],
  }),
  written({
    id: "hp-shared",
    concept: "sys.heap",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mem-heap",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int *a = malloc(3 * sizeof(int));\nint *b = a;\na[0] = 1;\na[1] = 2;\na[2] = 3;\nb[1] = 20;\nprintf("%d %d\\n", a[1], b[0] + b[2]);\nfree(a);\n',
      ),
    },
    key: { kind: "output", expected: "20 4" },
    wrong: ["2 4", "20 23", "2 22"],
    explanation:
      "b = a copies the address, not the block, so a and b point at the same three ints. Setting b[1] sets a[1] too, to 20, and b[0] + b[2] is 1 + 3 = 4. One free is enough, since there is one block.",
    hints: ["Does int *b = a; make a second block?", "a and b are two names for the same memory."],
  }),
  written({
    id: "hp-leak",
    concept: "sys.heap",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mem-heap",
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
    concept: "sys.heap",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mem-heap",
    prompt: `What is the bug in these lines called?\n\n${fenced('int *p = malloc(sizeof(int));\n*p = 7;\nfree(p);\nprintf("%d\\n", *p);\n')}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "use after free" },
    wrong: ["memory leak", "double free", "stack overflow"],
    explanation:
      "The block is given back by free, and then read through p. That is a use after free: the memory may already belong to something else, so the read may give anything.",
    hints: ["What does free do to the block?", "What happens to it on the last line?"],
  }),
  written({
    id: "hp-where",
    concept: "sys.heap",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mem-heap",
    prompt: "Which of these lives on the heap rather than the stack?",
    question: {
      kind: "choice",
      options: ["A block from `malloc`", "A function's parameter", "A local `int`", "The address a call returns to"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "A call's frame on the stack holds its parameters, its locals and the address to return to. Only memory asked for with malloc comes from the heap.",
    hints: ["What does a frame hold?", "Which one did the program ask for itself?"],
  }),
  written({
    id: "hp-grows",
    concept: "sys.heap",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mem-heap",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: program(
        'int cap = 1, n = 0, grows = 0;\nint *xs = malloc(cap * sizeof(int));\nfor (int i = 0; i < 10; i++) {\n    if (n == cap) {\n        cap = cap * 2;\n        xs = realloc(xs, cap * sizeof(int));\n        grows++;\n    }\n    xs[n] = i;\n    n++;\n}\nprintf("%d %d %d\\n", n, cap, grows);\nfree(xs);\n',
      ),
    },
    key: { kind: "output", expected: "10 16 4" },
    explanation:
      "Ten ints are added, so n ends at 10. The room doubles whenever it is full: from 1 to 2, 4, 8 and then 16 when the ninth arrives. That is 4 growths, and 16 is room enough for 10.",
    hints: ["When is n equal to cap?", "List cap's values as the ints arrive."],
  }),
  written({
    id: "hp-left",
    concept: "sys.heap",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "mem-heap",
    prompt: `After these lines run, how many bytes are still allocated on the heap?\n\n${fenced("char *a = malloc(8);\nchar *b = malloc(8);\nfree(a);\na = malloc(16);\nchar *c = b;\nfree(c);\nchar *d = malloc(4);\n")}`,
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "The first block of 8 is freed through a. The block of 8 that b points at is freed through c, which holds the same address. That leaves a's new block of 16 and d's 4: 20 bytes.",
    hints: ["Follow each block, not each name.", "c = b copies an address, so free(c) frees b's block."],
    check: "16 + 4",
  }),
  written({
    id: "hp-leak-time",
    concept: "sys.heap",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mem-heap",
    prompt:
      "A server leaks 512 bytes on every request and handles 200 requests a second. After how many whole minutes has it leaked 1 GiB, which is 2³⁰ bytes?",
    question: { kind: "number" },
    key: { kind: "number", value: 174 },
    explanation:
      "It leaks 512 × 200 = 102400 bytes a second. 2 to the 30 is 1073741824, and 1073741824 / 102400 is about 10486 seconds, which is 174 whole minutes, nearly three hours.",
    hints: ["How many bytes does it leak each second?", "Divide 2 to the 30 by that, then by 60."],
    check: "2 ** 30 // (512 * 200) // 60",
  }),
  written({
    id: "hp-write-arena",
    concept: "sys.heap",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mem-heap",
    prompt:
      "An arena allocator hands out blocks from one big region one after another and frees them all at once. Define a class `Arena` whose `__init__(self, size)` makes a `bytearray` of `size` bytes, whose `alloc(self, n)` returns the address, an index into it, of `n` bytes not yet handed out, the next ones in order, or `None` if too few are left, and whose `reset(self)` makes the whole region free again. Then, with `arena = Arena(10)`, print `arena.alloc(4)`, `arena.alloc(4)` and `arena.alloc(4)` on one line.",
    question: {
      kind: "code",
      fileName: "arena.py",
      starterCode:
        "class Arena:\n    def __init__(self, size):\n        self.memory = bytearray(size)\n\n    def alloc(self, n):\n        return None\n\n    def reset(self):\n        pass\n",
      tests: `def test_in_order():
    arena = Arena(16)
    expect_equal(arena.alloc(3), 0)
    expect_equal(arena.alloc(5), 3)
    expect_equal(arena.alloc(8), 8)


def test_full():
    arena = Arena(8)
    expect_equal(arena.alloc(6), 0)
    expect_equal(arena.alloc(3), None)
    expect_equal(arena.alloc(2), 6)
    expect_equal(arena.alloc(1), None)


def test_reset():
    arena = Arena(4)
    arena.alloc(4)
    arena.reset()
    expect_equal(arena.alloc(4), 0)


def test_memory():
    expect_equal(len(Arena(12).memory), 12)


def test_program():
    expect_equal(output(), "0 4 None\\n")
`,
    },
    solution: `class Arena:
    def __init__(self, size):
        self.memory = bytearray(size)
        self.used = 0

    def alloc(self, n):
        if self.used + n > len(self.memory):
            return None
        address = self.used
        self.used += n
        return address

    def reset(self):
        self.used = 0


arena = Arena(10)
print(arena.alloc(4), arena.alloc(4), arena.alloc(4))
`,
    hints: [
      "Keep one number: how many bytes have been handed out so far.",
      "alloc hands out the bytes from there on, if there are enough of them.",
    ],
  }),
  written({
    id: "hp-python-ref",
    concept: "sys.heap",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mem-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: "a = [1, 2]\nb = a\na = None\nb.append(3)\nprint(a, b)\n",
    },
    key: { kind: "output", expected: "None [1, 2, 3]" },
    wrong: ["None None", "[1, 2, 3] [1, 2, 3]", "None [1, 2]"],
    explanation:
      "a and b both point at the one list on the heap. a = None points a somewhere else, but b still refers to the list, so its count of references is not zero and it is not freed. Appending through b changes it.",
    hints: ["The list is freed only when nothing refers to it.", "What does a = None change: the list, or the name a?"],
  }),
  written({
    id: "hp-write-refcount",
    concept: "sys.heap",
    mode: "reasoning",
    difficulty: 1,
    slot: "mem-python",
    prompt:
      'CPython frees an object when its count of references falls to 0. Model this: define a class `Heap` with a dictionary `counts` from object names to counts and a list `freed`. `new(self, name)` adds an object with a count of 1, `incref(self, name)` adds 1, and `decref(self, name)` takes 1 away and, at 0, removes the name from `counts` and appends it to `freed`. Then, with `h = Heap()`, run `h.new("a")`, `h.incref("a")`, `h.new("b")`, `h.decref("a")`, `h.decref("b")` and print `h.counts` and `h.freed` on one line.',
    question: {
      kind: "code",
      fileName: "refcount.py",
      starterCode:
        "class Heap:\n    def __init__(self):\n        self.counts = {}\n        self.freed = []\n\n    def new(self, name):\n        pass\n\n    def incref(self, name):\n        pass\n\n    def decref(self, name):\n        pass\n",
      tests: `def test_new():
    h = Heap()
    h.new("x")
    expect_equal(h.counts, {"x": 1})


def test_freed_at_zero():
    h = Heap()
    h.new("x")
    h.incref("x")
    h.decref("x")
    expect_equal(h.freed, [])
    h.decref("x")
    expect_equal(h.freed, ["x"])
    expect_equal(h.counts, {})


def test_order():
    h = Heap()
    for name in "pqr":
        h.new(name)
    for name in "rp":
        h.decref(name)
    expect_equal(h.freed, ["r", "p"])
    expect_equal(h.counts, {"q": 1})


def test_program():
    expect_equal(output(), "{'a': 1} ['b']\\n")
`,
    },
    solution: `class Heap:
    def __init__(self):
        self.counts = {}
        self.freed = []

    def new(self, name):
        self.counts[name] = 1

    def incref(self, name):
        self.counts[name] += 1

    def decref(self, name):
        self.counts[name] -= 1
        if self.counts[name] == 0:
            del self.counts[name]
            self.freed.append(name)


h = Heap()
h.new("a")
h.incref("a")
h.new("b")
h.decref("a")
h.decref("b")
print(h.counts, h.freed)
`,
    hints: [
      "Each method changes one entry of counts.",
      "In decref, check the count after taking 1 away; del removes a key from a dictionary.",
    ],
  }),
];
