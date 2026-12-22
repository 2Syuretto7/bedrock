import "server-only";
import { amount, lines, session, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const MATRIX = { concept: "ops.ci-matrices", slot: "mx-product" };
const CACHE = { concept: "ops.ci-caching", slot: "cc-key" };
const SPEED = { concept: "ops.ci-speed", slot: "sp-shards" };

/** A workflow with one job, whose strategy is given, and what GitHub makes of it (tests/unit/support/ops.py). */
const matrix = (strategy: string[], ops: string) => ({
  code: lines([
    "on: pull_request",
    "jobs:",
    "  test:",
    "    strategy:",
    ...strategy.map((l) => `      ${l}`),
    "    steps: [{ run: pytest -q }]",
  ]),
  lang: "yaml" as const,
  run: { ops },
});

const COUNT = "len(jobs(shown))";

/** The caches saved so far, one on a line, the oldest first, and which one a run gets. */
const caches = (saved: string[], key: string, restore: string[], branch: string) => ({
  code: lines(saved),
  lang: "text" as const,
  run: {
    ops: `restored([tuple(l.split("  on ")) for l in shown.splitlines()], ${JSON.stringify(key)}, ${JSON.stringify(restore)}, ${JSON.stringify(branch)})[0] or "nothing"`,
  },
});

/** The questions written for Fast CI, each served as written. */
export const questions = [
  // Matrices.
  amount({ ...MATRIX, id: "mx-excluded", seconds: 45 }, "How many times does this job run?", 5, [6, 4, 3], {
    ...matrix(
      [
        "matrix:",
        '  python: ["3.12", "3.13", "3.14"]',
        "  os: [linux, mac]",
        "  exclude:",
        '    - { python: "3.12", os: mac }',
      ],
      COUNT,
    ),
    explanation: "Three versions on two systems are 6 combinations, and one of them is taken out.",
    hints: ["How many pairs of a version and a system are there?", "How many of them does the exclude line match?"],
  }),
  amount({ ...MATRIX, id: "mx-included", seconds: 60 }, "How many times does this job run?", 5, [6, 4, 7], {
    ...matrix(
      [
        "matrix:",
        '  python: ["3.13", "3.14"]',
        "  os: [linux, mac]",
        "  include:",
        '    - { python: "3.14", os: mac, slow: "yes" }',
        '    - { python: "3.15", os: linux }',
      ],
      COUNT,
    ),
    explanation:
      "The lists give 4. The first entry of include fits one of them and only gives it a value more. The second fits none, since no combination has 3.15, so it is a fifth.",
    hints: ["How many combinations do the two lists make?", "Which entry of include fits one that is there already?"],
  }),
  term(
    { ...MATRIX, id: "mx-fail-fast", seconds: 40 },
    "A matrix has eight runs and says nothing of `fail-fast`. One of them fails after two minutes. What becomes of those that are still running?",
    "they are cancelled",
    ["they run to the end", "they are run again", "they fail as well"],
    {
      accept: ["cancelled", "canceled", "they are canceled", "they are stopped", "stopped"],
      explanation:
        "fail-fast is on unless you turn it off, and it cancels the rest. Set it to false when you want to know whether the failure is in one version or in all.",
      hints: ["What is fail-fast when nobody sets it?", "It saves machines."],
    },
  ),
  term(
    { ...MATRIX, id: "mx-check-name", seconds: 45 },
    "What is the check of the last of these runs called?",
    "test (3.14, mac)",
    ["test-3.14-mac", "test", "3.14 / mac"],
    {
      ...matrix(["matrix:", '  python: ["3.13", "3.14"]', "  os: [linux, mac]"], "jobs(shown)[-1]"),
      accept: ["test(3.14, mac)", "test (3.14,mac)"],
      explanation:
        "Each run is a check of its own, named after the job with its values in brackets. A rule that asks for a check called test would wait for ever, and one that asks for each by name must be changed with every new version.",
      hints: ["Each run reports by itself.", "The values stand in brackets after the job's name."],
    },
  ),
  typedNumber({ ...MATRIX, id: "mx-both", seconds: 110, difficulty: 0.75 }, "How many times does this job run?", 8, {
    ...matrix(
      [
        "matrix:",
        '  python: ["3.12", "3.13", "3.14"]',
        "  os: [linux, mac, windows]",
        "  exclude:",
        '    - { python: "3.12" }',
        "  include:",
        "    - { os: linux, gpu: false }",
        '    - { python: "3.15", os: linux }',
        '    - { python: "3.15", os: mac }',
      ],
      COUNT,
    ),
    explanation:
      "Of the 9 combinations the exclude line matches three, all those with 3.12, which leaves 6. The first include line fits the two on linux and adds a value to them. The other two fit nothing and are combinations of their own: 6 + 2 = 8.",
    hints: [
      "An exclude line that names only a version takes out that version on every system.",
      "Does the first line of include contradict any combination on linux?",
      "Which lines of include name a version that is not in the list?",
    ],
  }),
  typedNumber(
    { ...MATRIX, id: "mx-machine-minutes", seconds: 90 },
    "A matrix has 3 systems, 4 versions of Python and 2 databases, and each run takes 7 minutes. Someone adds a fifth version. How many more minutes of machine time does every push now cost?",
    42,
    {
      explanation:
        "The new version is run on each of the 3 systems with each of the 2 databases: 6 more runs of 7 minutes, 42.",
      hints: ["With how many pairs of a system and a database is the new version run?", "How long is each run?"],
      check: "(3 * 5 * 2 - 3 * 4 * 2) * 7",
    },
  ),
  typedNumber(
    { ...MATRIX, id: "mx-in-turns", seconds: 100 },
    "Each run takes 6 minutes. How many minutes does the whole matrix take?",
    18,
    {
      ...matrix(
        ["max-parallel: 4", "matrix:", '  python: ["3.12", "3.13", "3.14"]', "  shard: [1, 2, 3, 4]"],
        'max(finish(shown, {"test": 6}, 4).values())',
      ),
      explanation: "3 × 4 = 12 runs, and at most four at a time, so three rounds of 6 minutes.",
      hints: ["How many runs are there?", "How many of them may run side by side?"],
    },
  ),
  typedWord(
    { ...MATRIX, id: "mx-which-value", seconds: 110, difficulty: 0.75 },
    "What is `matrix.level` in the run with 3.14 on mac?",
    "deep",
    {
      ...matrix(
        [
          "matrix:",
          '  python: ["3.13", "3.14"]',
          "  os: [linux, mac]",
          "  include:",
          "    - { level: quick }",
          '    - { python: "3.14", level: deep }',
          '    - { python: "3.13", os: mac, level: full }',
        ],
        'next(c["level"] for c in expand(read(shown)["jobs"]["test"]["strategy"]["matrix"]) if c["python"] == "3.14" and c["os"] == "mac")',
      ),
      explanation:
        "The first line contradicts nothing, so it gives quick to all four. The second fits both runs with 3.14 and puts deep in its place, since level is not one of the lists. The third is for 3.13 alone.",
      hints: [
        "Go through the include lines in order, and ask of each whether it fits this run.",
        "A later line may replace a value that an earlier one added.",
      ],
    },
  ),
  writes(
    { ...MATRIX, id: "mx-write", difficulty: 1 },
    'Write `expand(matrix)`, which returns the list of combinations, each a dict. `matrix` is a dict of lists, and may also have `"exclude"` and `"include"`, lists of dicts. First make every combination of the lists, in order, the last list changing fastest. Then leave out those that agree with an exclude entry in everything it names. Then take the include entries in turn: an entry is added to every one of those combinations whose values from the lists it does not contradict, and if there is none it becomes a combination of its own at the end, which later entries leave alone. A matrix with only `"include"` has just those. Do not change `matrix`.',
    {
      fileName: "matrix.py",
      starterCode: `import itertools


def expand(matrix):
    """Every combination that a job with this matrix runs for."""
    names = list(matrix)
    return [dict(zip(names, values)) for values in itertools.product(*matrix.values())]
`,
      tests: `def test_every_combination():
    expect_equal(
        expand({"py": [13, 14], "os": ["linux", "mac"]}),
        [{"py": 13, "os": "linux"}, {"py": 13, "os": "mac"}, {"py": 14, "os": "linux"}, {"py": 14, "os": "mac"}],
    )


def test_exclude():
    matrix = {"py": [12, 13], "os": ["linux", "mac"], "exclude": [{"py": 12, "os": "mac"}]}
    expect_equal(len(expand(matrix)), 3)
    matrix["exclude"] = [{"py": 12}]
    expect_equal(expand(matrix), [{"py": 13, "os": "linux"}, {"py": 13, "os": "mac"}])


def test_include_adds_a_value():
    matrix = {"py": [13, 14], "include": [{"py": 14, "slow": True}]}
    expect_equal(expand(matrix), [{"py": 13}, {"py": 14, "slow": True}])


def test_include_makes_a_combination():
    matrix = {"py": [13, 14], "include": [{"py": 15}]}
    expect_equal(expand(matrix), [{"py": 13}, {"py": 14}, {"py": 15}])


def test_an_entry_that_fits_all():
    matrix = {"py": [13, 14], "include": [{"level": "quick"}, {"py": 14, "level": "deep"}]}
    expect_equal(expand(matrix), [{"py": 13, "level": "quick"}, {"py": 14, "level": "deep"}])


def test_the_example_in_the_documentation():
    matrix = {
        "fruit": ["apple", "pear"],
        "animal": ["cat", "dog"],
        "include": [
            {"color": "green"},
            {"color": "pink", "animal": "cat"},
            {"fruit": "apple", "shape": "circle"},
            {"fruit": "banana"},
            {"fruit": "banana", "animal": "cat"},
        ],
    }
    expect_equal(
        expand(matrix),
        [
            {"fruit": "apple", "animal": "cat", "color": "pink", "shape": "circle"},
            {"fruit": "apple", "animal": "dog", "color": "green", "shape": "circle"},
            {"fruit": "pear", "animal": "cat", "color": "pink"},
            {"fruit": "pear", "animal": "dog", "color": "green"},
            {"fruit": "banana"},
            {"fruit": "banana", "animal": "cat"},
        ],
    )


def test_an_excluded_one_can_come_back():
    matrix = {"py": [13, 14], "exclude": [{"py": 13}], "include": [{"py": 13, "old": True}]}
    expect_equal(expand(matrix), [{"py": 14}, {"py": 13, "old": True}])


def test_only_include():
    expect_equal(expand({"include": [{"a": 1}, {"b": 2}]}), [{"a": 1}, {"b": 2}])


def test_matrix_is_left_alone():
    matrix = {"py": [14], "include": [{"slow": True}, {"py": 15}]}
    expand(matrix)[-1]["changed"] = True
    expect_equal(matrix, {"py": [14], "include": [{"slow": True}, {"py": 15}]})
`,
      solution: `import itertools


def expand(matrix):
    """Every combination that a job with this matrix runs for."""
    lists = {k: v for k, v in matrix.items() if k not in ("include", "exclude")}
    made = [dict(zip(lists, values)) for values in itertools.product(*lists.values())] if lists else []
    for entry in matrix.get("exclude", []):
        made = [c for c in made if any(c.get(k) != v for k, v in entry.items())]
    alone = []
    for entry in matrix.get("include", []):
        fits = [c for c in made if all(c[k] == v for k, v in entry.items() if k in lists)]
        for combination in fits:
            combination.update(entry)
        if not fits:
            alone.append(dict(entry))
    return made + alone
`,
      hints: [
        "Take include and exclude out of the dict before you multiply.",
        "An include entry is compared only with the values that came from the lists, never with one that another entry added.",
        "Keep the combinations that stand alone in a list of their own, or later entries will be added to them.",
      ],
    },
  ),

  // Caches.
  term(
    { ...CACHE, id: "cc-exact", seconds: 40 },
    "A job asks for the cache `uv-linux-3.14-a1f` and gets exactly that. The install changes nothing in the folder. What is saved when the job is done?",
    "nothing",
    ["the folder, under the same key", "the folder, under a new key", "only the lockfile"],
    {
      accept: ["nothing is saved", "nothing at all", "none"],
      explanation:
        "A saved cache never changes. On an exact hit the key is taken, and what is under it is what the job wanted, so there is nothing to do.",
      hints: ["Can what is saved under a key be replaced?", "Is there anything new to keep?"],
    },
  ),
  term(
    { ...CACHE, id: "cc-stale-python", seconds: 50 },
    "The cache holds installed packages, and its key is `packages-` and the hash of the lockfile. The job moves from Python 3.13 to 3.14, and the lockfile stays as it was. What does the first run on 3.14 get?",
    "packages for 3.13",
    ["nothing", "packages for 3.14", "an error from the cache"],
    {
      accept: [
        "3.13 packages",
        "the packages for 3.13",
        "the old packages",
        "packages built for 3.13",
        "the 3.13 packages",
      ],
      explanation:
        "The key is the same as yesterday, so it is an exact hit on a folder that was filled by 3.13. Whatever decides the files belongs in the key, and the version of Python does.",
      hints: ["Has the key changed?", "Who filled the folder that is saved under it?"],
    },
  ),
  term(
    { ...CACHE, id: "cc-which", seconds: 60 },
    "A run on the branch `plots` wants the key `uv-3.14-d90`, with the restore key `uv-3.14-`. These caches are saved, the oldest first. Which one does it get?",
    "uv-3.14-b52",
    ["uv-3.14-a1f", "uv-3.14-c07", "nothing"],
    {
      ...caches(
        ["uv-3.14-a1f  on main", "uv-3.14-b52  on main", "uv-3.14-c07  on faster"],
        "uv-3.14-d90",
        ["uv-3.14-"],
        "plots",
      ),
      explanation:
        "Nothing is saved on plots, and nothing has the key itself. On main two begin with the restore key, and the newer is b52. The newest of all is on another branch, which this run cannot see.",
      hints: ["Which branches does a run look on?", "Among those that begin with the restore key, which is taken?"],
    },
  ),
  session(
    { ...CACHE, id: "cc-hash-key", seconds: 70 },
    [
      "echo 'numpy==2.5.5' > uv.lock",
      "echo 'x = 1' > app.py",
      'key() { echo "deps-$(sha256sum uv.lock | cut -c1-12)"; }',
      "first=$(key)",
      "echo 'x = 2' > app.py",
      '[ "$(key)" = "$first" ] && echo hit || echo miss',
      "echo 'httpx==0.28.1' >> uv.lock",
      '[ "$(key)" = "$first" ] && echo hit || echo miss',
      "echo 'numpy==2.5.5' > uv.lock",
      '[ "$(key)" = "$first" ] && echo hit || echo miss',
    ],
    "hit\nmiss\nhit",
    ["miss\nmiss\nmiss", "hit\nmiss\nmiss", "miss\nmiss\nhit"],
    {
      explanation:
        "The key covers the lockfile alone, so a change to app.py does not matter. Another line in the lockfile gives another key. With the old text back the hash is the old one too, and so is the key.",
      hints: ["Which file goes into the key?", "Does a hash depend on when a file was written?"],
    },
  ),
  typedWord(
    { ...CACHE, id: "cc-restore-order", seconds: 110, difficulty: 0.75 },
    "A run on `trial` wants the key `npm-24-e55`, with the restore keys `npm-24-` and then `npm-`. These caches are saved, the oldest first. Which one does it get?",
    "npm-22-a1f",
    {
      ...caches(
        ["npm-24-a1f  on main", "npm-22-a1f  on trial", "npm-24-b52  on main", "npm-24-c07  on plots"],
        "npm-24-e55",
        ["npm-24-", "npm-"],
        "trial",
      ),
      explanation:
        "The run goes through its key and both restore keys on its own branch before it looks at main. On trial there is one cache, for Node 22, and it begins with npm-. The better one on main is never reached.",
      hints: [
        "On which branch does the search begin?",
        "Are all the restore keys tried there before the search goes to main?",
        "npm- is a very wide net.",
      ],
    },
  ),
  typedNumber(
    { ...CACHE, id: "cc-average", seconds: 100 },
    "Installing takes 5 minutes without a cache and half a minute with an exact hit. The lockfile changes in 1 run of 10, and there are no restore keys, so that such a run has a miss. How many seconds does installing take on average?",
    57,
    {
      explanation: "9 runs of 10 take 30 seconds and 1 takes 300: (9 × 30 + 300) / 10 = 570 / 10 = 57.",
      hints: ["Turn both times into seconds.", "Add up ten runs, and divide by ten."],
      check: "(9 * 30 + 300) / 10",
    },
  ),
  typedWord(
    { ...CACHE, id: "cc-never-hits", seconds: 90 },
    "The key of a cache is `uv-3.14-`, then the hash of `uv.lock`, then `-` and the id of the commit. There are no restore keys. A run on a new commit changes only a comment in the code. Does it get an exact hit, something close, or nothing?",
    "nothing",
    {
      explanation:
        "Every commit has another id, so every run has a key that nobody has saved, and without restore keys nothing else will do. The commit does not decide which packages are wanted, so it does not belong in the key.",
      hints: [
        "Has any run before this one had the same key?",
        "What would let it take a cache whose key only begins alike?",
      ],
    },
  ),
  typedNumber(
    { ...CACHE, id: "cc-room", seconds: 90 },
    "A repository may keep 10 GB of caches, and the ones that have gone longest without use are deleted first. Each change of the lockfile saves a cache of 1.4 GB. How many of them can there be at a time?",
    7,
    {
      explanation:
        "7 × 1.4 = 9.8 GB, and an eighth would make 11.2 GB. A commit id in the key would fill the space within an hour and push out the caches that others use.",
      hints: ["How often does 1.4 go into 10?", "There is no such thing as half a cache."],
      check: "int(10 / 1.4)",
    },
  ),
  writes(
    { ...CACHE, id: "cc-write", difficulty: 1 },
    'Write `restore(saved, key, prefixes, branch)`. `saved` is a list of pairs, a key and the branch it was saved on, the oldest first. Look on `branch` first and then on `"main"`. On each of them look for exactly `key`; then for the newest that begins with `key`; then for the newest that begins with each of `prefixes` in turn. Return a pair: the key that was found, or `None`, and whether it is exactly `key`.',
    {
      fileName: "restore.py",
      starterCode: `def restore(saved, key, prefixes, branch):
    """Which cache a run gets, and whether it is an exact hit."""
    keys = [k for k, _ in saved]
    if key in keys:
        return key, True
    for prefix in prefixes:
        for k in keys:
            if k.startswith(prefix):
                return k, False
    return None, False
`,
      tests: `saved = [
    ("uv-3.13-a", "main"),
    ("uv-3.14-a", "main"),
    ("uv-3.14-c", "faster"),
    ("uv-3.14-b", "main"),
    ("npm-a", "plots"),
]


def test_exact():
    expect_equal(restore(saved, "uv-3.14-a", ["uv-"], "main"), ("uv-3.14-a", True))


def test_exact_on_main_from_another_branch():
    expect_equal(restore(saved, "uv-3.14-a", [], "faster"), ("uv-3.14-a", True))


def test_the_newest_that_begins_so():
    expect_equal(restore(saved, "uv-3.14-z", ["uv-3.14-"], "main"), ("uv-3.14-b", False))


def test_the_prefixes_in_turn():
    expect_equal(restore(saved, "uv-3.13-z", ["uv-3.13-", "uv-"], "main"), ("uv-3.13-a", False))
    expect_equal(restore(saved, "uv-3.15-z", ["uv-3.15-", "uv-"], "main"), ("uv-3.14-b", False))


def test_its_own_branch_comes_first():
    expect_equal(restore(saved, "uv-3.14-z", ["uv-3.14-"], "faster"), ("uv-3.14-c", False))
    expect_equal(restore(saved, "uv-3.13-z", ["uv-3.13-", "uv-"], "faster"), ("uv-3.14-c", False))


def test_another_branch_is_out_of_sight():
    expect_equal(restore(saved, "uv-3.14-c", [], "plots"), (None, False))
    expect_equal(restore(saved, "npm-a", ["npm-"], "faster"), (None, False))


def test_the_key_itself_is_a_prefix():
    more = [*saved, ("uv-3.14-a-old", "main")]
    expect_equal(restore(more, "uv-3.14", [], "main"), ("uv-3.14-a-old", False))


def test_nothing_saved():
    expect_equal(restore([], "a", ["a"], "main"), (None, False))
    expect_equal(restore(saved, "pip-a", ["pip-"], "main"), (None, False))
`,
      solution: `def restore(saved, key, prefixes, branch):
    """Which cache a run gets, and whether it is an exact hit."""
    for place in [branch, "main"]:
        keys = [k for k, b in reversed(saved) if b == place]
        if key in keys:
            return key, True
        for prefix in [key, *prefixes]:
            for k in keys:
                if k.startswith(prefix):
                    return k, False
    return None, False
`,
      hints: [
        "The outer loop is over the two branches, since everything is tried on one before the other.",
        "Turn the list round, and the first that fits is the newest.",
        "The key is the first of the prefixes.",
      ],
    },
  ),

  // Speed.
  amount(
    { ...SPEED, id: "sp-four-shards", seconds: 45 },
    "Setting up a machine takes 2 minutes and the tests take 24. You split the tests evenly over four machines. After how many minutes are the checks done?",
    8,
    [6, 6.5, 14],
    {
      explanation:
        "Each machine sets itself up, 2 minutes, and runs a quarter of the tests, 6. All four do that at the same time.",
      hints: ["How long are the tests on each machine?", "Does every machine have to be set up?"],
      check: "2 + 24 / 4",
    },
  ),
  amount(
    { ...SPEED, id: "sp-paid", seconds: 45 },
    "Setting up a machine takes 2 minutes and the tests take 24. You split the tests evenly over four machines. For how many minutes of machine time do you pay?",
    32,
    [26, 8, 104],
    {
      explanation:
        "The tests still take 24 minutes in all, and there are four setups in place of one: 24 + 4 × 2 = 32.",
      hints: ["Does splitting make the tests themselves shorter?", "How many setups are there now?"],
      check: "24 + 4 * 2",
    },
  ),
  term(
    { ...SPEED, id: "sp-which-job", seconds: 45 },
    "Lint takes 1 minute, unit tests 5, and browser tests 16, all side by side. Which of the three do you have to make faster for the wait to become shorter?",
    "browser tests",
    ["lint", "unit tests", "any of them"],
    {
      accept: ["the browser tests", "browser"],
      explanation:
        "The wait is the longest path, and the other two are over long before it. Only when the browser tests are below 5 minutes would the unit tests matter.",
      hints: ["When are all three done?", "What if lint took no time at all?"],
    },
  ),
  term(
    { ...SPEED, id: "sp-replaced", seconds: 40 },
    "You push a commit, see a slip, and push another a minute later. The checks of the first have 9 minutes to go. What should CI do with them?",
    "cancel them",
    ["let them finish", "run them again", "make the second wait"],
    {
      accept: ["cancel", "stop them", "cancel it", "stop"],
      explanation:
        "Rules look at the newest commit, so nobody will read the first result. Cancelling frees machines for runs that someone waits for.",
      hints: ["Which commit's checks does a rule ask for?", "Who needs the old result?"],
    },
  ),
  typedNumber(
    { ...SPEED, id: "sp-by-time", seconds: 120, difficulty: 0.75 },
    "Six test files take 9, 7, 5, 4, 3 and 2 minutes. You go through them in this order and give each to whichever of two machines has least so far, the first one if they are level. How many minutes of tests has the busier machine?",
    15,
    {
      explanation:
        "9 goes to the first, 7 and 5 to the second, which then has 12. 4 makes the first 13, 3 makes the second 15, and 2 makes the first 15. Both have 15, which is half of 30, so no split is better.",
      hints: ["After 9 and 7, which has less?", "Keep both totals as you go."],
    },
  ),
  typedNumber(
    { ...SPEED, id: "sp-floor", seconds: 100 },
    "Setting up a machine takes 3 minutes. The tests take 60 minutes in all, and the longest single test file takes 11. A file cannot be split. With as many machines as you like, how many minutes must you still wait?",
    14,
    {
      explanation:
        "Some machine has the longest file, and has to be set up first: 3 + 11 = 14. To go below that, cut the file in two or shorten the setup.",
      hints: ["What does the machine with the longest file do?", "Does it have to be set up too?"],
      check: "3 + 11",
    },
  ),
  typedNumber(
    { ...SPEED, id: "sp-machines-needed", seconds: 110 },
    "Setting up a machine takes 2 minutes and the tests take 45, in files small enough to split evenly. What is the smallest number of machines with which the checks are done within 8 minutes?",
    8,
    {
      explanation:
        "Each machine has 8 − 2 = 6 minutes for tests, and 45 / 6 is 7.5. Seven machines are too few, so it takes 8.",
      hints: ["How many of the 8 minutes are left for tests?", "How often does that go into 45?"],
      check: "-(-45 // (8 - 2))",
    },
  ),
  writes(
    { ...SPEED, id: "sp-write-shards", difficulty: 0.75 },
    "Write `split(times, count)`. `times` is a dict from each test file to how many seconds it took last time, or `None` for a file that is new. Count a new file as the average of the known ones, or as 1 if none is known. Go through the files from the slowest to the fastest, those that are level in alphabetical order, and give each to the shard with the least so far, the first of them if several are level. Return a list of `count` lists of file names, in the order in which they were given. A shard may be empty.",
    {
      fileName: "split.py",
      starterCode: `def split(times, count):
    """Share the test files out between shards, by how long they take."""
    shards = [[] for _ in range(count)]
    for i, file in enumerate(times):
        shards[i % count].append(file)
    return shards
`,
      tests: `def test_the_slowest_first():
    times = {"a": 1, "b": 9, "c": 5, "d": 4}
    expect_equal(split(times, 2), [["b", "a"], ["c", "d"]])


def test_level_files_go_by_name():
    expect_equal(split({"d": 2, "b": 2, "c": 2, "a": 2}, 2), [["a", "c"], ["b", "d"]])


def test_better_than_by_number():
    times = {f"t{i}": s for i, s in enumerate([90, 1, 80, 1, 70, 1, 60, 1])}
    shards = split(times, 2)
    expect_equal(max(sum(times[f] for f in s) for s in shards), 152)


def test_new_files_count_as_the_average():
    times = {"a": 10, "b": 2, "new": None}
    expect_equal(split(times, 2), [["a"], ["new", "b"]])


def test_nothing_known():
    expect_equal(split({"b": None, "a": None, "c": None}, 2), [["a", "c"], ["b"]])


def test_a_time_of_zero_is_known():
    expect_equal(split({"a": 0, "b": 4, "new": None}, 3), [["b"], ["new"], ["a"]])


def test_more_shards_than_files():
    expect_equal(split({"a": 3}, 3), [["a"], [], []])


def test_every_file_is_there_once():
    times = {f"t{i:02}": (i * 37) % 11 for i in range(40)}
    shards = split(times, 7)
    expect_equal(len(shards), 7)
    expect_equal(sorted(f for s in shards for f in s), sorted(times))


def test_times_is_left_alone():
    times = {"a": 1, "new": None}
    split(times, 2)
    expect_equal(times, {"a": 1, "new": None})
`,
      solution: `def split(times, count):
    """Share the test files out between shards, by how long they take."""
    known = [t for t in times.values() if t is not None]
    average = sum(known) / len(known) if known else 1
    seconds = {f: average if t is None else t for f, t in times.items()}
    shards = [[] for _ in range(count)]
    totals = [0] * count
    for file in sorted(seconds, key=lambda f: (-seconds[f], f)):
        least = totals.index(min(totals))
        shards[least].append(file)
        totals[least] += seconds[file]
    return shards
`,
      hints: [
        "Work out a time for every file before you give any away.",
        "A file that took 0 seconds is known. Compare with None.",
        "Sort by two things at once: the time, turned round, and the name.",
      ],
    },
  ),
  writes(
    { ...SPEED, id: "sp-write-affected", difficulty: 1 },
    "Write `tests_to_run(imports, changed)`. `imports` is a dict from each Python file to the list of files it imports. A test is a file whose name, after the last `/`, begins with `test_`. Return the sorted list of the tests that a change to the files in `changed` can affect: those that were changed themselves, and those that import a changed file, or import one that does, and so on. If something changed that is not in `imports`, such as `pyproject.toml`, nobody knows what it affects, so return every test.",
    {
      fileName: "affected.py",
      starterCode: `def tests_to_run(imports, changed):
    """The tests that a change can affect."""
    return sorted(
        file
        for file, uses in imports.items()
        if file.startswith("test_") and any(c in uses for c in changed)
    )
`,
      tests: `imports = {
    "lab/data.py": [],
    "lab/model.py": ["lab/data.py"],
    "lab/plot.py": [],
    "lab/train.py": ["lab/model.py", "lab/plot.py"],
    "tests/test_data.py": ["lab/data.py"],
    "tests/test_model.py": ["lab/model.py"],
    "tests/test_plot.py": ["lab/plot.py"],
    "tests/test_train.py": ["lab/train.py"],
    "tests/latest_run.py": ["lab/data.py"],
}


def test_what_imports_it():
    expect_equal(tests_to_run(imports, ["lab/plot.py"]), ["tests/test_plot.py", "tests/test_train.py"])


def test_all_the_way_up():
    expect_equal(
        tests_to_run(imports, ["lab/data.py"]),
        ["tests/test_data.py", "tests/test_model.py", "tests/test_train.py"],
    )


def test_a_changed_test():
    expect_equal(tests_to_run(imports, ["tests/test_plot.py"]), ["tests/test_plot.py"])


def test_several_changes():
    expect_equal(
        tests_to_run(imports, ["lab/train.py", "tests/test_data.py"]),
        ["tests/test_data.py", "tests/test_train.py"],
    )


def test_no_changes():
    expect_equal(tests_to_run(imports, []), [])


def test_something_unknown():
    everything = ["tests/test_data.py", "tests/test_model.py", "tests/test_plot.py", "tests/test_train.py"]
    expect_equal(tests_to_run(imports, ["pyproject.toml"]), everything)
    expect_equal(tests_to_run(imports, ["lab/plot.py", "uv.lock"]), everything)


def test_imports_in_a_circle():
    circle = {"a.py": ["b.py"], "b.py": ["a.py"], "test_a.py": ["a.py"]}
    expect_equal(tests_to_run(circle, ["b.py"]), ["test_a.py"])


def test_a_test_that_others_import():
    helpers = {"test_base.py": [], "test_all.py": ["test_base.py"]}
    expect_equal(tests_to_run(helpers, ["test_base.py"]), ["test_all.py", "test_base.py"])
`,
      solution: `def tests_to_run(imports, changed):
    """The tests that a change can affect."""
    tests = {file for file in imports if file.split("/")[-1].startswith("test_")}
    if any(file not in imports for file in changed):
        return sorted(tests)
    used_by = {file: [] for file in imports}
    for file, uses in imports.items():
        for used in uses:
            used_by[used].append(file)
    reached = set()
    waiting = list(changed)
    while waiting:
        file = waiting.pop()
        if file not in reached:
            reached.add(file)
            waiting.extend(used_by[file])
    return sorted(reached & tests)
`,
      hints: [
        "imports says what each file uses. You need it the other way round: who uses each file.",
        "It is a search in a graph from the changed files. Keep what you have seen, since imports may go in a circle.",
        "Deal with files nobody knows first.",
      ],
    },
  ),
];
