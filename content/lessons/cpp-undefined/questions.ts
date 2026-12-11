import "server-only";
import { cppMain, lineOf } from "@/content/cpp";
import { written } from "@/engine/learn/items";

const factorials = cppMain(
  ["cstdio"],
  [
    "int f = 1;",
    "for (int n = 1; n <= 14; ++n) {",
    "    f *= n;",
    '    if (n % 4 == 0) std::printf("%d %d\\n", n, f);',
    "}",
  ],
);

const mixed = cppMain(
  ["cstdio"],
  [
    "unsigned u = 0;",
    "u -= 1;",
    "int s = -8;",
    "int t = s >> 1;",
    "int k = 1 << 31;",
    "int m = k - 1;",
    'std::printf("%u %d %d %d\\n", u, t, k, m);',
  ],
);

/** The questions written for Undefined behaviour, each served as written. */
export const questions = [
  // Undefined behaviour.
  written({
    id: "ub-signed",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ub-what",
    prompt:
      "In C++, `int x = INT_MAX; x + 1` does what: wraps round to INT_MIN, saturates at INT_MAX, throws an exception, or is undefined?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "undefined",
      accept: ["undefined behaviour", "undefined behavior", "UB", "is undefined"],
    },
    wrong: ["wraps round", "saturates", "throws"],
    explanation:
      "Signed overflow is undefined behaviour. Most hardware would wrap, but the language promises nothing, so the optimiser may assume it never happens.",
    hints: ["Is x signed or unsigned?", "Only unsigned arithmetic is promised to wrap."],
  }),
  written({
    id: "ub-unsigned-max",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ub-what",
    prompt: "A 32-bit `unsigned x = 4294967295;`, its largest value. What is `x + 1u`?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["4294967296", "-1", "1"],
    explanation:
      "Unsigned arithmetic is defined to wrap modulo 2^32, so one past the largest value is 0. This is defined behaviour, unlike signed overflow.",
    hints: ["Unsigned types wrap by definition.", "Work modulo 2^32."],
  }),
  written({
    id: "ub-kinds",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ub-what",
    prompt:
      "The size of `int` is a choice each compiler must make and document. Is it undefined, unspecified or implementation-defined behaviour?",
    question: { kind: "word" },
    key: { kind: "word", expected: "implementation-defined", accept: ["implementation defined"] },
    wrong: ["undefined", "unspecified", "fully defined"],
    explanation:
      "Implementation-defined: each compiler picks, 32 bits on every common platform, and must say so. Unspecified behaviour need not be documented, and undefined behaviour has no meaning at all.",
    hints: ["The compiler must write its choice down.", "It is not a free-for-all."],
  }),
  written({
    id: "ub-order",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "ub-what",
    prompt:
      "In `int r = f() + g();`, which call runs first is one of two allowed outcomes, and the compiler need not say which. Is that undefined, unspecified or implementation-defined?",
    question: { kind: "word" },
    key: { kind: "word", expected: "unspecified" },
    wrong: ["undefined", "implementation-defined", "left to right"],
    explanation:
      "Unspecified: either order is allowed and nothing need be documented, but the program is still valid. If f and g both changed one variable without order, that would be another matter.",
    hints: ["There are a few allowed outcomes.", "The compiler need not document its choice."],
  }),
  written({
    id: "ub-grows",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ub-assume",
    prompt:
      "With optimisation on, g++ compiles `bool grows(int x) { return x + 1 > x; }` to return the same value for every `x`. Which value?",
    question: { kind: "word" },
    key: { kind: "word", expected: "true", accept: ["1"] },
    wrong: ["false", "x + 1", "0"],
    explanation:
      "x + 1 > x fails only if x + 1 overflows, which is undefined, so the compiler may assume it does not: the comparison is always true.",
    hints: ["When could x + 1 > x be false?", "The compiler assumes that case never happens."],
  }),
  written({
    id: "ub-null",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ub-assume",
    prompt:
      "`int v = *p; if (p == nullptr) return -1; return v;` After `*p` has run, what may the optimiser assume about `p`, which lets it delete the check?",
    question: { kind: "word" },
    key: { kind: "word", expected: "not null", accept: ["it is not null", "non-null", "nonnull", "not nullptr"] },
    wrong: ["null", "aligned", "freed"],
    explanation:
      "Dereferencing a null pointer is undefined, so a correct program only reaches the check with p not null. The check can never be true, and it is removed.",
    hints: ["What would *p have done if p were null?", "Undefined behaviour is assumed never to happen."],
  }),
  written({
    id: "ub-bit-cast",
    concept: "cpp.undefined-behaviour",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "ub-assume",
    prompt:
      "To read the 32 bits of a `float f` as a `std::uint32_t`, `*reinterpret_cast<std::uint32_t*>(&f)` is undefined. Which C++20 function does it with defined behaviour?",
    question: { kind: "word" },
    key: { kind: "word", expected: "std::bit_cast", accept: ["bit_cast", "std::bit_cast<std::uint32_t>"] },
    wrong: ["static_cast", "reinterpret_cast", "std::move"],
    explanation:
      "std::bit_cast<std::uint32_t>(f), from <bit>, copies the bits into a new object of the other type. Reading a float through a uint32_t pointer breaks the aliasing rule, which lets the optimiser assume the two never refer to the same object.",
    hints: ["It is in the <bit> header.", "static_cast converts the value, not the bits."],
  }),
  written({
    id: "ub-unsigned-program",
    concept: "cpp.undefined-behaviour",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ub-what",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdint", "cstdio"],
        [
          "std::uint8_t c = 250;",
          "c += 10;",
          "unsigned u = 3;",
          "u -= 5;",
          'std::printf("%u %u\\n", static_cast<unsigned>(c), u);',
        ],
      ),
    },
    key: { kind: "output", expected: "4 4294967294" },
    explanation:
      "Unsigned arithmetic wraps by definition. c is 8 bits, so 250 + 10 = 260 wraps modulo 256 to 4. u is 32 bits, so 3 − 5 wraps modulo 2^32 to 4,294,967,294. Nothing here is undefined.",
    hints: ["Work c modulo 256 and u modulo 2^32.", "Unsigned types never overflow in the undefined sense."],
  }),
  written({
    id: "ub-which-line",
    concept: "cpp.undefined-behaviour",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ub-what",
    prompt: "Exactly one line of this C++20 program is undefined behaviour. Which? Count the `#include` as line 1.",
    question: { kind: "number", lang: "cpp", code: mixed },
    key: { kind: "number", value: lineOf(mixed, "int m = k - 1;") },
    run: "line",
    explanation: `u -= 1 wraps an unsigned, which is defined. Since C++20, s >> 1 of a negative int and 1 << 31, which lands on the sign bit and gives INT_MIN, are defined too. But k is INT_MIN, so k - 1 on line ${lineOf(mixed, "int m = k - 1;")} is signed overflow: undefined, as UBSan reports when it runs.`,
    hints: ["Unsigned arithmetic is always defined.", "What value does k hold, and what is one less?"],
  }),
  written({
    id: "ub-first-model",
    concept: "cpp.undefined-behaviour",
    mode: "reasoning",
    difficulty: 1,
    slot: "ub-assume",
    prompt: [
      "Find the first undefined step in a run of 32-bit `int` arithmetic, as C++20 defines it. Each step is a tuple `(op, a, b)` of an operation and two ints:",
      '- `"+"`, `"-"` and `"*"` are undefined when the true result does not fit in a 32-bit int, from −2147483648 to 2147483647;',
      '- `"/"` is undefined when `b` is 0, or when `a` is −2147483648 and `b` is −1;',
      '- `"<<"`, shifting `a` left by `b`, is undefined when `b` is negative or 32 or more. (Since C++20 shifting a negative `a`, or into the sign bit, is defined.)',
      "Define `first_ub(steps)`, which returns the index of the first undefined step, or −1 if there is none.",
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "undefined.py",
      starterCode: "def first_ub(steps):\n    return -1\n",
      tests: `def test_all_defined():
    expect_equal(first_ub([("+", 1, 2), ("*", 46340, 46340), ("<<", -1, 31)]), -1)


def test_overflow():
    expect_equal(first_ub([("+", 5, 6), ("+", 2147483647, 1)]), 1)
    expect_equal(first_ub([("-", -2147483648, 1)]), 0)
    expect_equal(first_ub([("*", 46341, 46341), ("/", 1, 0)]), 0)


def test_division():
    expect_equal(first_ub([("/", 7, 2), ("/", 3, 0)]), 1)
    expect_equal(first_ub([("/", -2147483648, -1)]), 0)
    expect_equal(first_ub([("/", -2147483648, 1)]), -1)


def test_shifts():
    expect_equal(first_ub([("<<", 1, 31), ("<<", 1, 32)]), 1)
    expect_equal(first_ub([("<<", 1, -1)]), 0)


def test_nothing():
    expect_equal(first_ub([]), -1)
`,
    },
    solution: `LOW, HIGH = -2**31, 2**31 - 1


def undefined(op, a, b):
    if op == "+":
        return not LOW <= a + b <= HIGH
    if op == "-":
        return not LOW <= a - b <= HIGH
    if op == "*":
        return not LOW <= a * b <= HIGH
    if op == "/":
        return b == 0 or (a == LOW and b == -1)
    if op == "<<":
        return b < 0 or b >= 32
    return False


def first_ub(steps):
    for i, (op, a, b) in enumerate(steps):
        if undefined(op, a, b):
            return i
    return -1
`,
    hints: [
      "Python's ints never overflow, so work out the true result and compare it with the range.",
      "Division has two undefined cases.",
      "A shift is judged by its count alone.",
    ],
  }),
  written({
    id: "ub-overflow-model",
    concept: "cpp.undefined-behaviour",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ub-what",
    prompt:
      "g++'s `__builtin_add_overflow(a, b, &out)` adds two ints with defined behaviour: it stores the sum wrapped to 32 bits in `out` and returns whether the true sum overflowed. Write `add_overflow(a, b)`, which returns the pair `(wrapped, overflowed)` for two 32-bit ints, wrapping as two's complement does.",
    question: {
      kind: "code",
      fileName: "overflow.py",
      starterCode: "def add_overflow(a, b):\n    return (a + b, False)\n",
      tests: `def test_no_overflow():
    expect_equal(add_overflow(2, 3), (5, False))
    expect_equal(add_overflow(-7, 4), (-3, False))


def test_overflow_up():
    expect_equal(add_overflow(2147483647, 1), (-2147483648, True))
    expect_equal(add_overflow(2000000000, 2000000000), (-294967296, True))


def test_overflow_down():
    expect_equal(add_overflow(-2147483648, -1), (2147483647, True))


def test_edges_that_fit():
    expect_equal(add_overflow(2147483647, 0), (2147483647, False))
    expect_equal(add_overflow(-2147483648, 2147483647), (-1, False))
`,
    },
    solution: `def add_overflow(a, b):
    total = a + b
    wrapped = (total + 2**31) % 2**32 - 2**31
    return (wrapped, wrapped != total)
`,
    hints: [
      "Work out the true sum first; Python's ints never overflow.",
      "Wrapping to 32 bits is working modulo 2^32, then shifting the range to start at −2^31.",
      "It overflowed exactly when the wrapped value differs from the true one.",
    ],
  }),

  // Catching it.
  written({
    id: "san-flag",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "san-ubsan",
    prompt: "Which g++ flag turns on UndefinedBehaviorSanitizer?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-fsanitize=undefined" },
    wrong: ["-fsanitize=address", "-Wundefined", "-Werror"],
    explanation:
      "-fsanitize=undefined adds UBSan's checks; -fsanitize=address adds AddressSanitizer's, and the two combine as -fsanitize=address,undefined.",
    hints: ["It is a -fsanitize= flag.", "AddressSanitizer's is -fsanitize=address."],
  }),
  written({
    id: "san-shift-error",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "san-ubsan",
    prompt: "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(["cstdio"], ["int bits = 36;", "int mask = 1 << bits;", 'std::printf("%d\\n", mask);']),
    },
    key: {
      kind: "word",
      expected: "shift exponent too large",
      accept: ["shift exponent 36 is too large", "shift exponent is too large", "shift too large"],
    },
    run: "error",
    wrong: ["signed integer overflow", "shift exponent negative", "index out of bounds"],
    explanation:
      "Shifting a 32-bit int by 32 or more is undefined, and UBSan checks every shift's count and reports shift exponent 36 is too large for 32-bit type 'int': a shift exponent too large.",
    hints: ["How wide is an int?", "UBSan names the shift and its count."],
  }),
  written({
    id: "san-bounds-error",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "san-ubsan",
    prompt:
      "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report first?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        [
          "int scores[5] = {7, 3, 9, 1, 4};",
          "int total = 0;",
          "for (int i = 1; i <= 5; ++i) total += scores[i];",
          'std::printf("%d\\n", total);',
        ],
      ),
    },
    key: { kind: "word", expected: "index out of bounds", accept: ["index 5 out of bounds", "out of bounds"] },
    run: "error",
    wrong: ["stack-buffer-overflow", "heap-buffer-overflow", "signed integer overflow"],
    explanation:
      "The loop starts at 1 and runs to i <= 5, so its last pass reads scores[5], one past the end of a 5-element array. UBSan knows the array's size and reports index 5 out of bounds for type 'int [5]', an index out of bounds, before AddressSanitizer sees the read.",
    hints: ["What is the largest valid index of a 5-element array?", "Which index does the last pass read?"],
  }),
  written({
    id: "san-recover",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "san-ubsan",
    prompt:
      "By default UBSan prints a report and lets the program carry on. Which g++ flag makes it stop at its first report instead, with a failing exit status?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "-fno-sanitize-recover=all",
      accept: ["-fno-sanitize-recover", "-fno-sanitize-recover=undefined"],
    },
    wrong: ["-Werror", "-fsanitize=address", "-O0"],
    explanation:
      "-fno-sanitize-recover=all turns recovery off, so the first report ends the program with a non-zero status that a test run cannot overlook. -Werror is about compile-time warnings.",
    hints: ["The sanitiser recovers by default.", "The flag turns recovery off."],
  }),
  written({
    id: "san-env",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "san-ubsan",
    prompt:
      "Which environment variable gives UBSan its options at run time, such as `print_stacktrace=1`, without rebuilding the program?",
    question: { kind: "word" },
    key: { kind: "word", expected: "UBSAN_OPTIONS" },
    wrong: ["ASAN_OPTIONS", "CXXFLAGS", "LD_PRELOAD"],
    explanation:
      "UBSAN_OPTIONS, read from the environment as the program starts, as AddressSanitizer reads ASAN_OPTIONS. CXXFLAGS holds compiler flags, which only matter when building.",
    hints: ["AddressSanitizer's is ASAN_OPTIONS.", "It is read as the program starts, not as it is built."],
  }),
  written({
    id: "san-return-type",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "san-warnings",
    prompt:
      "`-Wall` warns about `int sign(int x) { if (x > 0) return 1; if (x < 0) return -1; }`, because `sign(0)` falls off the end. Which warning is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-Wreturn-type", accept: ["Wreturn-type", "return-type"] },
    wrong: ["-Wuninitialized", "-Wunused", "-Wshadow"],
    explanation:
      "-Wreturn-type, in -Wall: control reaches end of non-void function. Falling off the end of a function that returns a value is undefined in C++.",
    hints: ["What does sign(0) return?", "The warning is about the function's return."],
  }),
  written({
    id: "san-state",
    concept: "cpp.ub-sanitiser",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "san-warnings",
    prompt:
      "An optimised build is stuck in a loop that should have ended, using a whole core. Which state letter does `ps` show for it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "R", accept: ["r", "running"] },
    wrong: ["S", "Z", "T"],
    explanation:
      "R, running: it never waits for anything, so it never sleeps (S). Z is a zombie that has exited and T a stopped process. Stop it with Ctrl-C or kill, then rebuild with UBSan.",
    hints: ["Is it waiting for anything?", "S is sleeping."],
  }),
  written({
    id: "san-factorial-line",
    concept: "cpp.ub-sanitiser",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "san-ubsan",
    prompt:
      "This program is built with `-fsanitize=undefined` and run. On which line does UBSan report an error? Count the `#include` as line 1.",
    question: { kind: "number", lang: "cpp", code: factorials },
    key: { kind: "number", value: lineOf(factorials, "f *= n;") },
    run: "line",
    explanation: `f becomes n factorial. 12! = 479,001,600 fits in an int, but 13! = 6,227,020,800 does not, so the multiplication f *= n on line ${lineOf(factorials, "f *= n;")} overflows when n is 13, and UBSan reports signed integer overflow there.`,
    hints: ["How large does n! get before it passes 2,147,483,647?", "Which line multiplies?"],
  }),
  written({
    id: "san-overflow-error",
    concept: "cpp.ub-sanitiser",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "san-warnings",
    prompt:
      "Built without sanitisers this program prints a plausible number at every optimisation level. Built with `-fsanitize=address,undefined` and run, what error is reported?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        [
          "int width = 50000;",
          "int height = 50000;",
          "int area = width * height;",
          'std::printf("%d\\n", area / 1000);',
        ],
      ),
    },
    key: { kind: "word", expected: "signed integer overflow" },
    run: "error",
    explanation:
      "50,000 × 50,000 is 2,500,000,000, more than an int's 2,147,483,647, so the multiplication is signed overflow. Without the sanitiser it quietly wraps to a negative number.",
    hints: ["How big is the product?", "What is the largest int?"],
  }),
  written({
    id: "san-report-model",
    concept: "cpp.ub-sanitiser",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "san-ubsan",
    prompt: [
      "UBSan writes a report line such as `prog.cpp:5:30: runtime error: signed integer overflow: 1073741824 * 2 cannot be represented in type 'int'`.",
      "Write `parse(line)`, which returns a tuple `(file, line_number, column, error)`, the error being the words after `runtime error: ` up to the next colon, or to the end if there is none; and `distinct(log)`, which takes a log as one string and returns the `(file, line_number)` of each report, the first time each place appears, in order. Lines that are not reports are skipped.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "reports.py",
      starterCode: "def parse(line):\n    return None\n\n\ndef distinct(log):\n    return []\n",
      tests: `def test_parse():
    report = "prog.cpp:5:30: runtime error: signed integer overflow: 1073741824 * 2 cannot be represented in type 'int'"
    expect_equal(parse(report), ("prog.cpp", 5, 30, "signed integer overflow"))


def test_parse_with_no_details():
    report = "src/a.cpp:12:3: runtime error: execution reached an unreachable program point"
    expect_equal(parse(report), ("src/a.cpp", 12, 3, "execution reached an unreachable program point"))


def test_distinct():
    log = "\\n".join([
        "starting",
        "a.cpp:4:9: runtime error: index 5 out of bounds for type 'int [5]'",
        "b.cpp:7:2: runtime error: load of null pointer of type 'int'",
        "a.cpp:4:9: runtime error: index 6 out of bounds for type 'int [5]'",
        "done",
    ])
    expect_equal(distinct(log), [("a.cpp", 4), ("b.cpp", 7)])


def test_empty_log():
    expect_equal(distinct(""), [])
`,
    },
    solution: `def parse(line):
    place, _, rest = line.partition(": runtime error: ")
    file, number, column = place.rsplit(":", 2)
    error = rest.split(":")[0]
    return (file, int(number), int(column), error)


def distinct(log):
    seen = []
    for line in log.splitlines():
        if ": runtime error: " not in line:
            continue
        file, number, _, _ = parse(line)
        if (file, number) not in seen:
            seen.append((file, number))
    return seen
`,
    hints: [
      "Split at ': runtime error: ' first.",
      "The place before it ends with the line and the column, after the last two colons.",
      "Keep each place once, in the order first seen.",
    ],
  }),
];
