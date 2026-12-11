/**
 * What Linux does when a shell runs a command, a step at a time, for the
 * visual of the lesson on processes: the process table, with each
 * process's ID, its parent, the program it runs, its state and where its
 * first three file descriptors lead, and the exit status the shell is left
 * with. Each scenario's last word, what the shell prints and the status it
 * reports, is held against real bash in tests/unit/viz-processes.test.ts.
 */

export type ProcState = "running" | "waiting" | "exited";

export type Proc = {
  pid: number;
  ppid: number;
  program: string;
  state: ProcState;
  /** How it exited, once it has. */
  exit?: string;
  /** Where descriptors 0, 1 and 2 lead. */
  fds: [string, string, string];
};

export type ProcStep = { procs: Proc[]; note: string };

export type Scenario = {
  title: string;
  command: string;
  steps: ProcStep[];
  /** What the command prints at the terminal, and the $? the shell is left with. */
  prints: string;
  /** The step at which it prints, if it prints anything. */
  printsAt?: number;
  status: number;
  /** A session that sets up what the command needs, for checking it in real bash. */
  setup: string;
};

const TTY: [string, string, string] = ["terminal", "terminal", "terminal"];

const shell = (state: ProcState = "running"): Proc => ({
  pid: 100,
  ppid: 1,
  program: "bash",
  state,
  fds: TTY,
});

export const SCENARIOS: Scenario[] = [
  {
    title: "Running a command",
    command: "ls notes",
    setup: "mkdir notes\ntouch notes/todo.txt",
    prints: "todo.txt",
    printsAt: 3,
    status: 0,
    steps: [
      { procs: [shell()], note: "The shell, bash, is process 100. It reads the command ls notes." },
      {
        procs: [shell(), { pid: 101, ppid: 100, program: "bash", state: "running", fds: TTY }],
        note: "bash calls fork. The kernel copies the whole process, its memory and its open files, and gives the copy, the child, a new ID, 101. fork returns 101 in the parent and 0 in the child, which is how each knows which it is.",
      },
      {
        procs: [shell("waiting"), { pid: 101, ppid: 100, program: "ls notes", state: "running", fds: TTY }],
        note: "The child calls exec, which replaces its program with ls: the same process, the same ID and the same open files, so its output still goes to the terminal, but new code and new memory. The parent calls wait.",
      },
      {
        procs: [
          shell("waiting"),
          { pid: 101, ppid: 100, program: "ls notes", state: "exited", exit: "status 0", fds: TTY },
        ],
        note: "ls prints todo.txt and exits with status 0, success. Until its parent collects that status it is a zombie: its memory is gone, and only its entry in the process table is left.",
      },
      {
        procs: [shell()],
        note: "wait returns with 101's exit status. bash clears the zombie away, sets $? to 0, and reads the next command.",
      },
    ],
  },
  {
    title: "Pressing Ctrl-C",
    command: "sleep 100",
    setup: "",
    prints: "",
    status: 130,
    steps: [
      { procs: [shell()], note: "bash reads the command sleep 100." },
      {
        procs: [shell(), { pid: 101, ppid: 100, program: "bash", state: "running", fds: TTY }],
        note: "bash forks a child, 101, a copy of itself.",
      },
      {
        procs: [shell("waiting"), { pid: 101, ppid: 100, program: "sleep 100", state: "running", fds: TTY }],
        note: "The child execs sleep, and bash waits for it.",
      },
      {
        procs: [
          shell("waiting"),
          { pid: 101, ppid: 100, program: "sleep 100", state: "exited", exit: "killed by SIGINT, signal 2", fds: TTY },
        ],
        note: "Ctrl-C makes the terminal send SIGINT, signal 2, to the program in the foreground. sleep does not catch it, so the kernel ends it there and then.",
      },
      {
        procs: [shell()],
        note: "wait reports that 101 was killed by signal 2, and bash shows that as the exit status 128 + 2 = 130.",
      },
    ],
  },
  {
    title: "A pipeline",
    command: "ls notes | wc -l",
    setup: "mkdir notes\ntouch notes/a.txt notes/b.txt notes/c.txt",
    prints: "3",
    printsAt: 4,
    status: 0,
    steps: [
      { procs: [shell()], note: "bash reads a pipeline of two commands." },
      {
        procs: [
          shell(),
          { pid: 101, ppid: 100, program: "bash", state: "running", fds: TTY },
          { pid: 102, ppid: 100, program: "bash", state: "running", fds: TTY },
        ],
        note: "bash makes a pipe, a buffer in the kernel with a writing end and a reading end, then forks twice. Both children are copies, so both hold both ends.",
      },
      {
        procs: [
          shell("waiting"),
          {
            pid: 101,
            ppid: 100,
            program: "ls notes",
            state: "running",
            fds: ["terminal", "pipe, writing end", "terminal"],
          },
          {
            pid: 102,
            ppid: 100,
            program: "wc -l",
            state: "running",
            fds: ["pipe, reading end", "terminal", "terminal"],
          },
        ],
        note: "Before exec, each child rearranges its descriptors: in 101, descriptor 1 becomes the pipe's writing end, and in 102, descriptor 0 its reading end. Then they exec ls and wc, which just write to 1 and read from 0 as always, never knowing about the pipe.",
      },
      {
        procs: [
          shell("waiting"),
          {
            pid: 101,
            ppid: 100,
            program: "ls notes",
            state: "exited",
            exit: "status 0",
            fds: ["terminal", "pipe, writing end", "terminal"],
          },
          {
            pid: 102,
            ppid: 100,
            program: "wc -l",
            state: "running",
            fds: ["pipe, reading end", "terminal", "terminal"],
          },
        ],
        note: "ls writes three lines into the pipe and exits. With every writing end closed, wc reads to the end of its input.",
      },
      {
        procs: [
          shell("waiting"),
          {
            pid: 101,
            ppid: 100,
            program: "ls notes",
            state: "exited",
            exit: "status 0",
            fds: ["terminal", "pipe, writing end", "terminal"],
          },
          {
            pid: 102,
            ppid: 100,
            program: "wc -l",
            state: "exited",
            exit: "status 0",
            fds: ["pipe, reading end", "terminal", "terminal"],
          },
        ],
        note: "wc prints 3 to the terminal and exits.",
      },
      {
        procs: [shell()],
        note: "bash waits for both. A pipeline's status is its last command's, so $? is 0.",
      },
    ],
  },
];

/** The session that runs a scenario's command in real bash and prints its exit status after it. */
export function checkSession(s: Scenario): string {
  const run = s.status >= 128 ? `sh -c 'kill -${s.status - 128} $$'` : s.command;
  return [s.setup, run, "echo $?"].filter(Boolean).join("\n");
}
