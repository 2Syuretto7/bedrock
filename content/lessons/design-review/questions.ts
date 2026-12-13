import "server-only";
import { fixProgram, pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const CLIPS = lines([
  "def clip_old(x, lo, hi):",
  "    if x < lo:",
  "        return lo",
  "    if x >= hi:",
  "        return hi - 1",
  "    return x",
  "",
  "",
  "def clip_new(x, lo, hi):",
  "    return max(lo, min(x, hi))",
  "",
  "",
  "def test_below(clip):",
  "    return clip(-5, 0, 10) == 0",
  "",
  "",
  "def test_inside(clip):",
  "    return clip(4, 0, 10) == 4",
  "",
  "",
  "def test_at_top(clip):",
  "    return clip(10, 0, 10) == 10",
  "",
  "",
  "def test_above(clip):",
  "    return clip(15, 0, 10) == 10",
  "",
  "",
  "tests = [test_below, test_inside, test_at_top, test_above]",
]);

const TOPK = (sort: string, extra: string[]) =>
  lines([
    "def top_k_accuracy(logits, labels, k=1):",
    ...extra,
    "    hits = 0",
    `    for row, label in zip(logits, labels${extra.length ? ", strict=True" : ""}):`,
    `        best = ${sort}[:k]`,
    "        if label in best:",
    "            hits += 1",
    "    return hits / len(labels)",
    "",
    "",
    "logits = [[0.1, 0.7, 0.2], [0.5, 0.3, 0.2], [0.2, 0.3, 0.5], [0.6, 0.1, 0.3]]",
    "labels = [1, 0, 0, 2]",
    "print(top_k_accuracy(logits, labels, k=1))",
    "print(top_k_accuracy(logits, labels, k=2))",
  ]);

const RIGHT_TOPK = `def top_k_accuracy(logits, labels, k=1):
    hits = 0
    for row, label in zip(logits, labels, strict=True):
        top = sorted(range(len(row)), key=lambda i: row[i], reverse=True)[:k]
        if label in top:
            hits += 1
    return hits / len(labels)`;

/** The questions written for Code review, each served as written. */
export const questions = [
  // Reviewing a change.
  written({
    id: "rv-first",
    concept: "design.reviewing",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "rv-order",
    prompt: "Reviewing a change, which do you check first: correctness, design or style?",
    question: { kind: "word" },
    key: { kind: "word", expected: "correctness" },
    wrong: ["style", "design", "naming"],
    explanation:
      "Correctness first: whether the change does what it says, on every input. A design or style comment on a line that has to be rewritten anyway is wasted.",
    hints: ["What matters most if the code is wrong?", "Style comes last."],
  }),
  written({
    id: "rv-fails-without",
    concept: "design.reviewing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rv-order",
    prompt:
      "A pull request fixes a bug and adds a test for it. Run on the code as it was before the fix, what must the test do?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "fail",
      accept: ["it fails", "fails", "it must fail", "the test fails", "it should fail"],
    },
    wrong: ["pass", "be skipped", "time out"],
    explanation:
      "A test that passes before the fix as well as after tests nothing about the fix. It must fail on the old code and pass on the new.",
    hints: ["What would a test that passes both ways prove?", "It should catch the bug if it came back."],
  }),
  written({
    id: "rv-formatter",
    concept: "design.reviewing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rv-order",
    prompt:
      "Indentation, quote style and the order of imports come up in review after review. What should settle them, instead of reviewers?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "a formatter",
      accept: ["formatter", "an autoformatter", "a linter", "linter", "tools", "Prettier", "black", "ruff format"],
    },
    wrong: ["the reviewer", "the author", "a meeting"],
    explanation:
      "A formatter, run before every commit or in CI, settles layout the same way every time, so reviewers spend their attention on what a tool cannot check.",
    hints: ["Can a program decide this?", "Black, ruff format and Prettier are examples."],
  }),
  written({
    id: "rv-nit",
    concept: "design.reviewing",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "rv-comments",
    prompt:
      "Which short word marks a review comment as a matter of taste, which the author may take or leave without holding up the merge?",
    question: { kind: "word" },
    key: { kind: "word", expected: "nit", accept: ["nit:", "nitpick"] },
    wrong: ["blocking", "todo", "fixme"],
    explanation:
      "nit, short for nitpick, says the comment is minor. Marking how much each comment matters tells the author which ones must change before merging.",
    hints: ["Short for nitpick.", "Three letters."],
  }),
  written({
    id: "rv-size",
    concept: "design.reviewing",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "rv-comments",
    prompt:
      "Studies of code review found that reviewers catch markedly fewer defects per line once a change passes about how many changed lines?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    wrong: ["40", "4000", "40000"],
    explanation:
      "About 400 lines, read in about an hour. Past that, a review turns into skimming and approving, which is why changes should be kept small.",
    hints: ["A few hundred.", "About an hour's careful reading."],
  }),
  written({
    id: "rv-approve",
    concept: "design.reviewing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rv-comments",
    prompt: "A reviewer should approve a change once it does what to the codebase?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "improves it",
      accept: ["improves the code", "makes it better", "leaves it better", "makes the code better", "improve it"],
    },
    wrong: ["makes it perfect", "matches my approach", "adds no new code"],
    explanation:
      "Once it improves the codebase, leaving it better than it was. Holding out for perfect, or for the change you would have written, stalls progress and teaches authors to send fewer, larger changes.",
    hints: ["Perfect is not the bar.", "Better than before is."],
  }),
  written({
    id: "rv-old-tests",
    concept: "design.reviewing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "rv-order",
    prompt:
      "A pull request replaces `clip_old` with `clip_new` and adds four tests, written here as functions that take the clip to test. How many of them fail on the old code, and so test the fix?",
    question: { kind: "number", code: CLIPS },
    key: { kind: "number", value: 2 },
    run: { value: "sum(not t(clip_old) for t in tests)" },
    explanation:
      "clip_old is wrong only at the top, where it gives hi - 1. test_below and test_inside pass on both versions, so they test nothing about the fix; test_at_top and test_above fail on the old code: 2.",
    hints: ["Where do the two functions disagree?", "Run each test on clip_old in your head."],
  }),
  written({
    id: "rv-fix",
    concept: "design.reviewing",
    mode: "reasoning",
    difficulty: 1,
    slot: "rv-order",
    ...fixProgram(
      [
        "A review of this change left three comments. Answer all three: the function keeps the k lowest scores rather than the highest; an empty batch raises `ZeroDivisionError`, and should raise `ValueError`; and logits and labels of different lengths are silently cut to the shorter, and should raise `ValueError`.",
        "Fixed, it prints 0.5 and then 0.75.",
      ].join("\n\n"),
      {
        fileName: "metrics.py",
        buggy: TOPK("sorted(range(len(row)), key=lambda i: row[i])", []),
        fixed: TOPK("sorted(range(len(row)), key=lambda i: row[i], reverse=True)", [
          "    if not labels:",
          '        raise ValueError("no labels to score")',
        ]),
        prints: "0.5\n0.75",
        checks: `def test_refuses_an_empty_batch():
    with expect_raises(ValueError):
        top_k_accuracy([], [])


def test_refuses_lengths_that_differ():
    with expect_raises(ValueError):
        top_k_accuracy([[0.1, 0.9]], [1, 0])`,
      },
      [
        "sorted takes reverse=True to sort from highest to lowest.",
        "Check for an empty list of labels before the loop.",
        "zip(..., strict=True) raises ValueError when its lists differ in length.",
      ],
    ),
  }),
  written({
    id: "rv-tests",
    concept: "design.reviewing",
    mode: "reasoning",
    difficulty: 1,
    slot: "rv-comments",
    prompt:
      "The test that came with `top_k_accuracy` used k=3 with three classes, so it passed whatever the function did. Write at least three tests that would catch the slips a reviewer looks for. Run tests runs them on the function as it is, where all must pass, and on three versions with a slip each, each of which one of your tests must catch.",
    question: {
      kind: "code",
      fileName: "test_metrics.py",
      starterCode: `${RIGHT_TOPK}\n\n\n# Tests that would catch a slip in top_k_accuracy.\n`,
      tests: pytestCatches("top_k_accuracy", RIGHT_TOPK, [
        {
          why: "keeps the lowest scores",
          code: RIGHT_TOPK.replace(", reverse=True", ""),
        },
        {
          why: "ignores k",
          code: RIGHT_TOPK.replace("[:k]", "[:1]"),
        },
        {
          why: "keeps one too many",
          code: RIGHT_TOPK.replace("[:k]", "[:k + 1]"),
        },
      ]),
    },
    solution: `${RIGHT_TOPK}


def test_top_1():
    assert top_k_accuracy([[0.1, 0.7, 0.2], [0.5, 0.3, 0.2]], [1, 2]) == 0.5


def test_top_2_finds_the_second_highest():
    assert top_k_accuracy([[0.1, 0.7, 0.2]], [2], k=2) == 1.0


def test_top_2_misses_the_lowest():
    assert top_k_accuracy([[0.1, 0.7, 0.2]], [0], k=2) == 0.0
`,
    hints: [
      "For each slip, find a case where it gives a different answer from the right function.",
      "A label that is the lowest score separates keeping the highest from keeping the lowest.",
      "With k=2, a label that is second highest is a hit, and one that is lowest is not.",
    ],
  }),

  // Writing a change to be reviewed.
  written({
    id: "pr-split",
    concept: "design.pull-requests",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pr-small",
    prompt:
      "One branch fixes a bug in the tokeniser, renames a module, and upgrades the test framework. Into how many pull requests should it go?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "6"],
    explanation:
      "Three: a pull request is about one thing. Apart, the fix is a short change with its test, the rename a refactoring a reviewer can check changes nothing, and the upgrade can be reverted alone if it breaks something.",
    hints: ["How many separate reasons for changing are there?", "Each could be reverted on its own."],
  }),
  written({
    id: "pr-title",
    concept: "design.pull-requests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pr-small",
    prompt:
      "Which is the best title for a pull request: `Fix bug`, `Updates`, `WIP`, or `Collate skips empty batches`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Collate skips empty batches" },
    wrong: ["Fix bug", "Updates", "WIP"],
    explanation:
      "A title says what the change does, so that someone scanning the history later finds it: Collate skips empty batches. The other three could title any change at all.",
    hints: ["Which one says what changes?", "Imagine finding it in a list of five hundred."],
  }),
  written({
    id: "pr-why",
    concept: "design.pull-requests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pr-small",
    prompt:
      "A pull request's description says what changed and how it was tested. What else must it say, which the diff can never show?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "why",
      accept: ["why it changed", "the reason", "the why", "reason", "motivation", "why the change is needed"],
    },
    wrong: ["who wrote it", "when it was written", "which editor was used"],
    explanation:
      "Why: the bug or need behind it, with a link to the issue. The diff shows what changed and how, but not the reason, which is what a reviewer and every later reader most need.",
    hints: ["The diff shows what. What is missing?", "Think of a reader a year later."],
  }),
  written({
    id: "pr-tests-with",
    concept: "design.pull-requests",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pr-small",
    prompt: "A pull request adds a feature. Where should the feature's tests be?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "same pull request",
      accept: [
        "in the same pull request",
        "in the same change",
        "same change",
        "with it",
        "in it",
        "in the same PR",
        "same PR",
      ],
    },
    wrong: ["a later pull request", "another branch", "a separate repository"],
    explanation:
      "In the same pull request, so the reviewer sees what the change is meant to do, and the feature never lands untested. Tests promised for later rarely arrive.",
    hints: ["Would a reviewer want to see them?", "When is the code most likely to be tested?"],
  }),
  written({
    id: "pr-self-review",
    concept: "design.pull-requests",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pr-small",
    prompt: "Before asking anyone else, who should read the diff of a pull request first?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "its author",
      accept: ["the author", "yourself", "you", "me", "the author themselves", "author"],
    },
    wrong: ["the team lead", "a bot", "the newest member"],
    explanation:
      "The author, reading it as a reviewer would. Stray prints, commented-out code and debugging changes are found in a minute, rather than costing a colleague a round of review.",
    hints: ["Who knows the change best?", "Read your own diff as a stranger would."],
  }),
  written({
    id: "pr-quarantine",
    concept: "design.pull-requests",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pr-flaky",
    prompt:
      "A test on main fails about one run in twenty, on code that has not changed, and has just failed on your pull request. Rerunning until it passes would hide it. If it is not yours to fix, what should be done with it?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "quarantine it",
      accept: ["quarantine", "quarantine it and file an issue", "quarantine it with an issue", "quarantined"],
    },
    wrong: ["delete it", "ignore it", "rerun it"],
    explanation:
      "Quarantine it, so it no longer blocks merging while it still runs and reports, and file an issue with the failure so it gets fixed. Rerunning hides it, and deleting it loses whatever it was checking.",
    hints: ["It must stop blocking without being lost.", "Like a patient kept apart until well."],
  }),
  written({
    id: "pr-flaky-chance",
    concept: "design.pull-requests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pr-flaky",
    prompt:
      "A flaky test fails in 5% of runs, independently. Each pull request runs it in 3 CI jobs. To two decimal places, what is the chance that a pull request sees it fail at least once?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.14 },
    check: "round(1 - 0.95 ** 3, 2)",
    explanation:
      "The chance all three runs pass is 0.95 ** 3, about 0.857, so the chance of at least one failure is 1 - 0.857 = 0.14. One pull request in seven is blocked by a test that has nothing to do with it.",
    hints: ["Work out the chance that all three pass first.", "At least one fails is everything else."],
  }),
  written({
    id: "pr-diffstat",
    concept: "design.pull-requests",
    mode: "reasoning",
    difficulty: 1,
    slot: "pr-small",
    prompt: [
      "Write `diffstat(old, new)`, which takes two lists of lines and returns `(added, removed)`: how many lines a line-by-line diff adds and removes. A changed line counts as one removed and one added.",
      "Then write `needs_split(old, new, limit=400)`, true when the lines added and removed together come to more than `limit`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "diffstat.py",
      starterCode: "import difflib\n\n\ndef diffstat(old, new):\n    return len(new), len(old)\n",
      tests: `def test_adds_and_removes():
    expect_equal(diffstat(["a", "b", "c", "d"], ["a", "c", "d", "e", "f"]), (2, 1))


def test_a_changed_line_counts_both_ways():
    expect_equal(diffstat(["x = 1", "y = 2"], ["x = 1", "y = 3"]), (1, 1))


def test_nothing_changed():
    expect_equal(diffstat(["x"], ["x"]), (0, 0))
    expect_equal(diffstat([], ["x"]), (1, 0))


def test_needs_split():
    old = [f"old line {i}" for i in range(250)]
    new = [f"new line {i}" for i in range(250)]
    expect_equal(needs_split(old, new), True)
    expect_equal(needs_split(old, new, limit=600), False)
    expect_equal(needs_split(["a"], ["b"]), False)
`,
    },
    solution: `import difflib


def diffstat(old, new):
    added = removed = 0
    for line in difflib.ndiff(old, new):
        if line.startswith("+ "):
            added += 1
        elif line.startswith("- "):
            removed += 1
    return added, removed


def needs_split(old, new, limit=400):
    added, removed = diffstat(old, new)
    return added + removed > limit
`,
    hints: [
      "difflib.ndiff(old, new) marks each line '+ ', '- ', '  ' or '? '.",
      "Count only the lines that start with '+ ' and '- '.",
      "needs_split can use diffstat.",
    ],
  }),
  written({
    id: "pr-flaky-report",
    concept: "design.pull-requests",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pr-flaky",
    prompt: [
      'CI keeps each test\'s outcomes, `"pass"` or `"fail"`, over repeated runs of the same commit. Write `flaky(history)`, which takes a dict from a test\'s name to its list of outcomes and returns, sorted, the names of the tests that both passed and failed: flaky, since the code did not change.',
      'Then write `blocking_failures(results, quarantined)`, which takes one run\'s results, a dict from name to `"pass"` or `"fail"`, and a set of quarantined names, and returns, sorted, the failures that should block a merge.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "flaky.py",
      starterCode: "def flaky(history):\n    return []\n",
      tests: `HISTORY = {
    "test_load": ["pass"] * 20,
    "test_shuffle": ["pass"] * 19 + ["fail"],
    "test_save": ["fail"] * 3,
    "test_timeout": ["pass", "fail", "pass", "fail"],
}


def test_flaky():
    expect_equal(flaky(HISTORY), ["test_shuffle", "test_timeout"])
    expect_equal(flaky({}), [])


def test_blocking_failures():
    results = {"test_load": "pass", "test_shuffle": "fail", "test_save": "fail", "test_auth": "fail"}
    expect_equal(blocking_failures(results, {"test_shuffle"}), ["test_auth", "test_save"])
    expect_equal(blocking_failures({"test_shuffle": "fail"}, {"test_shuffle"}), [])
`,
    },
    solution: `def flaky(history):
    return sorted(name for name, outcomes in history.items() if "pass" in outcomes and "fail" in outcomes)


def blocking_failures(results, quarantined):
    return sorted(name for name, outcome in results.items() if outcome == "fail" and name not in quarantined)
`,
    hints: [
      "A test that always fails is broken, not flaky.",
      "A generator expression inside sorted gives the names in order.",
    ],
  }),
];
