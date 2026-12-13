import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const HEX_CODEC = lines([
  "def encode(text):",
  '    out = ""',
  "    k = 0",
  "    while k < len(text):",
  "        run = 1",
  "        while k + run < len(text) and text[k + run] == text[k]:",
  "            run += 1",
  '        out += format(run, "x") + text[k]',
  "        k += run",
  "    return out",
  "",
  "",
  "def decode(code):",
  '    out = ""',
  "    for k in range(0, len(code), 2):",
  "        out += int(code[k], 16) * code[k + 1]",
  "    return out",
  "",
  "",
  "def holds(text):",
  "    try:",
  "        return decode(encode(text)) == text",
  "    except Exception:",
  "        return False",
]);

const SHRINK_INT = lines([
  "def shrink_int(n, fails):",
  "    while n != 0:",
  "        for smaller in (0, n // 2, n - 1):",
  "            if fails(smaller):",
  "                n = smaller",
  "                break",
  "        else:",
  "            return n",
  "    return n",
  "",
  "",
  "found = shrink_int(500, lambda n: n > 37)",
]);

const MERGE = `def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]`;

/** The questions written for Property-based testing, each served as written. */
export const questions = [
  // Properties.
  written({
    id: "pr-kind-round-trip",
    concept: "test.properties",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pr-kinds",
    prompt:
      "`base64.b64decode(base64.b64encode(data)) == data` for every bytes value `data`. Which kind of property is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "round trip", accept: ["round-trip", "a round trip"] },
    wrong: ["invariant", "oracle", "idempotence"],
    explanation: "Encoding and then decoding gives back what went in: a round trip.",
    hints: ["What does decoding do to encoding?", "The data goes out and comes back."],
  }),
  written({
    id: "pr-kind-idempotent",
    concept: "test.properties",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pr-kinds",
    prompt: "`dedent(dedent(text)) == dedent(text)` for every string `text`. Which kind of property is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "idempotence", accept: ["idempotent", "idempotency"] },
    wrong: ["round trip", "oracle", "invariant"],
    explanation: "Doing it twice gives the same as doing it once: idempotence.",
    hints: ["The function is applied to its own output.", "Nothing changes the second time."],
  }),
  written({
    id: "pr-kind-oracle",
    concept: "test.properties",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pr-kinds",
    prompt: "`fast_gcd(a, b) == math.gcd(a, b)` for every pair of whole numbers. Which kind of property is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "oracle", accept: ["an oracle", "differential"] },
    wrong: ["round trip", "invariant", "idempotence"],
    explanation:
      "math.gcd is a trusted version that the fast one must agree with on every input: an oracle, also called differential testing.",
    hints: ["What is math.gcd's part in it?", "A trusted version gives the right answer to compare with."],
  }),
  written({
    id: "pr-kind-metamorphic",
    concept: "test.properties",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pr-kinds",
    prompt:
      '`count_words(text + " " + text) == 2 * count_words(text)` for every string `text`. Neither side says how many words `text` has. Which kind of property is it?',
    question: { kind: "word" },
    key: { kind: "word", expected: "metamorphic", accept: ["metamorphic relation", "a metamorphic relation"] },
    wrong: ["round trip", "oracle", "idempotence"],
    explanation:
      "It relates two runs, on a text and on that text twice, without knowing the right answer for either: a metamorphic relation.",
    hints: ["Is any right answer known?", "The property compares two runs on related inputs."],
  }),
  written({
    id: "pr-empty-sort",
    concept: "test.properties",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pr-kinds",
    prompt:
      "A wrong `my_sort` returns `[]` for every list. Of these four properties, how many does it pass on every input?\n\n1. the output is in order;\n2. the output is as long as the input;\n3. every item of the output is in the input;\n4. `sorted(output) == sorted(input)`.",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "An empty list is in order, and it holds no item that is not in the input, so 1 and 3 pass without checking anything. Only the length and the same items catch it.",
    hints: ["Is an empty list in order?", "Does [] hold any item that is not in the input?"],
  }),
  written({
    id: "pr-reverse-identity",
    concept: "test.properties",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pr-kinds",
    prompt:
      "Five properties are written for `rev(xs)`, which should reverse a list:\n\n1. `len(rev(xs)) == len(xs)`;\n2. `sorted(rev(xs)) == sorted(xs)`;\n3. `rev(rev(xs)) == xs`;\n4. `rev(xs)[0] == xs[-1]` for every non-empty `xs`;\n5. `rev(xs + ys) == rev(ys) + rev(xs)`.\n\nA wrong `rev` returns its input unchanged. How many of the five does it pass on every input?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check:
      "(lambda rev, S: sum(all(p(rev, xs, ys) for xs in S for ys in S) for p in [lambda r, xs, ys: len(r(xs)) == len(xs), lambda r, xs, ys: sorted(r(xs)) == sorted(xs), lambda r, xs, ys: r(r(xs)) == xs, lambda r, xs, ys: not xs or r(xs)[0] == xs[-1], lambda r, xs, ys: r(xs + ys) == r(ys) + r(xs)]))(lambda xs: list(xs), [[], [1], [1, 2], [3, 1, 2]])",
    explanation:
      "Doing nothing keeps the length and the items, and doing nothing twice gives the input back, so 1, 2 and 3 pass. Only 4 and 5, which say where items go, catch it: the round trip alone does not pin rev down.",
    hints: ["Check each property with rev(xs) replaced by xs.", "Try xs = [1, 2] and ys = [3]."],
  }),
  written({
    id: "pr-hex-run",
    concept: "test.properties",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pr-random",
    prompt:
      'This codec writes each run\'s length in hexadecimal and reads it back. What is the length of the shortest text of one letter repeated, such as `"zzz"`, for which the round trip `holds` is false?',
    question: { kind: "number", code: HEX_CODEC },
    key: { kind: "number", value: 16 },
    run: { value: 'min(n for n in range(1, 40) if not holds("z" * n))' },
    explanation:
      'format(run, "x") writes one hexadecimal digit for a run of 1 to 15, and decode reads one digit. A run of 16 is written "10", two digits, so decode reads 1 copy of "0" and then meets the letter where a count should be.',
    hints: ['What does format(n, "x") give for 15, and for 16?', "How many characters of count does decode read?"],
  }),
  written({
    id: "pr-merge-tests",
    concept: "test.properties",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pr-random",
    prompt:
      "`merge(a, b)` takes two sorted lists and returns one sorted list of all their items. Write at least three tests, at least one of which checks `merge(a, b) == sorted(a + b)` on hundreds of random pairs of sorted lists made with a seeded `random.Random`. Run tests runs your file with pytest on the right `merge` and on three wrong ones, each of which one of your tests must fail.",
    question: {
      kind: "code",
      fileName: "test_merge.py",
      starterCode: `import random


${MERGE}


# Your tests: at least one checks merge against sorted(a + b) on random pairs.
`,
      tests: pytestCatches("merge", MERGE, [
        {
          why: "drops the rest of the second list",
          code: `def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:]`,
        },
        {
          why: "keeps one of two equal items",
          code: `def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            out.append(a[i])
            i += 1
        elif a[i] > b[j]:
            out.append(b[j])
            j += 1
        else:
            out.append(a[i])
            i += 1
            j += 1
    return out + a[i:] + b[j:]`,
        },
        {
          why: "loses everything when the first list is empty",
          code: `def merge(a, b):
    if not a:
        return []
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]`,
        },
      ]),
    },
    solution: `import random


${MERGE}


def sorted_list(rng):
    return sorted(rng.randint(0, 9) for _ in range(rng.randint(0, 6)))


def test_against_sorted():
    rng = random.Random(1)
    for _ in range(500):
        a, b = sorted_list(rng), sorted_list(rng)
        assert merge(a, b) == sorted(a + b), (a, b)


def test_empty_first():
    assert merge([], [1, 2]) == [1, 2]


def test_equal_items():
    assert merge([2, 2], [2]) == [2, 2, 2]
`,
    hints: [
      "Make random sorted lists with sorted() over a few random.randint values.",
      "Small values, say 0 to 9, make equal items common.",
      "Let some lists be empty: range(rng.randint(0, 6)) sometimes makes none.",
    ],
  }),
  written({
    id: "pr-first-failure",
    concept: "test.properties",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pr-random",
    prompt:
      "Write `first_failure(prop, make, trials, seed)`, a property test by hand. It makes `rng = random.Random(seed)`, then up to `trials` inputs, each `make(rng)`, and returns the first input for which `prop(input)` is false or raises an exception. It returns `None` when the property holds for all of them.",
    question: {
      kind: "code",
      fileName: "first_failure.py",
      starterCode: "import random\n\n\ndef first_failure(prop, make, trials, seed):\n    return None\n",
      tests: `import random as _random


def numbers(rng):
    return rng.randint(0, 100)


def test_finds_the_first():
    check = _random.Random(3)
    made = [check.randint(0, 100) for _ in range(50)]
    expect_equal(first_failure(lambda n: n < 90, numbers, 50, 3), next(n for n in made if n >= 90))


def test_none_when_it_holds():
    expect_equal(first_failure(lambda n: 0 <= n <= 100, numbers, 200, 1), None)


def test_an_error_is_a_failure():
    check = _random.Random(5)
    made = [check.randint(0, 100) for _ in range(300)]
    expect_equal(first_failure(lambda n: 1 / (n % 10) > 0, numbers, 300, 5), next(n for n in made if n % 10 == 0))


def test_stops_after_trials():
    expect_equal(first_failure(lambda n: False, numbers, 0, 1), None)
`,
    },
    solution: `import random


def first_failure(prop, make, trials, seed):
    rng = random.Random(seed)
    for _ in range(trials):
        candidate = make(rng)
        try:
            ok = prop(candidate)
        except Exception:
            ok = False
        if not ok:
            return candidate
    return None
`,
    hints: [
      "Make the generator once, before the loop, so the inputs follow from the seed.",
      "Put the call of prop inside try, and count an exception as a failure.",
      "Return as soon as one input fails.",
    ],
  }),

  // Hypothesis.
  written({
    id: "hy-given",
    concept: "test.hypothesis",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "hy-given",
    prompt: "Which Hypothesis decorator, with a strategy for each argument, runs a test on many generated inputs?",
    question: { kind: "word" },
    key: { kind: "word", expected: "@given", accept: ["given", "hypothesis.given"] },
    wrong: ["@example", "@settings", "@pytest.mark.parametrize"],
    explanation:
      "@given(st.integers()) calls the test with generated integers. @example adds one fixed input, and @settings changes how many examples are run.",
    hints: ["It is given the strategies.", "parametrize is pytest's, with cases you list yourself."],
  }),
  written({
    id: "hy-example",
    concept: "test.hypothesis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "hy-given",
    prompt:
      "Which Hypothesis decorator makes sure one particular input, such as the empty string, is always tried, besides the generated ones?",
    question: { kind: "word" },
    key: { kind: "word", expected: "@example", accept: ["example", "hypothesis.example"] },
    wrong: ["@given", "@settings", "assume"],
    explanation: '@example("") adds that input to every run, whatever the strategy happens to generate.',
    hints: ["It names one example.", "@given says how inputs are generated."],
  }),
  written({
    id: "hy-assume",
    concept: "test.hypothesis",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "hy-given",
    prompt:
      "Inside a Hypothesis test of `a / b`, which function call throws away an input with `b == 0`, so it is neither a pass nor a failure?",
    question: { kind: "word" },
    key: { kind: "word", expected: "assume", accept: ["assume(b != 0)", "hypothesis.assume"] },
    wrong: ["@example", "@settings", "pytest.skip"],
    explanation:
      "assume(b != 0) discards the input when the condition is false, and Hypothesis generates another. pytest.skip would skip the whole test.",
    hints: ["It is called inside the test body.", "It states what the test assumes of its input."],
  }),
  written({
    id: "hy-max-examples",
    concept: "test.hypothesis",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "hy-given",
    prompt: "Unless `@settings(max_examples=...)` says otherwise, how many examples does Hypothesis try for each test?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["10", "1000", "50"],
    explanation: "A hundred by default; @settings(max_examples=1000) asks for more, which takes longer and finds more.",
    hints: ["It is a round number.", "More than ten, fewer than a thousand."],
  }),
  written({
    id: "hy-nan",
    concept: "test.hypothesis",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "hy-given",
    prompt: "`@given(st.floats())` runs `def test_same(x): assert x == x`, and it fails. For which float?",
    question: { kind: "word" },
    key: { kind: "word", expected: "nan", accept: ["float('nan')", "not a number"] },
    wrong: ["inf", "0.0", "-0.0"],
    explanation:
      "st.floats() includes nan, which is not equal to anything, itself included. inf == inf is True, and 0.0 == -0.0 too.",
    hints: ["Which float is not equal to itself?", "st.floats(allow_nan=False) leaves it out."],
  }),
  written({
    id: "hy-strategy",
    concept: "test.hypothesis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "hy-given",
    prompt: "With `from hypothesis import strategies as st`, which strategy makes lists of whole numbers?",
    question: { kind: "word" },
    key: { kind: "word", expected: "st.lists(st.integers())", accept: ["lists(integers())"] },
    wrong: ["st.integers(st.lists())", "st.lists()", "st.tuples(st.integers())"],
    explanation:
      "st.lists takes the strategy for its items, here st.integers(). st.tuples makes tuples of a fixed length, one strategy for each place.",
    hints: ["The outer strategy makes the list.", "It is given the strategy for each item."],
  }),
  written({
    id: "hy-shrink-int",
    concept: "test.hypothesis",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "hy-shrink",
    prompt: "This is a simple shrinker for whole numbers. What number does `found` hold after it runs?",
    question: { kind: "number", code: SHRINK_INT },
    key: { kind: "number", value: 38 },
    run: { value: "found" },
    explanation:
      "From 500 it halves while the half still fails: 250, 125, 62. The half of 62 is 31, which holds, so from there it steps down by one, 61, 60 and so on, since every half now holds. At 38, the candidates 0, 19 and 37 all hold, so it stops: 38 is the smallest failing number.",
    hints: ["Which of 0, n // 2 and n - 1 is tried first?", "When no smaller candidate fails, it stops."],
  }),
  written({
    id: "hy-shrink-text",
    concept: "test.hypothesis",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "hy-shrink",
    prompt:
      'Write `shrink_text(text, fails)`, a shrinker for strings, where `fails(text)` is true for the failing `text` it is given. Repeat until nothing changes: try deleting each character in turn, from the first, and keep the first deletion that still fails; if no deletion does, try making every copy of one letter, other than `"a"`, into `"a"`, letters in the order they first appear, and keep the first that still fails. Return the text it ends on.',
    question: {
      kind: "code",
      fileName: "shrink_text.py",
      starterCode: "def shrink_text(text, fails):\n    return text\n",
      tests: `def test_long_run():
    expect_equal(shrink_text("xyzzzzzzzzzzzzq", lambda t: any(c * 10 in t for c in set(t))), "aaaaaaaaaa")


def test_one_letter():
    expect_equal(shrink_text("hello world", lambda t: "o" in t), "o")


def test_length():
    expect_equal(shrink_text("python", lambda t: len(t) >= 3), "aaa")


def test_two_letters():
    expect_equal(shrink_text("abcabc", lambda t: "ab" in t), "ab")
`,
    },
    solution: `def shrink_text(text, fails):
    changed = True
    while changed:
        changed = False
        for k in range(len(text)):
            smaller = text[:k] + text[k + 1:]
            if fails(smaller):
                text, changed = smaller, True
                break
        if not changed:
            for letter in dict.fromkeys(text):
                if letter == "a":
                    continue
                plainer = text.replace(letter, "a")
                if fails(plainer):
                    text, changed = plainer, True
                    break
    return text
`,
    hints: [
      "Loop until a whole pass changes nothing.",
      "text[:k] + text[k + 1:] is text without its character k.",
      "dict.fromkeys(text) gives each letter once, in the order first seen.",
    ],
  }),
  written({
    id: "hy-examples-filter",
    concept: "test.hypothesis",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "hy-given",
    prompt:
      "`assume` throws inputs away, and Hypothesis stops with a health check error when it throws away far more than it keeps. Write `examples(make, keep, n, seed)`: with `rng = random.Random(seed)`, it calls `make(rng)` again and again, keeps the inputs for which `keep(input)` is true, and returns the first `n` it kept, as a list. If it throws away more than `10 * n` inputs before it has `n`, it raises `RuntimeError`.",
    question: {
      kind: "code",
      fileName: "examples.py",
      starterCode: "import random\n\n\ndef examples(make, keep, n, seed):\n    return []\n",
      tests: `import random as _random


def digits(rng):
    return rng.randint(0, 9)


def test_keeps_in_order():
    check = _random.Random(2)
    wanted = []
    while len(wanted) < 5:
        d = check.randint(0, 9)
        if d % 2 == 0:
            wanted.append(d)
    expect_equal(examples(digits, lambda d: d % 2 == 0, 5, 2), wanted)


def test_keeps_everything():
    check = _random.Random(4)
    expect_equal(examples(digits, lambda d: True, 3, 4), [check.randint(0, 9) for _ in range(3)])


def test_too_many_thrown_away():
    with expect_raises(RuntimeError):
        examples(digits, lambda d: d > 100, 2, 1)


def test_none_wanted():
    expect_equal(examples(digits, lambda d: False, 0, 1), [])
`,
    },
    solution: `import random


def examples(make, keep, n, seed):
    rng = random.Random(seed)
    kept = []
    thrown = 0
    while len(kept) < n:
        candidate = make(rng)
        if keep(candidate):
            kept.append(candidate)
        else:
            thrown += 1
            if thrown > 10 * n:
                raise RuntimeError(f"threw away {thrown} inputs")
    return kept
`,
    hints: [
      "Count the inputs thrown away as well as the ones kept.",
      "Stop with an error as soon as the count thrown away passes 10 * n.",
      "Loop while you have fewer than n.",
    ],
  }),
];
