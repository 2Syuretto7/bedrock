import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-shell",
  title: "The shell and its files",
  dek: "Work at a terminal: where you are with pwd, moving with cd along absolute and relative paths, and making, reading, copying, moving and deleting files and folders with mkdir, touch, echo, cat, cp, mv and rm.",
  minutes: 45,
  teaches: [
    {
      id: "py.shell-paths",
      title:
        "The working directory and paths: pwd prints where you are, cd moves you, an absolute path starts from / and a relative one from where you are, with . for here, .. for the folder above and ~ for home",
    },
    {
      id: "py.shell-files",
      title:
        "Files and folders from the shell: ls to list, mkdir (with -p for the folders above), touch, echo with > and >> to write, cat to read, cp to copy, mv to move or rename, and rm, which deletes for good",
    },
  ],
  requires: ["py.files-write", "py.files-read", "py.strings"],
  revisits: ["py.builtin-fixtures", "py.split-join", "py.list-methods", "py.try-except", "py.error-types"],
  links: [
    {
      type: "applies",
      from: "py.files-read",
      to: "py.shell-paths",
      note: "A path given to open is read as cd reads one: a name alone is looked for in the working directory, so a program that opens data.csv finds it only when it is run from the folder that holds it.",
    },
    {
      type: "applies",
      from: "py.files-write",
      to: "py.shell-files",
      note: "A file a program writes with open is the same file that ls lists and cat prints: the shell and Python work on one folder.",
    },
    {
      type: "applies",
      from: "py.split-join",
      to: "py.shell-paths",
      note: "A path is folder names joined by slashes, so working one out is splitting it at each slash, dropping a name for each .., and joining what is left.",
    },
  ],
  tries: [
    {
      id: "sh-try-os",
      fileName: "folders.py",
      code: 'import os\n\nprint(os.getcwd())\nos.makedirs("data/raw", exist_ok=True)\nwith open("data/raw/marks.csv", "w") as f:\n    f.write("3,4,5\\n")\nos.chdir("data")\nprint(os.getcwd())\nprint(os.listdir("."))\nprint(os.listdir("raw"))\nos.chdir("..")\n',
    },
  ],
});
