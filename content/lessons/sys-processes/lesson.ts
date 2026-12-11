import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-processes",
  title: "Processes and Linux",
  dek: "Every program Linux runs is a process, with its own memory, its own open files and a parent that started it. See how one process starts another with fork, exec and wait, how signals stop them and exit statuses report back, and how a process reaches its files through descriptors, guarded by permissions.",
  minutes: 60,
  teaches: [
    {
      id: "sys.processes",
      title:
        "Processes: a running program with its own memory, an ID and a parent; fork copies the process, exec replaces its program, and the parent waits for the child's exit status; signals such as SIGINT, SIGTERM and SIGKILL stop a process, and the shell reports a process killed by signal n as the exit status 128 + n",
    },
    {
      id: "sys.files",
      title:
        "Files on Linux: a process reaches each open file through a file descriptor, 0, 1 and 2 being standard input, output and error, which redirection rearranges before the program starts; and permissions, read, write and execute for a file's owner, its group and everyone else, written rwxr-x--- or 750, changed with chmod and narrowed for new files by umask",
    },
  ],
  requires: [
    "sys.c-basics",
    "sys.stack",
    "sys.heap",
    "sys.bitwise",
    "py.shell-streams",
    "py.shell-pipes",
    "py.shell-files",
  ],
  revisits: [
    "ds.bfs",
    "ds.dfs",
    "ds.backtracking",
    "ds.pruning",
    "py.bases",
    "py.dicts",
    "sys.fixed-width",
    "py.shell-paths",
    "py.recursion",
    "py.environments",
  ],
  links: [
    {
      type: "applies",
      from: "ds.bfs",
      to: "sys.processes",
      note: "Processes form a tree, each under the parent that forked it, so finding every process a program started, as stopping a whole job needs, is a search of that tree.",
    },
    {
      type: "applies",
      from: "sys.bitwise",
      to: "sys.files",
      note: "A file's permissions are nine bits, three each for its owner, its group and everyone else, and umask clears bits from a new file's mode with & ~.",
    },
    {
      type: "formalises",
      from: "py.shell-streams",
      to: "sys.files",
      note: "Standard input, output and error are file descriptors 0, 1 and 2, and each redirection opens a file or copies one descriptor onto another before the program starts.",
    },
  ],
  tries: [
    {
      id: "proc-try-modes",
      fileName: "modes.py",
      code: 'def mode_string(mode):\n    """The nine letters ls -l shows for a mode, from the owner\'s bits to everyone else\'s."""\n    out = ""\n    for shift in [6, 3, 0]:\n        bits = (mode >> shift) & 0o7\n        out += "r" if bits & 4 else "-"\n        out += "w" if bits & 2 else "-"\n        out += "x" if bits & 1 else "-"\n    return out\n\n\nfor mode in [0o755, 0o644, 0o600, 0o666 & ~0o022, 0o777 & ~0o077]:\n    print(oct(mode), mode_string(mode))\n',
    },
  ],
});
