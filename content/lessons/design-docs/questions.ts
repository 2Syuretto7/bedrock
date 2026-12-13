import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const AREA = lines([
  "def area(width, height):",
  "    # Both are in metres.",
  '    """Return the area of a width by height rectangle."""',
  "    return width * height",
  "",
  "",
  "print(area.__doc__)",
]);

const SCALE = lines([
  "def scale(xs, factor):",
  "    factor = float(factor)",
  '    """Return each value of xs multiplied by factor."""',
  "    return [x * factor for x in xs]",
  "",
  "",
  "print(scale.__doc__)",
]);

const CHUNKS = lines([
  "def chunks(items, size):",
  '    """Split items into lists of at most size items, in order.',
  "",
  "    >>> chunks([1, 2, 3, 4, 5], 2)",
  "    [[1, 2], [3, 4], [5]]",
  "    >>> chunks([], 3)",
  "    []",
  "    >>> chunks([1, 2, 3], 5)",
  "    [1, 2, 3]",
  '    """',
  "    return [items[i : i + size] for i in range(0, len(items), size)]",
]);

const CONFIG = lines([
  "import json",
  "",
  "",
  "class ConfigError(ValueError):",
  '    """A settings file that cannot be used."""',
  "",
  "",
  "def load_settings(path):",
  '    """Return the settings in the JSON file at path, as a dict."""',
  "    with open(path) as f:",
  "        settings = json.load(f)",
  '    if "lr" not in settings:',
  '        raise ConfigError(f"{path} sets no learning rate, lr")',
  "    return settings",
]);

const LOGGED = lines([
  "def logged(func):",
  "    def wrapper(*args):",
  '        print("calling", func.__name__)',
  "        return func(*args)",
  "",
  "    return wrapper",
  "",
  "",
  "@logged",
  "def mean(xs):",
  '    """Return the mean of xs."""',
  "    return sum(xs) / len(xs)",
  "",
  "",
  "print(mean([2, 4]))",
  "print(mean.__doc__)",
]);

export const questions = [
  written({
    id: "ds-doc-attr",
    concept: "design.docstrings",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ds-docstrings",
    prompt: "What does this program print?",
    question: { kind: "output", code: AREA },
    key: { kind: "output", expected: "Return the area of a width by height rectangle." },
    wrong: ["None", "Both are in metres.", "# Both are in metres."],
    explanation:
      "A comment is not a statement: Python drops it as it reads the file. So the string is still the function's first statement, and Python keeps it as the docstring, __doc__.",
    hints: ["Does Python keep the comment?", "Which statement comes first?"],
  }),
  written({
    id: "ds-no-doc",
    concept: "design.docstrings",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "ds-docstrings",
    prompt: "What does this program print?",
    question: { kind: "output", code: SCALE },
    key: { kind: "output", expected: "None" },
    wrong: ["Return each value of xs multiplied by factor.", "scale", "factor"],
    explanation:
      "Only a string that is the first statement of the body is a docstring. Here an assignment comes first, so the string is an expression that is worked out and thrown away, and scale has no docstring: None.",
    hints: ["Which statement is first in the body?", "A string anywhere else is not kept."],
  }),
  written({
    id: "ds-imperative",
    concept: "design.docstrings",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "ds-docstrings",
    prompt:
      "PEP 257 asks for a docstring's summary line as a command, `Return the median.`, rather than as a description, `Returns the median.` What is this mood of a verb called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "imperative", accept: ["imperative mood", "the imperative"] },
    wrong: ["indicative", "subjunctive", "passive"],
    explanation:
      "The imperative, the mood of a command: Return the median. The summary reads as an instruction to the function, and every docstring in a project then reads alike.",
    hints: ["It is the mood of an order.", "Shut the door. Return the median."],
  }),
  written({
    id: "ds-raises-section",
    concept: "design.docstrings",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "ds-docstrings",
    prompt:
      "In a Google-style docstring, under which heading go the exceptions a function raises, and when it raises them?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Raises" },
    wrong: ["Returns", "Args", "Yields"],
    explanation:
      "Raises: each exception, and the condition that brings it. With Args and Returns it is the function's contract, written where help() shows it.",
    hints: ["The heading is the verb itself.", "Args, Returns, then which?"],
  }),
  written({
    id: "ds-doctest-option",
    concept: "design.docstrings",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 25,
    slot: "ds-docstrings",
    prompt: "Which pytest option also runs, as tests, the examples in the docstrings of every module it collects?",
    question: { kind: "word" },
    key: { kind: "word", expected: "--doctest-modules", accept: ["doctest-modules"] },
    wrong: ["--docstrings", "--run-examples", "--collect-only"],
    explanation:
      "--doctest-modules: pytest finds the >>> examples in each module's docstrings and runs them beside the other tests, so a docstring that drifts from its code fails the same run.",
    hints: ["It names doctest.", "And what it searches: modules."],
  }),
  written({
    id: "ds-quickstart",
    concept: "design.docstrings",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "ds-readme",
    prompt: "Which section of a README is the shortest example that does something real?",
    question: { kind: "word" },
    key: { kind: "word", expected: "quickstart", accept: ["quick start", "getting started", "usage"] },
    wrong: ["changelog", "licence", "contributing"],
    explanation:
      "The quickstart, just after the install: the fewest steps from nothing to a first working run, every command one a newcomer can paste as it stands.",
    hints: ["It comes just after installing.", "Quick, and a start."],
  }),
  written({
    id: "ds-stale",
    concept: "design.docstrings",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ds-docstrings",
    prompt: "doctest runs the examples in this docstring. Which example, counting from 1, does it report as failing?",
    question: { kind: "number", code: CHUNKS },
    key: { kind: "number", value: 3 },
    run: {
      value:
        '[i + 1 for i, e in enumerate(__import__("doctest").DocTestParser().get_examples(chunks.__doc__)) if repr(eval(e.source, globals())) + "\\n" != e.want][0]',
    },
    explanation:
      "chunks always returns a list of lists, so a list shorter than size still comes back as one chunk: chunks([1, 2, 3], 5) gives [[1, 2, 3]], and the third example promises [1, 2, 3].",
    hints: ["Work out each call yourself.", "What does a list shorter than size come back as?"],
  }),
  written({
    id: "ds-config",
    concept: "design.docstrings",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "ds-docstrings",
    prompt:
      "The docstring of `load_settings` leaves out an exception that the function itself raises, on purpose, for its callers to catch. Which exception should its docstring name?",
    question: { kind: "word", code: CONFIG },
    key: { kind: "word", expected: "ConfigError" },
    explanation:
      "ConfigError, raised when the file sets no learning rate. A caller cannot see it in the signature, so the docstring is the only place it can learn that a file without lr is refused, and what to catch.",
    hints: ["Look for raise.", "Which exception is the function's own?"],
  }),
  written({
    id: "ds-wraps",
    concept: "design.docstrings",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "ds-docstrings",
    prompt: "What does this program print?",
    question: { kind: "output", code: LOGGED },
    key: { kind: "output", expected: "calling mean\n3.0\nNone" },
    explanation:
      "@logged replaces mean with wrapper, which has no docstring of its own, so mean.__doc__ is now wrapper's: None. help(mean) would show nothing either. functools.wraps(func) on wrapper copies the name and the docstring across.",
    hints: ["After the decorator, what is mean?", "Does wrapper have a docstring?"],
  }),
  written({
    id: "ds-write-docstring",
    concept: "design.docstrings",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ds-docstrings",
    prompt: [
      "Give `window_sums` a docstring: a one-line summary in the imperative, ending in a full stop and at most 72 characters long; then a blank line; then at least two examples that doctest passes.",
      "One example must give a single sum, from a window as long as the whole list. Leave the body as it is.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "windows.py",
      starterCode: "def window_sums(xs, k):\n    return [sum(xs[i : i + k]) for i in range(len(xs) - k + 1)]\n",
      tests: `import ast
import doctest


def _examples():
    return doctest.DocTestParser().get_examples(window_sums.__doc__ or "")


def test_has_a_summary_line():
    doc = window_sums.__doc__
    expect_equal(doc is not None, True)
    first, *rest = doc.strip().splitlines()
    expect_equal(first.strip().endswith("."), True)
    expect_equal(len(first.strip()) <= 72, True)
    expect_equal(rest == [] or rest[0].strip() == "", True)


def test_every_example_holds():
    expect_equal(len(_examples()) >= 2, True)
    test = doctest.DocTestParser().get_doctest(window_sums.__doc__, {"window_sums": window_sums}, "window_sums", "windows.py", 0)
    result = doctest.DocTestRunner().run(test, out=lambda text: None)
    expect_equal(result.failed, 0)


def test_one_example_covers_the_whole_list():
    singles = [e for e in _examples() if isinstance(ast.literal_eval(e.want.strip()), list) and len(ast.literal_eval(e.want.strip())) == 1]
    expect_equal(len(singles) >= 1, True)


def test_the_body_is_unchanged():
    expect_equal(window_sums([1, 2, 3, 4], 2), [3, 5, 7])
    expect_equal(window_sums([5], 1), [5])
`,
    },
    solution: `def window_sums(xs, k):
    """Return the sum of each run of k consecutive values in xs.

    >>> window_sums([1, 2, 3, 4], 2)
    [3, 5, 7]
    >>> window_sums([1, 2, 3, 4], 4)
    [10]
    """
    return [sum(xs[i : i + k]) for i in range(len(xs) - k + 1)]
`,
    hints: [
      "The docstring is a string on the first line of the body, in triple quotes.",
      "Each example is >>> and a call on one line, then exactly what the call shows on the next.",
      "A window as long as the list has one sum: the whole list's.",
    ],
  }),
  written({
    id: "ds-summaries",
    concept: "design.docstrings",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ds-docstrings",
    prompt: [
      "A documentation site lists each function with its summary line. Write `summary(obj)`, which returns the first line of an object's docstring that is not blank, without the spaces around it, or `'(undocumented)'` when it has no docstring or only a blank one.",
      "Then write `index(funcs)`, which takes a list of functions and returns one line for each, its name, a colon and a space, then its summary, in the order given.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "index.py",
      starterCode: "def summary(obj):\n    return obj.__doc__\n\n\ndef index(funcs):\n    return []\n",
      tests: `def one_line():
    """Return one."""
    return 1


def indented():
    """
    Return two, after an empty first line.

    More about two.
    """
    return 2


def bare():
    return 3


def blank():
    """   """
    return 4


class Point:
    """A point in the plane.

    x and y are floats.
    """


def test_summary():
    expect_equal(summary(one_line), "Return one.")
    expect_equal(summary(indented), "Return two, after an empty first line.")
    expect_equal(summary(Point), "A point in the plane.")


def test_undocumented():
    expect_equal(summary(bare), "(undocumented)")
    expect_equal(summary(blank), "(undocumented)")


def test_index():
    expect_equal(index([one_line, bare]), ["one_line: Return one.", "bare: (undocumented)"])
    expect_equal(index([]), [])
`,
    },
    solution: `def summary(obj):
    for line in (obj.__doc__ or "").splitlines():
        if line.strip():
            return line.strip()
    return "(undocumented)"


def index(funcs):
    return [f"{func.__name__}: {summary(func)}" for func in funcs]
`,
    hints: [
      "obj.__doc__ is None when there is no docstring; or gives a string to work with.",
      "Go through its lines and return the first that strip() leaves non-empty.",
      "index can use summary, with each function's __name__.",
    ],
  }),
  written({
    id: "ds-readme-check",
    concept: "design.docstrings",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ds-readme",
    prompt:
      "Write `missing_sections(readme)`, which takes a README's Markdown and returns which of `Install`, `Quickstart` and `Tests` it has no heading for, in that order. A heading is a line that starts with `#`; it counts for a section when its words contain the section's name, whatever their case, so `## Installation` counts for Install.",
    question: {
      kind: "code",
      fileName: "readme.py",
      starterCode: 'SECTIONS = ["Install", "Quickstart", "Tests"]\n\n\ndef missing_sections(readme):\n    return []\n',
      tests: `def test_all_present():
    readme = "# Tally\\n\\nCounts words.\\n\\n## Installation\\n\\npip install tally\\n\\n## Quickstart\\n\\n## Running the tests\\n"
    expect_equal(missing_sections(readme), [])


def test_some_missing():
    readme = "# Tally\\n\\nCounts words.\\n\\n## INSTALL\\n\\npip install tally\\n"
    expect_equal(missing_sections(readme), ["Quickstart", "Tests"])


def test_a_word_in_the_text_is_not_a_heading():
    readme = "# Tally\\n\\nThe tests are run with pytest; see the quickstart below.\\n"
    expect_equal(missing_sections(readme), ["Install", "Quickstart", "Tests"])


def test_empty():
    expect_equal(missing_sections(""), ["Install", "Quickstart", "Tests"])
`,
    },
    solution: `SECTIONS = ["Install", "Quickstart", "Tests"]


def missing_sections(readme):
    headings = [line.lower() for line in readme.splitlines() if line.startswith("#")]
    return [name for name in SECTIONS if not any(name.lower() in heading for heading in headings)]
`,
    hints: [
      "First collect the lines that start with #.",
      "Compare in lower case on both sides.",
      "A section is missing when no heading contains its name.",
    ],
  }),
  written({
    id: "dr-status",
    concept: "design.decision-records",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "dr-records",
    prompt:
      "Decision record 3 is accepted. The team changes its mind, and accepted record 9 replaces its decision. What does record 3's status become?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "superseded",
      accept: ["superseded by 9", "superseded by record 9", "superseded by 0009"],
    },
    wrong: ["deleted", "rejected", "proposed"],
    explanation:
      "Superseded by 9. Record 3 keeps its text, so why the first decision was made survives; only its status changes, and it points to the record that replaced it.",
    hints: ["The record is not deleted or rewritten.", "It is replaced, and says by which record."],
  }),
  written({
    id: "dr-non-goals",
    concept: "design.decision-records",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "dr-design",
    prompt: "Which section of a design document says what the design deliberately will not do?",
    question: { kind: "word" },
    key: { kind: "word", expected: "non-goals", accept: ["nongoals", "non goals"] },
    wrong: ["risks", "alternatives", "context"],
    explanation:
      "The non-goals: what is ruled out, for now, so that a review does not ask for everything, and a reviewer who wants more is pointed at the line that rules it out.",
    hints: ["It sits beside the goals.", "The goals' opposite."],
  }),
  written({
    id: "dr-alternatives",
    concept: "design.decision-records",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "dr-design",
    prompt: "Which section of a design document says which other designs were weighed, and why each was turned down?",
    question: { kind: "word" },
    key: { kind: "word", expected: "alternatives considered", accept: ["alternatives", "the alternatives"] },
    wrong: ["non-goals", "risks", "rollout"],
    explanation:
      "The alternatives considered. They show the reviewer that other options were weighed, and keep the same argument from starting again once nobody remembers how it ended.",
    hints: ["The designs that were not chosen.", "Other options, and why not."],
  }),
  written({
    id: "dr-consequences",
    concept: "design.decision-records",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "dr-records",
    prompt: "Which part of a decision record says what becomes easier, and what harder, because of the decision?",
    question: { kind: "word" },
    key: { kind: "word", expected: "consequences" },
    wrong: ["context", "decision", "status"],
    explanation:
      "The consequences, good and bad. Writing down the costs too means a later reader can see that they were known, and when they start to outweigh the gains.",
    hints: ["It comes after the decision.", "What follows from it."],
  }),
  written({
    id: "dr-deserves",
    concept: "design.decision-records",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "dr-records",
    prompt:
      "Which of these deserves a decision record: `a loop variable's name`, `the order of two tests`, `the checkpoint file format`, or `a log message's wording`?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the checkpoint file format",
      accept: ["checkpoint file format", "checkpoint format"],
    },
    wrong: ["a loop variable's name", "the order of two tests", "a log message's wording"],
    explanation:
      "The checkpoint file format: every saved run depends on it, so it is hard to reverse, and someone will ask why it was chosen. The other three can change in a minute, in one pull request.",
    hints: ["Which is hard to undo?", "Which will someone ask why about, a year on?"],
  }),
  written({
    id: "dr-where",
    concept: "design.decision-records",
    mode: "fluency",
    difficulty: 0,
    seconds: 20,
    slot: "dr-records",
    prompt: "Where should decision records live, so that they are versioned and reviewed with the code they explain?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the repository",
      accept: ["in the repository", "repository", "repo", "in the repo", "the repo"],
    },
    wrong: ["a wiki", "a chat thread", "an email"],
    explanation:
      "In the repository, beside the code: a new record goes through review in a pull request, git log dates it, and it moves wherever the code moves.",
    hints: ["Where does the code live?", "Reviewed in a pull request, so in what?"],
  }),
  written({
    id: "dr-lost-reasons",
    concept: "design.decision-records",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "dr-records",
    prompt:
      "Two years on, someone asks why checkpoints are stored as safetensors rather than pickle. The reasons were argued in a pull request on a hosting site the team has since left. What, written at the time and kept in the repository, would still hold them?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "a decision record",
      accept: ["decision record", "an adr", "adr", "architecture decision record", "a design document"],
    },
    explanation:
      "A decision record: a short file in the repository with the context, the decision and its consequences. A pull request's discussion lives on the hosting site, and leaves with it.",
    hints: ["It is numbered and kept beside the code.", "It records one decision."],
  }),
  written({
    id: "dr-history",
    concept: "design.decision-records",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "dr-records",
    prompt:
      "Record 4, accepted in March 2025, made accuracy the classifier's metric. Record 11, accepted in January 2026, superseded it with macro-averaged F1. Which record says which metric an evaluation run in June 2025 was judged by?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Record 4: in June 2025 it was the accepted record that nothing had yet superseded. Because it was superseded rather than edited, its text still says what that run was judged by, and why.",
    hints: ["Which record was in force in June 2025?", "Record 11 came later."],
  }),
  written({
    id: "dr-in-force",
    concept: "design.decision-records",
    mode: "reasoning",
    difficulty: 1,
    slot: "dr-records",
    prompt: [
      "Each record is a dict with `number`, `topic`, `status` (`'proposed'`, `'accepted'`, `'deprecated'` or `'superseded'`) and `supersedes`, the number of the record it replaces or `None`. A record is replaced once any record that is not merely proposed supersedes it. Statuses are not always kept up to date: a record may still read accepted after it has been replaced.",
      "Write `in_force(records, topic)`: the number of the accepted record on the topic that has not been replaced, `None` when there is none, and a `ValueError` when there is more than one, since then the records disagree. Then write `stale(records)`: the numbers, in order, of the records that still read accepted though they have been replaced.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "decisions.py",
      starterCode:
        'def in_force(records, topic):\n    for record in records:\n        if record["topic"] == topic and record["status"] == "accepted":\n            return record["number"]\n    return None\n\n\ndef stale(records):\n    return []\n',
      tests: `def rec(number, topic, status, supersedes=None):
    return {"number": number, "topic": topic, "status": status, "supersedes": supersedes}


RECORDS = [
    rec(3, "checkpoints", "superseded"),
    rec(5, "metrics", "accepted"),
    rec(7, "checkpoints", "accepted", supersedes=3),
    rec(9, "checkpoints", "superseded", supersedes=7),
    rec(12, "checkpoints", "accepted", supersedes=9),
    rec(14, "metrics", "proposed", supersedes=5),
    rec(15, "logging", "deprecated"),
]


def test_follows_a_chain_past_a_stale_status():
    expect_equal(in_force(RECORDS, "checkpoints"), 12)


def test_a_proposal_replaces_nothing():
    expect_equal(in_force(RECORDS, "metrics"), 5)


def test_nothing_in_force():
    expect_equal(in_force(RECORDS, "logging"), None)
    expect_equal(in_force(RECORDS, "tokeniser"), None)


def test_records_that_disagree():
    without_9 = [r for r in RECORDS if r["number"] != 9]
    with expect_raises(ValueError):
        in_force(without_9, "checkpoints")


def test_stale():
    expect_equal(stale(RECORDS), [7])
    pair = [rec(1, "x", "accepted"), rec(2, "x", "accepted", supersedes=1)]
    expect_equal(stale(pair), [1])
    expect_equal(in_force(pair, "x"), 2)
    expect_equal(stale([]), [])
`,
    },
    solution: `def replaced(records):
    return {r["supersedes"] for r in records if r["status"] != "proposed"}


def in_force(records, topic):
    gone = replaced(records)
    live = [r["number"] for r in records if r["topic"] == topic and r["status"] == "accepted" and r["number"] not in gone]
    if len(live) > 1:
        raise ValueError(f"{len(live)} decisions in force on {topic}: {live}")
    return live[0] if live else None


def stale(records):
    gone = replaced(records)
    return [r["number"] for r in records if r["status"] == "accepted" and r["number"] in gone]
`,
    hints: [
      "First gather the numbers that records other than proposals supersede.",
      "The decision in force is accepted, on the topic, and not among them.",
      "More than one left means the records disagree: raise.",
    ],
  }),
  written({
    id: "dr-paths",
    concept: "design.decision-records",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dr-records",
    prompt: [
      "Write `record_path(number, title)`, the path of a decision record: `docs/decisions/`, the number in four digits, a hyphen, then the title in lower case with every run of characters other than letters and digits made one hyphen, and none at either end, then `.md`. So record 7, `Store checkpoints as safetensors`, is at `docs/decisions/0007-store-checkpoints-as-safetensors.md`.",
      "Then write `next_path(paths, title)`, the path for a new record numbered one more than the highest among existing paths, or 1 when there are none.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "records.py",
      starterCode:
        'def record_path(number, title):\n    return f"docs/decisions/{number}-{title}.md"\n\n\ndef next_path(paths, title):\n    return record_path(len(paths), title)\n',
      tests: `def test_record_path():
    expect_equal(record_path(7, "Store checkpoints as safetensors"), "docs/decisions/0007-store-checkpoints-as-safetensors.md")


def test_punctuation_and_spaces():
    expect_equal(record_path(12, "  Use macro-F1, not accuracy!  "), "docs/decisions/0012-use-macro-f1-not-accuracy.md")
    expect_equal(record_path(3, "Pin numpy 2.1"), "docs/decisions/0003-pin-numpy-2-1.md")


def test_next_path():
    paths = ["docs/decisions/0001-record-decisions.md", "docs/decisions/0007-store-checkpoints-as-safetensors.md", "docs/decisions/0004-log-to-csv.md"]
    expect_equal(next_path(paths, "Log to JSON"), "docs/decisions/0008-log-to-json.md")


def test_the_first_record():
    expect_equal(next_path([], "Record decisions"), "docs/decisions/0001-record-decisions.md")
`,
    },
    solution: `import re


def record_path(number, title):
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return f"docs/decisions/{number:04d}-{slug}.md"


def next_path(paths, title):
    numbers = [int(path.split("/")[-1][:4]) for path in paths]
    return record_path(max(numbers, default=0) + 1, title)
`,
    hints: [
      "re.sub can turn every run of other characters into one hyphen; strip removes those at the ends.",
      "A format spec of 04d pads a number to four digits.",
      "The number is the first four characters of the file's name; max has a default.",
    ],
  }),
];
