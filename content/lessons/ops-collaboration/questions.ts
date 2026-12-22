import "server-only";
import {
  amount,
  empty,
  heredoc,
  lines,
  saving,
  session,
  term,
  typedNumber,
  typedSession,
  typedWord,
  writes,
} from "@/content/ops";

const BRANCH = { concept: "ops.branching", slot: "br-short" };
const RULES = { concept: "ops.branch-protection", slot: "bp-rules" };
const OWNERS = { concept: "ops.code-owners", slot: "co-owners" };
const QUEUE = { concept: "ops.merge-queues", slot: "mq-queue" };

/** Who owns a path in the file shown, as the second reading of GitHub's rules has it. */
const owns = (path: string) => ({ ops: `" ".join(owners(shown, ${JSON.stringify(path)}))` });
const owned = (file: string[]) => ({ code: lines(file), lang: "text" as const });

/** The questions written for Working together in Git, each served as written. */
export const questions = [
  // Branches.
  session(
    { ...BRANCH, id: "br-squash-log", seconds: 60 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      ...saving("load.py", "1", "Load data"),
      ...saving("load.py", "2", "Fix typo"),
      "git switch -q main",
      empty("Add CI"),
      "git merge -q --squash feature > /dev/null 2>&1",
      'git commit -q -m "Load data (#7)"',
      "git log --format=%s",
    ],
    "Load data (#7)\nAdd CI\nStart",
    [
      "Load data (#7)\nFix typo\nLoad data\nAdd CI\nStart",
      "Load data (#7)\nAdd CI\nFix typo\nLoad data\nStart",
      "Add CI\nLoad data (#7)\nStart",
    ],
    {
      explanation:
        "A squash puts all the branch's changes on main as one new commit with one parent. The branch's own commits are not in main's history.",
      hints: ["How many commits does main gain from a squash?", "Whose child is the new commit?"],
    },
  ),
  term(
    { ...BRANCH, id: "br-flag", seconds: 35 },
    "A feature will take a month. The team merges small branches every day, and users must not see half of it. What keeps the unfinished code on `main` switched off?",
    "a feature flag",
    ["a release branch", "a merge queue", "a protected branch"],
    {
      accept: ["feature flag", "feature flags", "a flag", "flag"],
      explanation:
        "The code is merged a piece at a time behind a condition that is off. Everyone compiles and tests it, and nobody meets it, until the flag is turned on.",
      hints: ["The code is on main, and yet it does nothing.", "It is a condition in the program itself."],
    },
  ),
  term(
    { ...BRANCH, id: "br-fix-first", seconds: 40 },
    "Version 1.4 is out, on the branch `release-1.4`, and has a bug. `main` has it too. Where is the fix made first?",
    "on main",
    ["on release-1.4", "on a tag", "on both at once"],
    {
      accept: ["main"],
      explanation:
        "On main, and then it is cherry-picked onto the release branch. If the second step is forgotten 1.4 still has the bug, and someone notices. Forgotten the other way round, the bug comes back in 1.5.",
      hints: ["One of the two steps may be forgotten. Which would you rather it were?", "Where will 1.5 be cut from?"],
    },
  ),
  term(
    { ...BRANCH, id: "br-which-way", seconds: 40 },
    "A pull request has five commits. After it lands, `main` has five new commits in a straight line, each with an id that the branch did not have. How was it landed?",
    "with a rebase",
    ["with a merge commit", "with a squash", "with a fast-forward"],
    {
      accept: ["rebase", "rebased", "a rebase", "rebase and merge", "by rebase", "by a rebase"],
      explanation:
        "A squash would add one commit, and a merge commit would make six. A fast-forward would add the very commits of the branch, with their old ids.",
      hints: ["How many commits does each way add?", "New ids mean copies."],
    },
  ),
  typedSession(
    { ...BRANCH, id: "br-not-merged", seconds: 100, difficulty: 0.75 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      ...saving("load.py", "1", "Load data"),
      ...saving("load.py", "2", "Fix typo"),
      "git switch -q main",
      "git merge -q --squash feature > /dev/null 2>&1",
      'git commit -q -m "Load data (#7)"',
      "git rev-list --count main..feature",
      "cat load.py",
      "git branch -q -d feature 2> /dev/null || echo refused",
    ],
    "2\n2\nrefused",
    {
      explanation:
        "main has the branch's changes, so load.py holds 2. It has neither of the branch's two commits, so Git counts 2 that main lacks, and will not delete a branch that it thinks is not merged. git branch -D would.",
      hints: [
        "main..feature means the commits feature has and main lacks.",
        "Are the branch's own commits in main's history after a squash?",
        "git branch -d deletes only a branch whose commits are all merged.",
      ],
    },
  ),
  typedSession(
    { ...BRANCH, id: "br-release", seconds: 100 },
    [
      "git init -q",
      empty("Add model"),
      "git branch release-1.4",
      empty("Add plots"),
      ...saving("seed.txt", "0", "Fix seed"),
      empty("Add eval"),
      "git switch -q release-1.4",
      "git cherry-pick main~1 > /dev/null",
      "git log --format=%s",
      "git rev-list --count main..release-1.4",
    ],
    "Fix seed\nAdd model\n1",
    {
      explanation:
        "main~1 is Fix seed. The release branch gets a copy of that one, on top of Add model where it was cut. The copy is a commit of its own, with another id, so main does not have it: 1.",
      hints: ["Which commit is one before the last of main?", "Is a cherry-picked commit the same commit?"],
    },
  ),
  typedSession(
    { ...BRANCH, id: "br-old-branch", seconds: 110, difficulty: 0.75 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      ...saving("load.py", "1", "Load data"),
      "git switch -q main",
      "git merge -q --squash feature > /dev/null 2>&1",
      'git commit -q -m "Land #7"',
      "git switch -q feature",
      ...saving("plot.py", "1", "Add plots"),
      "git log --format=%s main..feature",
      "git switch -q -c fresh main",
      "git cherry-pick feature > /dev/null",
      "git log --format=%s main..fresh",
    ],
    "Add plots\nLoad data\nAdd plots",
    {
      explanation:
        "The old branch still has its own Load data, which main knows only as part of Land #7, so a pull request from it would list both commits. A branch begun afresh from main, with the one new commit picked onto it, lists that one alone.",
      hints: [
        "main..feature lists the commits feature has and main lacks.",
        "Did the squash put the commit Load data on main, or its changes?",
        "The two listings are printed one after the other.",
      ],
    },
  ),
  typedNumber(
    { ...BRANCH, id: "br-pairs", seconds: 80 },
    "Nine teams each keep a branch of their own for a month and merge at the end. How many pairs of branches are there, any of which may clash when they meet?",
    36,
    {
      explanation:
        "Each of the 9 can clash with 8 others, and that counts each pair twice: 9 × 8 / 2 = 36. Teams that merge every day meet only what landed that day.",
      hints: ["How many others can the first branch clash with?", "Do not count a pair twice."],
      check: "9 * 8 // 2",
    },
  ),
  writes(
    { ...BRANCH, id: "br-write-flag", difficulty: 0.75 },
    'Write `is_on(flags, name, user)`. `flags` is a dict from a flag\'s name to a dict that may have `"on"` (a bool), `"users"` (a list of those who always have it) and `"percent"` (a whole number from 0 to 100). A flag that is not there, or whose `"on"` is missing or false, is off for everyone, its users too. Otherwise it is on for its users, and for about `percent` in a hundred of all others. The same user must always get the same answer, even in another process, raising `percent` must never turn the flag off for anyone, and two flags at 50 must not go to the same half of the users.',
    {
      fileName: "flags.py",
      starterCode: `import random


def is_on(flags, name, user):
    """Whether a feature flag is on for a user."""
    flag = flags[name]
    return user in flag["users"] or random.randrange(100) < flag["percent"]
`,
      tests: `people = [f"user-{i}" for i in range(4000)]


def share(flags, name):
    return sum(is_on(flags, name, p) for p in people) / len(people)


def test_off_is_off_for_everyone():
    expect_equal(is_on({}, "new", "asha"), False)
    expect_equal(is_on({"new": {"users": ["asha"], "percent": 100}}, "new", "asha"), False)
    expect_equal(is_on({"new": {"on": False, "users": ["asha"], "percent": 100}}, "new", "asha"), False)


def test_named_users():
    flags = {"new": {"on": True, "users": ["asha"]}}
    expect_equal(is_on(flags, "new", "asha"), True)
    expect_equal(is_on(flags, "new", "ravi"), False)


def test_nobody_and_everybody():
    expect_equal(share({"new": {"on": True, "percent": 0}}, "new"), 0.0)
    expect_equal(share({"new": {"on": True, "percent": 100}}, "new"), 1.0)


def test_about_the_right_share():
    for percent in (1, 10, 50, 90):
        got = 100 * share({"new": {"on": True, "percent": percent}}, "new")
        expect_equal(abs(got - percent) < 4, True, f"{percent} per cent came out as {got:.1f}")


def test_the_same_answer_each_time():
    flags = {"new": {"on": True, "percent": 30}}
    expect_equal([is_on(flags, "new", p) for p in people], [is_on(flags, "new", p) for p in people])


def test_the_same_answer_in_another_process():
    import inspect

    text = inspect.getsource(is_on)
    expect_equal("random" in text, False, "random numbers differ each time")
    expect_equal(any(w == "hash" for w in text.replace("(", " ").split()), False, "hash() of a string differs in each process")


def test_raising_the_share_takes_it_from_nobody():
    had = set()
    for percent in range(0, 101, 5):
        have = {p for p in people if is_on({"new": {"on": True, "percent": percent}}, "new", p)}
        expect_equal(had - have, set())
        had = have


def test_two_flags_have_halves_of_their_own():
    flags = {"a": {"on": True, "percent": 50}, "b": {"on": True, "percent": 50}}
    both = sum(is_on(flags, "a", p) and is_on(flags, "b", p) for p in people) / len(people)
    expect_equal(0.2 < both < 0.3, True, f"{both:.2f} of all users have both")
`,
      solution: `import hashlib


def is_on(flags, name, user):
    """Whether a feature flag is on for a user."""
    flag = flags.get(name, {})
    if not flag.get("on", False):
        return False
    if user in flag.get("users", []):
        return True
    digest = hashlib.sha256(f"{name}:{user}".encode()).digest()
    place = int.from_bytes(digest[:4], "big") % 100
    return place < flag.get("percent", 0)
`,
      hints: [
        "Give each user a fixed place from 0 to 99, and turn the flag on for the places below the percentage.",
        "hashlib gives the same number for the same text everywhere. Python's own hash() of a string does not.",
        "Put the flag's name into what you hash, so that each flag deals out places afresh.",
      ],
    },
  ),

  // Protected branches.
  term(
    { ...RULES, id: "bp-filtered", seconds: 50 },
    "The check `docs` is required on `main`. The whole workflow that has it starts only when a file in `docs/` changes. A pull request changes `train.py` alone, and it is approved. What becomes of it?",
    "it waits for ever",
    ["it can be merged", "its check fails", "it is closed"],
    {
      accept: [
        "it waits",
        "waits for ever",
        "waits",
        "it waits forever",
        "waits forever",
        "pending",
        "blocked",
        "it is blocked",
      ],
      explanation:
        "The workflow never starts, so the check never reports, and a check that has not reported is not a pass. Start the workflow always, and let a condition inside it leave the job out: that does report, as passed.",
      hints: ["Does a workflow that never starts give a result?", "Is no result the same as a pass?"],
    },
  ),
  term(
    { ...RULES, id: "bp-newest", seconds: 45 },
    "All checks passed on your pull request. You then push one commit that changes a comment. On which commit do the required checks have to pass before it can land?",
    "the new one",
    ["the one before it", "either of them", "the last on main"],
    {
      accept: [
        "the newest",
        "the new commit",
        "the newest one",
        "the newest commit",
        "the last one",
        "the last commit",
        "the latest",
        "new one",
      ],
      explanation:
        "A check is a result for one commit. The new commit has none yet, and nobody but the checks can say that it only changes a comment.",
      hints: ["What is a check a result for?", "Which commit would land?"],
    },
  ),
  amount(
    { ...RULES, id: "bp-stale", seconds: 50 },
    "The rules ask for 2 approvals, and a new commit takes old approvals back. Ravi and Mina approve Asha's pull request. Asha pushes a small fix. Ravi approves again. How many more approvals does it need?",
    1,
    [0, 2, 3],
    {
      explanation: "The push takes back both approvals. Ravi's new one is the only one that counts, so one is missing.",
      hints: ["How many approvals count right after the push?", "What has happened since?"],
    },
  ),
  amount(
    { ...RULES, id: "bp-one-at-a-time", seconds: 50 },
    "A branch must be up to date with `main` before it can land, and the checks take 15 minutes. Eight approved pull requests are waiting, and there is no queue. After each merge the next one is updated and tested. In how many minutes have all eight landed?",
    120,
    [15, 105, 30],
    {
      explanation:
        "Every merge puts main ahead of all the others, so each has to be updated and tested after the one before it landed: 8 × 15 = 120.",
      hints: [
        "What does the first merge do to the other seven?",
        "Can two of them be tested at the same time under this rule?",
      ],
      check: "8 * 15",
    },
  ),
  term(
    { ...RULES, id: "bp-held", seconds: 50 },
    "The branch asks for 2 approvals and passing checks. The checks pass, and this has happened since the pull request was opened. What keeps it from landing?",
    "Ravi's request",
    ["one approval too few", "Asha's commit", "nothing"],
    {
      ...owned(["Ravi asks for changes", "Mina approves", "Asha pushes a commit", "Omar approves"]),
      run: { ops: `reviews(shown)[1][0] + "'s request"` },
      accept: ["Ravi", "Ravi's request for changes", "the request for changes", "Ravi's review"],
      explanation:
        "There are two approvals. A request for changes stands until the one who made it approves, whatever the author has pushed since. Ravi has to look again.",
      hints: ["How many approvals are there?", "Who has spoken and not yet said yes?"],
    },
  ),
  typedWord(
    { ...RULES, id: "bp-renamed", seconds: 90 },
    "The rule for `main` requires a check called `test`. In a pull request someone renames the job `test` to `unit-tests` in the workflow, and changes nothing else. The job passes. Which check is the pull request still waiting for? Give its name.",
    "test",
    {
      explanation:
        "The rule knows a check by its name. Nothing called test reports any more, so it waits. The rule has to be changed along with the job.",
      hints: ["How does the rule know which check it means?", "Which name does the job report under now?"],
    },
  ),
  typedNumber(
    { ...RULES, id: "bp-first-moment", seconds: 110, difficulty: 0.75 },
    "`main` asks for 2 approvals, takes them back when a commit is pushed, and requires the check `test` on the newest commit. This is what happens, numbered: 1 Asha opens the pull request; 2 `test` passes; 3 Ravi approves; 4 Asha pushes a commit; 5 Mina approves; 6 `test` passes on it; 7 Omar asks a question; 8 Ravi approves; 9 Lata approves. After which of the nine can it first be merged?",
    8,
    {
      explanation:
        "The push at 4 takes back Ravi's approval and leaves the new commit without a check. Mina approves at 5, the check passes at 6, and Ravi's second approval at 8 is the second that counts.",
      hints: [
        "What is left of steps 2 and 3 after step 4?",
        "Count what has come since the push.",
        "A question is no approval.",
      ],
    },
  ),
  typedNumber(
    { ...RULES, id: "bp-hour", seconds: 90 },
    "A branch must be up to date with `main` before it can land, without a queue. The checks take 12 minutes, and people take 3 more to notice, press the button and merge. At most how many pull requests can land in an 8-hour day?",
    32,
    {
      explanation:
        "One lands every 15 minutes, since only one at a time is up to date. 8 hours have 480 minutes, and 480 / 15 = 32.",
      hints: ["How long does each one hold up the rest?", "How many minutes are there in 8 hours?"],
      check: "8 * 60 // (12 + 3)",
    },
  ),
  writes(
    { ...RULES, id: "bp-write", difficulty: 1 },
    'Write `blocked_by(rules, events)`, which says what keeps a pull request from landing. `rules` has `"approvals"` (how many are needed), `"dismiss_stale"` (a bool) and `"checks"` (a list of names). `events` is a list in order of time: `("push", id)`, a new commit; `("check", id, name, passed)`, a result for a commit; `("approve", person)`; and `("request changes", person)`. A person\'s last word counts. With `"dismiss_stale"` a push takes back approvals, though not a request for changes, which stands until that person approves. Return a list of strings, in this order: `"approvals: 1 of 2"` when there are too few, `"changes requested by ravi"` for each such person in alphabetical order, then for each required check, in the order of the rules, `"test failed"` or `"test has not reported"`. The result that counts is the last one for the newest commit. An empty list means it can land.',
    {
      fileName: "rules.py",
      starterCode: `def blocked_by(rules, events):
    """Everything that keeps the pull request from landing."""
    approvals = sum(1 for e in events if e[0] == "approve")
    passed = {e[2] for e in events if e[0] == "check" and e[3]}
    reasons = []
    if approvals < rules["approvals"]:
        reasons.append(f"approvals: {approvals} of {rules['approvals']}")
    return reasons + [f"{name} has not reported" for name in rules["checks"] if name not in passed]
`,
      tests: `rules = {"approvals": 2, "dismiss_stale": True, "checks": ["lint", "test"]}
green = [("check", "c1", "lint", True), ("check", "c1", "test", True)]


def test_everything_in_order():
    events = [("push", "c1"), *green, ("approve", "ravi"), ("approve", "mina")]
    expect_equal(blocked_by(rules, events), [])


def test_nothing_yet():
    expect_equal(
        blocked_by(rules, [("push", "c1")]),
        ["approvals: 0 of 2", "lint has not reported", "test has not reported"],
    )


def test_one_person_twice_is_one_approval():
    events = [("push", "c1"), *green, ("approve", "ravi"), ("approve", "ravi")]
    expect_equal(blocked_by(rules, events), ["approvals: 1 of 2"])


def test_a_push_starts_the_checks_again():
    events = [("push", "c1"), *green, ("approve", "ravi"), ("approve", "mina"), ("push", "c2")]
    expect_equal(
        blocked_by(rules, events),
        ["approvals: 0 of 2", "lint has not reported", "test has not reported"],
    )
    kept = dict(rules, dismiss_stale=False)
    expect_equal(blocked_by(kept, events), ["lint has not reported", "test has not reported"])


def test_a_late_result_for_the_old_commit():
    events = [("push", "c1"), ("push", "c2"), *green, ("approve", "ravi"), ("approve", "mina")]
    expect_equal(blocked_by(rules, events), ["lint has not reported", "test has not reported"])


def test_a_failure_and_another_go():
    events = [("push", "c1"), ("approve", "ravi"), ("approve", "mina"), green[0], ("check", "c1", "test", False)]
    expect_equal(blocked_by(rules, events), ["test failed"])
    expect_equal(blocked_by(rules, [*events, green[1]]), [])


def test_changes_requested():
    events = [("push", "c1"), *green, ("approve", "ravi"), ("approve", "mina"), ("request changes", "ravi")]
    expect_equal(blocked_by(rules, events), ["approvals: 1 of 2", "changes requested by ravi"])
    expect_equal(blocked_by(rules, [*events, ("approve", "ravi")]), [])


def test_a_request_outlives_a_push():
    events = [("request changes", "zoya"), ("request changes", "omar"), ("push", "c1"), *green]
    more = [("approve", "ravi"), ("approve", "mina")]
    expect_equal(blocked_by(rules, events + more), ["changes requested by omar", "changes requested by zoya"])


def test_no_rules():
    expect_equal(blocked_by({"approvals": 0, "dismiss_stale": False, "checks": []}, [("push", "c1")]), [])
`,
      solution: `def blocked_by(rules, events):
    """Everything that keeps the pull request from landing."""
    said = {}
    results = {}
    newest = None
    for kind, *rest in events:
        if kind == "push":
            newest = rest[0]
            if rules["dismiss_stale"]:
                said = {who: word for who, word in said.items() if word != "approve"}
        elif kind == "check":
            commit, name, passed = rest
            results[commit, name] = passed
        else:
            said[rest[0]] = kind
    approvals = sum(1 for word in said.values() if word == "approve")
    reasons = []
    if approvals < rules["approvals"]:
        reasons.append(f"approvals: {approvals} of {rules['approvals']}")
    reasons += [f"changes requested by {who}" for who in sorted(said) if said[who] == "request changes"]
    for name in rules["checks"]:
        if (newest, name) not in results:
            reasons.append(f"{name} has not reported")
        elif not results[newest, name]:
            reasons.append(f"{name} failed")
    return reasons
`,
      hints: [
        "Go through the events once, and keep each person's last word and the newest commit as you go.",
        "Keep results by commit and name together. A result may come in late, for a commit that is no longer the newest.",
        "Only at the end work out the reasons.",
      ],
    },
  ),

  // Code owners.
  term(
    { ...OWNERS, id: "co-last-wins", seconds: 50 },
    "Whose approval does a change to `infra/README.md` need?",
    "@lab/platform",
    ["@lab/core", "@lab/writers", "all three teams"],
    {
      ...owned(["*         @lab/core", "*.md      @lab/writers", "/infra/   @lab/platform"]),
      run: owns("infra/README.md"),
      accept: ["platform", "lab/platform"],
      explanation:
        "All three patterns match. The last line that matches decides, and the ones above it count for nothing.",
      hints: ["Which of the lines match this path?", "Do the owners of several lines add up?"],
    },
  ),
  term(
    { ...OWNERS, id: "co-nobody", seconds: 45 },
    "Whose approval does a change to `src/api_pb2.py` need, as far as this file goes?",
    "nobody's",
    ["@lab/core's", "@lab/data's", "the author's"],
    {
      ...owned(["*            @lab/core", "/src/data/   @lab/data", "*_pb2.py"]),
      run: { ops: `", ".join(owners(shown, "src/api_pb2.py")) or "nobody's"` },
      accept: ["nobody", "no one's", "no one", "none"],
      explanation:
        "The last line matches and names no one, so nobody has to approve such files. They are written by a program, and reviewing them is a waste of an afternoon.",
      hints: ["Which is the last line that matches the path?", "Who is named on that line?"],
    },
  ),
  term(
    { ...OWNERS, id: "co-depth", seconds: 50 },
    "Whose approval does a change to `docs/api/errors.md` need?",
    "@lab/core",
    ["@lab/writers", "both teams", "nobody's"],
    {
      ...owned(["*         @lab/core", "docs/*    @lab/writers"]),
      run: owns("docs/api/errors.md"),
      accept: ["core", "lab/core"],
      explanation:
        "docs/* matches what is right inside docs, and this file is one folder deeper. So only the first line matches. docs/ or /docs/ would have taken everything below.",
      hints: ["How deep does a star reach?", "Is the file right inside docs?"],
    },
  ),
  term(
    { ...OWNERS, id: "co-which-file", seconds: 45 },
    "A pull request into `main` changes `CODEOWNERS` to make its author the owner of `/billing/`, and changes a file in `/billing/` as well. Which version of `CODEOWNERS` decides who must approve it?",
    "the one on main",
    ["the one in the pull request", "the older of the two", "the author's own copy"],
    {
      accept: ["main's", "main", "the one in main", "the base branch's", "the base branch"],
      explanation:
        "The file on the branch that is merged into decides. Otherwise anyone could give themselves the right to approve what they are changing.",
      hints: ["What could anyone do if it were the other?", "Which branch keeps the rules?"],
    },
  ),
  typedWord(
    { ...OWNERS, id: "co-order-trap", seconds: 90 },
    "Someone adds the last line of this file, to give every other file an owner. Whose approval does a change to `infra/main.tf` need now?",
    "@lab/core",
    {
      ...owned(["/infra/     @lab/platform", "/models/    @lab/research", "*           @lab/core"]),
      run: owns("infra/main.tf"),
      accept: ["core", "lab/core"],
      explanation:
        "The star matches everything and stands last, so it decides for every file, and the two lines above it do nothing any more. A line for all other files has to be the first.",
      hints: ["Which lines match this path?", "Where should a pattern that matches everything stand?"],
    },
  ),
  typedWord(
    { ...OWNERS, id: "co-any-folder", seconds: 90 },
    "Whose approval does a change to `src/docs/api.md` need?",
    "@lab/writers",
    {
      ...owned(["*          @lab/core", "/src/      @lab/data", "docs/      @lab/writers", "/docs/     @lab/web"]),
      run: owns("src/docs/api.md"),
      accept: ["writers", "lab/writers"],
      explanation:
        "docs/ without a slash in front matches a folder of that name anywhere, so the third line takes it. /docs/ is only the one at the top, so the last line does not match.",
      hints: ["What does a slash at the front of a pattern do?", "Which is the last line that matches this path?"],
    },
  ),
  typedNumber(
    { ...OWNERS, id: "co-count", seconds: 110 },
    "How many of these five files does @lab/core own: `setup.py`, `sql/users.sql`, `src/load.py`, `src/users.sql`, `docs/start.md`?",
    1,
    {
      ...owned(["*          @lab/core", "*.sql      @lab/data", "/src/      @lab/research", "/docs/     @lab/writers"]),
      run: {
        ops: `sum("@lab/core" in owners(shown, p) for p in ["setup.py", "sql/users.sql", "src/load.py", "src/users.sql", "docs/start.md"])`,
      },
      explanation:
        "The first line matches all five, but it decides only where no later one matches. sql/users.sql goes to data, both files in src to research, and docs/start.md to writers. setup.py is left.",
      hints: [
        "The first line matches every file. When does it decide?",
        "Take the files one at a time, from the bottom line up.",
      ],
    },
  ),
  typedNumber(
    { ...OWNERS, id: "co-fewest", seconds: 120, difficulty: 0.75 },
    "The rules want an approval from an owner of every changed file. A pull request changes `load.py`, `infra/main.tf`, `infra/costs/caps.yml` and `docs/start.md`. Priya is in core and in platform, and nobody else is in two teams. What is the smallest number of people whose approvals are enough?",
    2,
    {
      ...owned([
        "*               @lab/core",
        "/infra/         @lab/platform",
        "/infra/costs/   @priya @lab/finance",
        "/docs/          @lab/writers",
      ]),
      run: {
        ops: `next(n for n in range(1, 5) for some in itertools.combinations([{"@lab/core", "@lab/platform", "@priya"}, {"@lab/core"}, {"@lab/platform"}, {"@lab/finance"}, {"@lab/writers"}], n) if all(set().union(*some) & set(owners(shown, p)) for p in ["load.py", "infra/main.tf", "infra/costs/caps.yml", "docs/start.md"]))`,
      },
      explanation:
        "The four files belong to core, to platform, to Priya or finance, and to writers. Priya can approve the first three: as a member of core, as a member of platform, and by name. One writer is needed besides.",
      hints: [
        "Work out the owners of each of the four files.",
        "Any one of the owners on a line is enough for it.",
        "For how many of the files can Priya speak?",
      ],
    },
  ),
  writes(
    { ...OWNERS, id: "co-write", difficulty: 1 },
    "Write `owners(text, path)`, which gives the list of owners of a path by the text of a `CODEOWNERS` file. Leave out blank lines, and everything from a `#` on. The last line that matches decides, and may name no one. Four kinds of pattern occur: `*` matches every path; `*.py` matches files with that ending in any folder; `/infra/` matches everything below that folder at the top; and `/src/load.py` matches that one path. If no line matches, return an empty list.",
    {
      fileName: "owners.py",
      starterCode: `def owners(text, path):
    """Who owns a path: the owners on the last line whose pattern matches."""
    for line in text.splitlines():
        pattern, *names = line.split()
        if path.startswith(pattern.strip("/")):
            return names
    return []
`,
      tests: `text = """
# Who looks after what.
*                @lab/core
*.md             @lab/writers     # any folder
/infra/          @lab/platform @priya

/infra/costs/    @lab/finance
/src/load.py     @ravi
*_pb2.py
"""


def test_the_line_for_everything():
    expect_equal(owners(text, "train.py"), ["@lab/core"])
    expect_equal(owners(text, "src/deep/down/model.py"), ["@lab/core"])


def test_an_ending_in_any_folder():
    expect_equal(owners(text, "README.md"), ["@lab/writers"])
    expect_equal(owners(text, "src/docs/start.md"), ["@lab/writers"])


def test_a_folder_and_all_below_it():
    expect_equal(owners(text, "infra/main.tf"), ["@lab/platform", "@priya"])
    expect_equal(owners(text, "infra/net/dns.tf"), ["@lab/platform", "@priya"])


def test_the_last_line_that_matches():
    expect_equal(owners(text, "infra/README.md"), ["@lab/platform", "@priya"])
    expect_equal(owners(text, "infra/costs/README.md"), ["@lab/finance"])


def test_only_at_the_top():
    expect_equal(owners(text, "src/infra/main.tf"), ["@lab/core"])


def test_a_name_that_only_begins_alike():
    expect_equal(owners(text, "infra.tf"), ["@lab/core"])
    expect_equal(owners(text, "infrastructure/main.tf"), ["@lab/core"])


def test_one_path():
    expect_equal(owners(text, "src/load.py"), ["@ravi"])
    expect_equal(owners(text, "tests/src/load.py"), ["@lab/core"])


def test_a_line_that_names_no_one():
    expect_equal(owners(text, "src/api_pb2.py"), [])


def test_nothing_matches():
    expect_equal(owners("/infra/ @lab/platform", "train.py"), [])
    expect_equal(owners("", "train.py"), [])


def test_the_order_of_the_lines():
    expect_equal(owners("/infra/ @lab/platform\\n* @lab/core", "infra/main.tf"), ["@lab/core"])
`,
      solution: `def matches(pattern, path):
    if pattern.startswith("*"):
        return path.endswith(pattern[1:])
    if pattern.endswith("/"):
        return path.startswith(pattern[1:])
    return path == pattern[1:]


def owners(text, path):
    """Who owns a path: the owners on the last line whose pattern matches."""
    found = []
    for line in text.splitlines():
        words = line.split("#")[0].split()
        if words and matches(words[0], path):
            found = words[1:]
    return found
`,
      hints: [
        "Write a function for one pattern and one path first.",
        "Take the slash off the front of a pattern, for paths do not begin with one. Keep the one at the end: it tells infra/ from infra.tf.",
        "Go through all the lines and keep the last that matches, even if it names no one.",
      ],
    },
  ),

  // Merge queues.
  session(
    { ...QUEUE, id: "mq-both-green", seconds: 75, difficulty: 0.5 },
    [
      "git init -q",
      heredoc("lib.py", "def load(path):\n    return [1, 2, 3]"),
      heredoc("app.py", 'print("ready")'),
      "git add .",
      'git commit -q -m "Start"',
      "git switch -q -c rename",
      "sed -i 's/load/load_rows/' lib.py",
      'git commit -q -a -m "Rename load"',
      "git switch -q main",
      "git switch -q -c count",
      heredoc("app.py", 'from lib import load\n\nprint(len(load("x")))'),
      'git commit -q -a -m "Count rows"',
      "python3 app.py",
      "git switch -q main",
      "git merge -q rename",
      'git merge -q -m "Join" count && echo merged',
      "python3 app.py 2> /dev/null || echo broken",
    ],
    "3\nmerged\nbroken",
    ["3\nmerged\n3", "3\nbroken", "3\nmerged"],
    {
      explanation:
        "On its own branch app.py runs and prints 3. The two branches change different files, so Git joins them without a conflict. Together they are broken: app.py asks for load, and lib.py has only load_rows.",
      hints: ["Do the two branches change the same lines?", "What is the function called in lib.py after both merges?"],
    },
  ),
  term(
    { ...QUEUE, id: "mq-tested-with", seconds: 40 },
    "A, B and C wait in a merge queue, in that order, and nothing has failed. Which of the three are in the branch that the checks of C run on, besides what `main` has?",
    "all three",
    ["only C", "B and C", "A and B"],
    {
      accept: ["all", "all of them", "all of the three"],
      explanation:
        "On main as it will be when C lands: with everything ahead of C in it. That is the state C has to be right in.",
      hints: ["What will be on main by the time C lands?", "The queue bets that those ahead will pass."],
    },
  ),
  term(
    { ...QUEUE, id: "mq-event", seconds: 40 },
    "A repository turns on GitHub's merge queue. Its required checks run in a workflow that begins `on: pull_request`, and now nothing lands. Which event has to be added?",
    "merge_group",
    ["push", "merge_queue", "workflow_dispatch"],
    {
      explanation:
        "The queue's temporary branches raise merge_group. Without it the workflow never starts for them, and the queue waits for a check that never reports.",
      hints: [
        "The checks run on the pull request, and not on the queue's branch.",
        "The event is named after the group of changes that is tested.",
      ],
    },
  ),
  amount(
    { ...QUEUE, id: "mq-all-pass", seconds: 40 },
    "Six changes go into an empty merge queue together. The checks take 25 minutes, there are machines enough, and everything passes. After how many minutes have all six landed?",
    25,
    [150, 50, 125],
    {
      explanation:
        "All six are tested at the same time, each with those ahead of it. When the 25 minutes are over all pass, and they land from the front.",
      hints: [
        "Does the second change wait for the first one's checks to end before its own begin?",
        "What do they bet on?",
      ],
    },
  ),
  typedNumber(
    { ...QUEUE, id: "mq-one-fails", seconds: 110 },
    "A, B, C, D and E go into an empty merge queue together. The checks take 20 minutes, with machines enough. B is broken, and the rest are fine. After how many minutes has E landed?",
    40,
    {
      explanation:
        "In the first round A lands and B is taken out. C, D and E had B in what was tested, so they are tested again without it. After the second round, at 40 minutes, all three land.",
      hints: ["What did the checks of E have in them in the first round?", "How many rounds are there?"],
    },
  ),
  typedNumber(
    { ...QUEUE, id: "mq-per-hour", seconds: 90 },
    "A merge queue tests at most 6 changes at the same time, each with those ahead of it. The checks take 20 minutes, there are always changes waiting, and all are sound. How many land in an hour?",
    18,
    {
      explanation:
        "Six pass together every 20 minutes, and an hour has three such rounds: 3 × 6 = 18. One at a time it would be 3.",
      hints: ["How many land when a round is over?", "How many rounds fit into an hour?"],
      check: "60 // 20 * 6",
    },
  ),
  typedNumber(
    { ...QUEUE, id: "mq-runs", seconds: 120, difficulty: 0.75 },
    "Five changes go into an empty merge queue together. The second one is broken, and the rest are fine. Every change's checks are one run, and so is each time they are run again. How many runs are there in all?",
    8,
    {
      explanation:
        "The first round has 5 runs. The first change lands and the second is taken out. The 3 behind it are tested again: 5 + 3 = 8. The queue buys time with machines.",
      hints: ["How many are tested in the first round?", "Which of them have to be tested again?"],
    },
  ),
  typedWord(
    { ...QUEUE, id: "mq-who-goes", seconds: 80 },
    "A, B and C wait in a merge queue in that order. Each passes alone. A renames a function, and C calls it by its old name. Which of the three is sent back?",
    "C",
    {
      explanation:
        "A is tested first and passes, and so does B with A. C is tested with A in, and fails. The one that comes later has to fit in with what is there.",
      hints: ["What is A tested with? Does it pass?", "Which run has both A and C in it?"],
    },
  ),
  writes(
    { ...QUEUE, id: "mq-write", difficulty: 1 },
    'Write `run_queue(waiting, passes, minutes)`. `waiting` is a list of changes, the first at the front, and `passes(changes)` tells whether the checks pass on `main` with that list of changes in it, in that order. In each round every waiting change is tested, together with what has landed and all those ahead of it, and a round takes `minutes`. Then changes land from the front until one has failed. That one is removed, and those behind it go into the next round. Return a dict with `"landed"` (in order), `"removed"` (in order), `"minutes"` until the queue is empty, and `"runs"`, how many times checks were run. Do not change `waiting`.',
    {
      fileName: "merge_queue.py",
      starterCode: `def run_queue(waiting, passes, minutes):
    """Take a merge queue through its rounds until it is empty."""
    landed = [change for change in waiting if passes([change])]
    removed = [change for change in waiting if not passes([change])]
    return {"landed": landed, "removed": removed, "minutes": minutes, "runs": len(waiting)}
`,
      tests: `def without(*bad):
    return lambda changes: not set(bad) & set(changes)


def test_all_pass():
    expect_equal(
        run_queue(["a", "b", "c"], without(), 20),
        {"landed": ["a", "b", "c"], "removed": [], "minutes": 20, "runs": 3},
    )


def test_one_in_the_middle():
    expect_equal(
        run_queue(["a", "b", "c", "d", "e"], without("b"), 20),
        {"landed": ["a", "c", "d", "e"], "removed": ["b"], "minutes": 40, "runs": 8},
    )


def test_the_last_one():
    expect_equal(
        run_queue(["a", "b", "c"], without("c"), 10),
        {"landed": ["a", "b"], "removed": ["c"], "minutes": 10, "runs": 3},
    )


def test_all_fail():
    expect_equal(
        run_queue(["a", "b", "c"], without("a", "b", "c"), 10),
        {"landed": [], "removed": ["a", "b", "c"], "minutes": 30, "runs": 6},
    )


def test_two_that_clash():
    clash = lambda changes: not {"a", "c"} <= set(changes)
    expect_equal(
        run_queue(["a", "b", "c", "d"], clash, 15),
        {"landed": ["a", "b", "d"], "removed": ["c"], "minutes": 30, "runs": 5},
    )


def test_no_clash_once_the_first_is_out():
    checks = lambda changes: "a" not in changes and not {"b", "c"} <= set(changes)
    expect_equal(run_queue(["a", "b", "c"], checks, 5)["landed"], ["b"])
    expect_equal(run_queue(["a", "b", "c"], checks, 5)["removed"], ["a", "c"])


def test_the_order_of_what_is_tested():
    seen = []
    run_queue(["a", "b"], lambda changes: seen.append(list(changes)) or True, 5)
    expect_equal(sorted(seen), [["a"], ["a", "b"]])


def test_an_empty_queue():
    expect_equal(run_queue([], without(), 20), {"landed": [], "removed": [], "minutes": 0, "runs": 0})


def test_waiting_is_left_alone():
    waiting = ["a", "b"]
    run_queue(waiting, without("a"), 5)
    expect_equal(waiting, ["a", "b"])
`,
      solution: `def run_queue(waiting, passes, minutes):
    """Take a merge queue through its rounds until it is empty."""
    landed, removed = [], []
    time = runs = 0
    waiting = list(waiting)
    while waiting:
        time += minutes
        runs += len(waiting)
        passed = [passes(landed + waiting[: i + 1]) for i in range(len(waiting))]
        good = passed.index(False) if False in passed else len(waiting)
        landed += waiting[:good]
        removed += waiting[good : good + 1]
        waiting = waiting[good + 1 :]
    return {"landed": landed, "removed": removed, "minutes": time, "runs": runs}
`,
      hints: [
        "One turn of the loop is one round. It tests every waiting change, whatever the others do.",
        "What is a change tested with? What has landed, and those ahead of it.",
        "Find the first that failed. Before it all land, it is removed, and those behind it wait again.",
      ],
    },
  ),
];
