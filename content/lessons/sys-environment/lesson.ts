import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-environment",
  title: "The environment and process tools",
  dek: "Every process starts with a copy of its parent's environment, the variables that tell it where things are, and PATH among them decides which program a command runs. Learn how variables pass from parent to child, how the shell finds a command and the kernel runs a script, and how ps, top, kill and /proc show and stop what is running.",
  minutes: 50,
  teaches: [
    {
      id: "sys.environment",
      title:
        "The environment: name=value strings every process inherits a copy of from its parent, so a child's changes never reach the parent; export, NAME=value before one command, and os.environ; PATH, searched from left to right for a command with no slash, skipping files without x, with status 127 for not found and 126 for not runnable; and scripts that start with #!, such as #!/usr/bin/env python3, which the kernel runs with the program named",
    },
    {
      id: "sys.process-tools",
      title:
        "Watching processes: ps and top, with each process's PID, parent, state (R running, S sleeping, T stopped, Z a zombie waiting for its parent's wait) and memory; /proc/<pid>/, where status, cmdline, environ, fd and maps describe a process; and stopping processes with kill, pgrep and pkill, SIGTERM first and SIGKILL only if that fails",
    },
  ],
  requires: ["sys.processes", "sys.signals", "sys.files", "sys.permissions", "py.shell-paths"],
  revisits: ["py.environments", "sys.address-space", "sys.virtual-memory", "sys.syscalls", "py.dicts", "py.strings"],
  links: [
    {
      type: "applies",
      from: "sys.processes",
      to: "sys.environment",
      note: "A fork copies the environment with everything else, and exec keeps it, so a child starts with its parent's variables and nothing it changes travels back.",
    },
    {
      type: "contrasts",
      from: "py.environments",
      to: "sys.environment",
      note: "A virtual environment's activate script must change the shell's own PATH, so it is run with source inside the shell; run as a command, its changes would die with the child.",
    },
    {
      type: "applies",
      from: "sys.address-space",
      to: "sys.process-tools",
      note: "The file /proc/<pid>/maps lists a process's regions, and VmRSS in /proc/<pid>/status counts the pages of them in real memory.",
    },
  ],
  tries: [
    {
      id: "env-try-environ",
      fileName: "environ.py",
      code: 'import os\n\nprint("PATH" in os.environ)\nfolders = os.environ.get("PATH", "").split(":")\nprint(len(folders) > 0)\n\nos.environ["BEDROCK_STAGE"] = "lesson"\nprint(os.environ["BEDROCK_STAGE"])\ndel os.environ["BEDROCK_STAGE"]\nprint(os.environ.get("BEDROCK_STAGE", "gone"))\n',
    },
  ],
});
