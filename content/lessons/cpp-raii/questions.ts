import "server-only";
import { cppMain, NOISY } from "@/content/cpp";
import { written } from "@/engine/learn/items";

/** The questions written for Resources and ownership, each served as written. */
export const questions = [
  // RAII.
  written({
    id: "rp-reverse",
    concept: "cpp.raii",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "raii-lifetimes",
    prompt:
      "Local objects `a`, `b` and `c` are made, in that order, in one block. Which is destroyed first when the block ends?",
    question: { kind: "word" },
    key: { kind: "word", expected: "c" },
    wrong: ["a", "b", "all at once"],
    explanation:
      "Objects are destroyed in the reverse order of their construction, so c, made last, goes first, then b, then a. Anything made later, which may use an earlier object, is gone before it.",
    hints: ["Think of a stack of plates.", "The last made is the first dropped."],
  }),
  written({
    id: "rp-destructor-name",
    concept: "cpp.raii",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "raii-lifetimes",
    prompt: "What is the destructor of a class called `Buffer` named?",
    question: { kind: "word" },
    key: { kind: "word", expected: "~Buffer", accept: ["~Buffer()"] },
    wrong: ["Buffer", "!Buffer", "delete"],
    explanation:
      "A destructor is named after its class with a tilde in front: ~Buffer. Buffer, with no tilde, is the name of its constructors.",
    hints: ["It is the class's name with one character in front.", "Buffer alone names a constructor."],
  }),
  written({
    id: "rp-delete",
    concept: "cpp.raii",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "raii-lifetimes",
    prompt:
      "An object was made on the heap with `new`. Which C++ keyword runs its destructor and gives its memory back?",
    question: { kind: "word" },
    key: { kind: "word", expected: "delete" },
    wrong: ["free", "release", "drop"],
    explanation:
      "delete p runs the destructor of the object p points at, then gives back its memory. free gives back memory from malloc and runs no destructor.",
    hints: ["It is the opposite of new.", "free belongs to malloc."],
  }),
  written({
    id: "rp-leak",
    concept: "cpp.raii",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "raii-paths",
    prompt:
      "This program is built with `-fsanitize=address,undefined` and run with leak checking on. What error does the sanitiser report?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        ["report();"],
        [
          ...NOISY,
          "",
          "void report() {",
          "    std::vector<Noisy*> shapes;",
          '    shapes.push_back(new Noisy("p"));',
          '    shapes.push_back(new Noisy("q"));',
          '    std::printf("%zu\\n", shapes.size());',
          "}",
        ],
      ),
    },
    key: { kind: "word", expected: "detected memory leaks" },
    run: "error",
    wrong: ["heap-use-after-free", "attempting double-free", "heap-buffer-overflow"],
    explanation:
      "When report returns, the vector is dropped and frees its own block, which holds two pointers. But a pointer owns nothing, so dropping one deletes nothing: the two Noisy objects made with new are never deleted. LeakSanitizer checks the heap as the program ends and reports them as detected memory leaks. A vector of std::unique_ptr<Noisy> would delete them.",
    hints: ["Which object is never deleted?", "A raw pointer going out of scope deletes nothing."],
  }),
  written({
    id: "rp-unwind",
    concept: "cpp.raii",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "raii-paths",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "stdexcept"],
        [
          'Noisy m("m");',
          "try {",
          "    outer();",
          "} catch (const std::exception& e) {",
          '    std::printf("caught %s\\n", e.what());',
          "}",
          'std::printf("done\\n");',
        ],
        [
          ...NOISY,
          "",
          "void inner() {",
          '    Noisy i("i");',
          '    throw std::runtime_error("bad");',
          '    Noisy j("j");',
          "}",
          "",
          "void outer() {",
          '    Noisy a("a");',
          "    inner();",
          '    Noisy b("b");',
          "}",
        ],
      ),
    },
    key: { kind: "output", expected: "make m\nmake a\nmake i\ndrop i\ndrop a\ncaught bad\ndone\ndrop m" },
    explanation:
      "m is made in main, a in outer and i in inner. The throw leaves inner at once, so j is never made, and the exception passes out through outer before b is made. On the way, every object already made is dropped, i then a. main's catch prints caught bad, then done, and m is dropped as main ends.",
    hints: [
      "Which objects are made before the throw?",
      "The exception unwinds inner, then outer, dropping their objects, until main catches it.",
    ],
  }),
  written({
    id: "rp-members",
    concept: "cpp.raii",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "raii-lifetimes",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["Pair p;", 'std::printf("using p\\n");'],
        [
          ...NOISY,
          "",
          "struct Pair {",
          "    Noisy first;",
          "    Noisy second;",
          '    Pair() : first("first"), second("second") { std::printf("pair ready\\n"); }',
          '    ~Pair() { std::printf("pair ending\\n"); }',
          "};",
        ],
      ),
    },
    key: {
      kind: "output",
      expected: "make first\nmake second\npair ready\nusing p\npair ending\ndrop second\ndrop first",
    },
    explanation:
      "A class's fields are made in the order they are declared, before its constructor's body runs, so first, second, then pair ready. At the end of main the destructor's body runs first, printing pair ending, and then the fields are dropped in reverse order: second, then first.",
    hints: [
      "Fields are made before the constructor's body runs.",
      "The destructor's body runs before the fields are dropped, and they go in reverse.",
    ],
  }),
  written({
    id: "rp-lifetimes",
    concept: "cpp.raii",
    mode: "reasoning",
    difficulty: 1,
    slot: "raii-paths",
    prompt: [
      'Model when a C++ function\'s local objects are made and dropped. Define `lifetimes(lines)`, which takes the lines of a function as strings and returns, in order, what its objects print: `"make X"` as each is made, `"drop X"` as each is dropped. The lines are:',
      '- `"make X"`: an object called X is made in the innermost block open now;',
      '- `"{"` opens a block, and `"}"` closes the innermost one, dropping its objects, the last made first;',
      "- `\"return\"` leaves the function: every object still alive is dropped, the innermost block's first and each block's last made first, and no later line runs;",
      '- `"throw"` leaves the same way, and then the caller\'s catch adds `"caught"` at the end.',
      'Reaching the end of the lines leaves the function as `"return"` does.',
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "lifetimes.py",
      starterCode: "def lifetimes(lines):\n    return []\n",
      tests: `def test_one_block():
    expect_equal(lifetimes(["make a", "make b"]), ["make a", "make b", "drop b", "drop a"])


def test_inner_block():
    lines = ["make a", "{", "make b", "make c", "}", "make d"]
    expect_equal(lifetimes(lines), ["make a", "make b", "make c", "drop c", "drop b", "make d", "drop d", "drop a"])


def test_return_in_a_block():
    lines = ["make a", "{", "make b", "return", "make c", "}", "make d"]
    expect_equal(lifetimes(lines), ["make a", "make b", "drop b", "drop a"])


def test_throw():
    lines = ["make a", "{", "{", "make b", "throw", "}", "}"]
    expect_equal(lifetimes(lines), ["make a", "make b", "drop b", "drop a", "caught"])


def test_empty_blocks_and_nothing_made():
    expect_equal(lifetimes(["{", "}", "return"]), [])
    expect_equal(lifetimes([]), [])


def test_deep():
    lines = ["make a", "{", "make b", "{", "make c", "}", "make d", "}", "make e", "throw"]
    expect_equal(
        lifetimes(lines),
        ["make a", "make b", "make c", "drop c", "make d", "drop d", "drop b", "make e", "drop e", "drop a", "caught"],
    )
`,
    },
    solution: `def lifetimes(lines):
    printed = []
    blocks = [[]]

    def leave():
        while blocks:
            for name in reversed(blocks.pop()):
                printed.append("drop " + name)

    for line in lines:
        if line.startswith("make "):
            name = line[5:]
            blocks[-1].append(name)
            printed.append("make " + name)
        elif line == "{":
            blocks.append([])
        elif line == "}":
            for name in reversed(blocks.pop()):
                printed.append("drop " + name)
        elif line == "return":
            leave()
            return printed
        elif line == "throw":
            leave()
            printed.append("caught")
            return printed
    leave()
    return printed
`,
    hints: [
      "Keep a list of blocks, each a list of the objects made in it.",
      "Closing a block drops its objects in reverse; leaving the function closes every block, innermost first.",
    ],
  }),
  written({
    id: "rp-resource",
    concept: "cpp.raii",
    mode: "reasoning",
    difficulty: 1,
    slot: "raii-paths",
    prompt: [
      'Python\'s `with` gives back a resource on every way out of a block, as a C++ destructor does. Write a class `Resource(log, name)` for use with `with`: entering appends `"open NAME"` to the list `log` and leaving appends `"close NAME"`, whether the block ends normally or with an exception, which it must let through.',
      'Then write `use_all(log, names, fail)`, which opens a Resource for each name in turn, each inside the one before, appends `"work"` once all are open, and raises `RuntimeError` after that if `fail` is true. Every resource must be closed, the last opened first, either way.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "resources.py",
      starterCode:
        'class Resource:\n    def __init__(self, log, name):\n        self.log = log\n        self.name = name\n\n\ndef use_all(log, names, fail):\n    log.append("work")\n',
      tests: `def test_one():
    log = []
    with Resource(log, "file"):
        log.append("inside")
    expect_equal(log, ["open file", "inside", "close file"])


def test_closes_on_an_exception_and_lets_it_through():
    log = []
    with expect_raises(ValueError):
        with Resource(log, "lock"):
            raise ValueError("stop")
    expect_equal(log, ["open lock", "close lock"])


def test_use_all():
    log = []
    use_all(log, ["a", "b", "c"], False)
    expect_equal(log, ["open a", "open b", "open c", "work", "close c", "close b", "close a"])


def test_use_all_failing():
    log = []
    with expect_raises(RuntimeError):
        use_all(log, ["a", "b"], True)
    expect_equal(log, ["open a", "open b", "work", "close b", "close a"])


def test_none():
    log = []
    use_all(log, [], False)
    expect_equal(log, ["work"])
`,
    },
    solution: `class Resource:
    def __init__(self, log, name):
        self.log = log
        self.name = name

    def __enter__(self) -> "Resource":
        self.log.append("open " + self.name)
        return self

    def __exit__(self, exc_type, exc, traceback):
        self.log.append("close " + self.name)


def use_all(log, names, fail):
    if not names:
        log.append("work")
        if fail:
            raise RuntimeError("failed")
        return
    with Resource(log, names[0]):
        use_all(log, names[1:], fail)
`,
    hints: [
      "__exit__ runs on every way out of a with block; returning nothing, or False, lets an exception carry on.",
      "Open the first name in a with statement, and inside it deal with the rest the same way.",
    ],
  }),

  // Smart pointers.
  written({
    id: "sp-which",
    concept: "cpp.smart-pointers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sp-unique",
    prompt:
      "Which standard smart pointer is the one owner of its object, deleting it when it goes, and can be moved but never copied?",
    question: { kind: "word" },
    key: { kind: "word", expected: "unique_ptr", accept: ["std::unique_ptr"] },
    wrong: ["shared_ptr", "weak_ptr", "auto_ptr"],
    explanation:
      "std::unique_ptr owns its object alone, so copying it, which would make two owners, does not compile; moving it hands ownership over. shared_ptr counts several owners, and weak_ptr owns nothing.",
    hints: ["Its name says there is only one.", "Two owners would delete the object twice."],
  }),
  written({
    id: "sp-get",
    concept: "cpp.smart-pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sp-unique",
    prompt:
      "A function `void draw(const Shape* s)` only uses a shape. Which member of `std::unique_ptr<Shape> p` gives the raw pointer to pass it, while `p` stays the owner?",
    question: { kind: "word" },
    key: { kind: "word", expected: "get", accept: ["get()", "p.get()", "p.get"] },
    wrong: ["release", "reset", "lock"],
    explanation:
      "p.get() returns the raw pointer and changes nothing, so p still deletes the shape later. release() also returns the pointer but gives up ownership, leaving you to delete it, and reset() deletes the object.",
    hints: ["p must still own the shape afterwards.", "release hands ownership away."],
  }),
  written({
    id: "sp-weak",
    concept: "cpp.smart-pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sp-shared",
    prompt:
      "Which standard smart pointer refers to an object that shared_ptrs own without adding to their count, so that two objects pointing at each other can still be deleted?",
    question: { kind: "word" },
    key: { kind: "word", expected: "weak_ptr", accept: ["std::weak_ptr"] },
    wrong: ["unique_ptr", "shared_ptr", "auto_ptr"],
    explanation:
      "A weak_ptr names an object without owning it, so it never keeps the count above 0. Making one direction of a cycle a weak_ptr lets the count reach 0 and the objects be deleted; lock() gives a shared_ptr while the object lives.",
    hints: ["It does not own the object.", "Its lock() checks whether the object is still alive."],
  }),
  written({
    id: "sp-copy-line",
    concept: "cpp.smart-pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sp-unique",
    prompt:
      "g++ refuses to compile this program. Which line does its error point to? Count the first `#include` as line 1.",
    question: {
      kind: "number",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "memory"],
        [
          "auto p = std::make_unique<int>(4);",
          "show(*p);",
          "auto q = std::move(p);",
          "show(*q);",
          "auto r = q;",
          "show(*r);",
        ],
        ['void show(const int& n) { std::printf("%d\\n", n); }'],
      ),
    },
    key: { kind: "number", value: 11 },
    run: "line",
    explanation:
      "show takes a reference, which owns nothing, so passing *p and *q is fine, and std::move(p) hands ownership to q. auto r = q on line 11 would copy a unique_ptr, making two owners, so g++ refuses it: the copy constructor is deleted.",
    hints: ["Which line would make a second owner?", "Moving is allowed; copying is not."],
  }),
  written({
    id: "sp-cycle",
    concept: "cpp.smart-pointers",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "sp-shared",
    prompt:
      "This program is built with `-fsanitize=address,undefined` and run with leak checking on. What error does the sanitiser report?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "memory"],
        [
          "auto a = std::make_shared<Node>();",
          "auto b = std::make_shared<Node>();",
          "a->next = b;",
          "b->next = a;",
          'std::printf("%ld %ld\\n", a.use_count(), b.use_count());',
        ],
        ["struct Node {", "    std::shared_ptr<Node> next;", "};"],
      ),
    },
    key: { kind: "word", expected: "detected memory leaks" },
    run: "error",
    wrong: ["attempting double-free", "heap-use-after-free", "stack-buffer-overflow"],
    explanation:
      "Each node owns the other, so each count is 2. When a and b go, each count falls to 1, held by the other node, and never reaches 0. Neither node is deleted, and LeakSanitizer reports both as detected memory leaks. Making next a weak_ptr would fix it.",
    hints: ["What is each count after a and b go out of scope?", "A count that never reaches 0 never deletes."],
  }),
  written({
    id: "sp-moved",
    concept: "cpp.smart-pointers",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sp-unique",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "memory"],
        [
          "auto p = std::make_unique<int>(5);",
          "auto q = std::move(p);",
          "*q += 1;",
          'std::printf("%s %d\\n", p ? "full" : "empty", *q);',
        ],
      ),
    },
    key: { kind: "output", expected: "empty 6" },
    wrong: ["full 6", "full 5", "empty 5"],
    explanation:
      "std::move(p) hands the int to q and leaves p empty, so p reads as false. q owns the int, which += 1 makes 6.",
    hints: ["What is left in p after it is moved from?", "There is only one int, now owned by q."],
  }),
  written({
    id: "sp-vector-count",
    concept: "cpp.smart-pointers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sp-shared",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "memory", "vector"],
        [
          "auto t = std::make_shared<int>(0);",
          "std::vector<std::shared_ptr<int>> cache;",
          "for (int i = 0; i < 4; ++i) cache.push_back(t);",
          "cache.pop_back();",
          "auto u = cache[0];",
          'std::printf("%ld\\n", t.use_count());',
          "cache.clear();",
          'std::printf("%ld\\n", u.use_count());',
        ],
      ),
    },
    key: { kind: "output", expected: "5\n2" },
    explanation:
      "t is one owner. Four copies in the vector make 5; pop_back drops one, making 4; u, a copy of cache[0], makes 5. clear() drops the three left in the vector, leaving t and u: 2.",
    hints: ["Every shared_ptr that holds the int is an owner.", "Count t, the vector's elements and u."],
  }),
  written({
    id: "sp-refcount",
    concept: "cpp.smart-pointers",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "sp-shared",
    prompt: [
      "Model shared_ptr's counting. Define `deleted(ops)`, which returns the objects deleted, in the order they are deleted. Each operation is a string:",
      '- `"new X p"`: make object X with a count of 1, owned by the variable `p`;',
      '- `"copy p q"`: `q = p`, so q owns p\'s object too;',
      '- `"reset p"`: p lets go of its object;',
      "- `\"link X p\"`: object X's field now holds a copy of p, so X owns p's object too, until X itself is deleted.",
      "Before a variable takes an object, it lets go of the one it had, if any. An object is deleted when its count reaches 0, and then lets go of every object its fields own. When the operations end, every variable lets go of its object, the variable first used last going first. Objects in a cycle that nothing else owns are never deleted.",
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "counts.py",
      starterCode: "def deleted(ops):\n    return []\n",
      tests: `def test_one_owner():
    expect_equal(deleted(["new A p"]), ["A"])


def test_two_owners():
    expect_equal(deleted(["new A p", "copy p q", "reset p"]), ["A"])
    expect_equal(deleted(["new A p", "new B q", "copy p q"]), ["B", "A"])


def test_the_last_variable_goes_first():
    expect_equal(deleted(["new A p", "new B q"]), ["B", "A"])


def test_a_chain():
    ops = ["new A a", "new B b", "link A b", "reset b", "reset a"]
    expect_equal(deleted(ops), ["A", "B"])


def test_a_cycle_leaks():
    ops = ["new A a", "new B b", "link A b", "link B a"]
    expect_equal(deleted(ops), [])


def test_a_deleted_object_lets_go_of_what_it_owns():
    ops = ["new A a", "new B b", "link A b", "new C c", "link B c"]
    expect_equal(deleted(ops), ["A", "B", "C"])
`,
    },
    solution: `def deleted(ops):
    count = {}
    owns = {}
    held = {}
    order = []
    gone = []

    def let_go(obj):
        count[obj] -= 1
        if count[obj] == 0:
            gone.append(obj)
            for inner in owns.pop(obj, []):
                let_go(inner)

    def take(var, obj):
        if var not in order:
            order.append(var)
        count[obj] += 1
        old = held.get(var)
        held[var] = obj
        if old is not None:
            let_go(old)

    for op in ops:
        word, *args = op.split()
        if word == "new":
            obj, var = args
            count[obj] = 0
            take(var, obj)
        elif word == "copy":
            p, q = args
            take(q, held[p])
        elif word == "reset":
            obj = held.pop(args[0], None)
            if obj is not None:
                let_go(obj)
        elif word == "link":
            obj, var = args
            count[held[var]] += 1
            owns.setdefault(obj, []).append(held[var])
    for var in reversed(order):
        obj = held.pop(var, None)
        if obj is not None:
            let_go(obj)
    return gone
`,
    hints: [
      "Keep a count for each object, the object each variable holds, and the objects each object's fields own.",
      "Letting go lowers a count; at 0 the object is deleted and lets go of what its fields own, which may delete more.",
      "Take the new object before letting go of the old one, so that q = q never deletes anything.",
    ],
  }),
  written({
    id: "sp-owner",
    concept: "cpp.smart-pointers",
    mode: "reasoning",
    difficulty: 1,
    slot: "sp-unique",
    prompt: [
      "Check a program's use of `std::unique_ptr`. Define `problems(ops)`, which returns a list of `(position, problem)` pairs, positions counted from 0, for these operations:",
      '- `"make p"`: `p = std::make_unique<T>()`, so p owns a new object;',
      '- `"move p q"`: `q = std::move(p)`, so q owns what p owned and p is empty;',
      '- `"copy p q"`: `q = p`, which g++ refuses: its problem is `"copy"`, and it changes nothing;',
      '- `"use p"`: `*p`, whose problem is `"empty"` if p owns nothing, as a variable never made does not;',
      '- `"reset p"`: p deletes its object, if any, and is empty.',
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "owners.py",
      starterCode: "def problems(ops):\n    return []\n",
      tests: `def test_fine():
    expect_equal(problems(["make p", "use p", "move p q", "use q"]), [])


def test_use_after_move():
    expect_equal(problems(["make p", "move p q", "use p"]), [(2, "empty")])


def test_copy_is_refused():
    expect_equal(problems(["make p", "copy p q", "use q", "use p"]), [(1, "copy"), (2, "empty")])


def test_reset():
    expect_equal(problems(["make p", "reset p", "use p", "make p", "use p"]), [(2, "empty")])


def test_never_made():
    expect_equal(problems(["use x"]), [(0, "empty")])


def test_moving_an_empty_one():
    expect_equal(problems(["make a", "move a b", "move a c", "use b", "use c"]), [(4, "empty")])
`,
    },
    solution: `def problems(ops):
    full = set()
    found = []
    for at, op in enumerate(ops):
        word, *names = op.split()
        if word == "make":
            full.add(names[0])
        elif word == "move":
            p, q = names
            if p in full:
                full.discard(p)
                full.add(q)
            else:
                full.discard(q)
        elif word == "copy":
            found.append((at, "copy"))
        elif word == "use":
            if names[0] not in full:
                found.append((at, "empty"))
        elif word == "reset":
            full.discard(names[0])
    return found
`,
    hints: [
      "Keep the set of variables that own something now.",
      "A move empties p and gives q whatever p had, which may be nothing.",
    ],
  }),
];
