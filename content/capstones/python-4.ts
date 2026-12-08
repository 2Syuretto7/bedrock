import type { CapstoneSpec } from "./types";

/** Counts the calls a function makes of itself, for tests that a function is recursive. */
const CALLS_ITSELF = `def calls_itself(f, *args):
    name = f.__name__
    seen = []

    def watch(*a):
        seen.append(a)
        return f(*a)

    f.__globals__[name] = watch
    try:
        f(*args)
    finally:
        f.__globals__[name] = f
    return len(seen)
`;

/** Captures what a call prints, for tests of functions that should print nothing. */
const CAPTURE = `import contextlib
import io


def printed_by(call):
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        call()
    return buffer.getvalue()
`;

/**
 * Mini-capstone for Functions: four small toolkits of functions,
 * each tested by calling its functions directly, as real code is tested.
 * They use defaults and keywords, early returns, functions that build on
 * one another, local names, and recursion.
 */
export const python4: CapstoneSpec = {
  id: "python-4",
  kind: "mini",
  title: "Functions you can build on",
  module: "python-4",
  closes: [
    "py.def",
    "py.parameters",
    "py.return",
    "py.early-return",
    "py.scope",
    "py.composition",
    "py.default-args",
    "py.keyword-args",
    "py.recursion",
    "py.call-stack",
  ],
  minutes: 90,
  dek: "Split a restaurant bill, find primes on demand, multiply a number's digits down to one by recursion, and find the longest Collatz run below a hundred.",
  brief: [
    "This mini-capstone closes the Functions module. It asks you to write, unaided, four small sets of functions that use what the module taught: defining functions with parameters, returning values rather than printing them, returning early, functions that call other functions, keeping names local, defaults and keywords, and recursion.",
    "There are four parts:",
    [
      "1. **Splitting the bill.** One function with defaults, called with keywords.",
      "2. **Primes on demand.** A test that returns as soon as it knows, and two functions built on it.",
      "3. **Multiplying digits.** Two recursive functions, one using the other.",
      "4. **The longest Collatz run.** Two functions that keep their working to themselves.",
    ].join("\n"),
    "Set aside about an hour and a half. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like. The tests call your functions directly, so each function must have exactly the name and parameters the part asks for, and must return its answer rather than print it.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "bill",
      title: "Splitting the bill",
      prompt: [
        "Define `bill(amount, gst=5, tip_percent=0, people=1)`. It returns what each person pays: `amount`, plus `gst` per cent of it, plus `tip_percent` per cent of it, divided by `people`, rounded to 2 decimal places with `round`. It prints nothing itself.",
        "Then, calling `bill` with keyword arguments for anything you change from its default, print these three lines, with two decimal places:",
        "```\nAlone, no tip: Rs 1260.00\nAlone, 10 per cent tip: Rs 1380.00\nFour friends, 10 per cent tip: Rs 575.00\n```",
        "The first is a bill of 1200, the second the same bill with a 10 per cent tip, and the third a bill of 2000 with a 10 per cent tip, split four ways.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "bill.py",
        starterCode: `def bill(amount):
    pass
`,
        tests: `${CAPTURE}

def test_defaults():
    expect_close(bill(1200), 1260.0)
    expect_close(bill(100), 105.0)


def test_keywords():
    expect_close(bill(1200, tip_percent=10), 1380.0)
    expect_close(bill(999, people=3), 349.65)
    expect_close(bill(people=2, amount=850, gst=18), 501.5)


def test_prints_nothing_itself():
    expect_equal(printed_by(lambda: bill(500)), "")


def test_lines():
    expect_equal(
        output(),
        "Alone, no tip: Rs 1260.00\\n"
        "Alone, 10 per cent tip: Rs 1380.00\\n"
        "Four friends, 10 per cent tip: Rs 575.00\\n",
    )
`,
        concepts: ["py.default-args", "py.keyword-args", "py.return", "py.parameters"],
      },
      solution: `def bill(amount, gst=5, tip_percent=0, people=1):
    total = amount + amount * gst / 100 + amount * tip_percent / 100
    return round(total / people, 2)


print(f"Alone, no tip: Rs {bill(1200):.2f}")
print(f"Alone, 10 per cent tip: Rs {bill(1200, tip_percent=10):.2f}")
print(f"Four friends, 10 per cent tip: Rs {bill(2000, tip_percent=10, people=4):.2f}")
`,
    },
    {
      id: "primes",
      title: "Primes on demand",
      prompt: [
        "Write three functions, each building on the one before:",
        [
          "- `is_prime(n)` returns `True` when `n` is prime and `False` otherwise, returning as soon as it knows. Numbers below 2 are not prime.",
          "- `next_prime(n)` returns the smallest prime greater than `n`, using `is_prime`.",
          "- `twin_count(stop)` returns how many pairs of primes `p` and `p + 2` are both below `stop`, using `is_prime`. Below 20 there are four: 3 and 5, 5 and 7, 11 and 13, 17 and 19.",
        ].join("\n"),
        "Then print `next_prime(1000)` and `twin_count(100)` on one line, as `1009 8`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "primes.py",
        starterCode: `def is_prime(n):
    pass


def next_prime(n):
    pass


def twin_count(stop):
    pass
`,
        tests: `def test_is_prime():
    expect_equal([n for n in range(30) if is_prime(n)], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29])
    expect_equal((is_prime(7919), is_prime(7917)), (True, False))


def test_next_prime():
    expect_equal((next_prime(0), next_prime(13), next_prime(1000)), (2, 17, 1009))


def test_twin_count():
    expect_equal((twin_count(20), twin_count(100), twin_count(1000)), (4, 8, 35))


def test_line():
    expect_equal(output(), "1009 8\\n")
`,
        concepts: ["py.early-return", "py.composition", "py.def", "py.return"],
      },
      solution: `def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 1
    return True


def next_prime(n):
    k = n + 1
    while not is_prime(k):
        k = k + 1
    return k


def twin_count(stop):
    pairs = 0
    for p in range(2, stop - 2):
        if is_prime(p) and is_prime(p + 2):
            pairs = pairs + 1
    return pairs


print(next_prime(1000), twin_count(100))
`,
    },
    {
      id: "persistence",
      title: "Multiplying digits",
      prompt: [
        "Multiply the digits of a number, then the digits of the result, and so on until one digit is left. How many multiplications that takes is the number's persistence. For 39 the digits multiply to 27, then 14, then 4: three multiplications, so the persistence of 39 is 3.",
        "Write both functions recursively, with no loops:",
        [
          "- `digit_product(n)` returns the product of the digits of a whole number `n`: a number below 10 is its own digit product, and otherwise it is the last digit times the digit product of the rest.",
          "- `persistence(n)` returns the persistence of `n`, using `digit_product`: a number below 10 has persistence 0, and otherwise it is one more than the persistence of its digit product.",
        ].join("\n"),
        "Then print `persistence(277777788888899)`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "persistence.py",
        starterCode: `def digit_product(n):
    return n


def persistence(n):
    return 0
`,
        tests: `${CALLS_ITSELF}

def test_digit_product():
    expect_equal([digit_product(n) for n in (0, 7, 39, 4721, 999)], [0, 7, 27, 56, 729])


def test_persistence():
    expect_equal([persistence(n) for n in (7, 39, 77, 999, 2677889)], [0, 3, 4, 4, 8])


def test_both_recursive():
    expect_equal(calls_itself(digit_product, 4721) >= 1, True)
    expect_equal(calls_itself(persistence, 999) >= 1, True)


def test_line():
    expect_equal(output(), "11\\n")
`,
        concepts: ["py.recursion", "py.call-stack", "py.composition"],
      },
      solution: `def digit_product(n):
    if n < 10:
        return n
    return n % 10 * digit_product(n // 10)


def persistence(n):
    if n < 10:
        return 0
    return 1 + persistence(digit_product(n))


print(persistence(277777788888899))
`,
    },
    {
      id: "collatz",
      title: "The longest Collatz run",
      prompt: [
        "Start from a whole number. If it is even, halve it; if it is odd, treble it and add 1. Repeat, and the numbers always seem to reach 1, though no one has proved they must. From 6 the run is 6, 3, 10, 5, 16, 8, 4, 2, 1: eight steps.",
        [
          "- `steps(n)` returns how many steps the run from `n` takes to reach 1, with 0 for 1 itself.",
          "- `longest(stop)` returns the start from 1 up to but not including `stop` whose run takes the most steps, the smallest such start if there is a tie, using `steps`.",
        ].join("\n"),
        "Keep all your working in local names: apart from functions, your program should make no global names. Then print:",
        "```\nBelow 100, 97 takes 118 steps.\n```",
        "working the line out from your functions.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "collatz.py",
        starterCode: `def steps(n):
    return 0


def longest(stop):
    return 1
`,
        tests: `def test_steps():
    expect_equal([steps(n) for n in (1, 2, 6, 7, 27)], [0, 1, 8, 16, 111])


def test_longest():
    expect_equal((longest(2), longest(10), longest(100), longest(1000)), (1, 9, 97, 871))


def test_only_functions_are_global():
    working = sorted(
        name for name, value in steps.__globals__.items() if not name.startswith("__") and not callable(value)
    )
    expect_equal(working, [])


def test_line():
    expect_equal(output(), "Below 100, 97 takes 118 steps.\\n")
`,
        concepts: ["py.scope", "py.composition", "py.return"],
      },
      solution: `def steps(n):
    count = 0
    while n != 1:
        if n % 2 == 0:
            n = n // 2
        else:
            n = 3 * n + 1
        count = count + 1
    return count


def longest(stop):
    best = 1
    for start in range(1, stop):
        if steps(start) > steps(best):
            best = start
    return best


print(f"Below 100, {longest(100)} takes {steps(longest(100))} steps.")
`,
    },
  ],
};
