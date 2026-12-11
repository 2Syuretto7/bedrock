import "server-only";
import { cppMain, LOUD } from "@/content/cpp";
import { written } from "@/engine/learn/items";

const loud = (body: string[], before: string[] = []) =>
  cppMain(["cstdio", "utility"], body, [...LOUD, ...(before.length ? ["", ...before] : [])]);

/** The questions written for Copies and moves, each served as written. */
export const questions = [
  // Copies.
  written({
    id: "cm-ctor",
    concept: "cpp.copy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "copy-ctor",
    prompt:
      "`Buffer b = a;`, where `a` is a Buffer the program uses again later. Which special member function makes `b`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "copy constructor" },
    wrong: ["copy assignment", "move constructor", "move assignment"],
    explanation:
      "A declaration makes a new object, so it runs a constructor even though it is written with =. a is an lvalue, so the copy constructor runs, not the move constructor.",
    hints: ["Is b a new object or one that already exists?", "a is a name, used again later."],
  }),
  written({
    id: "cm-assign",
    concept: "cpp.copy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "copy-ctor",
    prompt: "`b = a;`, where `a` and `b` are Buffers that already exist. Which special member function runs?",
    question: { kind: "word" },
    key: { kind: "word", expected: "copy assignment", accept: ["copy assignment operator", "operator="] },
    wrong: ["copy constructor", "move assignment", "destructor"],
    explanation:
      "b already exists, so nothing is constructed: copy assignment, operator=(const Buffer&), copies a into it. Only a declaration runs a constructor.",
    hints: ["Is anything new being made?", "a is still used afterwards."],
  }),
  written({
    id: "cm-rule-of-three",
    concept: "cpp.copy",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "copy-rule",
    prompt:
      "The rule of three: a class that needs its own destructor also needs its own copy constructor and one more special member function. Which?",
    question: { kind: "word" },
    key: { kind: "word", expected: "copy assignment", accept: ["copy assignment operator", "operator="] },
    wrong: ["move constructor", "default constructor", "move assignment"],
    explanation:
      "A destructor of its own means the class manages something by hand, so the copies the compiler writes would share it. The copy constructor and copy assignment must both copy it properly, or be deleted.",
    hints: [
      "The three are about copying and destroying.",
      "One copy makes a new object; the other copies into an old one.",
    ],
  }),
  written({
    id: "cm-delete",
    concept: "cpp.copy",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "copy-rule",
    prompt:
      "`Socket(const Socket&) = ____;` What goes after the `=` so that copying a Socket is a compile error, as it is for a unique_ptr?",
    question: { kind: "word" },
    key: { kind: "word", expected: "delete" },
    wrong: ["default", "0", "nullptr"],
    explanation:
      "= delete declares the copy constructor and forbids it, so any line that would copy a Socket fails to compile. = default asks the compiler for its usual member-by-member copy.",
    hints: ["unique_ptr's copy constructor is declared this way.", "= default would allow the copy."],
  }),
  written({
    id: "cm-double-free",
    concept: "cpp.copy",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "copy-ctor",
    prompt: "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["Raw a(4);", "Raw b = a;", 'std::printf("%d\\n", b.data[0]);'],
        [
          "struct Raw {",
          "    int* data;",
          "    explicit Raw(int n) : data(new int[n]()) {}",
          "    ~Raw() { delete[] data; }",
          "};",
        ],
      ),
    },
    key: { kind: "word", expected: "attempting double-free" },
    run: "error",
    wrong: ["heap-use-after-free", "detected memory leaks", "heap-buffer-overflow"],
    explanation:
      "Raw has no copy constructor of its own, so the compiler's copies the field data: b.data holds the same address as a.data. At the end of main b's destructor frees the block, then a's frees it again: attempting double-free.",
    hints: [
      "What does the compiler's copy constructor copy for a pointer field?",
      "How many destructors free the one block?",
    ],
  }),
  written({
    id: "cm-calls",
    concept: "cpp.copy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "copy-rule",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: loud(
        ["Loud a;", "look(a);", "keep(a);", "Loud b = a;", "b = a;"],
        ["void look(const Loud&) {}", "void keep(Loud) {}"],
      ),
    },
    key: { kind: "output", expected: "make\ncopy\ncopy\ncopy=" },
    explanation:
      "a is made. look takes a const reference, so it copies nothing. keep takes a Loud by value, so its parameter is copied from a. Loud b = a declares a new object: the copy constructor. b = a assigns into an existing one: copy assignment.",
    hints: ["Which parameter is a reference, and which a value?", "A declaration constructs; an assignment does not."],
  }),
  written({
    id: "cm-deleted-line",
    concept: "cpp.copy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "copy-rule",
    prompt: "g++ refuses to compile this program. Which line does its error point to? Count the `#include` as line 1.",
    question: {
      kind: "number",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["Socket s(3);", "use(s);", "Socket& t = s;", "use(t);", "Socket u = t;", "use(u);"],
        [
          "struct Socket {",
          "    int fd;",
          "    explicit Socket(int f) : fd(f) {}",
          "    Socket(const Socket&) = delete;",
          "};",
          "",
          'void use(const Socket& s) { std::printf("%d\\n", s.fd); }',
        ],
      ),
    },
    key: { kind: "number", value: 16 },
    run: "line",
    explanation:
      "use takes a const reference, and Socket& t = s is only a second name, so neither copies. Socket u = t on line 16 makes a new Socket as a copy, and the copy constructor is deleted, so g++ refuses it.",
    hints: ["Which line makes a new Socket from another?", "A reference is not a copy."],
  }),
  written({
    id: "cm-shallow-model",
    concept: "cpp.copy",
    mode: "reasoning",
    difficulty: 1,
    slot: "copy-rule",
    prompt: [
      "Model what copies do to blocks on the heap. Objects each hold one block, named by a number. Define `run(ops, deep)`, which returns a list of problems, where `ops` is a list of strings:",
      '- `"new a"` makes object `a` with a fresh block (number them 1, 2, 3 in the order made);',
      '- `"copy b a"` makes a new object `b` as a copy of `a`: with `deep` true it gets a fresh block of its own, and with `deep` false the same block as `a`, as the compiler\'s copy of a raw pointer does;',
      '- `"drop a"` destroys `a`, which frees its block.',
      'Freeing a block that is already free adds `"double free of block N"` to the problems. At the end, every object still alive is dropped, the last made first.',
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "copies.py",
      starterCode: "def run(ops, deep):\n    return []\n",
      tests: `def test_deep_copies_never_share():
    expect_equal(run(["new a", "copy b a"], True), [])
    expect_equal(run(["new a", "copy b a", "drop a", "copy c b"], True), [])


def test_a_shallow_copy_frees_twice():
    expect_equal(run(["new a", "copy b a"], False), ["double free of block 1"])


def test_three_sharing_one_block():
    expect_equal(run(["new a", "copy b a", "copy c b"], False), ["double free of block 1", "double free of block 1"])


def test_separate_blocks():
    expect_equal(run(["new a", "new b", "copy c b", "drop a"], False), ["double free of block 2"])


def test_numbers_count_only_new_blocks():
    expect_equal(run(["new a", "copy b a", "new c", "copy d c"], True), [])
    expect_equal(run(["new a", "copy b a", "new c", "copy d c", "drop b"], False), ["double free of block 2", "double free of block 1"])
`,
    },
    solution: `def run(ops, deep):
    blocks = 0
    holds = {}
    order = []
    free = set()
    problems = []

    def drop(name):
        block = holds.pop(name)
        order.remove(name)
        if block in free:
            problems.append(f"double free of block {block}")
        free.add(block)

    for op in ops:
        word, *names = op.split()
        if word == "new":
            blocks += 1
            holds[names[0]] = blocks
            order.append(names[0])
        elif word == "copy":
            b, a = names
            if deep:
                blocks += 1
                holds[b] = blocks
            else:
                holds[b] = holds[a]
            order.append(b)
        elif word == "drop":
            drop(names[0])
    for name in reversed(order[:]):
        drop(name)
    return problems
`,
    hints: [
      "Keep which block each live object holds, the order they were made, and the set of blocks already freed.",
      "A deep copy takes the next block number; a shallow one shares its source's.",
      "At the end, drop what is left in reverse order of making.",
    ],
  }),
  written({
    id: "cm-assign-model",
    concept: "cpp.copy",
    mode: "reasoning",
    difficulty: 1,
    slot: "copy-rule",
    prompt: [
      "A heap is a dictionary from block numbers to lists of numbers, and an object is a dictionary with one key, `\"block\"`, the number of the block it owns. Write copy assignment for such objects: `assign(heap, dst, src)` makes `dst` own a new block holding a copy of `src`'s numbers and frees `dst`'s old block by deleting it from the heap. A new block's number is one more than the largest in the heap, or 1 if it is empty.",
      "It must be safe when `dst` and `src` are the same object, and must never let two objects share a block.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "assign.py",
      starterCode: 'def assign(heap, dst, src):\n    dst["block"] = src["block"]\n',
      tests: `def test_copies_into_a_new_block():
    heap = {1: [1, 2, 3], 2: [9]}
    a, b = {"block": 1}, {"block": 2}
    assign(heap, b, a)
    expect_equal(heap[b["block"]], [1, 2, 3])
    expect_equal(b["block"] != a["block"], True)
    expect_equal(2 in heap, False)


def test_the_copy_is_independent():
    heap = {1: [4, 5]}
    a, b = {"block": 1}, {"block": 1}
    heap[2] = [0]
    b["block"] = 2
    assign(heap, b, a)
    heap[b["block"]].append(6)
    expect_equal(heap[a["block"]], [4, 5])


def test_self_assignment():
    heap = {1: [7, 8]}
    a = {"block": 1}
    assign(heap, a, a)
    expect_equal(heap[a["block"]], [7, 8])
    expect_equal(len(heap), 1)


def test_new_numbers():
    heap = {3: [1], 5: [2]}
    a, b = {"block": 3}, {"block": 5}
    assign(heap, a, b)
    expect_equal(a["block"], 6)
    expect_equal(sorted(heap), [5, 6])
`,
    },
    solution: `def assign(heap, dst, src):
    fresh = max(heap, default=0) + 1
    heap[fresh] = list(heap[src["block"]])
    old = dst["block"]
    dst["block"] = fresh
    del heap[old]
`,
    hints: [
      "Copy first, into a new block, and only then free the old one.",
      "When dst is src, the old block is the one you copied from: copying first keeps it safe.",
    ],
  }),

  // Moves.
  written({
    id: "mv-cast",
    concept: "cpp.move",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "move-basics",
    prompt:
      "`std::move(a)` moves nothing by itself. What kind of value does it turn the name `a` into, so that a move may be chosen?",
    question: { kind: "word" },
    key: { kind: "word", expected: "rvalue", accept: ["an rvalue", "xvalue", "rvalue reference"] },
    wrong: ["lvalue", "const lvalue", "pointer"],
    explanation:
      "std::move is a cast to an rvalue reference: it marks a as something whose value will not be used again, so a constructor or assignment taking T&& is chosen and may take its resources.",
    hints: ["A name is an lvalue.", "T&& binds only to one kind of value."],
  }),
  written({
    id: "mv-noexcept",
    concept: "cpp.move",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "move-five",
    prompt:
      "Which keyword on a move constructor lets `std::vector` move its elements, rather than copy them, when it grows?",
    question: { kind: "word" },
    key: { kind: "word", expected: "noexcept" },
    wrong: ["const", "explicit", "inline"],
    explanation:
      "A vector moves elements to its new block only if their move constructor cannot throw, which noexcept promises; otherwise a throw halfway would leave elements taken from the old block, so it copies them instead.",
    hints: ["It is a promise about exceptions.", "Without it, the vector plays safe and copies."],
  }),
  written({
    id: "mv-moved-from",
    concept: "cpp.move",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "move-basics",
    prompt:
      "A standard library object that has been moved from is left in what state, as the standard puts it, so that it may still be destroyed or assigned?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "valid but unspecified",
      accept: ["valid but unspecified state", "valid, unspecified"],
    },
    wrong: ["destroyed", "undefined", "null"],
    explanation:
      "A moved-from object is still an object: its destructor will run, and it may be assigned a new value. What value it holds is not promised, except where a class says, as a moved-from vector is empty.",
    hints: [
      "Its destructor still runs, so it must still be an object.",
      "The standard does not say what value it holds.",
    ],
  }),
  written({
    id: "mv-const",
    concept: "cpp.move",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "move-basics",
    prompt: "What does this C++ program print?",
    question: { kind: "output", lang: "cpp", code: loud(["const Loud a;", "Loud b = std::move(a);"]) },
    key: { kind: "output", expected: "make\ncopy" },
    wrong: ["make\nmove", "make", "make\nmove="],
    explanation:
      "a is const, so std::move(a) is a const Loud&&. The move constructor takes Loud&&, which cannot bind to a const, so the copy constructor, taking const Loud&, runs instead.",
    hints: ["Can a move empty a const object?", "Which constructor accepts a const Loud?"],
  }),
  written({
    id: "mv-pessimising",
    concept: "cpp.move",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "move-five",
    prompt:
      "This program is built with `-Wall -Werror`, so a warning stops the build. Which line does g++'s error point to? Count the first `#include` as line 1.",
    question: {
      kind: "number",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "utility", "vector"],
        ["auto a = squares(4);", "auto b = std::move(a);", 'std::printf("%zu %zu\\n", a.size(), b.size());'],
        [
          "std::vector<int> squares(int n) {",
          "    std::vector<int> out;",
          "    for (int i = 0; i < n; ++i) out.push_back(i * i);",
          "    return std::move(out);",
          "}",
        ],
      ),
    },
    key: { kind: "number", value: 8 },
    run: "line",
    explanation:
      "Returning the local out by name lets the compiler build it straight in the caller's variable. std::move(out) on line 8 turns it into an expression that is not just the name, which stops that elision, so g++ warns that moving a local in a return prevents copy elision. The std::move on line 13 is fine: a is not used for its value again.",
    hints: [
      "One std::move helps; the other gets in the way.",
      "What can the compiler do with return out; that it cannot with return std::move(out);?",
    ],
  }),
  written({
    id: "mv-elision",
    concept: "cpp.move",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "move-five",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: loud(
        ["Loud a = fresh();", "Loud b = pass(std::move(a));", "b = fresh();"],
        ["Loud fresh() { return Loud(); }", "Loud pass(Loud x) { return x; }"],
      ),
    },
    key: { kind: "output", expected: "make\nmove\nmove\nmake\nmove=" },
    explanation:
      "fresh returns a temporary, which C++17 builds straight into a: just make. pass's parameter x is made by moving from a, and returning a parameter by name moves it into b, since it cannot be built in place: move, move. Finally fresh() makes a temporary, an rvalue, so assigning it to the existing b is move assignment.",
    hints: [
      "Returning a temporary is elided.",
      "A parameter returned by name is moved, not copied.",
      "b already exists when it is assigned the last time.",
    ],
  }),
  written({
    id: "mv-implicit",
    concept: "cpp.move",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "move-five",
    prompt: [
      'Which special members does the compiler write? Define `implicit(declared)`, where `declared` is a set of the special members a class declares itself, from `"destructor"`, `"copy constructor"`, `"copy assignment"`, `"move constructor"` and `"move assignment"`. Return a dictionary giving each of the five one of `"declared"`, `"implicit"`, `"deleted"` or `"not declared"`, by C++\'s rules:',
      '- one the class declares is `"declared"`;',
      '- the destructor is otherwise `"implicit"`;',
      '- the copy constructor and copy assignment are each `"deleted"` if a move constructor or move assignment is declared, and otherwise `"implicit"`;',
      '- the move constructor and move assignment are each `"not declared"` if any other of the five is declared, so copies are used in their place, and otherwise `"implicit"`.',
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "five.py",
      starterCode:
        'FIVE = ["destructor", "copy constructor", "copy assignment", "move constructor", "move assignment"]\n\n\ndef implicit(declared):\n    return {name: "implicit" for name in FIVE}\n',
      tests: `def test_none_declared():
    expect_equal(set(implicit(set()).values()), {"implicit"})


def test_a_destructor_alone():
    got = implicit({"destructor"})
    expect_equal(got["destructor"], "declared")
    expect_equal(got["copy constructor"], "implicit")
    expect_equal(got["move constructor"], "not declared")
    expect_equal(got["move assignment"], "not declared")


def test_a_move_constructor_alone():
    got = implicit({"move constructor"})
    expect_equal(got["copy constructor"], "deleted")
    expect_equal(got["copy assignment"], "deleted")
    expect_equal(got["move assignment"], "not declared")
    expect_equal(got["destructor"], "implicit")


def test_copies_declared():
    got = implicit({"copy constructor", "copy assignment"})
    expect_equal(got["move constructor"], "not declared")
    expect_equal(got["copy assignment"], "declared")


def test_all_five():
    expect_equal(set(implicit(set(FIVE)).values()), {"declared"})


def test_every_key():
    expect_equal(sorted(implicit({"move assignment"})), sorted(FIVE))
`,
    },
    solution: `FIVE = ["destructor", "copy constructor", "copy assignment", "move constructor", "move assignment"]


def implicit(declared):
    moves = {"move constructor", "move assignment"}
    out = {}
    for name in FIVE:
        if name in declared:
            out[name] = "declared"
        elif name == "destructor":
            out[name] = "implicit"
        elif name in ("copy constructor", "copy assignment"):
            out[name] = "deleted" if declared & moves else "implicit"
        else:
            out[name] = "not declared" if declared - {name} else "implicit"
    return out
`,
    hints: [
      "Deal with the declared ones first, then the destructor.",
      "Copies are deleted when either move is declared.",
      "A move is left undeclared when anything else of the five is declared.",
    ],
  }),
  written({
    id: "mv-growth-model",
    concept: "cpp.move",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "move-five",
    prompt: [
      "Count what a `std::vector` of objects does. Define `count(ops, noexcept_move)`, returning `(copies, moves)` for a vector that starts empty and grows as g++'s does: when full, to twice its size, or 1 when empty. The operations are:",
      '- `"push lvalue"`: `v.push_back(x)` copies x in;',
      '- `"push rvalue"`: `v.push_back(std::move(x))` moves x in;',
      '- `"emplace"`: `v.emplace_back()` builds the element in place, with neither;',
      '- `"reserve n"`: reserves room for `n`, moving the elements if that grows the block.',
      "Whenever the vector moves to a new block, each old element is moved across if `noexcept_move` is true, and copied otherwise.",
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "relocate.py",
      starterCode: "def count(ops, noexcept_move):\n    return (0, 0)\n",
      tests: `def test_emplace_with_noexcept_moves():
    expect_equal(count(["emplace"] * 5, True), (0, 7))


def test_emplace_without_noexcept_copies():
    expect_equal(count(["emplace"] * 5, False), (7, 0))


def test_pushes():
    expect_equal(count(["push lvalue", "push lvalue", "push rvalue"], True), (2, 4))
    expect_equal(count(["push lvalue", "push lvalue", "push rvalue"], False), (5, 1))


def test_reserve():
    expect_equal(count(["reserve 4", "push rvalue", "push rvalue", "push rvalue", "push rvalue"], False), (0, 4))
    expect_equal(count(["emplace", "emplace", "reserve 8", "reserve 4", "emplace"], True), (0, 3))
`,
    },
    solution: `def count(ops, noexcept_move):
    size = capacity = 0
    copies = moves = 0

    def grow_to(n):
        nonlocal capacity, copies, moves
        if noexcept_move:
            moves += size
        else:
            copies += size
        capacity = n

    for op in ops:
        word, *rest = op.split()
        if word == "reserve":
            n = int(rest[0])
            if n > capacity:
                grow_to(n)
            continue
        if size == capacity:
            grow_to(max(1, 2 * size))
        if op == "push lvalue":
            copies += 1
        elif op == "push rvalue":
            moves += 1
        size += 1
    return (copies, moves)
`,
    hints: [
      "Keep the size and capacity as in the Vec model, and two counters.",
      "A push that finds the vector full first moves or copies every element already there.",
      "The new element itself is copied for an lvalue, moved for an rvalue, and neither when emplaced.",
    ],
  }),
];
