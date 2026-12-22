import "server-only";
import { amount, empty, saving, session, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const REFLOG = { concept: "ops.git-recovery", slot: "rc-reflog" };
const LIMITS = { concept: "ops.git-recovery", slot: "rc-limits" };
const HALVE = { concept: "ops.bisect", slot: "bi-halve" };
const RUN = { concept: "ops.bisect", slot: "bi-run" };
const SEARCH = { concept: "ops.history-search", slot: "hs-search" };
const BLAME = { concept: "ops.history-search", slot: "hs-blame" };

/** The questions written for Finding and recovering commits, each served as written. */
export const questions = [
  // The reflog.
  session(
    { ...REFLOG, id: "rc-undo-reset", seconds: 45 },
    [
      "git init -q",
      empty("Load data"),
      empty("Train"),
      empty("Add eval"),
      "git reset -q --hard HEAD~2",
      "git reset -q --hard 'HEAD@{1}'",
      "git log --format=%s",
    ],
    "Add eval\nTrain\nLoad data",
    ["Load data", "Train\nLoad data", "Load data\nTrain\nAdd eval"],
    {
      explanation:
        "One move before the first reset HEAD was on Add eval. The second reset goes back there, and the commits below it come with it as its parents.",
      hints: ["Where was HEAD just before the first reset?", "Which commits does that one reach?"],
    },
  ),
  session(
    { ...REFLOG, id: "rc-deleted-branch", seconds: 60 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      empty("Load data"),
      empty("Train"),
      "git switch -q main",
      "git branch -q -D feature",
      "git branch rescue 'HEAD@{1}'",
      "git log --format=%s rescue",
    ],
    "Train\nLoad data\nStart",
    ["Start", "Load data\nStart", "Train"],
    {
      explanation:
        "The last move of HEAD was the switch to main, so one move ago it was on Train. Deleting the branch moved nothing. The new branch is on Train, and reaches all it was built on.",
      hints: ["What was the last thing to move HEAD?", "Does deleting a branch move HEAD?"],
    },
  ),
  term(
    { ...REFLOG, id: "rc-which-command", seconds: 30 },
    "You are on `main`. A commit from yesterday, on no branch now, fixes a bug you have just met. You want that one change on `main`, and none of the commits around it. Which command makes a copy of it here?",
    "git cherry-pick",
    ["git branch", "git reset --hard", "git revert"],
    {
      accept: ["cherry-pick", "git cherry pick", "cherry pick"],
      explanation:
        "cherry-pick makes the same change again as a new commit on the branch you are on. A branch would name the old commit where it is, and a reset would move main off everything it has.",
      hints: ["You want a copy of one commit.", "It is one step of a rebase, by itself."],
    },
  ),
  term(
    { ...LIMITS, id: "rc-whose", seconds: 35 },
    "A colleague made two commits on their laptop, never pushed them, and then reset them away. On which machine is there a reflog that names the two?",
    "the laptop",
    ["the Git server", "yours, after a fetch", "any clone of the repository"],
    {
      accept: ["laptop", "their laptop", "the colleague's laptop", "colleague's laptop", "their own", "theirs"],
      explanation:
        "A reflog records what one clone's HEAD and branches have been on. It is never pushed or fetched, and the server never saw these two commits.",
      hints: ["Is a reflog sent anywhere by a push?", "Where has HEAD been on those commits?"],
    },
  ),
  typedSession(
    { ...LIMITS, id: "rc-never-committed", seconds: 90 },
    [
      "git init -q",
      ...saving("rate.txt", "1", "One"),
      ...saving("rate.txt", "2", "Two"),
      "echo 3 > rate.txt",
      "git reset -q --hard HEAD~1",
      "cat rate.txt",
      "git reset -q --hard 'HEAD@{1}'",
      "cat rate.txt",
    ],
    "1\n2",
    {
      explanation:
        "The first reset sets the file to what One has. The second goes back to Two, whose file says 2. The 3 was never committed, so no entry of the reflog leads to it, and it is gone.",
      hints: ["What does the commit at HEAD@{1} have in the file?", "Is there a commit that holds the 3?"],
    },
  ),
  typedSession(
    { ...REFLOG, id: "rc-undo-rebase", seconds: 110, difficulty: 0.75 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      empty("Load data"),
      empty("Train"),
      "git switch -q main",
      empty("Add CI"),
      "git switch -q feature",
      "git rebase -q main",
      "git rev-list --count feature",
      "git rev-list --count 'feature@{1}'",
      "git log -1 --format=%s 'feature@{2}'",
    ],
    "4\n3\nLoad data",
    {
      explanation:
        "After the rebase feature reaches Start, Add CI and the two copies: 4. To the branch the whole rebase is one move, so one move ago it was on the old Train, which reaches 3 commits. The move before that was the commit of Train, so two moves ago it was on Load data.",
      hints: [
        "feature@{1} is where the branch was one move ago, whatever HEAD did.",
        "The rebase moves the branch once, when it is done.",
        "Before the rebase, what last moved the branch?",
      ],
    },
  ),
  typedSession(
    { ...REFLOG, id: "rc-pick-one", seconds: 100 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c trial",
      ...saving("load.py", "1", "Load data"),
      ...saving("seed.py", "1", "Fix seed"),
      ...saving("plot.py", "1", "Add plots"),
      "git switch -q main",
      "git branch -q -D trial",
      "git cherry-pick 'HEAD@{2}' > /dev/null",
      "git log --format=%s",
      "ls",
    ],
    "Fix seed\nStart\nseed.py",
    {
      explanation:
        "HEAD's last move was the switch to main. One move ago it was on Add plots, and two moves ago on Fix seed. The cherry-pick makes that one change on main, so only its file is there.",
      hints: [
        "Count the moves of HEAD back from now: the switch, then each commit.",
        "What does a cherry-pick bring besides the one commit?",
      ],
    },
  ),
  typedNumber(
    { ...LIMITS, id: "rc-entries", seconds: 80 },
    "In a new repository you make 3 commits, run `git switch -c trial`, make 2 commits there, run `git switch main`, and run `git reset --hard HEAD~1`. How many lines does `git reflog` print?",
    8,
    {
      explanation:
        "Every move of HEAD adds a line: 3 commits, 1 switch, 2 commits, 1 switch and 1 reset. 3 + 1 + 2 + 1 + 1 = 8. Nothing is taken away by the reset.",
      hints: [
        "Which of the commands move HEAD, or put it on another branch?",
        "Does a reset remove entries, or add one?",
      ],
    },
  ),
  writes(
    { ...REFLOG, id: "rc-rescue", difficulty: 1 },
    "Write `to_rescue(parents, branches, reflog)`. `parents` is a dict from each commit's id to a list of its parents' ids, `branches` a dict from each branch to the id it is on, and `reflog` a list of the ids `HEAD` has been on, newest first, perhaps with repeats. Some commits in the reflog, or below one that is, are reached by no branch. Return the ids to put a branch on so that all of those are reached again, and no more ids than are needed, in the order of the reflog. In the first test `HEAD` was on `c`, whose parent is `b`, and the branch went back to `a`: `[\"c\"]` is enough, since `c` reaches `b`.",
    {
      fileName: "rescue.py",
      starterCode: `def to_rescue(parents, branches, reflog):
    """The fewest commits to put a branch on, so that no commit in the reflog is lost."""
    return [id for id in reflog if id not in branches.values()]
`,
      tests: `line = {"a": [], "b": ["a"], "c": ["b"], "d": ["c"]}
fork = {"a": [], "b": ["a"], "c": ["b"], "x": ["a"], "y": ["x"], "m": ["c", "y"]}


def test_a_reset():
    expect_equal(to_rescue(line, {"main": "a"}, ["a", "c", "b", "a"]), ["c"])


def test_nothing_is_lost():
    expect_equal(to_rescue(line, {"main": "d"}, ["d", "c", "b", "a"]), [])
    expect_equal(to_rescue(line, {"main": "d"}, []), [])


def test_two_lines_of_work():
    expect_equal(to_rescue(fork, {"main": "a"}, ["a", "y", "x", "a", "c", "b", "a"]), ["y", "c"])


def test_only_one_of_them_is_lost():
    expect_equal(to_rescue(fork, {"main": "c"}, ["c", "y", "x", "a"]), ["y"])


def test_a_lost_merge_brings_back_both():
    expect_equal(to_rescue(fork, {"main": "a"}, ["a", "y", "x", "c", "m", "c", "b", "a"]), ["m"])


def test_repeats():
    expect_equal(to_rescue(line, {"main": "a"}, ["a", "c", "a", "c", "b"]), ["c"])


def test_the_older_entry_reaches_the_newer():
    # HEAD went back from d to b by hand, and then to a.
    expect_equal(to_rescue(line, {"main": "a"}, ["a", "b", "d", "a"]), ["d"])


def test_every_branch_counts():
    expect_equal(to_rescue(fork, {"main": "a", "trial": "m"}, ["a", "m", "y", "c"]), [])
`,
      solution: `def reached_from(parents, starts):
    seen = set()
    waiting = list(starts)
    while waiting:
        id = waiting.pop()
        if id not in seen:
            seen.add(id)
            waiting.extend(parents[id])
    return seen


def to_rescue(parents, branches, reflog):
    """The fewest commits to put a branch on, so that no commit in the reflog is lost."""
    safe = reached_from(parents, branches.values())
    lost = [id for id in dict.fromkeys(reflog) if id not in safe]
    return [
        id
        for id in lost
        if not any(other != id and id in reached_from(parents, [other]) for other in lost)
    ]
`,
      hints: [
        "Write a function for what a set of commits reaches. You need it twice.",
        "First find the lost ones: in the reflog, and reached by no branch.",
        "Of those, leave out any that another lost one reaches.",
      ],
    },
  ),

  // Bisect.
  amount(
    { ...HALVE, id: "bi-thousand", seconds: 40 },
    "The last good commit is 1,000 commits before the bad one you are on. About how many commits does `git bisect` have you test?",
    10,
    [500, 32, 100],
    {
      explanation:
        "Each test halves what is left, and 2 to the power of 10 is 1,024. So ten tests are enough, or one fewer.",
      hints: ["What does one test do to the number still in question?", "Which power of two is nearest to 1,000?"],
    },
  ),
  amount(
    { ...RUN, id: "bi-cannot-build", seconds: 35 },
    "You run `git bisect run ./check.sh`. At some of the commits the project does not compile, for a reason that has nothing to do with the bug. With which exit status should the script end there?",
    125,
    [1, 0, 127],
    {
      explanation:
        "125 says that this commit cannot be tested, and bisect tries another near it. 0 would call it good, and 1 or 127 would call it bad, and either might send the search the wrong way.",
      hints: ["Is such a commit good, bad, or neither?", "One status is kept for “skip this one”."],
    },
  ),
  term(
    { ...HALVE, id: "bi-start-order", seconds: 35 },
    "You type `git bisect start v2.0 v1.4`. Which of the two have you just told Git is good?",
    "v1.4",
    ["v2.0", "both", "neither"],
    {
      explanation: "The bad commit comes first, and then the good one, which is the older of the two.",
      hints: ["The order is the bad one, then the good one.", "Which is likely to be the older?"],
    },
  ),
  session(
    { ...RUN, id: "bi-session", seconds: 60 },
    [
      "git init -q",
      ...saving("rate.txt", "3", "Start"),
      ...saving("rate.txt", "1", "Add model"),
      ...saving("rate.txt", "4", "Tidy config"),
      ...saving("rate.txt", "8", "Tune rate"),
      ...saving("rate.txt", "9", "Add plots"),
      "git bisect start HEAD HEAD~4 > /dev/null",
      "git bisect run sh -c 'test $(cat rate.txt) -lt 5' > /dev/null",
      "git log -1 --format=%s refs/bisect/bad",
    ],
    "Tune rate",
    ["Tidy config", "Add plots", "Add model"],
    {
      explanation:
        "The command succeeds while the rate is less than 5, so Start, Add model and Tidy config are good. Tune rate, with 8, is the first that fails.",
      hints: [
        "refs/bisect/bad is on the first bad commit when the search ends.",
        "At which commits does the command succeed?",
      ],
    },
  ),
  typedSession(
    { ...HALVE, id: "bi-path", seconds: 120, difficulty: 0.75 },
    [
      "git init -q",
      "for i in 0 1 2 3 4 5 6 7 8; do",
      "  echo $i > step.txt",
      "  git add step.txt",
      '  git commit -q -m "Commit $i"',
      "done",
      "git bisect start HEAD HEAD~8 > /dev/null",
      "git log -1 --format=%s",
      "git bisect good > /dev/null",
      "git log -1 --format=%s",
      "git bisect bad > /dev/null",
      "git log -1 --format=%s",
    ],
    "Commit 4\nCommit 6\nCommit 5",
    {
      explanation:
        "Commits 1 to 8 are in question. The middle is 4, which is good, so 5 to 8 are left. The middle of those is 6, which is bad, so 5 and 6 are left, and only 5 has not been tested.",
      hints: [
        "Commit 0 is known to be good and commit 8 to be bad.",
        "After “good” everything up to and with that commit is ruled out.",
        "After “bad” that commit may itself be the first bad one, but nothing after it can be.",
      ],
    },
  ),
  typedNumber(
    { ...RUN, id: "bi-flaky", seconds: 120, difficulty: 0.75 },
    "Commits 1 to 8 are in question, and commit 3 is the first bad one. Bisect tests commit 4 first. The test should fail, but it is flaky and passes this once. Every later test tells the truth. Which commit does bisect name as the first bad one?",
    5,
    {
      explanation:
        "With 4 said to be good, 5 to 8 are left. Commit 6 is bad, and so is 5, so the search ends at 5: the first commit after the one the test was wrong about.",
      hints: [
        "Which commits are left when 4 is called good?",
        "All of those are bad. Where does the search end if every test says bad?",
      ],
    },
  ),
  typedNumber(
    { ...HALVE, id: "bi-minutes", seconds: 100 },
    "The last good commit is 64 commits before the bad one. A test takes 12 minutes. How many minutes of testing does the whole bisect take?",
    72,
    {
      explanation: "64 commits are in question, and 64 is 2 to the power of 6, so 6 tests leave one. 6 × 12 = 72.",
      hints: ["How many commits could be the first bad one?", "How often can 64 be halved before one is left?"],
    },
  ),
  typedNumber(
    { ...RUN, id: "bi-skipped", seconds: 90 },
    "A bisect has got as far as this: commit 40 is good, commits 41, 42 and 43 do not compile and were skipped, and commit 44 is bad. How many commits may be the first bad one?",
    4,
    {
      explanation:
        "Any of the three that could not be tested may have brought the bug in, and so may 44 itself. Git lists all 4 and stops there. Commit 40 is good, so it is not one of them.",
      hints: ["Does a skipped commit count as good?", "Can the commit that is known to be bad be the first?"],
      check: "44 - 40",
    },
  ),
  writes(
    { ...RUN, id: "bi-write", difficulty: 1 },
    "Write `suspects(count, status)`. Commits 1 to `count` come after a commit known to be good, and the last of them is known to be bad. `status(n)` runs the test on commit `n` and gives its exit status, read as `git bisect run` reads it: 0 is good, 125 means it cannot be tested, any other up to 127 is bad, and for anything above that raise a `RuntimeError`. Return a list of the commits that may be the first bad one: a single commit, or more where the ones beside it cannot be tested. Never test a commit twice, nor the last one. With nothing to skip, 1,000 commits must take no more than 10 tests.",
    {
      fileName: "suspects.py",
      starterCode: `def suspects(count, status):
    """The commits that may be the first bad one, found by halving."""
    for n in range(1, count + 1):
        if status(n) != 0:
            return [n]
`,
      tests: `def history(first_bad, broken=(), code=1):
    """A test for a history, and a list of the commits it was run on."""
    asked = []

    def status(n):
        asked.append(n)
        if n in broken:
            return 125
        return code if n >= first_bad else 0

    return status, asked


def test_every_culprit_is_found():
    for count in (1, 2, 3, 7, 8, 20):
        for first_bad in range(1, count + 1):
            status, asked = history(first_bad)
            expect_equal(suspects(count, status), [first_bad])
            expect_equal(count in asked, False, "the last commit is known to be bad")
            expect_equal(len(asked), len(set(asked)))


def test_by_halving():
    for first_bad in (1, 333, 500, 999, 1000):
        status, asked = history(first_bad)
        expect_equal(suspects(1000, status), [first_bad])
        expect_equal(len(asked) <= 10, True, f"{len(asked)} tests for 1,000 commits")


def test_any_failure_is_bad():
    for code in (1, 2, 124, 126, 127):
        status, _ = history(5, code=code)
        expect_equal(suspects(8, status), [5])


def test_a_broken_commit_far_from_the_culprit():
    status, asked = history(2, broken={4})
    expect_equal(suspects(8, status), [2])
    expect_equal(len(asked), len(set(asked)))


def test_broken_commits_beside_the_culprit():
    status, _ = history(5, broken={3, 4})
    expect_equal(suspects(8, status), [3, 4, 5])


def test_the_culprit_is_broken():
    status, _ = history(4, broken={4})
    expect_equal(suspects(8, status), [4, 5])


def test_nothing_can_be_tested():
    status, asked = history(1, broken={1, 2, 3})
    expect_equal(suspects(4, status), [1, 2, 3, 4])
    expect_equal(sorted(asked), [1, 2, 3])


def test_a_crash_stops_it():
    with expect_raises(RuntimeError):
        suspects(8, lambda n: 139)
`,
      solution: `def suspects(count, status):
    """The commits that may be the first bad one, found by halving."""
    first, last = 1, count
    broken = set()
    while True:
        left = [n for n in range(first, last) if n not in broken]
        if not left:
            return list(range(first, last + 1))
        middle = left[(len(left) - 1) // 2]
        code = status(middle)
        if code == 125:
            broken.add(middle)
        elif code == 0:
            first = middle + 1
        elif code <= 127:
            last = middle
        else:
            raise RuntimeError(f"the test ended with status {code}")
`,
      hints: [
        "Keep the first and the last commit that may still be the culprit. The last one is always known to be bad.",
        "Choose the middle from the commits you may still test: not the last, and none you had to skip.",
        "When there is nothing left to test, everything from the first to the last is a suspect.",
      ],
    },
  ),

  // Searching the history.
  session(
    { ...SEARCH, id: "hs-pickaxe", seconds: 60 },
    [
      "git init -q",
      ...saving("train.py", '"rate = 1"', "Add training"),
      ...saving("train.py", '"rate = 4"', "Raise rate"),
      ...saving("train.py", '"rate = 4  # tuned"', "Explain rate"),
      ...saving("train.py", '"rate = 2"', "Lower rate"),
      "git log --format=%s -S 'rate = 4'",
    ],
    "Lower rate\nRaise rate",
    ["Raise rate", "Explain rate\nRaise rate", "Lower rate\nExplain rate\nRaise rate"],
    {
      explanation:
        "-S lists the commits that change how many times the text occurs. Raise rate brings it in, and Lower rate takes it out. Explain rate has it once before and once after.",
      hints: ["How often does rate = 4 occur after each commit?", "Which commits change that number?"],
    },
  ),
  term(
    { ...SEARCH, id: "hs-gone-function", seconds: 40 },
    "The function `warm_up` is in no file today, and you know it once was. Which command finds the commit that took it out?",
    "git log -S warm_up",
    ["git blame train.py", "git grep warm_up", "git log --grep warm_up"],
    {
      accept: ["git log -S", "git log -Swarm_up", "git log -S 'warm_up'"],
      explanation:
        "-S looks at every version there has been. blame and git grep see only lines that are there now, and --grep searches the commits' messages, which may not mention it.",
      hints: ["Which of them look at files as they were?", "A message need not name what was removed."],
    },
  ),
  term(
    { ...BLAME, id: "hs-formatter", seconds: 40 },
    "Someone set `clip = 1.0` in March, with a reason in the message. In June a formatter turned it into `clip=1.0` in a commit of its own. Whose commit does `git blame` give for the line?",
    "the formatter's",
    ["the one from March", "both", "the first commit of the file"],
    {
      accept: ["the formatter", "formatter", "the june commit", "june", "the one from june", "the june one"],
      explanation:
        "blame gives the last commit to change the line, and a change of spaces is a change. Ask again from before that commit, or with -w, and you reach the one from March.",
      hints: ["Does blame give the first commit to change a line, or the last?", "Did the formatter change the line?"],
    },
  ),
  term(
    { ...BLAME, id: "hs-as-it-was", seconds: 35 },
    "You want to read `train.py` as it was three commits ago, without changing any file. What do you put after `git show`?",
    "HEAD~3:train.py",
    ["train.py HEAD~3", "HEAD~3 train.py", "train.py~3"],
    {
      explanation: "A commit, a colon and a path name one file as that commit has it. git show then prints it.",
      hints: ["You must name a commit and a path together.", "A colon stands between them."],
    },
  ),
  typedSession(
    { ...SEARCH, id: "hs-s-and-g", seconds: 110, difficulty: 0.75 },
    [
      "git init -q",
      ...saving("train.py", '"seed(1)"', "Set seed"),
      ...saving("train.py", '"x = 1; seed(1)"', "Add x"),
      ...saving("train.py", '"x = 1"', "Drop seed"),
      "git log --format=%s -S 'seed(1)' | wc -l",
      "git log --format=%s -G 'seed' | wc -l",
    ],
    "2\n3",
    {
      explanation:
        "Set seed and Drop seed change how often seed(1) occurs, so -S lists 2. All three commits change a line that has seed in it, before or after, so -G lists 3.",
      hints: [
        "-S compares how many times the text occurs before and after.",
        "-G lists a commit if any line that it adds or takes away matches.",
      ],
    },
  ),
  typedSession(
    { ...BLAME, id: "hs-blame-line", seconds: 120, difficulty: 0.75 },
    [
      "git init -q",
      empty("Start"),
      "printf 'lr = 1\\nsteps = 10\\n' > run.cfg",
      "git add run.cfg",
      'git commit -q -m "Add config"',
      "printf 'lr = 1\\nsteps = 20\\n' > run.cfg",
      'git commit -q -a -m "Train longer"',
      "printf 'seed = 0\\nlr = 1\\nsteps = 20\\n' > run.cfg",
      'git commit -q -a -m "Fix the seed"',
      "for n in 1 2 3; do",
      "  git log -1 --format=%s $(git blame -s -L $n,$n run.cfg | cut -c1-7)",
      "done",
    ],
    "Fix the seed\nAdd config\nTrain longer",
    {
      explanation:
        "The loop asks who last changed each line of the file as it is now. The first line came last. lr = 1 has been there since Add config, and only moved down. steps = 20 is as Train longer left it.",
      hints: [
        "git blame -L 2,2 looks at line 2 of the file as it is now.",
        "Does a line change when another is put above it?",
        "For each line, which commit last wrote it?",
      ],
    },
  ),
  typedWord(
    { ...SEARCH, id: "hs-moved", seconds: 90 },
    "A commit cuts `def load(path)` out of `utils.py` and pastes the same line into `data.py`. Nothing else in the project has it. Does `git log -S 'def load(path)'` list this commit? Answer yes or no.",
    "yes",
    {
      explanation:
        "Git counts in each file. The text goes from once to never in utils.py, and from never to once in data.py. The total is the same, but either change is enough.",
      hints: ["Does Git count over the whole project, or in each file?", "What happens to the count in utils.py?"],
    },
  ),
  writes(
    { ...BLAME, id: "hs-write-blame", difficulty: 0.75 },
    'Write `blame(commits)`. Each commit is a pair of an id and a list of edits, oldest first, all to one file that begins empty. An edit is `("insert", n, text)`, which puts a line before line `n`, `("delete", n)` or `("replace", n, text)`. Lines are counted from 0, in the file as the edits before have left it. Return a list of pairs, the id of the commit that last changed each line and the line, for the file as it is in the end. A replacement that puts the same text back changes nothing.',
    {
      fileName: "blame.py",
      starterCode: `def blame(commits):
    """Who last changed each line of the file, as it is after the last commit."""
    lines = []
    last = commits[-1][0]
    for id, edits in commits:
        for edit in edits:
            if edit[0] == "insert":
                lines.insert(edit[1], edit[2])
    return [(last, line) for line in lines]
`,
      tests: `first = ("a1", [("insert", 0, "lr = 1"), ("insert", 1, "steps = 10")])


def test_one_commit():
    expect_equal(blame([first]), [("a1", "lr = 1"), ("a1", "steps = 10")])


def test_a_replacement():
    commits = [first, ("b2", [("replace", 1, "steps = 20")])]
    expect_equal(blame(commits), [("a1", "lr = 1"), ("b2", "steps = 20")])


def test_a_line_that_only_moves_keeps_its_commit():
    commits = [first, ("b2", [("insert", 0, "seed = 0")])]
    expect_equal(blame(commits), [("b2", "seed = 0"), ("a1", "lr = 1"), ("a1", "steps = 10")])


def test_a_deletion():
    commits = [first, ("b2", [("delete", 0)]), ("c3", [("replace", 0, "steps = 5")])]
    expect_equal(blame(commits), [("c3", "steps = 5")])


def test_edits_count_from_where_the_last_left_the_file():
    commits = [first, ("b2", [("insert", 0, "seed = 0"), ("replace", 1, "lr = 2"), ("delete", 2)])]
    expect_equal(blame(commits), [("b2", "seed = 0"), ("b2", "lr = 2")])


def test_the_same_text_again_is_no_change():
    commits = [first, ("b2", [("replace", 0, "lr = 1")])]
    expect_equal(blame(commits), [("a1", "lr = 1"), ("a1", "steps = 10")])


def test_changed_and_changed_back_is_a_change():
    commits = [first, ("b2", [("replace", 0, "lr = 2")]), ("c3", [("replace", 0, "lr = 1")])]
    expect_equal(blame(commits), [("c3", "lr = 1"), ("a1", "steps = 10")])


def test_nothing_left():
    expect_equal(blame([first, ("b2", [("delete", 1), ("delete", 0)])]), [])


def test_the_commits_are_not_changed():
    commits = [first, ("b2", [("replace", 0, "lr = 2")])]
    blame(commits)
    expect_equal(commits, [first, ("b2", [("replace", 0, "lr = 2")])])
`,
      solution: `def blame(commits):
    """Who last changed each line of the file, as it is after the last commit."""
    lines = []
    for id, edits in commits:
        for kind, n, *text in edits:
            if kind == "insert":
                lines.insert(n, (id, text[0]))
            elif kind == "delete":
                del lines[n]
            elif lines[n][1] != text[0]:
                lines[n] = (id, text[0])
    return lines
`,
      hints: [
        "Keep each line together with the id of the commit that last wrote it.",
        "An insert moves the lines below it, and their ids move with them.",
        "Compare the text before you replace a line.",
      ],
    },
  ),
  writes(
    { ...SEARCH, id: "hs-write-pickaxe", difficulty: 0.75 },
    "Write `pickaxe(commits, text)`, which does what `git log -S` does. `commits` is a list of pairs, oldest first: a commit's id, and a dict from each file's name to its text as that commit has it. Return the ids, newest first, of the commits after which `text` occurs more often or less often in some file than it did before. Before the first commit there are no files.",
    {
      fileName: "pickaxe.py",
      starterCode: `def pickaxe(commits, text):
    """The commits that change how often the text occurs in some file, newest first."""
    return [id for id, files in commits if any(text in body for body in files.values())]
`,
      tests: `def test_in_and_out():
    commits = [
        ("a", {"t.py": "lr = 1"}),
        ("b", {"t.py": "lr = 4"}),
        ("c", {"t.py": "lr = 4  # tuned"}),
        ("d", {"t.py": "lr = 2"}),
    ]
    expect_equal(pickaxe(commits, "lr = 4"), ["d", "b"])
    expect_equal(pickaxe(commits, "lr"), ["a"])


def test_a_second_use():
    commits = [("a", {"t.py": "f()"}), ("b", {"t.py": "f()\\nf()"}), ("c", {"t.py": "f()\\ng()\\nf()"})]
    expect_equal(pickaxe(commits, "f()"), ["b", "a"])


def test_a_move_between_files():
    commits = [("a", {"u.py": "def load", "d.py": ""}), ("b", {"u.py": "", "d.py": "def load"})]
    expect_equal(pickaxe(commits, "def load"), ["b", "a"])


def test_a_deleted_file():
    commits = [("a", {"u.py": "clip"}), ("b", {"u.py": "clip", "v.py": "x"}), ("c", {"v.py": "x"})]
    expect_equal(pickaxe(commits, "clip"), ["c", "a"])


def test_a_new_file():
    commits = [("a", {"u.py": "x"}), ("b", {"u.py": "x", "v.py": "clip"})]
    expect_equal(pickaxe(commits, "clip"), ["b"])


def test_never_there():
    expect_equal(pickaxe([("a", {"u.py": "x"})], "clip"), [])
    expect_equal(pickaxe([], "clip"), [])
`,
      solution: `def pickaxe(commits, text):
    """The commits that change how often the text occurs in some file, newest first."""
    found = []
    before = {}
    for id, files in commits:
        names = before.keys() | files.keys()
        if any(before.get(n, "").count(text) != files.get(n, "").count(text) for n in names):
            found.append(id)
        before = files
    return found[::-1]
`,
      hints: [
        "Compare each commit's files with those of the commit before it.",
        "A file may be on one side only. What is its text on the other?",
        "str.count tells you how many times a text occurs.",
      ],
    },
  ),
];
