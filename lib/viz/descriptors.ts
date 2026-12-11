/**
 * A process's table of file descriptors as the shell sets it up, one
 * redirection at a time, for the visual of the lesson on files: the system
 * calls the shell makes in the child before it runs the program, where each
 * descriptor leads after each of them, and where the program's output and
 * its errors end up. Every scenario is held against real bash in
 * tests/unit/viz-descriptors.test.ts, files and terminal alike.
 */

/** An open file: what the kernel keeps for each open, shared by every descriptor that leads to it. */
export type OpenFile = { id: number; name: string; append: boolean; offset: number };

export type FdStep = {
  /** The redirection, or what happens at this step. */
  label: string;
  /** The system calls the shell makes for it, as strace would show them, shortened. */
  calls: string[];
  /** Descriptor number to the open file it leads to. */
  table: Record<number, OpenFile>;
};

export type FdScenario = {
  title: string;
  redirections: string[];
  /** Files there before the command runs, with what they hold. */
  before: Record<string, string>;
  steps: FdStep[];
  /** What the program's two lines leave: at the terminal, by the descriptor of it each was written to, and in each file. */
  terminal: { out: string; err: string };
  files: Record<string, string>;
};

/** The program each scenario runs: it writes a line to its output, then a line to its errors. */
export const PROGRAM = { name: "./report", out: "out\n", err: "err\n" };

const TERMINAL = "terminal";

/** Works a scenario out from its redirections, as the shell and the kernel do. */
function scenario(title: string, redirections: string[], before: Record<string, string> = {}): FdScenario {
  let nextId = 3;
  const opens: OpenFile[] = [
    { id: 0, name: TERMINAL, append: false, offset: 0 },
    { id: 1, name: TERMINAL, append: false, offset: 0 },
    { id: 2, name: TERMINAL, append: false, offset: 0 },
  ];
  let table: Record<number, OpenFile> = { 0: opens[0], 1: opens[1], 2: opens[2] };
  const files: Record<string, string> = { ...before };
  const steps: FdStep[] = [{ label: "The child, after fork", calls: [], table: { ...table } }];

  for (const r of redirections) {
    const dup = /^(\d?)>&(\d)$/.exec(r);
    if (dup) {
      const to = Number(dup[1] || 1);
      const from = Number(dup[2]);
      table = { ...table, [to]: table[from] };
      steps.push({ label: r, calls: [`dup2(${from}, ${to})`], table: { ...table } });
      continue;
    }
    const m = /^(\d?)(>>|>|<) (.+)$/.exec(r);
    if (!m) throw new Error(`A redirection the visual does not know: ${r}`);
    const [, digit, op, name] = m;
    const fd = digit ? Number(digit) : op === "<" ? 0 : 1;
    const flags = op === "<" ? "O_RDONLY" : op === ">>" ? "O_WRONLY|O_CREAT|O_APPEND" : "O_WRONLY|O_CREAT|O_TRUNC";
    const open: OpenFile = { id: nextId++, name, append: op === ">>", offset: 0 };
    opens.push(open);
    if (name !== "/dev/null") {
      if (op === ">") files[name] = "";
      else files[name] = files[name] ?? "";
    }
    // The lowest number free is 3, since 0, 1 and 2 are open.
    table = { ...table, [fd]: open };
    steps.push({
      label: r,
      calls: [`open("${name}", ${flags}) = 3`, `dup2(3, ${fd})`, "close(3)"],
      table: { ...table },
    });
  }

  // The program writes its two lines, each through its descriptor's open file.
  const terminal = { out: "", err: "" };
  const write = (fd: number, text: string) => {
    const f = table[fd];
    if (f.name === TERMINAL) {
      if (f.id === 1) terminal.out += text;
      else terminal.err += text;
    } else if (f.name !== "/dev/null") {
      const old = files[f.name];
      const at = f.append ? old.length : f.offset;
      files[f.name] = old.slice(0, at) + text + old.slice(at + text.length);
      f.offset = at + text.length;
    }
  };
  write(1, PROGRAM.out);
  write(2, PROGRAM.err);
  steps.push({
    label: `${PROGRAM.name} runs`,
    calls: [`execve("${PROGRAM.name}")`, `write(1, "out\\n", 4)`, `write(2, "err\\n", 4)`],
    table: { ...table },
  });
  return { title, redirections, before, steps, terminal, files };
}

export const FD_SCENARIOS: FdScenario[] = [
  scenario("Output to a file", ["> out.txt"]),
  scenario("Both to a file", ["> out.txt", "2>&1"]),
  scenario("The other order", ["2>&1", "> out.txt"]),
  scenario("Errors thrown away", ["2> /dev/null"]),
  scenario("Two opens of one file", ["> out.txt", "2> out.txt"]),
  scenario("Appending", [">> log.txt", "2>&1"], { "log.txt": "earlier\n" }),
];

/** The command line of a scenario, as typed. */
export const commandOf = (s: FdScenario) => [PROGRAM.name, ...s.redirections].join(" ");

/** Where a descriptor leads, in words: the terminal, a file, or nowhere. */
export const leadsTo = (f: OpenFile) =>
  f.name === TERMINAL ? "the terminal" : f.name === "/dev/null" ? "/dev/null, which throws writes away" : f.name;
