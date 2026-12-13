import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const EXTRACTED = lines([
  "def before(xs):",
  "    total = 0",
  "    for x in xs:",
  "        if x < 0:",
  "            continue",
  "        total += x * x",
  "    return total",
  "",
  "",
  "def square_or_zero(x):",
  "    if x < 0:",
  "        return 0",
  "    return x * x",
  "",
  "",
  "def after(xs):",
  "    return sum(square_or_zero(x) for x in xs)",
  "",
  "",
  "print(before([3, -2, 4]), after([3, -2, 4]), before([]) == after([]))",
]);

const FIVE = lines([
  "def original(xs):",
  "    kept = [x for x in xs if x > 0]",
  "    if not kept:",
  "        return 0",
  "    return sum(kept) / len(kept)",
  "",
  "",
  "def a(xs):",
  "    positives = [x for x in xs if x > 0]",
  "    if not positives:",
  "        return 0",
  "    return sum(positives) / len(positives)",
  "",
  "",
  "def b(xs):",
  "    kept = [x for x in xs if x >= 0]",
  "    if not kept:",
  "        return 0",
  "    return sum(kept) / len(kept)",
  "",
  "",
  "def c(xs):",
  "    kept = [x for x in xs if x > 0]",
  "    return sum(kept) / len(kept) if kept else 0",
  "",
  "",
  "def d(xs):",
  "    kept = [x for x in xs if x > 0]",
  "    if not kept:",
  "        return None",
  "    return sum(kept) / len(kept)",
  "",
  "",
  "def e(xs):",
  "    kept = list(filter(lambda x: x > 0, xs))",
  "    if kept == []:",
  "        return 0",
  "    return sum(kept) / len(kept)",
]);

const REPORT = lines([
  "def report(orders):",
  "    lines = []",
  "    for order in orders:",
  "        total = 0",
  '        for item in order["items"]:',
  '            total += item["price"] * item["qty"]',
  '        if order.get("coupon"):',
  "            total = total * 0.9",
  "        lines.append(f\"{order['id']}: {total:.2f}\")",
  '    return "\\n".join(lines)',
]);

const STATUS = lines([
  "from enum import Enum",
  "",
  "",
  "class Status(Enum):",
  '    OPEN = "open"',
  '    DONE = "done"',
  "",
  "",
  'raw = ["done", "open", "Done", "finished", " DONE"]',
  "parsed = []",
  "for text in raw:",
  "    try:",
  "        parsed.append(Status(text.strip().lower()))",
  "    except ValueError:",
  "        parsed.append(None)",
]);

const COSTS = lines([
  "def unit_cost(kind):",
  '    if kind == "gpu":',
  "        return 2.5",
  '    elif kind == "cpu":',
  "        return 0.1",
  '    elif kind == "tpu":',
  "        return 1.8",
  '    elif kind == "storage":',
  "        return 0.02",
  "    else:",
  '        raise ValueError(f"unknown kind {kind!r}")',
]);

const TRIPS = lines([
  "import math",
  "",
  "",
  "def distance_km(start_lat, start_lon, end_lat, end_lon):",
  "    lat1, lat2 = math.radians(start_lat), math.radians(end_lat)",
  "    dlat = lat2 - lat1",
  "    dlon = math.radians(end_lon - start_lon)",
  "    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2",
  "    return 2 * 6371.0 * math.asin(math.sqrt(a))",
  "",
  "",
  "def describe_trip(name, start_lat, start_lon, end_lat, end_lon):",
  '    return f"{name}: {distance_km(start_lat, start_lon, end_lat, end_lon):.1f} km"',
]);

/** The questions written for Refactoring, each served as written. */
export const questions = [
  // Refactoring in small steps.
  written({
    id: "rf-definition",
    concept: "design.refactoring",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "rf-steps",
    prompt: "What is a change to the structure of code, which leaves everything it does exactly as it was, called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "refactoring", accept: ["a refactoring", "refactor"] },
    wrong: ["rewriting", "debugging", "optimising"],
    explanation:
      "A refactoring changes the shape of code and not its behaviour. A bug fix changes behaviour, however small it is, so it is not a refactoring.",
    hints: ["The word comes from rearranging factors.", "Behaviour stays exactly the same."],
  }),
  written({
    id: "rf-characterisation",
    concept: "design.refactoring",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rf-steps",
    prompt:
      "Before refactoring old code that has no tests, you write tests that record what it does now, quirks and bugs included. What are they called?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "characterisation tests",
      accept: ["characterization tests", "characterisation test", "characterization test", "pinning tests"],
    },
    wrong: ["property tests", "smoke tests", "fuzz tests"],
    explanation:
      "Characterisation tests describe the code's current character. They do not claim the answers are right, only that a refactoring must not change them.",
    hints: ["They describe the code as it is.", "They characterise it."],
  }),
  written({
    id: "rf-when-red",
    concept: "design.refactoring",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rf-steps",
    prompt: "One small refactoring step turns a test red. What should you do first?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "undo the step",
      accept: ["undo it", "undo", "revert", "revert it", "revert the step", "undo the change"],
    },
    wrong: ["fix the test", "debug the code", "delete the test"],
    explanation:
      "Undo it: the code was working a moment ago, and the step was small. Take it again more carefully, or in two smaller steps, rather than debugging forward from a broken state.",
    hints: ["When were the tests last green?", "How much was changed since then?"],
  }),
  written({
    id: "rf-extract-output",
    concept: "design.refactoring",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rf-steps",
    prompt:
      "`after` is a refactoring of `before`, with the loop's body extracted into a function. What does this print?",
    question: { kind: "output", code: EXTRACTED },
    key: { kind: "output", expected: "25 25 True" },
    wrong: ["25 29 True", "29 25 True", "25 25 False"],
    explanation:
      "before skips negatives, and square_or_zero gives 0 for them, which adds nothing to a sum: 9 + 16 = 25 both ways. On an empty list, both give 0, so the refactoring kept the behaviour on these inputs.",
    hints: ["What does a negative add in each version?", "What do both return for []?"],
  }),
  written({
    id: "rf-commits",
    concept: "design.refactoring",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rf-safety",
    prompt:
      "A change renames a function that thirty files call, and also changes what it returns for an empty list. At the least, how many commits should it be?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "30", "31"],
    explanation:
      "Two: the rename is a refactoring, which a reviewer can check changes nothing, and the new answer for an empty list is a change of behaviour. Mixed into one commit, the small behaviour change hides among thirty files.",
    hints: ["Which part changes behaviour?", "A commit either refactors or changes behaviour."],
  }),
  written({
    id: "rf-easy-change",
    concept: "design.refactoring",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rf-safety",
    prompt: "Kent Beck's advice for a hard change: first make the change easy, then make what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "the easy change", accept: ["easy change"] },
    wrong: ["the hard change", "the tests pass", "a new branch"],
    explanation:
      "Make the change easy, then make the easy change: refactor, with every test passing, until the feature is a small change, and then add it in a commit of its own.",
    hints: ["The second half mirrors the first.", "Once the change is easy, what is left?"],
  }),
  written({
    id: "rf-which-preserve",
    concept: "design.refactoring",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "rf-safety",
    prompt:
      "Each of `a` to `e` was offered as a refactoring of `original`. How many of them really are, giving the same result as `original` for every list of numbers?",
    question: { kind: "number", code: FIVE },
    key: { kind: "number", value: 3 },
    run: {
      value:
        "sum(all(f(xs) == original(xs) for xs in [[], [0], [0, 2], [-1, 3, 5], [2.5, -4, 0, 1]]) for f in (a, b, c, d, e))",
    },
    explanation:
      "a renames a variable, c folds the if into a conditional expression, and e filters the same way with filter: all three keep the behaviour. b keeps zeros too, so [0, 2] gives 1.0 instead of 2.0, and d returns None for an empty list instead of 0. Three.",
    hints: ["Try each on [] and on [0, 2].", "Is x >= 0 the same test as x > 0?"],
  }),
  written({
    id: "rf-pin",
    concept: "design.refactoring",
    mode: "reasoning",
    difficulty: 1,
    slot: "rf-steps",
    prompt:
      "Someone wants to tidy `slug`. Before they do, write at least three characterisation tests that pin what it returns now, so that any change to its behaviour turns one red. Run tests runs your tests on `slug` as it is, where all must pass, and on three tidied versions that each change what it does in some way, each of which one of your tests must catch.",
    question: {
      kind: "code",
      fileName: "test_slug.py",
      starterCode: `def slug(title):
    words = title.lower().split()
    return "-".join(words)[:24]


# Characterisation tests: each pins what slug returns now.
`,
      tests: pytestCatches(
        "slug",
        `def slug(title):
    words = title.lower().split()
    return "-".join(words)[:24]`,
        [
          {
            why: "strips a trailing hyphen",
            code: `def slug(title):
    words = title.lower().split()
    return "-".join(words)[:24].rstrip("-")`,
          },
          {
            why: "keeps 25 characters",
            code: `def slug(title):
    words = title.lower().split()
    return "-".join(words)[:25]`,
          },
          {
            why: "splits on single spaces",
            code: `def slug(title):
    words = title.lower().split(" ")
    return "-".join(words)[:24]`,
          },
        ],
      ),
    },
    solution: `def slug(title):
    words = title.lower().split()
    return "-".join(words)[:24]


def test_lower_case_and_hyphens():
    assert slug("Scaling Laws") == "scaling-laws"


def test_runs_of_spaces_count_as_one():
    assert slug("Scaling   Laws") == "scaling-laws"


def test_cut_at_24_characters_even_mid_word():
    assert slug("A Study of Attention in Transformers") == "a-study-of-attention-in-"
`,
    hints: [
      "Pin what it does, even where it looks wrong: a slug can end in a hyphen.",
      "A long title shows where the cut falls; make the 24th character a hyphen.",
      "Two spaces in a row are a quirk worth pinning too.",
    ],
  }),
  written({
    id: "rf-extract",
    concept: "design.refactoring",
    mode: "reasoning",
    difficulty: 1,
    slot: "rf-safety",
    prompt: [
      "Refactor `report` without changing what it returns. Extract `order_total(order)`, which returns an order's total, the coupon included, and `format_line(order_id, total)`, which returns one line of the report, such as `A1: 25.00`.",
      "`report` then calls the two, and no longer works anything out itself.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "report.py",
      starterCode: REPORT,
      tests: `import inspect

ORDERS = [
    {"id": "A1", "items": [{"price": 10, "qty": 2}, {"price": 5, "qty": 1}]},
    {"id": "B2", "items": [{"price": 40, "qty": 1}], "coupon": "SAVE10"},
    {"id": "C3", "items": []},
]


def test_order_total():
    expect_equal(order_total(ORDERS[0]), 25)
    expect_close(order_total(ORDERS[1]), 36.0)
    expect_equal(order_total(ORDERS[2]), 0)


def test_format_line():
    expect_equal(format_line("A1", 25), "A1: 25.00")
    expect_equal(format_line("Z9", 1 / 3), "Z9: 0.33")


def test_report_is_unchanged():
    expect_equal(report(ORDERS), "A1: 25.00\\nB2: 36.00\\nC3: 0.00")
    expect_equal(report([]), "")


def test_report_uses_the_new_functions():
    source = inspect.getsource(report)
    expect_equal("order_total(" in source and "format_line(" in source, True, "report calls both")
    expect_equal("qty" in source, False, "report no longer works out totals itself")
`,
    },
    solution: `def order_total(order):
    total = sum(item["price"] * item["qty"] for item in order["items"])
    if order.get("coupon"):
        total = total * 0.9
    return total


def format_line(order_id, total):
    return f"{order_id}: {total:.2f}"


def report(orders):
    return "\\n".join(format_line(order["id"], order_total(order)) for order in orders)
`,
    hints: [
      "Move the inner loop and the coupon into order_total, unchanged at first.",
      "Run the tests after each extraction, not just at the end.",
      "report becomes a join over its orders.",
    ],
  }),

  // Code smells.
  written({
    id: "sm-long-function",
    concept: "design.code-smells",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "sm-smells",
    prompt:
      "A function is 120 lines long, with comments marking where each of its sections begins. Which refactoring does that smell call for first?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "extract function",
      accept: ["extract method", "extract functions", "extract a function"],
    },
    wrong: ["inline function", "rename variable", "introduce parameter object"],
    explanation:
      "A long function cut into sections by comments is several functions in one. Extract each section into a function named for what the comment said, and the long function becomes a short list of calls.",
    hints: ["Each section could have a name of its own.", "The comment is a function name waiting."],
  }),
  written({
    id: "sm-shotgun",
    concept: "design.code-smells",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sm-smells",
    prompt: "Adding one field to a training record means editing eleven files. Which smell is that?",
    question: { kind: "word" },
    key: { kind: "word", expected: "shotgun surgery" },
    wrong: ["feature envy", "duplicated code", "primitive obsession"],
    explanation:
      "One change scattered across many places is shotgun surgery. Gather what changes together, here everything that knows the record's fields, into one place.",
    hints: ["One change, many small wounds.", "The cure gathers what changes together."],
  }),
  written({
    id: "sm-data-clump",
    concept: "design.code-smells",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sm-smells",
    prompt:
      "`start_lat, start_lon, end_lat, end_lon` are passed together, in that order, through a dozen functions. Which refactoring does that data clump call for?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "introduce parameter object",
      accept: ["parameter object", "introduce a parameter object", "a dataclass", "a parameter object"],
    },
    wrong: ["extract function", "inline variable", "rename variable"],
    explanation:
      "Values that always travel together want a name and a type of their own: a parameter object, such as a Point dataclass. Callers then pass two points, which cannot be put in the wrong order.",
    hints: ["The four values belong to two things.", "Give each clump a class."],
  }),
  written({
    id: "sm-primitive",
    concept: "design.code-smells",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sm-smells",
    prompt:
      'A job\'s status is passed around as a plain string, and the code compares it with `"done"`, `"Done"` and `"finished"` in different places. Which smell is that?',
    question: { kind: "word" },
    key: { kind: "word", expected: "primitive obsession" },
    wrong: ["feature envy", "dead code", "long parameter list"],
    explanation:
      "A plain string standing for a richer idea is primitive obsession. An Enum gives the status a fixed set of values, so a misspelling fails at once instead of silently comparing unequal.",
    hints: ["A string is a primitive type.", "The idea deserves a type of its own."],
  }),
  written({
    id: "sm-magic",
    concept: "design.code-smells",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sm-smells",
    prompt: "`if age_seconds > 86400:` Which refactoring does the 86400 call for?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "a named constant",
      accept: ["named constant", "introduce a named constant", "replace with a named constant", "a constant"],
    },
    wrong: ["extract function", "inline variable", "a parameter object"],
    explanation:
      "86400 is the number of seconds in a day, but the reader must work that out. SECONDS_PER_DAY = 86400, defined once and named, says it, and changes in one place.",
    hints: ["What is 86400?", "Give the number a name."],
  }),
  written({
    id: "sm-feature-envy",
    concept: "design.code-smells",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sm-cures",
    prompt:
      "A method of `Dashboard` reads six attributes of a `Run` to decide whether the run has converged, and none of the dashboard's own. Which smell is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "feature envy" },
    wrong: ["shotgun surgery", "data clump", "long function"],
    explanation:
      "A method more interested in another object's data than its own has feature envy. Move it to Run, as run.has_converged(), and the dashboard calls it.",
    hints: ["Whose data does the method want?", "It envies the other class."],
  }),
  written({
    id: "sm-enum-parse",
    concept: "design.code-smells",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sm-cures",
    prompt:
      "A string status is replaced by an Enum, parsed where the strings come in. How many of `parsed` are `Status.DONE`?",
    question: { kind: "number", code: STATUS },
    key: { kind: "number", value: 3 },
    run: { value: "parsed.count(Status.DONE)" },
    explanation:
      "Each text is stripped and lower-cased, then looked up by value: done, Done and DONE all give Status.DONE. finished is not a value of Status, so Status raises ValueError and it becomes None, found at the boundary instead of compared unequal somewhere later. Three.",
    hints: ["Status('done') looks a member up by its value.", "What happens to 'finished'?"],
  }),
  written({
    id: "sm-lookup",
    concept: "design.code-smells",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-cures",
    prompt: [
      "Every new kind of machine adds another `elif` to `unit_cost`. Replace the chain with a lookup: a dictionary `UNIT_COSTS` from each kind to its cost per hour, and a `unit_cost` with no `elif` that reads it.",
      "An unknown kind still raises `ValueError`, and adding a kind must need only a new entry in `UNIT_COSTS`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "costs.py",
      starterCode: COSTS,
      tests: `import inspect


def test_costs():
    expect_equal([unit_cost(k) for k in ["gpu", "cpu", "tpu", "storage"]], [2.5, 0.1, 1.8, 0.02])


def test_unknown_kind():
    with expect_raises(ValueError):
        unit_cost("quantum")


def test_a_table_not_a_chain():
    expect_equal(UNIT_COSTS, {"gpu": 2.5, "cpu": 0.1, "tpu": 1.8, "storage": 0.02})
    expect_equal("elif" in inspect.getsource(unit_cost), False, "unit_cost has no elif")


def test_a_new_kind_is_one_entry():
    UNIT_COSTS["fpga"] = 0.7
    try:
        expect_equal(unit_cost("fpga"), 0.7)
    finally:
        del UNIT_COSTS["fpga"]
`,
    },
    solution: `UNIT_COSTS = {"gpu": 2.5, "cpu": 0.1, "tpu": 1.8, "storage": 0.02}


def unit_cost(kind):
    if kind not in UNIT_COSTS:
        raise ValueError(f"unknown kind {kind!r}")
    return UNIT_COSTS[kind]
`,
    hints: [
      "Each branch of the chain becomes one entry of the dictionary.",
      "Check for the kind before looking it up, so an unknown one still raises ValueError.",
    ],
  }),
  written({
    id: "sm-parameter-object",
    concept: "design.code-smells",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-smells",
    prompt: [
      "The four coordinates are a data clump: they travel together, and a caller who swaps two gets no error. Introduce a parameter object.",
      "Write a frozen dataclass `Point` with fields `lat` and `lon`. Change `distance_km(start, end)` and `describe_trip(name, start, end)` to take points, keeping what they compute and return exactly as before.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "trips.py",
      starterCode: TRIPS,
      tests: `import dataclasses


def test_point_is_a_frozen_dataclass():
    p = Point(51.5, -0.1)
    expect_equal((p.lat, p.lon), (51.5, -0.1))
    expect_equal(dataclasses.is_dataclass(p), True)
    with expect_raises(dataclasses.FrozenInstanceError):
        p.lat = 0


def test_distance():
    expect_close(distance_km(Point(0, 0), Point(0, 1)), 111.19492664455873, tol=1e-6)
    expect_close(distance_km(Point(10, 20), Point(10, 20)), 0.0)


def test_describe_trip():
    london, paris = Point(51.5074, -0.1278), Point(48.8566, 2.3522)
    expect_equal(describe_trip("London to Paris", london, paris), "London to Paris: 343.6 km")
    delhi, mumbai = Point(28.6139, 77.2090), Point(19.0760, 72.8777)
    expect_equal(describe_trip("Delhi to Mumbai", delhi, mumbai), "Delhi to Mumbai: 1148.1 km")
`,
    },
    solution: `import math
from dataclasses import dataclass


@dataclass(frozen=True)
class Point:
    lat: float
    lon: float


def distance_km(start, end):
    lat1, lat2 = math.radians(start.lat), math.radians(end.lat)
    dlat = lat2 - lat1
    dlon = math.radians(end.lon - start.lon)
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 2 * 6371.0 * math.asin(math.sqrt(a))


def describe_trip(name, start, end):
    return f"{name}: {distance_km(start, end):.1f} km"
`,
    hints: [
      "@dataclass(frozen=True) above a class with two annotated fields makes Point.",
      "Inside distance_km, start_lat becomes start.lat, and so on.",
      "Change the signatures and the call inside describe_trip together.",
    ],
  }),
];
