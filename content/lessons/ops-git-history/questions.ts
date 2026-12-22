import "server-only";
import { amount, empty, saving, session, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const COPY = { concept: "ops.rebase", slot: "rb-copy" };
const SHARED = { concept: "ops.rebase", slot: "rb-shared" };
const AMEND = { concept: "ops.fixups", slot: "fx-amend" };
const SQUASH = { concept: "ops.fixups", slot: "fx-squash" };
const RESET = { concept: "ops.undo", slot: "un-reset" };
const REVERT = { concept: "ops.undo", slot: "un-revert" };

/** The questions written for Rewriting history, each served as written. */
export const questions = [
  // Rebase.
  session(
    { ...COPY, id: "rb-order", seconds: 50 },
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
      "git log --format=%s",
    ],
    "Train\nLoad data\nAdd CI\nStart",
    ["Add CI\nTrain\nLoad data\nStart", "Train\nLoad data\nStart", "Load data\nTrain\nAdd CI\nStart"],
    {
      explanation:
        "The two commits of feature are copied on top of main, in their old order, so Add CI comes below them. The log shows the newest first.",
      hints: ["What does the first copy have as its parent?", "Which end does git log begin at?"],
    },
  ),
  amount(
    { ...COPY, id: "rb-new-ids", seconds: 40 },
    "Your branch has 5 commits that `main` lacks. `main` has gained 3 since you began. You run `git rebase main` and nothing conflicts. How many new commits does Git make?",
    5,
    [3, 8, 1],
    {
      explanation:
        "One copy for each of your commits. The three on main are used as they are, and there is no merge commit.",
      hints: ["Which commits are copied?", "Do main's own commits change?"],
    },
  ),
  term(
    { ...COPY, id: "rb-why-id", seconds: 45 },
    "After a rebase your last commit makes the same change, with the same message and the same author, and has another id. The files around it apart, what in the commit is different?",
    "its parent",
    ["its branch", "its remote", "its change"],
    {
      accept: ["the parent", "parent", "its parent's id", "the parent's id", "its parent commit"],
      explanation:
        "A commit holds its parent's id, and its own id is a hash of all it holds. A copy has another parent, so it has another id. The branch's name is not in the commit at all.",
      hints: ["What does a commit hold besides its files and its message?", "What did the rebase move it onto?"],
    },
  ),
  term(
    { ...SHARED, id: "rb-lease", seconds: 40 },
    "You have rebased the branch of your open pull request. Which option of `git push` replaces the branch on the server, but refuses if somebody has pushed to it since you last looked?",
    "--force-with-lease",
    ["--force", "--rebase", "--no-ff"],
    {
      explanation:
        "The lease is on what you last saw: Git replaces the branch only if it is still where your origin/feature says. --force replaces it whatever is there.",
      hints: ["One option forces it blindly.", "The careful one has a longer name."],
    },
  ),
  term(
    { ...SHARED, id: "rb-abort", seconds: 35 },
    "A rebase has stopped at the third conflict, and you want everything back as it was before you started it. What do you run?",
    "git rebase --abort",
    ["git rebase --continue", "git rebase --skip", "git merge --abort"],
    {
      explanation:
        "--abort ends the rebase and puts the branch back on its old commits. --continue goes on to the next commit, and --skip leaves the present one out.",
      hints: ["You want to give the whole thing up.", "It is an option of the command you are in the middle of."],
    },
  ),
  typedNumber(
    { ...COPY, id: "rb-middle", seconds: 75 },
    "A branch has 7 commits. With an interactive rebase you change the message of the 3rd, counted from the oldest, and leave the rest as they are. How many of the 7 have a new id?",
    5,
    {
      explanation:
        "The 3rd has another message, so another id. The 4th has the 3rd as its parent, so it changes too, and so on to the 7th: 7 − 2 = 5. The first two are not touched.",
      hints: ["What does the 4th commit hold that has changed?", "Do the commits before the 3rd depend on it?"],
    },
  ),
  typedSession(
    { ...COPY, id: "rb-both-ways", seconds: 100 },
    [
      "git init -q",
      ...saving("a.txt", "1", "Start"),
      "git switch -q -c feature",
      ...saving("b.txt", "1", "Load data"),
      ...saving("c.txt", "1", "Train"),
      "git switch -q main",
      ...saving("d.txt", "1", "Add CI"),
      "git switch -q -c joined feature",
      'git merge -q -m "Join" main',
      "git rev-list --count HEAD",
      "git switch -q feature",
      "git rebase -q main",
      "git rev-list --count HEAD",
      "git diff --name-only feature joined | wc -l",
    ],
    "5\n4\n0",
    {
      explanation:
        "Merged, the history has Start, Load data, Train, Add CI and the merge commit: 5. Rebased, it has the first four and no merge commit: 4. Both end with the same files, so the difference between them is empty.",
      hints: [
        "Count the commits each branch reaches, the merge commit too.",
        "Does it matter to the files in which way the work was brought together?",
      ],
    },
  ),
  typedWord(
    { ...SHARED, id: "rb-refused", seconds: 60 },
    "A push is refused after your rebase, though nobody else has touched the branch. Git will move a branch on the server only in one way unless you force it. What is a move of that kind called?",
    "a fast-forward",
    {
      accept: ["fast-forward", "fast forward", "a fast forward", "ff"],
      explanation:
        "The server's branch would have to leave its commits behind, since the copies do not have them in their history. That is not a fast-forward, so you have to say that you mean it.",
      hints: [
        "It is what a merge does when one side has nothing new.",
        "The branch only moves on to commits that build on its own.",
      ],
    },
  ),
  writes(
    { ...COPY, id: "rb-write", difficulty: 0.75 },
    "`commits` is a dict from a commit's id to `(parent, change)`, where the first commit's parent is `None`. Write `rebase(commits, branch, onto)`, where `branch` and `onto` are ids. Copy each commit that `branch` reaches and `onto` does not onto `onto`, oldest first, leaving out any whose change is already among those `onto` reaches. Name each copy with `new_id(parent, change)`, add it to `commits`, and return the id the branch is on at the end. Nothing already in `commits` is changed or removed.",
    {
      fileName: "rebase.py",
      starterCode: `import hashlib


def new_id(parent, change):
    return hashlib.sha1(f"{parent} {change}".encode()).hexdigest()[:7]


def rebase(commits, branch, onto):
    """Copy the branch's own commits onto another, and return its new last id."""
    return onto
`,
      tests: `def repo(*lines):
    commits = {}
    for id, parent, change in lines:
        commits[id] = (parent, change)
    return commits


def small():
    return repo(
        ("a", None, "start"),
        ("b", "a", "add CI"),
        ("x", "a", "load data"),
        ("y", "x", "train"),
    )


def changes(commits, id):
    found = []
    while id is not None:
        id, change = commits[id]
        found.append(change)
    return found


def test_the_line_after_it():
    commits = small()
    top = rebase(commits, "y", "b")
    expect_equal(changes(commits, top), ["train", "load data", "add CI", "start"])


def test_the_copies_are_named_by_their_parents():
    commits = small()
    top = rebase(commits, "y", "b")
    first = new_id("b", "load data")
    expect_equal(top, new_id(first, "train"))
    expect_equal(commits[first], ("b", "load data"))


def test_the_old_commits_are_still_there():
    commits = small()
    rebase(commits, "y", "b")
    old = small()
    expect_equal({id: commits[id] for id in old}, old)
    expect_equal(len(commits), 6)


def test_a_change_already_there_is_left_out():
    commits = small()
    commits["c"] = ("b", "load data")
    top = rebase(commits, "y", "c")
    expect_equal(changes(commits, top), ["train", "load data", "add CI", "start"])
    expect_equal(top, new_id("c", "train"))


def test_a_branch_with_nothing_of_its_own():
    commits = small()
    expect_equal(rebase(commits, "a", "b"), "b")
    expect_equal(len(commits), 4)


def test_a_long_branch():
    commits = {"0": (None, "start"), "m": ("0", "main")}
    for i in range(1, 2001):
        commits[str(i)] = (str(i - 1), f"step {i}")
    top = rebase(commits, "2000", "m")
    expect_equal(changes(commits, top)[:2], ["step 2000", "step 1999"])
    expect_equal(changes(commits, top)[-3:], ["step 1", "main", "start"])
`,
      solution: `import hashlib


def new_id(parent, change):
    return hashlib.sha1(f"{parent} {change}".encode()).hexdigest()[:7]


def rebase(commits, branch, onto):
    """Copy the branch's own commits onto another, and return its new last id."""
    reached, done = set(), set()
    at = onto
    while at is not None:
        reached.add(at)
        at, change = commits[at]
        done.add(change)
    mine = []
    at = branch
    while at is not None and at not in reached:
        at, change = commits[at]
        mine.append(change)
    top = onto
    for change in reversed(mine):
        if change in done:
            continue
        copy = new_id(top, change)
        commits[copy] = (top, change)
        top = copy
    return top
`,
      hints: [
        "Follow the parents from `onto` first, and keep both the ids and the changes you meet.",
        "Then follow the parents from `branch`, and stop at the first id that `onto` reaches.",
        "You met the branch's commits newest first, and must copy them oldest first. Each copy is the next one's parent.",
      ],
    },
  ),

  // Amend, fixup and squash.
  session(
    { ...AMEND, id: "fx-amend-log", seconds: 45 },
    [
      "git init -q",
      empty("Load data"),
      empty("Trian"),
      'git commit -q --amend --allow-empty -m "Train"',
      empty("Add eval"),
      "git log --format=%s",
    ],
    "Add eval\nTrain\nLoad data",
    ["Add eval\nTrain\nTrian\nLoad data", "Add eval\nTrian\nLoad data", "Load data\nTrain\nAdd eval"],
    {
      explanation:
        "The amended commit takes the place of the one before it, so the misspelt message is no longer in the history. The commit after it is an ordinary one.",
      hints: ["Does --amend add a commit, or replace one?", "The log begins with the newest."],
    },
  ),
  session(
    { ...AMEND, id: "fx-forgotten-file", seconds: 50 },
    [
      "git init -q",
      "echo 1 > model.py",
      "echo 1 > test_model.py",
      "git add model.py",
      'git commit -q -m "Add model"',
      "git add test_model.py",
      "git commit -q --amend --no-edit",
      "git rev-list --count HEAD",
      "git show --name-only --format=%s HEAD",
    ],
    "1\nAdd model\n\nmodel.py\ntest_model.py",
    ["2\nAdd model\n\ntest_model.py", "1\nAdd model\n\ntest_model.py", "2\nAdd model\n\nmodel.py\ntest_model.py"],
    {
      explanation:
        "--amend makes one commit out of the last one and what is staged, and --no-edit keeps its message. So there is still one commit, and it now holds both files.",
      hints: ["How many commits are there after an amend?", "Does the new commit keep what the old one held?"],
    },
  ),
  term(
    { ...SQUASH, id: "fx-which-word", seconds: 40 },
    "In the list of an interactive rebase, a line says `pick` and the commit is called “typo”. You want its change to go into the commit above it, and its message to be forgotten. Which word do you put in place of `pick`?",
    "fixup",
    ["squash", "drop", "reword"],
    {
      accept: ["f"],
      explanation:
        "fixup joins the commit to the one above and drops its message. squash joins it too, but keeps both messages for you to edit, and drop would lose the change as well.",
      hints: ["Two of the words join a commit to the one above.", "They differ in what becomes of the message."],
    },
  ),
  term(
    { ...SQUASH, id: "fx-list-order", seconds: 40 },
    "You run `git rebase -i main` on a branch of four commits. Which commit is on the first line of the list?",
    "the oldest",
    ["the newest", "the last one on main", "the one with the fewest changes"],
    {
      accept: ["oldest", "the oldest one", "the oldest commit", "the first", "the first commit", "the first one"],
      explanation:
        "The commits will be made again in the order of the lines, and the oldest has to be made first. git log shows them the other way round.",
      hints: ["The list is carried out from top to bottom.", "Which copy must exist before the next can be made?"],
    },
  ),
  typedSession(
    { ...SQUASH, id: "fx-autosquash", seconds: 100 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      ...saving("load.py", "1", "Load data"),
      ...saving("train.py", "1", "Train"),
      "echo 2 > load.py",
      "git commit -q -a --fixup HEAD~1",
      "git rebase -q --autosquash main",
      "git log --format=%s",
      "git show HEAD:load.py",
    ],
    "Train\nLoad data\nStart\n2",
    {
      explanation:
        "The fixup corrects HEAD~1, which was Load data when it was made. The rebase moves it next to Load data and folds it in, so three commits are left, and load.py holds 2 from Load data on.",
      hints: ["What did HEAD~1 name when the fixup was made?", "Does a folded commit still show in the log?"],
    },
  ),
  typedSession(
    { ...SQUASH, id: "fx-list-edited", seconds: 110, difficulty: 0.75 },
    [
      "git init -q",
      empty("Start"),
      "git switch -q -c feature",
      ...saving("load.py", "1", "Load data"),
      ...saving("notes.txt", "1", "Private notes"),
      ...saving("train.py", "1", "Train"),
      "GIT_SEQUENCE_EDITOR='sed -i 2d' git rebase -q -i main",
      "git log --format=%s",
      "ls",
    ],
    "Train\nLoad data\nStart\nload.py\ntrain.py",
    {
      explanation:
        "The list has a line each for Load data, Private notes and Train, oldest first, so its second line is Private notes. A commit whose line is gone is not made again, as if it said drop. Its file goes with it.",
      hints: [
        "GIT_SEQUENCE_EDITOR is what Git opens the list with. Here that is no editor but `sed -i 2d`, which deletes the second line.",
        "The list begins with the oldest commit.",
        "What becomes of a file that only one commit added?",
      ],
    },
  ),
  typedNumber(
    { ...SQUASH, id: "fx-count", seconds: 80 },
    "An interactive rebase has this list:\n\n```\npick 1a Load data\nfixup 2b typo\npick 3c Train\nsquash 4d Log the loss\nfixup 5e fix the log\ndrop 6f Debug prints\npick 7a Add eval\n```\n\nHow many commits does the branch have of its own afterwards?",
    3,
    {
      explanation:
        "Each pick starts a commit, and squash and fixup join the one above: Load data with 2b, Train with 4d and 5e, and Add eval. The dropped one is gone. That is 3.",
      hints: ["Which words start a new commit?", "Two fixes in a row join the same commit."],
    },
  ),
  writes(
    { ...SQUASH, id: "fx-autosquash-write", difficulty: 0.5 },
    "`messages` holds the messages of a branch's commits, oldest first. Write `todo(messages)`, which returns the list `--autosquash` would make: pairs of a word and a message. An ordinary commit is `pick`. One whose message is `fixup! ` or `squash! ` and then the message of an earlier commit moves to just after that commit, and after any that were moved there before it, with the word `fixup` or `squash`. If no earlier ordinary commit has that message, it stays where it is, as a `pick`. If several have it, the last of them before it is meant.",
    {
      fileName: "autosquash.py",
      starterCode: `def todo(messages):
    """Return (word, message) for each commit, the corrections beside what they correct."""
    return [("pick", m) for m in messages]
`,
      tests: `def test_nothing_to_move():
    expect_equal(todo(["Load data", "Train"]), [("pick", "Load data"), ("pick", "Train")])


def test_a_fixup_moves_up():
    expect_equal(
        todo(["Load data", "Train", "fixup! Load data"]),
        [("pick", "Load data"), ("fixup", "fixup! Load data"), ("pick", "Train")],
    )


def test_two_for_one_commit_keep_their_order():
    expect_equal(
        todo(["A", "B", "squash! A", "C", "fixup! A"]),
        [("pick", "A"), ("squash", "squash! A"), ("fixup", "fixup! A"), ("pick", "B"), ("pick", "C")],
    )


def test_one_for_each():
    expect_equal(
        todo(["A", "B", "fixup! B", "fixup! A"]),
        [("pick", "A"), ("fixup", "fixup! A"), ("pick", "B"), ("fixup", "fixup! B")],
    )


def test_nothing_to_correct():
    expect_equal(todo(["fixup! Train", "Train"]), [("pick", "fixup! Train"), ("pick", "Train")])


def test_the_last_of_two_with_one_message():
    expect_equal(
        todo(["wip", "Train", "wip", "Eval", "fixup! wip"]),
        [("pick", "wip"), ("pick", "Train"), ("pick", "wip"), ("fixup", "fixup! wip"), ("pick", "Eval")],
    )


def test_the_list_is_left_alone():
    messages = ["A", "B", "fixup! A"]
    todo(messages)
    expect_equal(messages, ["A", "B", "fixup! A"])
`,
      solution: `def todo(messages):
    """Return (word, message) for each commit, the corrections beside what they correct."""
    groups = []
    for message in messages:
        word, mark, wanted = message.partition("! ")
        if mark and word in ("fixup", "squash"):
            group = next((g for g in reversed(groups) if g[0][1] == wanted), None)
            if group is not None:
                group.append((word, message))
                continue
        groups.append([("pick", message)])
    return [line for group in groups for line in group]
`,
      hints: [
        "Keep a list of groups, each starting with a pick. A correction joins the end of a group.",
        "To find the last commit with that message, look through the groups from the end.",
        "`message.partition('! ')` gives the word, the mark and the rest. Without a mark the middle one is empty.",
      ],
    },
  ),
  writes(
    { ...AMEND, id: "fx-todo-run", difficulty: 0.75 },
    "Write `carry_out(todo)`. `todo` is a list of triples, a word, a message and a list of changes, from the oldest commit to the newest. `pick` starts a commit. `fixup` and `squash` add their changes to the commit above, and `squash` also adds its message, on a new line. `drop` leaves the commit out. Return the commits as `(message, changes)` pairs. If a `fixup` or a `squash` has no commit above it, raise `ValueError`.",
    {
      fileName: "carry_out.py",
      starterCode: `def carry_out(todo):
    """Return the commits that an interactive rebase makes."""
    return [(message, changes) for word, message, changes in todo]
`,
      tests: `def test_all_picked():
    expect_equal(carry_out([("pick", "A", [1]), ("pick", "B", [2, 3])]), [("A", [1]), ("B", [2, 3])])


def test_fixup_and_squash():
    expect_equal(
        carry_out([("pick", "A", [1]), ("fixup", "typo", [2]), ("squash", "and B", [3]), ("pick", "C", [4])]),
        [("A\\nand B", [1, 2, 3]), ("C", [4])],
    )


def test_a_dropped_commit_is_not_the_one_above():
    expect_equal(
        carry_out([("pick", "A", [1]), ("drop", "Debug", [9]), ("fixup", "typo", [2])]),
        [("A", [1, 2])],
    )


def refused(todo):
    try:
        carry_out(todo)
    except ValueError:
        return True
    return False


def test_nothing_above():
    expect_equal(refused([("fixup", "typo", [1]), ("pick", "A", [2])]), True)
    expect_equal(refused([("drop", "A", [1]), ("squash", "B", [2])]), True)
    expect_equal(refused([("drop", "A", [1]), ("pick", "B", [2])]), False)


def test_the_todo_is_left_alone():
    todo = [("pick", "A", [1]), ("fixup", "typo", [2])]
    carry_out(todo)
    expect_equal(todo, [("pick", "A", [1]), ("fixup", "typo", [2])])


def test_nothing_to_do():
    expect_equal(carry_out([]), [])
`,
      solution: `def carry_out(todo):
    """Return the commits that an interactive rebase makes."""
    made = []
    for word, message, changes in todo:
        if word == "drop":
            continue
        if word == "pick":
            made.append((message, list(changes)))
            continue
        if not made:
            raise ValueError(f"nothing above to {word} into")
        above, held = made.pop()
        if word == "squash":
            above = f"{above}\\n{message}"
        made.append((above, held + changes))
    return made
`,
      hints: [
        "Build a new list of commits. The commit above is the last one in it.",
        "A dropped commit never joins the list, so what comes after it looks further up without your doing anything.",
        "Take care not to add to a list of changes that belongs to `todo`.",
      ],
    },
  ),

  // Reset and revert.
  session(
    { ...RESET, id: "un-soft", seconds: 50 },
    [
      "git init -q",
      ...saving("a.txt", "1", "One"),
      ...saving("b.txt", "1", "Two"),
      ...saving("c.txt", "1", "Three"),
      "git reset -q --soft HEAD~2",
      'git commit -q -m "Two and three"',
      "git log --format=%s",
      "ls",
    ],
    "Two and three\nOne\na.txt\nb.txt\nc.txt",
    ["Two and three\nOne\na.txt", "Two and three\nThree\nTwo\nOne\na.txt\nb.txt\nc.txt", "One\na.txt\nb.txt\nc.txt"],
    {
      explanation:
        "--soft moves the branch back to One and leaves the changes of the other two staged. The next commit takes them all, so three commits have become two, and no file is lost.",
      hints: ["Where is the branch after the reset?", "What is staged at that moment?"],
    },
  ),
  term(
    { ...RESET, id: "un-hard", seconds: 40 },
    "Which option of `git reset` can destroy work that you have never committed?",
    "--hard",
    ["--soft", "--mixed", "--keep"],
    {
      explanation:
        "--hard makes the files what the commit has, and a change that was in no commit is nowhere else. --soft and --mixed leave the files alone, and --keep refuses if it would touch such a change.",
      hints: ["Two of them never touch your files.", "It is the only one that asks nothing."],
    },
  ),
  session(
    { ...RESET, id: "un-into-one", seconds: 50 },
    [
      "git init -q",
      ...saving("load.py", "1", "Load data"),
      ...saving("train.py", "1", "Train"),
      ...saving("train.py", "2", "Fix train"),
      ...saving("train.py", "3", "Fix it again"),
      "git reset -q --soft HEAD~3",
      'git commit -q -m "Train a model"',
      "git log --format=%s",
      "cat train.py",
    ],
    "Train a model\nLoad data\n3",
    ["Train a model\nLoad data\n1", "Train a model\nTrain\nLoad data\n3", "Train a model\nLoad data"],
    {
      explanation:
        "The branch goes back three commits, to Load data, and everything those three changed is still staged. One commit takes it all, with train.py as the last of them left it.",
      hints: ["Which commit is HEAD~3?", "What does --soft do to the files?"],
    },
  ),
  term(
    { ...RESET, id: "un-default", seconds: 40 },
    "You run `git reset HEAD~1` and give no other option. Where are the changes of the commit you took back?",
    "in your files",
    ["in the staging area", "in a new commit", "nowhere"],
    {
      accept: [
        "files",
        "the files",
        "in the files",
        "in my files",
        "the working tree",
        "in the working tree",
        "working tree",
      ],
      explanation:
        "With no option it is --mixed: the branch moves back and the staging area is emptied, but your files are left as they were. git add stages the changes again.",
      hints: [
        "With no option, a reset is the middle one of the three.",
        "--soft would keep them staged, and --hard would throw them away.",
      ],
    },
  ),
  term(
    { ...REVERT, id: "un-public", seconds: 40 },
    "A commit on `main` that everyone has pulled turns out to be wrong. Which Git command undoes it without taking anything out of the history?",
    "git revert",
    ["git reset", "git restore", "git commit --amend"],
    {
      accept: ["revert"],
      explanation:
        "git revert makes a new commit with the opposite change, which reaches everyone with their next pull. A reset would take away a commit that others still have.",
      hints: ["The history is only added to.", "It makes a commit of its own."],
    },
  ),
  session(
    { ...REVERT, id: "un-revert-middle", seconds: 60 },
    [
      "git init -q",
      ...saving("a.txt", "1", "One"),
      ...saving("b.txt", "1", "Two"),
      ...saving("c.txt", "1", "Three"),
      "git revert --no-edit HEAD~1 > /dev/null",
      "ls",
      "git rev-list --count HEAD",
    ],
    "a.txt\nc.txt\n4",
    ["a.txt\n4", "a.txt\nc.txt\n2", "a.txt\nb.txt\nc.txt\n4"],
    {
      explanation:
        "HEAD~1 is Two, which added b.txt, so its opposite deletes b.txt. Three is not touched. The revert is a commit of its own, the fourth.",
      hints: ["Which commit is HEAD~1?", "Does a revert take commits away, or add one?"],
    },
  ),
  typedSession(
    { ...RESET, id: "un-three-ways", seconds: 110 },
    [
      "git init -q",
      ...saving("a.txt", "1", "One"),
      ...saving("a.txt", "2", "Two"),
      ...saving("a.txt", "3", "Three"),
      "git reset -q HEAD~1",
      "cat a.txt",
      "git show HEAD:a.txt",
      "git reset -q --hard HEAD~1",
      "cat a.txt",
    ],
    "3\n2\n1",
    {
      explanation:
        "The first reset is --mixed: the branch is on Two, whose a.txt holds 2, and the file in the folder still says 3. The second goes back one more, to One, and --hard makes the file say what One has.",
      hints: [
        "What does a reset do to your files when you give no option?",
        "HEAD~1 is counted from where HEAD is now.",
      ],
    },
  ),
  typedWord(
    { ...REVERT, id: "un-twice", seconds: 70 },
    "A commit called `Cache the tokens` was reverted because of a fault elsewhere. The fault is mended, and you want the change back on `main`, which others share. Which commit do you revert? Give its message, as Git writes it by itself.",
    'Revert "Cache the tokens"',
    {
      accept: ["Revert 'Cache the tokens'", "Revert Cache the tokens", "the revert"],
      explanation:
        "The revert is a commit like any other, so it can be reverted too, and the opposite of the opposite is the change itself. Reverting Cache the tokens again would find nothing to undo.",
      hints: ["The change was taken out by a commit.", "What is that commit called?"],
    },
  ),
  writes(
    { ...RESET, id: "un-reset-write", difficulty: 0.5 },
    'Write `reset(repo, steps, mode)`. `repo` is a dict: `"commits"` is a list of snapshots, the newest last, where a snapshot is a dict from a file\'s name to its text; `"staged"` is the snapshot the next commit would take; and `"folder"` is what is in the files. Take the last `steps` commits off, and set the rest as `git reset` does for `mode`, which is `"soft"`, `"mixed"` or `"hard"`. In a hard reset a file that neither the staging area nor the commit knows, an untracked one, stays in the folder. At least one commit must be left, and otherwise raise `ValueError` and change nothing.',
    {
      fileName: "reset.py",
      starterCode: `def reset(repo, steps, mode="mixed"):
    """Move the branch back, and the staging area and the folder with it as mode says."""
    repo["commits"] = repo["commits"][:-steps]
`,
      tests: `def example():
    return {
        "commits": [{"a": "1"}, {"a": "2"}, {"a": "2", "b": "1"}],
        "staged": {"a": "3", "b": "1"},
        "folder": {"a": "4", "b": "1", "notes": "mine"},
    }


def after(steps, mode):
    repo = example()
    reset(repo, steps, mode)
    return repo


def test_soft_moves_the_branch_alone():
    repo = after(1, "soft")
    expect_equal(repo["commits"], [{"a": "1"}, {"a": "2"}])
    expect_equal([repo["staged"], repo["folder"]], [example()["staged"], example()["folder"]])


def test_mixed_unstages():
    repo = after(2, "mixed")
    expect_equal(repo["commits"], [{"a": "1"}])
    expect_equal([repo["staged"], repo["folder"]], [{"a": "1"}, example()["folder"]])


def test_mixed_is_the_default():
    repo = example()
    reset(repo, 1)
    expect_equal([repo["staged"], repo["folder"]], [{"a": "2"}, example()["folder"]])


def test_hard_sets_the_files_too():
    repo = after(1, "hard")
    expect_equal(repo["staged"], {"a": "2"})
    expect_equal(repo["folder"], {"a": "2", "notes": "mine"})


def test_hard_brings_back_a_deleted_file():
    repo = {"commits": [{"a": "1", "b": "1"}, {"a": "1"}], "staged": {"a": "1"}, "folder": {}}
    reset(repo, 1, "hard")
    expect_equal(repo["folder"], {"a": "1", "b": "1"})


def test_no_steps_at_all():
    repo = after(0, "hard")
    expect_equal(len(repo["commits"]), 3)
    expect_equal(repo["folder"], {"a": "2", "b": "1", "notes": "mine"})


def test_a_commit_must_be_left():
    repo = example()
    try:
        reset(repo, 3, "hard")
    except ValueError:
        expect_equal(repo, example())
        return
    raise AssertionError("nothing was left, and no error raised")


def test_a_later_change_leaves_the_commit_alone():
    repo = after(1, "hard")
    repo["folder"]["a"] = "9"
    repo["staged"]["a"] = "8"
    expect_equal(repo["commits"][-1], {"a": "2"})
`,
      solution: `def reset(repo, steps, mode="mixed"):
    """Move the branch back, and the staging area and the folder with it as mode says."""
    left = len(repo["commits"]) - steps
    if left < 1:
        raise ValueError("no commit would be left")
    repo["commits"] = repo["commits"][:left]
    if mode == "soft":
        return
    commit = repo["commits"][-1]
    if mode == "hard":
        known = set(repo["staged"]) | set(commit)
        untracked = {name: text for name, text in repo["folder"].items() if name not in known}
        repo["folder"] = {**untracked, **commit}
    repo["staged"] = dict(commit)
`,
      hints: [
        "Count how many commits are left, rather than slicing with `-steps`, which goes wrong when `steps` is 0.",
        "Work out which files are untracked before you change the staging area, for it is what knows them.",
        "Give the staging area and the folder dicts of their own, so that a later change does not reach into a commit.",
      ],
    },
  ),
  writes(
    { ...REVERT, id: "un-may-rewrite", difficulty: 0.75 },
    'Write `how_to_undo(parents, remotes, commit)`. `parents` is a dict from each commit\'s id to a list of its parents\' ids. `remotes` is a dict from each remote-tracking branch, such as `origin/main`, to the id it is on. Return `"reset"` if no remote-tracking branch reaches `commit`, so that nobody else can have it, and otherwise `"revert"`.',
    {
      fileName: "undo.py",
      starterCode: `def how_to_undo(parents, remotes, commit):
    """Say whether a commit may be taken out of the history or must be reverted."""
    return "revert" if commit in remotes.values() else "reset"
`,
      tests: `parents = {
    "a": [],
    "b": ["a"],
    "c": ["b"],
    "x": ["a"],
    "y": ["x"],
    "m": ["b", "x"],
    "n": ["m"],
}


def test_never_pushed():
    expect_equal(how_to_undo(parents, {"origin/main": "b"}, "c"), "reset")


def test_the_remote_branch_is_on_it():
    expect_equal(how_to_undo(parents, {"origin/main": "b"}, "b"), "revert")


def test_the_remote_branch_is_past_it():
    expect_equal(how_to_undo(parents, {"origin/main": "c"}, "a"), "revert")


def test_reached_through_the_second_parent():
    expect_equal(how_to_undo(parents, {"origin/main": "n"}, "x"), "revert")
    expect_equal(how_to_undo(parents, {"origin/main": "n"}, "y"), "reset")


def test_any_remote_branch_counts():
    expect_equal(how_to_undo(parents, {"origin/main": "a", "origin/feature": "y"}, "x"), "revert")


def test_no_remotes():
    expect_equal(how_to_undo(parents, {}, "a"), "reset")


def test_many_merges():
    many = {"0": []}
    for i in range(1, 60):
        many[f"l{i}"] = [str(i - 1)]
        many[f"r{i}"] = [str(i - 1)]
        many[str(i)] = [f"l{i}", f"r{i}"]
    expect_equal(how_to_undo(many, {"origin/main": "59"}, "0"), "revert")
    expect_equal(how_to_undo(many, {"origin/main": "58"}, "59"), "reset")
`,
      solution: `def how_to_undo(parents, remotes, commit):
    """Say whether a commit may be taken out of the history or must be reverted."""
    seen = set()
    waiting = list(remotes.values())
    while waiting:
        id = waiting.pop()
        if id == commit:
            return "revert"
        if id not in seen:
            seen.add(id)
            waiting.extend(parents[id])
    return "reset"
`,
      hints: [
        "A branch reaches the commit it is on, that commit's parents, their parents, and so on.",
        "It is a search in a graph. Start it from every remote-tracking branch at once.",
        "Keep what you have seen, or a history with many merges will take you the same way over and over.",
      ],
    },
  ),
];
