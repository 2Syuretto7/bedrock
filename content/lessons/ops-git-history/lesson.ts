import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-git-history",
  title: "Rewriting history",
  dek: "A branch is read by others before it lands, and a tidy one is read better. Learn to move your commits onto the newest main, to fold corrections into the commits they correct, and to undo a commit in the one way that is safe once others have it.",
  minutes: 55,
  teaches: [
    {
      id: "ops.rebase",
      title:
        "Rebase: git rebase main takes the commits your branch has and main lacks, and makes a copy of each on top of main, oldest first; a commit's id covers its parent, so every copy has a new id, though it makes the same change; the result is a straight line with no merge commit; a conflict stops it at one commit, to be settled and continued with --continue or given up with --abort; since the old commits are replaced, rebase only commits that nobody else builds on, and push the branch with --force-with-lease, which refuses if someone has pushed to it since you last looked",
    },
    {
      id: "ops.fixups",
      title:
        "Tidying commits: git commit --amend replaces the last commit with one that has the staged changes too; git commit --fixup X notes that a commit corrects X, and git rebase --autosquash moves it next to X and folds it in; in an interactive rebase, git rebase -i, each commit has a line that says pick, reword, squash, fixup or drop, from the oldest to the newest; the aim is a branch of a few commits that each do one thing and pass the tests",
    },
    {
      id: "ops.undo",
      title:
        "Undoing: git reset moves the branch back to an earlier commit, with --soft keeping the changes staged, --mixed, the default, keeping them in the files only, and --hard throwing them away; it takes commits out of the history, so it is for commits you have not shared; git revert makes a new commit that does the opposite of an old one and leaves the history as it was, so it is what a shared branch needs",
    },
  ],
  requires: ["py.git-branches", "py.git-merge", "py.git-remotes", "py.git-objects"],
  revisits: ["py.git-commits", "py.git-pull-requests", "design.pull-requests", "ds.linked-lists", "sql.migrations"],
  links: [
    {
      type: "contrasts",
      from: "py.git-merge",
      to: "ops.rebase",
      note: "A merge keeps both lines of work and joins them with a commit of two parents. A rebase writes one line of work again, as if it had begun where the other ends.",
    },
    {
      type: "applies",
      from: "py.git-objects",
      to: "ops.rebase",
      note: "A commit is named by a hash of its files, its message and its parent. Give it another parent and it is another commit, and so is every one after it.",
    },
    {
      type: "applies",
      from: "design.pull-requests",
      to: "ops.fixups",
      note: "A change is easiest to review as a few commits that each do one thing. Fixups are how a branch that grew by trial and error comes to look like that.",
    },
    {
      type: "contrasts",
      from: "sql.migrations",
      to: "ops.undo",
      note: "A migration that others have run is never edited, only followed by another that puts things right, as a commit that others have is reverted and not removed.",
    },
  ],
  tries: [
    {
      id: "gh-try-ids",
      fileName: "ids.py",
      code: `import hashlib


def commit_id(parent, change):
    return hashlib.sha1(f"{parent} {change}".encode()).hexdigest()[:7]


def chain(base, changes):
    ids = []
    for change in changes:
        base = commit_id(base, change)
        ids.append(base)
    return ids


changes = ["load data", "add model", "train"]
print(chain("start", changes))
print(chain("newer main", changes))
`,
    },
  ],
});
