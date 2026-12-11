import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-processes",
  title: "Processes and signals",
  dek: "Every program Linux runs is a process, with its own address space and a parent that started it. See how one process starts another with fork, exec and wait, how an exit status reports how it went, and how signals stop processes, or are caught by handlers that tidy up first.",
  minutes: 50,
  teaches: [
    {
      id: "sys.processes",
      title:
        "Processes: a running program with its own address space, an ID and a parent; fork copies the process, its pages shared until either writes (copy on write), exec replaces its program, and the parent waits for the child's exit status, one byte with 0 for success, which && and || act on",
    },
    {
      id: "sys.signals",
      title:
        "Signals: numbered messages from the kernel, such as SIGINT from Ctrl-C, SIGTERM from kill, SIGKILL from kill -9, SIGSEGV and SIGPIPE; each with a default action, most of them ending the process, which a handler can replace (signal in C, trap in the shell) or ignore, except SIGKILL and SIGSTOP; and a shell showing a process killed by signal n as the exit status 128 + n",
    },
  ],
  requires: ["sys.c-basics", "sys.stack", "sys.heap", "sys.address-space", "sys.virtual-memory", "py.shell-pipes"],
  revisits: [
    "ds.bfs",
    "ds.dfs",
    "py.dicts",
    "py.recursion",
    "py.try-except",
    "sys.bitwise",
    "sys.masks",
    "py.shell-streams",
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
      from: "sys.virtual-memory",
      to: "sys.processes",
      note: "A fork copies a whole address space in an instant by copying only its page table: parent and child share every frame, marked read-only, until one of them writes and the kernel copies that page alone.",
    },
    {
      type: "applies",
      from: "sys.masks",
      to: "sys.signals",
      note: "The raw status wait returns packs how a child ended into one int: its low seven bits, status & 0x7f, are the signal that killed it, and the exit status sits in the next eight.",
    },
  ],
  tries: [
    {
      id: "proc-try-interrupt",
      fileName: "interrupt.py",
      code: 'def train():\n    step = 0\n    try:\n        for step in range(1, 6):\n            print("step", step)\n            if step == 3:\n                raise KeyboardInterrupt  # what Python\'s own SIGINT handler raises on Ctrl-C\n    finally:\n        print("checkpoint saved at step", step)\n\n\ntry:\n    train()\nexcept KeyboardInterrupt:\n    print("stopped by Ctrl-C")\n',
    },
  ],
});
