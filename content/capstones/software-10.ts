import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Git, CI and containers: six Python programs, each marked
 * by its tests, as the module's code questions are, that do in small what
 * the module's tools do: a Git, the rules of a protected branch, a pipeline,
 * an image builder with its cache, a Compose project and a resolver with a
 * lockfile. tests/unit/capstone.test.ts runs every model program and its
 * tests, and tests/unit/ops-capstone.test.ts compares the models with real
 * Git and with the second model of each tool's rules that the bank is
 * checked against.
 */
export const software10: CapstoneSpec = {
  id: "software-10",
  kind: "mini",
  title: "A pipeline you could trust, from a commit to a running service",
  module: "software-10",
  closes: [
    "ops.rebase",
    "ops.fixups",
    "ops.undo",
    "ops.git-recovery",
    "ops.bisect",
    "ops.history-search",
    "ops.branching",
    "ops.branch-protection",
    "ops.code-owners",
    "ops.merge-queues",
    "ops.ci-pipelines",
    "ops.ci-artefacts",
    "ops.ci-conditions",
    "ops.ci-matrices",
    "ops.ci-caching",
    "ops.ci-speed",
    "ops.images",
    "ops.dockerfiles",
    "ops.multi-stage",
    "ops.containers",
    "ops.volumes",
    "ops.container-networks",
    "ops.compose",
    "ops.resolution",
    "ops.lockfiles",
    "ops.gpu-images",
  ],
  minutes: 210,
  dek: "Write a small Git, the gate in front of its main branch, the pipeline behind it, a builder of images with its cache, the containers of a Compose file and a resolver that keeps its answer: each a program that does in small what the real tool does.",
  brief: [
    "This mini-capstone closes the Git, CI and containers module. It asks you to write, unaided, six programs that do in small what the tools of the module do: the way of a change from a commit to a running service. Whoever has written a tool, even a small one, knows what to expect of it.",
    "All six parts are in Python, with the standard library only. Nothing is installed, and no real Git or Docker is used.",
    "There are six parts:",
    "1. **A small Git.** Commits that never change, branches, reset and revert, a rebase that folds fixups, lost commits, and the first bad one.\n2. **The way onto main.** Code owners, what a pull request still lacks, and a merge queue.\n3. **What a pipeline does.** Matrices, conditions, artefacts, the time on a few machines, and caches.\n4. **Building an image.** Layers, the build cache, files left out, and builds in several stages.\n5. **Containers that work together.** When each starts, where its files are, how it stops, and who can reach whom.\n6. **The same packages every time.** A resolver with a lockfile, an install that checks its hashes, and a build for the oldest driver.",
    "Set aside about three and a half hours. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "history",
      title: "A small Git",
      prompt: [
        "Write `Repo`, a small Git with one person in it. A commit has a parent, a message and its changes: a dict from each file it touches to its new text, or to `None` if it deletes the file. A branch is a name for a commit. `make`, which is given, builds a commit and returns its id. Nothing ever changes a commit.",
        "`commit(message, changes)` adds one to the current branch and returns its id. `files()` gives the files at the tip, as a dict, and `files(id)` those at any commit. `log()` gives the ids from the tip back to the first. `switch(name)` goes to a branch, and makes it where you stand if there is none.",
        '`reset(id)` moves the current branch to a commit. `revert(id)` adds a commit, called `Revert "…"` with the old message inside, that puts every file which that commit touched back to what it was before it. If one of them no longer has the text that commit gave it, that is a conflict: raise a `ValueError`, and add nothing. Both leave every commit in place.',
        "`rebase(onto)` makes the current branch's own commits again, on the tip of the branch `onto`, in the same order. A commit called `fixup! X` is folded into the nearest earlier one of them called `X`, whose message stays; with none to fold into, it is kept as it is. `lost()` gives the ids that no branch leads to any more, the last made first.",
        "`search(text)` gives the ids on the current branch, newest first, of the commits after which `text` occurs more often or less often in all the files together. `first_bad(good, is_bad)` gives the first bad commit after `good` on the current branch, whose tip is known to be bad. `is_bad` takes the files, and is slow: for 16 commits, call it 4 times at most.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "git.py",
        starterCode: `import hashlib
import json


class Repo:
    """A small Git: commits that never change, and branches that name them."""

    def __init__(self):
        self.commits = {}
        self.branches = {"main": None}
        self.current = "main"

    def make(self, parent, message, changes):
        """Build a commit, and return its id: a hash of all that is in it."""
        text = json.dumps([parent, message, changes], sort_keys=True)
        id = hashlib.sha256(text.encode()).hexdigest()[:10]
        self.commits[id] = {"parent": parent, "message": message, "changes": dict(changes)}
        return id

    def commit(self, message, changes):
        id = self.make(self.branches[self.current], message, changes)
        self.branches[self.current] = id
        return id

    def files(self, id=None):
        return dict(self.commits[id or self.branches[self.current]]["changes"])

    def log(self):
        return list(reversed(self.commits))

    def switch(self, name):
        self.current = name

    def reset(self, id):
        while self.log()[0] != id:
            del self.commits[self.log()[0]]

    def revert(self, id):
        del self.commits[id]

    def rebase(self, onto):
        self.commits[self.log()[-1]]["parent"] = self.branches[onto]

    def lost(self):
        return []

    def search(self, text):
        return [id for id in self.log() if text in self.commits[id]["message"]]

    def first_bad(self, good, is_bad):
        for id in reversed(self.log()):
            if is_bad(self.files(id)):
                return id
`,
        tests: `def started():
    repo = Repo()
    ids = [
        repo.commit("Load data", {"load.py": "rows = 1", "notes.md": "todo"}),
        repo.commit("Train", {"train.py": "lr = 3"}),
        repo.commit("Tidy", {"notes.md": None, "load.py": "rows = 2"}),
    ]
    return repo, ids


def messages(repo):
    return [repo.commits[id]["message"] for id in repo.log()]


def test_commits_and_files():
    repo, ids = started()
    expect_equal(repo.log(), ids[::-1])
    expect_equal(repo.files(), {"load.py": "rows = 2", "train.py": "lr = 3"})
    expect_equal(repo.files(ids[1]), {"load.py": "rows = 1", "notes.md": "todo", "train.py": "lr = 3"})


def test_branches_go_their_own_ways():
    repo, ids = started()
    repo.switch("faster")
    mine = repo.commit("Faster", {"train.py": "lr = 9"})
    repo.switch("main")
    expect_equal(repo.log(), ids[::-1])
    expect_equal(repo.files()["train.py"], "lr = 3")
    repo.switch("faster")
    expect_equal(repo.log(), [mine] + ids[::-1])


def test_reset_leaves_the_commits():
    repo, ids = started()
    repo.reset(ids[0])
    expect_equal(repo.log(), [ids[0]])
    expect_equal(repo.lost(), [ids[2], ids[1]])
    expect_equal(repo.files(ids[2]), {"load.py": "rows = 2", "train.py": "lr = 3"})
    repo.reset(ids[2])
    expect_equal(repo.lost(), [])


def test_lost_only_when_no_branch_leads_there():
    repo, ids = started()
    repo.switch("keep")
    repo.switch("main")
    repo.reset(ids[1])
    expect_equal(repo.lost(), [])


def test_revert():
    repo, ids = started()
    later = repo.commit("Plot", {"plot.py": "draw()"})
    repo.revert(ids[2])
    expect_equal(repo.files(), {"load.py": "rows = 1", "notes.md": "todo", "train.py": "lr = 3", "plot.py": "draw()"})
    expect_equal(messages(repo), ['Revert "Tidy"', "Plot", "Tidy", "Train", "Load data"])
    expect_equal(repo.log()[1:], [later] + ids[::-1])
    repo.revert(ids[1])
    expect_equal("train.py" in repo.files(), False)


def test_revert_with_a_conflict():
    repo, ids = started()
    before = repo.log()
    with expect_raises(ValueError):
        repo.revert(ids[0])
    expect_equal(repo.log(), before)


def test_rebase_makes_new_commits():
    repo, ids = started()
    repo.switch("plots")
    old = [repo.commit("Plot", {"plot.py": "1"}), repo.commit("Label axes", {"plot.py": "2"})]
    repo.switch("main")
    new_main = repo.commit("Log loss", {"log.py": "1"})
    repo.switch("plots")
    repo.rebase("main")
    expect_equal(messages(repo), ["Label axes", "Plot", "Log loss", "Tidy", "Train", "Load data"])
    expect_equal(repo.log()[2:], [new_main] + ids[::-1])
    expect_equal(repo.lost(), old[::-1])
    expect_equal((repo.files()["plot.py"], repo.files()["log.py"]), ("2", "1"))
    repo.switch("main")
    expect_equal(repo.log()[0], new_main)


def test_fixups_are_folded():
    repo, _ = started()
    repo.switch("plots")
    repo.commit("Plot", {"plot.py": "1"})
    repo.commit("Save it", {"save.py": "1"})
    repo.commit("fixup! Plot", {"plot.py": "2", "axes.py": "1"})
    repo.commit("fixup! Tidy", {"other.py": "1"})
    files = repo.files()
    repo.rebase("main")
    expect_equal(messages(repo)[:4], ["fixup! Tidy", "Save it", "Plot", "Tidy"])
    expect_equal(repo.commits[repo.log()[2]]["changes"], {"plot.py": "2", "axes.py": "1"})
    expect_equal(repo.files(), files)


def test_search():
    repo, ids = started()
    more = repo.commit("Two", {"a.py": "rows rows", "load.py": None})
    repo.commit("Say rows", {"b.py": "nothing"})
    moved = repo.commit("Move", {"a.py": "rows", "c.py": "rows"})
    expect_equal(repo.search("rows"), [more, ids[0]])
    expect_equal(repo.search("todo"), [ids[2], ids[0]])
    expect_equal(moved in repo.search("rows"), False)


def test_first_bad():
    for culprit in range(1, 17):
        repo = Repo()
        good = repo.commit("Start", {"n": "0"})
        made = [repo.commit(f"Step {n}", {"n": str(n)}) for n in range(1, 17)]
        asked = []

        def is_bad(files):
            asked.append(files["n"])
            return int(files["n"]) >= culprit

        expect_equal(repo.first_bad(good, is_bad), made[culprit - 1])
        expect_equal(len(asked) <= 4, True, f"{len(asked)} calls to find commit {culprit} of 16")


def test_first_bad_starts_after_the_good_one():
    repo = Repo()
    ids = [repo.commit(f"Step {n}", {"n": str(n)}) for n in range(6)]
    expect_equal(repo.first_bad(ids[2], lambda files: files["n"] != "2"), ids[3])
    expect_equal(repo.first_bad(ids[4], lambda files: True), ids[5])
`,
        concepts: ["ops.rebase", "ops.undo", "ops.fixups", "ops.git-recovery", "ops.history-search", "ops.bisect"],
      },
      solution: `import hashlib
import json


class Repo:
    """A small Git: commits that never change, and branches that name them."""

    def __init__(self):
        self.commits = {}
        self.branches = {"main": None}
        self.current = "main"

    def make(self, parent, message, changes):
        """Build a commit, and return its id: a hash of all that is in it."""
        text = json.dumps([parent, message, changes], sort_keys=True)
        id = hashlib.sha256(text.encode()).hexdigest()[:10]
        self.commits[id] = {"parent": parent, "message": message, "changes": dict(changes)}
        return id

    def tip(self):
        return self.branches[self.current]

    def chain(self, id):
        """The ids from a commit back to the first."""
        found = []
        while id is not None:
            found.append(id)
            id = self.commits[id]["parent"]
        return found

    def commit(self, message, changes):
        id = self.make(self.tip(), message, changes)
        self.branches[self.current] = id
        return id

    def files(self, id=None):
        found = {}
        for step in reversed(self.chain(id or self.tip())):
            for path, text in self.commits[step]["changes"].items():
                if text is None:
                    found.pop(path, None)
                else:
                    found[path] = text
        return found

    def log(self):
        return self.chain(self.tip())

    def switch(self, name):
        self.branches.setdefault(name, self.tip())
        self.current = name

    def reset(self, id):
        self.branches[self.current] = id

    def revert(self, id):
        old = self.commits[id]
        before = self.files(old["parent"]) if old["parent"] else {}
        now = self.files()
        for path, text in old["changes"].items():
            if now.get(path) != text:
                raise ValueError(f"conflict in {path}")
        return self.commit(f'Revert "{old["message"]}"', {path: before.get(path) for path in old["changes"]})

    def rebase(self, onto):
        there = set(self.chain(self.branches[onto]))
        replayed = []
        for id in reversed(self.log()):
            if id in there:
                continue
            message, changes = self.commits[id]["message"], self.commits[id]["changes"]
            wanted = message.removeprefix("fixup! ")
            target = next((r for r in reversed(replayed) if r[0] == wanted), None)
            if message.startswith("fixup! ") and target:
                target[1].update(changes)
            else:
                replayed.append((message, dict(changes)))
        self.branches[self.current] = self.branches[onto]
        for message, changes in replayed:
            self.commit(message, changes)

    def lost(self):
        reached = {id for tip in self.branches.values() for id in self.chain(tip)}
        return [id for id in reversed(self.commits) if id not in reached]

    def search(self, text):
        def count(id):
            return sum(t.count(text) for t in self.files(id).values()) if id else 0

        return [id for id in self.log() if count(id) != count(self.commits[id]["parent"])]

    def first_bad(self, good, is_bad):
        after = self.log()
        after = after[: after.index(good)][::-1]
        low, high = 0, len(after) - 1
        while low < high:
            middle = (low + high) // 2
            if is_bad(self.files(after[middle])):
                high = middle
            else:
                low = middle + 1
        return after[high]
`,
    },
    {
      id: "gate",
      title: "The way onto main",
      prompt: [
        "`main` takes only what its rules let through. Write three functions.",
        "`owners(codeowners, path)` gives the owners of a file as a list, from the text of a `CODEOWNERS` file. Each line has a pattern and then its owners, with spaces between; blank lines and those that begin with `#` say nothing. A pattern is `*` for every file, `*.sql` for every file with that ending, `/docs/` for everything in that folder at the top of the repository, or `/app/main.py` for one file. The last line that matches counts, even if it names nobody.",
        '`missing(change, rules, codeowners)` gives what still stands between a pull request and `main`, as a list of words in this order. For each of the `rules["checks"]` that has not passed, `"check lint"`. A check passes with `"success"`, and also with `"skipped"`, a job whose condition was false; one that has not reported is not in `change["checks"]` and has not passed. Then `"approvals 1 of 2"`, if fewer people than `rules["approvals"]` approve. Then `"changes asked by ravi"`, for each who asks for changes, by name. Then `"owner of app/db.sql"`, for each of the `change["files"]` that has owners and an approval from none of them.',
        '`change["events"]` lists what happened, in order: `("approve", who)`, `("reject", who)`, `("comment", who)` and `("push", who)`. What a person last decided counts, and a comment decides nothing. The author, `change["author"]`, cannot approve. If `rules["dismiss"]` is true, a push takes back every approval before it. It does not take back a request for changes.',
        "`merge_queue(waiting, passes)` runs a merge queue. In each round every waiting change is tested at the same time, each on `main` with all those ahead of it. The first that fails leaves the queue, those ahead of it are merged, and those behind it, whose tests had it in them, are tested again in the next round. `passes(changes)` says whether the tests pass on `main` with that list of changes, those merged by this queue among them, in order. Return the merged, the removed and the number of test runs.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "gate.py",
        starterCode: `def owners(codeowners, path):
    """Who owns a file, by the last line that matches it."""
    for line in codeowners.splitlines():
        pattern, *who = line.split()
        if pattern == "*" or path.endswith(pattern.removeprefix("*")):
            return who
    return []


def missing(change, rules, codeowners):
    """What still stands between a pull request and main."""
    words = [f"check {name}" for name in rules["checks"] if change["checks"][name] != "success"]
    approvals = sum(1 for what, who in change["events"] if what == "approve")
    if approvals < rules["approvals"]:
        words.append(f"approvals {approvals} of {rules['approvals']}")
    return words


def merge_queue(waiting, passes):
    """Merge what passes together: the merged, the removed and the test runs."""
    merged = [change for change in waiting if passes([change])]
    removed = [change for change in waiting if change not in merged]
    return merged, removed, len(waiting)
`,
        tests: `OWNERS = """# Who looks after what
* asha
*.sql ravi meera

/docs/ omar
/docs/api.md
/app/main.py zoya
"""
RULES = {"checks": ["lint", "test"], "approvals": 1, "dismiss": False}


def change(**parts):
    ready = {
        "author": "kabir",
        "files": ["app/run.py"],
        "checks": {"lint": "success", "test": "success"},
        "events": [("push", "kabir"), ("approve", "asha")],
    }
    return ready | parts


def test_the_last_line_counts():
    expect_equal(owners(OWNERS, "app/run.py"), ["asha"])
    expect_equal(owners(OWNERS, "app/db.sql"), ["ravi", "meera"])
    expect_equal(owners(OWNERS, "docs/old/rows.sql"), ["omar"])
    expect_equal(owners(OWNERS, "app/main.py"), ["zoya"])


def test_what_a_pattern_does_not_match():
    expect_equal(owners(OWNERS, "docs/api.md"), [])
    expect_equal(owners(OWNERS, "app/docs/a.md"), ["asha"])
    expect_equal(owners(OWNERS, "old/app/main.py"), ["asha"])
    expect_equal(owners("/docs/ omar", "docsy/a.md"), [])
    expect_equal(owners("", "a.py"), [])


def test_ready():
    expect_equal(missing(change(), RULES, OWNERS), [])
    expect_equal(missing(change(files=["docs/api.md"]), RULES, OWNERS), [])


def test_checks():
    checks = {"test": "failure", "extra": "failure"}
    expect_equal(missing(change(checks=checks), RULES, OWNERS), ["check lint", "check test"])
    expect_equal(missing(change(checks={"lint": "skipped", "test": "success"}), RULES, OWNERS), [])


def test_who_approves():
    twice = [("approve", "asha"), ("approve", "asha"), ("approve", "kabir")]
    rules = RULES | {"approvals": 2}
    expect_equal(missing(change(events=twice), rules, OWNERS), ["approvals 1 of 2"])
    expect_equal(missing(change(events=twice + [("approve", "omar")]), rules, OWNERS), [])


def test_the_last_decision_counts():
    events = [("approve", "asha"), ("reject", "asha"), ("comment", "asha")]
    expect_equal(
        missing(change(events=events), RULES, OWNERS),
        ["approvals 0 of 1", "changes asked by asha", "owner of app/run.py"],
    )
    expect_equal(missing(change(events=events + [("approve", "asha")]), RULES, OWNERS), [])
    expect_equal(missing(change(events=[("approve", "asha"), ("comment", "asha")]), RULES, OWNERS), [])


def test_a_push_after_an_approval():
    events = [("approve", "asha"), ("reject", "ravi"), ("push", "kabir")]
    expect_equal(missing(change(events=events), RULES, OWNERS), ["changes asked by ravi"])
    expect_equal(
        missing(change(events=events), RULES | {"dismiss": True}, OWNERS),
        ["approvals 0 of 1", "changes asked by ravi", "owner of app/run.py"],
    )


def test_every_owned_file_needs_an_owner():
    files = ["app/run.py", "app/db.sql", "app/main.py", "docs/api.md"]
    events = [("approve", "meera"), ("approve", "omar")]
    expect_equal(missing(change(files=files, events=events), RULES, OWNERS), ["owner of app/run.py", "owner of app/main.py"])


def test_the_author_owns_it():
    mine = change(author="asha", events=[("approve", "ravi"), ("approve", "asha")])
    expect_equal(missing(mine, RULES, OWNERS), ["owner of app/run.py"])


def test_a_queue_that_all_pass():
    expect_equal(merge_queue(["A", "B", "C"], lambda on: True), (["A", "B", "C"], [], 3))
    expect_equal(merge_queue([], lambda on: True), ([], [], 0))


def test_one_that_breaks_the_rest():
    expect_equal(merge_queue(["A", "B", "C", "D"], lambda on: "B" not in on), (["A", "C", "D"], ["B"], 6))


def test_two_that_do_not_go_together():
    waiting = ["A", "B", "C"]
    expect_equal(merge_queue(waiting, lambda on: not {"A", "C"} <= set(on)), (["A", "B"], ["C"], 3))
    expect_equal(waiting, ["A", "B", "C"])


def test_the_first_fails_twice():
    expect_equal(merge_queue(["A", "B", "C"], lambda on: on == ["C"]), (["C"], ["A", "B"], 6))
`,
        concepts: ["ops.branching", "ops.branch-protection", "ops.code-owners", "ops.merge-queues"],
      },
      solution: `def matches(pattern, path):
    if pattern == "*":
        return True
    if pattern.startswith("*"):
        return path.endswith(pattern[1:])
    inside = pattern.removeprefix("/")
    return path.startswith(inside) if inside.endswith("/") else path == inside


def owners(codeowners, path):
    """Who owns a file, by the last line that matches it."""
    found = []
    for line in codeowners.splitlines():
        words = line.split()
        if words and not words[0].startswith("#") and matches(words[0], path):
            found = words[1:]
    return found


def decisions(change, rules):
    """Each person's last decision that still counts."""
    said = {}
    for what, who in change["events"]:
        if what == "push" and rules["dismiss"]:
            said = {name: word for name, word in said.items() if word != "approve"}
        elif what in ("approve", "reject") and who != change["author"]:
            said[who] = what
    return said


def missing(change, rules, codeowners):
    """What still stands between a pull request and main."""
    words = [
        f"check {name}" for name in rules["checks"] if change["checks"].get(name) not in ("success", "skipped")
    ]
    said = decisions(change, rules)
    approve = {who for who, word in said.items() if word == "approve"}
    if len(approve) < rules["approvals"]:
        words.append(f"approvals {len(approve)} of {rules['approvals']}")
    words += [f"changes asked by {who}" for who in sorted(said) if said[who] == "reject"]
    for path in change["files"]:
        who = owners(codeowners, path)
        if who and not approve & set(who):
            words.append(f"owner of {path}")
    return words


def merge_queue(waiting, passes):
    """Merge what passes together: the merged, the removed and the test runs."""
    merged, removed, runs = [], [], 0
    waiting = list(waiting)
    while waiting:
        results = [passes(merged + waiting[: i + 1]) for i in range(len(waiting))]
        runs += len(waiting)
        first = results.index(False) if False in results else len(waiting)
        merged += waiting[:first]
        removed += waiting[first : first + 1]
        waiting = waiting[first + 1 :]
    return merged, removed, runs
`,
    },
    {
      id: "pipeline",
      title: "What a pipeline does",
      prompt: [
        'A workflow is a dict of jobs, in the order of the file. A job has `"minutes"`, and may have `"needs"`, a list of jobs above it; `"if"`; `"matrix"`; `"uploads"` and `"downloads"`, lists of artefacts. Write four functions.',
        '`expand(matrix)` gives the combinations of a matrix as a list of dicts, the last list changing quickest. An entry in its `"exclude"`, if it has one, takes out every combination that agrees with it in all it names.',
        '`run(jobs, broken, branch)` gives each job\'s result, `"success"`, `"failure"` or `"skipped"`. A job\'s ancestors are the jobs it needs, those that they need, and so on. `"always()"` runs whatever happened. `"failure()"` runs if an ancestor failed. With no `"if"` a job runs if every ancestor succeeded; with `"main"` it must also be a run on the branch `main`. A job that runs fails if it is in `broken`, or if it downloads an artefact that no ancestor which succeeded has uploaded, since each job starts on an empty machine.',
        "`minutes(jobs, results, machines)` gives the minutes until the last job has ended, on that many machines. Each combination of a job's matrix needs a machine of its own for the job's minutes. A job may start once every job it needs has ended. Whenever a machine is free it takes the first combination, in the order of the file, that may start. A skipped job takes no machine, and has ended when all it needs has.",
        "`restored(saves, key, prefixes, branch)` gives the key of the cache that a run finds, or `None`. `saves` is a list of pairs of a key and a branch, the oldest first. Look on the run's own branch first: for `key` itself, then for the newest key that begins with `key`, then for the newest that begins with each of `prefixes` in turn. Then look in the same way on `main`. Other branches cannot be seen.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "pipeline.py",
        starterCode: `from itertools import product


def expand(matrix):
    """The combinations of a matrix, without those that are excluded."""
    return [dict(zip(matrix, values)) for values in product(*matrix.values())]


def run(jobs, broken, branch):
    """What each job of a workflow ends with."""
    results = {}
    for name, job in jobs.items():
        if any(results[need] == "failure" for need in job.get("needs", [])):
            results[name] = "skipped"
        else:
            results[name] = "failure" if name in broken else "success"
    return results


def minutes(jobs, results, machines):
    """How long a run takes on so many machines."""
    return sum(job["minutes"] for job in jobs.values()) / machines


def restored(saves, key, prefixes, branch):
    """The key of the cache that a run finds, or None."""
    for saved, _ in saves:
        if any(saved.startswith(prefix) for prefix in [key, *prefixes]):
            return saved
    return None
`,
        tests: `def test_expand():
    matrix = {"python": ["3.13", "3.14"], "os": ["linux", "mac"]}
    every = [
        {"python": "3.13", "os": "linux"},
        {"python": "3.13", "os": "mac"},
        {"python": "3.14", "os": "linux"},
        {"python": "3.14", "os": "mac"},
    ]
    expect_equal(expand(matrix), every)
    expect_equal(expand(matrix | {"exclude": [{"python": "3.13", "os": "mac"}]}), [every[0], every[2], every[3]])
    expect_equal(expand(matrix | {"exclude": [{"os": "mac"}, {"python": "3.12"}]}), [every[0], every[2]])


CHAIN = {
    "lint": {"minutes": 1},
    "test": {"minutes": 6, "needs": ["lint"]},
    "deploy": {"minutes": 2, "needs": ["test"], "if": "main"},
    "tell": {"minutes": 1, "needs": ["deploy"], "if": "failure()"},
    "clean": {"minutes": 1, "needs": ["deploy"], "if": "always()"},
}


def test_all_is_well():
    done = {"lint": "success", "test": "success", "deploy": "success", "tell": "skipped", "clean": "success"}
    expect_equal(run(CHAIN, set(), "main"), done)
    expect_equal(run(CHAIN, set(), "plots"), done | {"deploy": "skipped"})


def test_a_failure_far_back():
    expect_equal(
        run(CHAIN, {"lint"}, "main"),
        {"lint": "failure", "test": "skipped", "deploy": "skipped", "tell": "success", "clean": "success"},
    )


def test_after_a_job_that_was_skipped():
    jobs = CHAIN | {"after": {"minutes": 1, "needs": ["deploy"]}, "last": {"minutes": 1, "needs": ["after", "clean"]}}
    results = run(jobs, set(), "plots")
    expect_equal((results["after"], results["last"]), ("skipped", "skipped"))
    expect_equal(run(jobs, {"clean"}, "main")["last"], "skipped")


def test_artefacts():
    jobs = {
        "build": {"minutes": 1, "uploads": ["wheel"]},
        "other": {"minutes": 1, "uploads": ["report"]},
        "test": {"minutes": 1, "needs": ["build"], "downloads": ["wheel"]},
        "ship": {"minutes": 1, "needs": ["test"], "downloads": ["wheel"]},
        "read": {"minutes": 1, "needs": ["build"], "downloads": ["report"]},
        "try": {"minutes": 1, "needs": ["build"], "downloads": ["wheel"], "if": "always()"},
    }
    results = run(jobs, set(), "main")
    expect_equal([results[n] for n in ("test", "ship", "read", "try")], ["success", "success", "failure", "success"])
    expect_equal(run(jobs, {"build"}, "main")["try"], "failure")


def test_time_on_enough_machines():
    results = run(CHAIN, set(), "main")
    expect_equal(minutes(CHAIN, results, 5), 10)
    side = {"a": {"minutes": 3}, "b": {"minutes": 5}, "c": {"minutes": 2, "needs": ["a"]}}
    expect_equal(minutes(side, run(side, set(), "main"), 2), 5)
    expect_equal(minutes({}, {}, 1), 0)


def test_time_with_a_matrix():
    jobs = {
        "test": {"minutes": 4, "matrix": {"python": ["3.12", "3.13", "3.14"], "exclude": [{"python": "3.12"}]}},
        "slow": {"minutes": 4, "matrix": {"part": [1, 2, 3]}},
        "ship": {"minutes": 1, "needs": ["test"]},
    }
    results = run(jobs, set(), "main")
    expect_equal([minutes(jobs, results, m) for m in (1, 2, 3, 5)], [21, 12, 8, 5])


def test_a_skipped_job_takes_no_time():
    results = run(CHAIN, {"test"}, "main")
    expect_equal(minutes(CHAIN, results, 1), 9)
    results = run(CHAIN, {"lint"}, "main")
    expect_equal(minutes(CHAIN, results, 2), 2)


SAVES = [
    ("uv-3.14-aa", "main"),
    ("uv-3.13-bb", "main"),
    ("uv-3.14-cc", "plots"),
    ("uv-3.14-dd", "main"),
    ("uv-3.14-ee", "faster"),
    ("uv-3.14-cc-2", "plots"),
]


def test_a_cache_of_its_own():
    expect_equal(restored(SAVES, "uv-3.14-cc", [], "plots"), "uv-3.14-cc")
    expect_equal(restored(SAVES, "uv-3.14-aa", ["uv-3.14-"], "plots"), "uv-3.14-cc-2")
    expect_equal(restored(SAVES, "uv-3.14-c", [], "plots"), "uv-3.14-cc-2")


def test_a_cache_of_main():
    expect_equal(restored(SAVES, "uv-3.14-aa", [], "plots"), "uv-3.14-aa")
    expect_equal(restored(SAVES, "uv-3.14-zz", ["uv-3.14-", "uv-"], "other"), "uv-3.14-dd")
    expect_equal(restored(SAVES, "uv-3.13-zz", ["uv-3.13-", "uv-"], "plots"), "uv-3.14-cc-2")


def test_no_cache():
    expect_equal(restored(SAVES, "uv-3.14-ee", [], "plots"), None)
    expect_equal(restored(SAVES, "uv-3.14-ee", [], "main"), None)
    expect_equal(restored([], "a", ["a"], "main"), None)
`,
        concepts: [
          "ops.ci-pipelines",
          "ops.ci-conditions",
          "ops.ci-artefacts",
          "ops.ci-matrices",
          "ops.ci-speed",
          "ops.ci-caching",
        ],
      },
      solution: `from itertools import product


def expand(matrix):
    """The combinations of a matrix, without those that are excluded."""
    axes = {name: values for name, values in matrix.items() if name != "exclude"}
    combinations = [dict(zip(axes, values)) for values in product(*axes.values())]
    out = matrix.get("exclude", [])
    return [c for c in combinations if not any(entry.items() <= c.items() for entry in out)]


def ancestors(jobs, name):
    """Every job that must end before this one, however far back."""
    found = set()
    for need in jobs[name].get("needs", []):
        found |= {need} | ancestors(jobs, need)
    return found


def may_run(condition, before, branch):
    if condition == "always()":
        return True
    if condition == "failure()":
        return "failure" in before
    return all(result == "success" for result in before) and (condition != "main" or branch == "main")


def run(jobs, broken, branch):
    """What each job of a workflow ends with."""
    results = {}
    for name, job in jobs.items():
        earlier = ancestors(jobs, name)
        if not may_run(job.get("if"), [results[a] for a in earlier], branch):
            results[name] = "skipped"
            continue
        there = {a for e in earlier if results[e] == "success" for a in jobs[e].get("uploads", [])}
        found = set(job.get("downloads", [])) <= there
        results[name] = "success" if found and name not in broken else "failure"
    return results


def minutes(jobs, results, machines):
    """How long a run takes on so many machines."""
    ended = {}
    waiting = [
        name
        for name, job in jobs.items()
        if results[name] != "skipped"
        for _ in range(len(expand(job["matrix"])) if "matrix" in job else 1)
    ]
    running = []
    now = 0
    while waiting or running or len(ended) < len(jobs):
        for name, job in jobs.items():
            busy = name in waiting or any(name == other for _, other in running)
            if name not in ended and not busy and all(need in ended for need in job.get("needs", [])):
                ended[name] = now
        for name in list(waiting):
            if len(running) < machines and all(need in ended for need in jobs[name].get("needs", [])):
                waiting.remove(name)
                running.append((now + jobs[name]["minutes"], name))
        if running:
            now = min(end for end, _ in running)
            running = [(end, name) for end, name in running if end > now]
    return max(ended.values(), default=0)


def restored(saves, key, prefixes, branch):
    """The key of the cache that a run finds, or None."""
    for place in (branch, "main"):
        here = [saved for saved, where in reversed(saves) if where == place]
        if key in here:
            return key
        for prefix in [key, *prefixes]:
            for saved in here:
                if saved.startswith(prefix):
                    return saved
    return None
`,
    },
    {
      id: "image",
      title: "Building an image",
      prompt: [
        "Write `Builder`, which builds images from Dockerfiles and keeps a cache between builds. A file here is its text, and its size is the length of that text. `Builder(images, commands)` gets the base images, each a dict from path to text, and what each command of a `RUN` does: a dict from path to the new text, or to `None` for a file it deletes. A command that is not in `commands` changes nothing.",
        '`build(dockerfile, folder)` builds the last stage, and those before it, from the text of a Dockerfile and the files of a folder, a dict from path to text. It returns a dict: `"ran"`, the lines that ran and did not come from the cache, in order; `"files"`, what a container of the image sees; and `"size"`, the size of the layers above the base image of the last stage.',
        'A Dockerfile has these lines, and perhaps blank ones between them. `FROM python AS build` begins a stage from a base image, and `AS` with a name may be left out. `COPY app.py /app/app.py` brings in one file. `COPY . /app/` brings in every file of the folder below `/app/`, `lab/run.py` as `/app/lab/run.py`. `COPY --from=build /out /bin/tool` takes one file out of an earlier stage. `RUN` runs a command. `CMD` changes no file, is never cached and is never in `"ran"`.',
        "If the folder has a file `.dockerignore`, each of its lines names a file, or a folder with a `/` at its end, that the build does not see. The file `.dockerignore` itself is seen.",
        "Each `COPY` and each `RUN` makes a layer of the files it adds, changes or deletes. A layer counts in full, even if a later one covers or deletes what is in it; a deletion takes no room. A step comes from the cache if every step before it in its stage has been the same in some earlier build, the base image too, and its own input was the same then: its line, and for a `COPY` the paths and texts of the files that it copies.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "build.py",
        starterCode: `class Builder:
    """Builds images from Dockerfiles, and keeps a cache between builds."""

    def __init__(self, images, commands):
        self.images = images
        self.commands = commands
        self.cache = {}

    def build(self, dockerfile, folder):
        ran = []
        files = {}
        for line in dockerfile.splitlines():
            word, *rest = line.split()
            if word == "FROM":
                files = dict(self.images[rest[0]])
            elif line not in self.cache:
                ran.append(line)
                self.cache[line] = True
                if word == "RUN":
                    files.update(self.commands.get(line[4:], {}))
                if word == "COPY":
                    files[rest[1]] = folder[rest[0]]
        return {"ran": ran, "files": files, "size": sum(len(text) for text in files.values())}
`,
        tests: `IMAGES = {"python": {"/bin/python": "p" * 100, "/etc/os": "slim"}, "alpine": {"/etc/os": "tiny"}}
COMMANDS = {
    "install": {"/lib/fast": "f" * 50, "/tmp/cache": "c" * 30},
    "clean": {"/tmp/cache": None},
    "install and clean": {"/lib/fast": "f" * 50},
    "compile": {"/out": "program", "/out.log": "l" * 20},
    "swear": {"/etc/os": "other"},
}
FOLDER = {"app.py": "print(1)", "needs.txt": "fast", "README.md": "read me"}
GOOD = """FROM python
COPY needs.txt /app/needs.txt
RUN install
COPY . /app/
CMD python app.py
"""


def test_the_first_build():
    built = Builder(IMAGES, COMMANDS).build(GOOD, FOLDER)
    expect_equal(built["ran"], ["COPY needs.txt /app/needs.txt", "RUN install", "COPY . /app/"])
    expect_equal(sorted(built["files"]), ["/app/README.md", "/app/app.py", "/app/needs.txt", "/bin/python", "/etc/os", "/lib/fast", "/tmp/cache"])
    expect_equal(built["size"], 4 + 80 + 19)


def test_from_the_cache():
    builder = Builder(IMAGES, COMMANDS)
    first = builder.build(GOOD, FOLDER)
    again = builder.build(GOOD, dict(FOLDER))
    expect_equal(again, first | {"ran": []})
    expect_equal(builder.build(GOOD, FOLDER | {"app.py": "print(2)"})["ran"], ["COPY . /app/"])
    expect_equal(builder.build(GOOD, FOLDER | {"needs.txt": "faster"})["ran"], first["ran"])
    expect_equal(builder.build(GOOD, FOLDER)["ran"], [])


def test_a_new_file_and_one_taken_away():
    builder = Builder(IMAGES, COMMANDS)
    builder.build(GOOD, FOLDER)
    expect_equal(builder.build(GOOD, FOLDER | {"new.py": ""})["ran"], ["COPY . /app/"])
    less = {"app.py": "print(1)", "needs.txt": "fast"}
    expect_equal(builder.build(GOOD, less)["ran"], ["COPY . /app/"])


def test_all_that_follows_runs_again():
    builder = Builder(IMAGES, COMMANDS)
    bad = "FROM python\\nCOPY . /app/\\nRUN install\\nRUN clean\\n"
    builder.build(bad, FOLDER)
    expect_equal(builder.build(bad, FOLDER | {"README.md": "x"})["ran"], ["COPY . /app/", "RUN install", "RUN clean"])
    longer = "FROM python\\nCOPY . /app/\\nRUN swear\\nRUN install\\nRUN clean\\n"
    expect_equal(builder.build(longer, FOLDER)["ran"], ["RUN swear", "RUN install", "RUN clean"])


def test_another_base_shares_nothing():
    builder = Builder(IMAGES, COMMANDS)
    builder.build("FROM python\\nRUN install", FOLDER)
    expect_equal(builder.build("FROM alpine\\nRUN install", FOLDER)["ran"], ["RUN install"])
    expect_equal(builder.build("FROM python\\n\\nRUN install\\n", FOLDER)["ran"], [])


def test_dockerignore():
    builder = Builder(IMAGES, COMMANDS)
    text = "FROM alpine\\nCOPY . /app/\\n"
    folder = {"a.py": "1", ".env": "secret", "data/x": "9" * 90, "database.py": "2", ".dockerignore": ".env\\ndata/\\n"}
    built = builder.build(text, folder)
    expect_equal(sorted(built["files"]), ["/app/.dockerignore", "/app/a.py", "/app/database.py", "/etc/os"])
    expect_equal(builder.build(text, folder | {".env": "other", "data/y": "8"})["ran"], [])


def test_deleting_makes_nothing_smaller():
    def size(*steps):
        return Builder(IMAGES, COMMANDS).build("\\n".join(["FROM python", *steps]), {})["size"]

    expect_equal([size("RUN install"), size("RUN install", "RUN clean"), size("RUN install and clean")], [80, 80, 50])
    expect_equal(size("RUN swear", "RUN swear"), 10)
    built = Builder(IMAGES, COMMANDS).build("FROM python\\nRUN install\\nRUN clean", {})
    expect_equal("/tmp/cache" in built["files"], False)


STAGES = """FROM python AS build
COPY . /src/
RUN compile

FROM alpine
COPY --from=build /out /bin/tool
RUN swear
CMD tool
"""


def test_stages():
    built = Builder(IMAGES, COMMANDS).build(STAGES, FOLDER)
    expect_equal(built["files"], {"/etc/os": "other", "/bin/tool": "program"})
    expect_equal(built["size"], 12)
    expect_equal(built["ran"], ["COPY . /src/", "RUN compile", "COPY --from=build /out /bin/tool", "RUN swear"])


def test_a_stage_whose_result_is_the_same():
    builder = Builder(IMAGES, COMMANDS)
    builder.build(STAGES, FOLDER)
    expect_equal(builder.build(STAGES, FOLDER | {"README.md": "x"})["ran"], ["COPY . /src/", "RUN compile"])


def test_nothing_it_was_given_is_changed():
    images = {"python": {"/etc/os": "slim"}}
    folder = dict(FOLDER)
    Builder(images, COMMANDS).build("FROM python\\nRUN swear\\nCOPY . /", folder)
    expect_equal((images, folder), ({"python": {"/etc/os": "slim"}}, FOLDER))
`,
        concepts: ["ops.images", "ops.dockerfiles", "ops.multi-stage"],
      },
      solution: `def seen_by_the_build(folder):
    """The folder's files, without those that .dockerignore names."""
    ignored = folder.get(".dockerignore", "").split()
    return {
        path: text
        for path, text in folder.items()
        if not any(path.startswith(name) if name.endswith("/") else path == name for name in ignored)
    }


def seen(base, layers):
    """What a container sees: the stack from above."""
    files = dict(base)
    for layer in layers:
        for path, text in layer.items():
            if text is None:
                files.pop(path, None)
            else:
                files[path] = text
    return files


class Builder:
    """Builds images from Dockerfiles, and keeps a cache between builds."""

    def __init__(self, images, commands):
        self.images = images
        self.commands = commands
        self.cache = set()

    def copied(self, words, folder, stages):
        """The files that a COPY brings, by their new paths."""
        if words[0].startswith("--from="):
            option, source, target = words
            return {target: stages[option.removeprefix("--from=")][source]}
        source, target = words
        if source == ".":
            return {target + path: text for path, text in folder.items()}
        return {target: folder[source]}

    def build(self, dockerfile, folder):
        folder = seen_by_the_build(folder)
        ran, stages = [], {}
        base, layers, before, name = {}, [], (), None
        for line in dockerfile.splitlines():
            word, *words = line.split() or [""]
            if word == "FROM":
                base, layers = self.images[words[0]], []
                name = words[2] if len(words) == 3 else None
                before = (words[0], frozenset(base.items()))
            elif word in ("COPY", "RUN"):
                if word == "COPY":
                    layer = self.copied(words, folder, stages)
                    before = (before, line, frozenset(layer.items()))
                else:
                    layer = self.commands.get(line.removeprefix("RUN "), {})
                    before = (before, line)
                if before not in self.cache:
                    ran.append(line)
                    self.cache.add(before)
                layers.append(layer)
            if name:
                stages[name] = seen(base, layers)
        size = sum(len(text) for layer in layers for text in layer.values() if text is not None)
        return {"ran": ran, "files": seen(base, layers), "size": size}
`,
    },
    {
      id: "project",
      title: "Containers that work together",
      prompt: [
        'Write `Project`, which plays through what a Compose file does. `Project(services)` gets a dict from each service\'s name to a dict, of which every entry may be left out. `"needs"` is a dict from a service it depends on to `"started"`, `"healthy"` or `"finished"`. `"healthy"` is how many seconds after its start it is healthy, and `"takes"` after how many it has finished, both 0 if left out. `"volumes"` is a dict from a path in the container to a volume\'s name. `"networks"` is a list, `["default"]` if left out. `"port"` is the port its program listens on, `"address"` where it listens, `"0.0.0.0"` if left out, and `"publish"` the port of the machine that leads to it. `"stops"` is how many seconds it takes to end after SIGTERM; one without it has no handler.',
        "`starts(name)` gives the second at which each service starts when `docker compose up` is asked for that one: a dict with the service and all that it needs, directly or not. What waits for nothing starts at 0, and the others as soon as all that they need is as they need it. If services wait for each other in a circle, raise a `ValueError`.",
        "`write(name, path, text)` writes a file in a service's container, and `read(name, path)` gives its text, or `None`. A file at or below no path in `\"volumes\"` is in the container's own layer. One below a volume's path is in the volume, by its path from there, so that two services can find it at different paths; if several hold it, the deepest counts. `restart(name)` stops and starts the same container. `replace(name)` removes it and starts a new one. `down()` removes every container, and `down(volumes=True)` the volumes too.",
        "`stop(name, patience=10)` gives a pair, the container's exit status and the seconds that `docker stop` took: status 0 when the program ends by itself in time, and otherwise what it is after SIGKILL.",
        '`answers(caller, host, port)` gives the service that answers a call, or `None`. The caller is a service\'s name or `"machine"`, and the rules are those of the lesson: a name for services that share a network, `localhost` for the caller itself, and published ports for the machine, which calls only `localhost`.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "project.py",
        starterCode: `class Project:
    """What becomes of the containers, volumes and networks of a Compose file."""

    def __init__(self, services):
        self.services = services
        self.files = {}

    def starts(self, name):
        found = {}
        for need in self.services[name].get("needs", {}):
            found[need] = 0
        return found | {name: len(found)}

    def write(self, name, path, text):
        self.files[path] = text

    def read(self, name, path):
        return self.files.get(path)

    def restart(self, name):
        self.files = {}

    def replace(self, name):
        self.files = {}

    def down(self, volumes=False):
        self.files = {}

    def stop(self, name, patience=10):
        return 0, self.services[name].get("stops", 0)

    def answers(self, caller, host, port):
        for name, service in self.services.items():
            if port in (service.get("port"), service.get("publish")):
                return name
        return None
`,
        tests: `SERVICES = {
    "web": {"needs": {"api": "healthy"}, "port": 80, "publish": 80, "networks": ["front"], "stops": 0},
    "api": {
        "needs": {"migrate": "finished", "cache": "started", "db": "healthy"},
        "healthy": 2,
        "port": 8000,
        "publish": 8080,
        "networks": ["front", "back"],
        "volumes": {"/data": "shared", "/data/tmp": "scratch"},
        "stops": 4,
    },
    "migrate": {"needs": {"db": "healthy"}, "takes": 5, "networks": ["back"]},
    "db": {"healthy": 8, "port": 5432, "networks": ["back"], "volumes": {"/rows": "rows"}, "stops": 25},
    "cache": {"healthy": 30, "port": 6379, "networks": ["back"], "address": "127.0.0.1", "publish": 6379},
    "worker": {"needs": {"cache": "started"}, "volumes": {"/in": "shared"}, "networks": ["back"]},
}


def test_starts():
    project = Project(SERVICES)
    expect_equal(project.starts("db"), {"db": 0})
    expect_equal(project.starts("worker"), {"worker": 0, "cache": 0})
    expect_equal(project.starts("api"), {"api": 13, "migrate": 8, "cache": 0, "db": 0})
    expect_equal(project.starts("web"), {"web": 15, "api": 13, "migrate": 8, "cache": 0, "db": 0})


def test_the_slowest_decides():
    services = {"a": {"healthy": 3, "takes": 9}, "b": {"healthy": 7}, "c": {"needs": {"a": "healthy", "b": "healthy"}}}
    expect_equal(Project(services).starts("c")["c"], 7)
    services["c"] = {"needs": {"a": "finished", "b": "healthy"}}
    expect_equal(Project(services).starts("c")["c"], 9)


def test_a_circle():
    circle = {"a": {"needs": {"b": "started"}}, "b": {"needs": {"c": "healthy"}}, "c": {"needs": {"b": "started"}}, "d": {}}
    with expect_raises(ValueError):
        Project(circle).starts("a")
    expect_equal(Project(circle).starts("d"), {"d": 0})


def test_a_layer_of_its_own():
    project = Project(SERVICES)
    project.write("api", "/tmp/a", "1")
    expect_equal((project.read("api", "/tmp/a"), project.read("web", "/tmp/a")), ("1", None))
    project.restart("api")
    expect_equal(project.read("api", "/tmp/a"), "1")
    project.replace("web")
    expect_equal(project.read("api", "/tmp/a"), "1")
    project.replace("api")
    expect_equal(project.read("api", "/tmp/a"), None)


def test_a_volume_outlives_its_container():
    project = Project(SERVICES)
    project.write("db", "/rows/1", "a row")
    project.replace("db")
    expect_equal(project.read("db", "/rows/1"), "a row")
    project.down()
    expect_equal(project.read("db", "/rows/1"), "a row")
    project.down(volumes=True)
    expect_equal(project.read("db", "/rows/1"), None)


def test_a_shared_volume():
    project = Project(SERVICES)
    project.write("api", "/data/day/one", "1")
    expect_equal(project.read("worker", "/in/day/one"), "1")
    expect_equal(project.read("worker", "/data/day/one"), None)
    project.write("worker", "/in/day/one", "2")
    expect_equal(project.read("api", "/data/day/one"), "2")


def test_the_deepest_volume():
    project = Project(SERVICES)
    project.write("api", "/data/tmp/x", "1")
    project.write("api", "/database", "2")
    expect_equal(project.read("worker", "/in/tmp/x"), None)
    project.replace("api")
    expect_equal((project.read("api", "/data/tmp/x"), project.read("api", "/database")), ("1", None))


def test_down_removes_every_layer():
    project = Project(SERVICES)
    project.write("web", "/a", "1")
    project.write("worker", "/a", "1")
    project.down()
    expect_equal((project.read("web", "/a"), project.read("worker", "/a")), (None, None))


def test_stop():
    project = Project(SERVICES)
    expect_equal(project.stop("api"), (0, 4))
    expect_equal(project.stop("web"), (0, 0))
    expect_equal(project.stop("db"), (137, 10))
    expect_equal(project.stop("cache"), (137, 10))
    expect_equal(project.stop("db", patience=30), (0, 25))
    expect_equal(project.stop("cache", patience=30), (137, 30))
    expect_equal(project.stop("api", patience=4), (0, 4))


def test_calls_between_services():
    project = Project(SERVICES)
    expect_equal(project.answers("web", "api", 8000), "api")
    expect_equal(project.answers("web", "api", 8080), None)
    expect_equal(project.answers("web", "db", 5432), None)
    expect_equal(project.answers("api", "db", 5432), "db")
    expect_equal(project.answers("api", "localhost", 5432), None)
    expect_equal(project.answers("db", "localhost", 5432), "db")
    expect_equal(project.answers("api", "queue", 1), None)


def test_a_service_that_only_listens_to_itself():
    project = Project(SERVICES)
    expect_equal(project.answers("api", "cache", 6379), None)
    expect_equal(project.answers("cache", "localhost", 6379), "cache")
    expect_equal(project.answers("machine", "localhost", 6379), None)


def test_calls_from_the_machine():
    project = Project(SERVICES)
    expect_equal(project.answers("machine", "localhost", 8080), "api")
    expect_equal(project.answers("machine", "localhost", 80), "web")
    expect_equal(project.answers("machine", "localhost", 8000), None)
    expect_equal(project.answers("machine", "api", 8000), None)


def test_the_default_network():
    project = Project({"a": {"port": 1}, "b": {}, "c": {"networks": ["own"]}})
    expect_equal((project.answers("b", "a", 1), project.answers("c", "a", 1)), ("a", None))
`,
        concepts: ["ops.containers", "ops.volumes", "ops.container-networks", "ops.compose"],
      },
      solution: `EVERY = "0.0.0.0"


class Project:
    """What becomes of the containers, volumes and networks of a Compose file."""

    def __init__(self, services):
        self.services = services
        self.volumes = {}
        self.layers = {}

    def starts(self, name):
        found = {}
        waiting = set()

        def ready(needed, state):
            """When a service that is needed is as it is needed."""
            service = self.services[needed]
            after = {"started": 0, "healthy": service.get("healthy", 0), "finished": service.get("takes", 0)}
            return start(needed) + after[state]

        def start(one):
            if one in waiting:
                raise ValueError(f"{one} waits for itself")
            if one not in found:
                waiting.add(one)
                needs = self.services[one].get("needs", {})
                found[one] = max((ready(needed, state) for needed, state in needs.items()), default=0)
                waiting.remove(one)
            return found[one]

        start(name)
        return found

    def place(self, name, path):
        """The dict that holds a file, and the file's name in it."""
        mounts = self.services[name].get("volumes", {})
        holding = [mount for mount in mounts if path.startswith(mount + "/")]
        if not holding:
            return self.layers.setdefault(name, {}), path
        deepest = max(holding, key=len)
        return self.volumes.setdefault(mounts[deepest], {}), path.removeprefix(deepest)

    def write(self, name, path, text):
        files, there = self.place(name, path)
        files[there] = text

    def read(self, name, path):
        files, there = self.place(name, path)
        return files.get(there)

    def restart(self, name):
        """The same container keeps its layer, and volumes are not touched."""

    def replace(self, name):
        self.layers.pop(name, None)

    def down(self, volumes=False):
        self.layers.clear()
        if volumes:
            self.volumes.clear()

    def stop(self, name, patience=10):
        needed = self.services[name].get("stops")
        if needed is not None and needed <= patience:
            return 0, needed
        return 128 + 9, patience

    def answers(self, caller, host, port):
        if caller == "machine":
            for name, service in self.services.items():
                if host == "localhost" and service.get("publish") == port and self.is_open(name):
                    return name
            return None
        if host == "localhost":
            return caller if self.services[caller].get("port") == port else None
        if host not in self.services or not self.networks(caller) & self.networks(host):
            return None
        return host if self.services[host].get("port") == port and self.is_open(host) else None

    def networks(self, name):
        return set(self.services[name].get("networks", ["default"]))

    def is_open(self, name):
        """Whether anybody but the container itself can reach its program."""
        service = self.services[name]
        return "port" in service and service.get("address", EVERY) == EVERY
`,
    },
    {
      id: "lock",
      title: "The same packages every time",
      prompt: [
        'The last step is to make the image\'s packages the same every time. `index` is a dict from each package to its versions, and from each version to a dict with `"needs"`, a dict from a package to a range, and `"hash"`, the SHA-256 of its file in hexadecimal. A range is one or more conditions with commas between, each `>=`, `<`, `==` or `!=` and a version, or it is empty, for any version. Versions compare number by number, and `2` is the same as `2.0`. Write three functions.',
        '`lock(wanted, index, old=None)` finds one version for each package that `wanted`, a dict from package to range, asks for, and for each that those need in turn, so that every range is kept. Return a dict from each package to a dict with its `"version"` and `"hash"`. `old` is an earlier lockfile of the same form. Take the packages in the order in which they are first asked for: those of `wanted`, and then each version\'s needs when it is taken. For each, try the version in `old` first, if it has one, and then the others from the newest, and go back when a package has none left. Raise a `ValueError` if no set suits everybody.',
        '`install(wanted, locked, files)` gives the list of what is installed, such as `["arrays==2.1", "trainer==2.0"]`, sorted. `files` is a dict from such a name to the bytes that arrived. Nothing may be installed, and a `ValueError` is raised, if a package of `wanted` is not in the lockfile or its version is outside the range, or if the SHA-256 of a file is not the one in the lockfile.',
        '`torch_for(drivers, builds)` picks the PyTorch for machines with these NVIDIA drivers, such as `["535.104", "580.65"]`. `builds` are names such as `"cu128"`, for CUDA 12.8, and `"cpu"`. Return the build with the newest CUDA that runs on every machine, by the least driver for each CUDA in `LEAST`, or `"cpu"` if there is none.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "lock.py",
        starterCode: `import hashlib

LEAST = {11: 450, 12: 525, 13: 580}


def lock(wanted, index, old=None):
    """One version of every package that is needed, with its hash."""
    locked = {}
    for name in wanted:
        version = max(index[name])
        locked[name] = {"version": version, "hash": index[name][version]["hash"]}
    return locked


def install(wanted, locked, files):
    """What is installed from a lockfile, if all of it is as it was locked."""
    return [f"{name}=={locked[name]['version']}" for name in wanted]


def torch_for(drivers, builds):
    """The build with the newest CUDA that runs on every machine."""
    return max(builds)
`,
        tests: `def sha(name, version):
    return hashlib.sha256(f"{name}=={version}".encode()).hexdigest()


def an_index(**packages):
    return {
        name: {version: {"needs": needs, "hash": sha(name, version)} for version, needs in versions.items()}
        for name, versions in packages.items()
    }


INDEX = an_index(
    trainer={"1.0": {"arrays": "<2"}, "1.1": {"arrays": "<2"}, "2.0": {"arrays": ">=2"}},
    tokens={"3.0": {"arrays": ">=1.9"}, "3.1": {"arrays": ">=2.1", "text": ""}},
    arrays={"1.9": {}, "1.10": {}, "2.0": {}, "2.1": {}},
    text={"0.9": {}, "0.10": {}},
    odd={"1.0": {"trainer": "==1.0", "tokens": ">=3.1"}},
    loop={"1.0": {"back": ""}},
    back={"1.0": {"loop": "<1"}, "0.9": {"loop": ">=1"}},
)


def versions(wanted, old=None, index=INDEX):
    return {name: entry["version"] for name, entry in lock(wanted, index, old).items()}


def test_the_newest_when_all_agree():
    locked = lock({"trainer": "", "tokens": ""}, INDEX)
    expect_equal(
        locked,
        {
            "trainer": {"version": "2.0", "hash": sha("trainer", "2.0")},
            "tokens": {"version": "3.1", "hash": sha("tokens", "3.1")},
            "arrays": {"version": "2.1", "hash": sha("arrays", "2.1")},
            "text": {"version": "0.10", "hash": sha("text", "0.10")},
        },
    )
    expect_equal(lock({}, INDEX), {})


def test_going_back():
    expect_equal(versions({"trainer": "<2", "tokens": ""}), {"trainer": "1.1", "tokens": "3.0", "arrays": "1.10"})
    expect_equal(versions({"tokens": "", "trainer": "<2"}), {"trainer": "1.1", "tokens": "3.0", "arrays": "1.10"})
    expect_equal(versions({"arrays": "!=2.1,!=1.10", "tokens": "", "trainer": ""}), {"arrays": "2.0", "tokens": "3.0", "trainer": "2.0"})


def test_no_set():
    for wanted in ({"trainer": "<2", "tokens": ">=3.1"}, {"odd": ""}, {"arrays": ">=3"}, {"nobody": ""}):
        with expect_raises(ValueError):
            lock(wanted, INDEX)


def test_packages_that_need_each_other():
    expect_equal(versions({"loop": ""}), {"loop": "1.0", "back": "0.9"})


def test_ranges():
    expect_equal(versions({"arrays": ">=1.9,<2"}), {"arrays": "1.10"})
    expect_equal(versions({"arrays": "==2"}), {"arrays": "2.0"})
    expect_equal(versions({"arrays": ">=1.9,<2.1,!=2"}), {"arrays": "1.10"})


def test_what_was_locked_is_kept():
    old = lock({"trainer": "<2", "tokens": ""}, INDEX)
    expect_equal(versions({"trainer": "", "tokens": ""}, old), {"trainer": "1.1", "tokens": "3.0", "arrays": "1.10"})
    expect_equal(versions({"trainer": ">=2", "tokens": ""}, old), {"trainer": "2.0", "tokens": "3.0", "arrays": "2.1"})
    expect_equal(versions({"arrays": ""}, old | {"text": {"version": "0.9", "hash": ""}}), {"arrays": "1.10"})
    gone = {"arrays": {"version": "1.5", "hash": ""}}
    expect_equal(versions({"arrays": ""}, gone), {"arrays": "2.1"})


def files_of(locked):
    return {f"{n}=={e['version']}": f"{n}=={e['version']}".encode() for n, e in locked.items()}


def test_install():
    wanted = {"trainer": "", "tokens": ""}
    locked = lock(wanted, INDEX)
    expect_equal(install(wanted, locked, files_of(locked)), ["arrays==2.1", "text==0.10", "tokens==3.1", "trainer==2.0"])


def test_a_lockfile_that_is_out_of_date():
    wanted = {"tokens": "<3.1"}
    locked = lock(wanted, INDEX)
    files = files_of(locked)
    expect_equal(install(wanted, locked, files), ["arrays==2.1", "tokens==3.0"])
    for later in ({"tokens": ">=3.1"}, {"tokens": "", "text": ""}):
        with expect_raises(ValueError):
            install(later, locked, files)


def test_a_file_that_was_changed():
    wanted = {"tokens": ""}
    locked = lock(wanted, INDEX)
    with expect_raises(ValueError):
        install(wanted, locked, files_of(locked) | {"arrays==2.1": b"arrays==2.1 "})


def test_torch():
    builds = ["cu118", "cu126", "cu130", "cu128", "cpu"]
    expect_equal(torch_for(["580.65", "590.1"], builds), "cu130")
    expect_equal(torch_for(["580.65", "535.104.05"], builds), "cu128")
    expect_equal(torch_for(["525"], builds[:2]), "cu126")
    expect_equal(torch_for(["470.82", "600.1"], builds), "cu118")
    expect_equal(torch_for(["96.43", "580.65"], builds), "cpu")
    expect_equal(torch_for(["470.82"], ["cu128", "cpu"]), "cpu")
`,
        concepts: ["ops.resolution", "ops.lockfiles", "ops.gpu-images"],
      },
      solution: `import hashlib
import operator

LEAST = {11: 450, 12: 525, 13: 580}
SIGNS = {">=": operator.ge, "==": operator.eq, "!=": operator.ne, "<": operator.lt}


def numbers(version):
    """The numbers of a version, without zeros at the end."""
    parts = [int(part) for part in version.split(".")]
    while parts and parts[-1] == 0:
        parts.pop()
    return parts


def fits(version, wanted):
    """Whether a version is in a range."""
    for condition in filter(None, wanted.split(",")):
        sign = next(s for s in SIGNS if condition.startswith(s))
        if not SIGNS[sign](numbers(version), numbers(condition.removeprefix(sign))):
            return False
    return True


def lock(wanted, index, old=None):
    """One version of every package that is needed, with its hash."""
    old = old or {}

    def search(chosen, asked):
        name = next((n for n in asked if n not in chosen), None)
        if name is None:
            return chosen
        versions = sorted(index.get(name, {}), key=numbers, reverse=True)
        kept = old.get(name, {}).get("version")
        if kept in versions:
            versions = [kept] + [v for v in versions if v != kept]
        for version in versions:
            if not all(fits(version, r) for r in asked[name]):
                continue
            needs = index[name][version]["needs"]
            more = {n: list(ranges) for n, ranges in asked.items()}
            for need, r in needs.items():
                more.setdefault(need, []).append(r)
            now = chosen | {name: version}
            if all(fits(now[n], r) for n, r in needs.items() if n in now):
                found = search(now, more)
                if found is not None:
                    return found
        return None

    found = search({}, {name: [r] for name, r in wanted.items()})
    if found is None:
        raise ValueError("no set of versions suits everybody")
    return {name: {"version": v, "hash": index[name][v]["hash"]} for name, v in found.items()}


def install(wanted, locked, files):
    """What is installed from a lockfile, if all of it is as it was locked."""
    for name, r in wanted.items():
        if name not in locked or not fits(locked[name]["version"], r):
            raise ValueError(f"the lockfile is out of date for {name}")
    names = []
    for name, entry in locked.items():
        full = f"{name}=={entry['version']}"
        if hashlib.sha256(files[full]).hexdigest() != entry["hash"]:
            raise ValueError(f"{full} is not the file that was locked")
        names.append(full)
    return sorted(names)


def torch_for(drivers, builds):
    """The build with the newest CUDA that runs on every machine."""
    oldest = min(int(driver.split(".")[0]) for driver in drivers)
    cudas = [(int(b[2:-1]), int(b[-1]), b) for b in builds if b.startswith("cu")]
    fit = [cuda for cuda in cudas if oldest >= LEAST[cuda[0]]]
    return max(fit)[2] if fit else "cpu"
`,
    },
  ],
};
