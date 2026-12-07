import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-git",
  title: "Git: snapshots and history",
  dek: "Keep every version of a project with Git: the folder, the staging area and the commits, the commands that move a change between them, and how Git names each file, folder and commit by a hash of what it holds, so that equal content has one name and history cannot change unseen.",
  minutes: 55,
  teaches: [
    {
      id: "py.git-commits",
      title:
        "Commits: git init, add and commit move a change from the folder to the staging area to a snapshot; git status --short and git log --oneline say where things stand; git restore takes a change back",
    },
    {
      id: "py.git-objects",
      title:
        "Git's objects: blobs for files, trees for folders and commits for snapshots, each named by the SHA-1 of what it holds, so equal content shares one id, any change makes a new one, and a commit's id fixes its whole history",
    },
  ],
  requires: ["py.shell-files", "py.shell-pipes", "py.argv"],
  revisits: ["py.dicts", "py.strings", "py.shell-streams", "py.argparse", "py.mutants", "py.tdd", "py.files-write"],
  links: [
    {
      type: "applies",
      from: "py.dicts",
      to: "py.git-objects",
      note: "Git's store is a dictionary from id to content, where the id is worked out from the content itself, so storing the same file twice keeps one copy.",
    },
    {
      type: "applies",
      from: "py.tdd",
      to: "py.git-commits",
      note: "Each step of writing tests first ends with every test passing, which is the moment to commit: a small snapshot that works, to come back to if the next step goes wrong.",
    },
    {
      type: "applies",
      from: "py.shell-pipes",
      to: "py.git-commits",
      note: "Git prints plain lines, so its output pipes into filters: git log --oneline | wc -l counts the commits, and git status --short | grep -c counts the files in one state.",
    },
  ],
  tries: [
    {
      id: "gt-try-hash",
      fileName: "objects.py",
      code: 'import hashlib\n\nfor text in ["hello\\n", "hello\\n", "Hello\\n", "hello\\n\\n"]:\n    print(hashlib.sha1(text.encode()).hexdigest())\n',
    },
  ],
});
