/**
 * The shell, as the command line lessons' visuals show it: a folder of files
 * and the few commands the lessons teach, run a line at a time. What each
 * line prints and what the folder holds after it are checked against real
 * bash in tests/unit/viz-shell.test.ts, so a visual never shows something
 * bash would not.
 *
 * Paths are kept from the root, "/home/arnav" being home, where every
 * session starts in an empty folder called work. Names sort as the C locale
 * sorts them, byte by byte, as `ls` and `sort` do with LC_ALL=C.
 */

export const HOME = "/home/arnav";
export const START = `${HOME}/work`;

type Node = { kind: "dir" } | { kind: "file"; text: string };

export type ShellState = {
  cwd: string;
  /** Every folder and file under the start folder, by its full path. */
  nodes: Map<string, Node>;
};

export type ShellStep = {
  command: string;
  /** What the line printed, as bash prints it, each line ending in a newline. */
  printed: string;
  /** The working directory after it. */
  cwd: string;
  /** Everything under the start folder after it, as `find . | sort` lists it. */
  tree: string[];
  /** The folders among them, as `find . -type d | sort` lists them. */
  folders: string[];
};

export function emptyShell(): ShellState {
  return { cwd: START, nodes: new Map([[START, { kind: "dir" }]]) };
}

/** Byte order, as C sorts: capitals before small letters, and "-" before letters. */
export const byteOrder = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** A path made whole: from the root, with ".", ".." and "~" worked out. */
export function resolvePath(cwd: string, path: string): string {
  const start = path === "~" || path.startsWith("~/") ? HOME + path.slice(1) : path;
  const parts = (start.startsWith("/") ? start : `${cwd}/${start}`).split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return `/${out.join("/")}`;
}

const parent = (path: string) => path.slice(0, path.lastIndexOf("/")) || "/";
const base = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** The words of a command line: spaces split them, and quotes keep a word whole. */
export function words(line: string): string[] {
  const out: string[] = [];
  let word = "";
  let inWord = false;
  let quote: string | null = null;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else word += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      inWord = true;
    } else if (ch === " ") {
      if (inWord) out.push(word);
      word = "";
      inWord = false;
    } else {
      word += ch;
      inWord = true;
    }
  }
  if (inWord) out.push(word);
  return out;
}

function children(state: ShellState, dir: string): string[] {
  return [...state.nodes.keys()].filter((p) => p !== dir && parent(p) === dir).map(base);
}

/** Everything under the start folder, as `find . | sort` lists it from there. */
export function treeOf(state: ShellState, only?: Node["kind"]): string[] {
  return [...state.nodes.entries()]
    .filter(([p, node]) => (p === START || p.startsWith(`${START}/`)) && (!only || node.kind === only))
    .map(([p]) => (p === START ? "." : `.${p.slice(START.length)}`))
    .sort(byteOrder);
}

class ShellError extends Error {}

function need(state: ShellState, path: string, kind: Node["kind"]): Node {
  const node = state.nodes.get(path);
  if (!node || node.kind !== kind) throw new ShellError(`${path} is not a ${kind === "dir" ? "folder" : "file"}`);
  return node;
}

function write(state: ShellState, path: string, text: string, append: boolean) {
  need(state, parent(path), "dir");
  const old = state.nodes.get(path);
  if (old?.kind === "dir") throw new ShellError(`${path} is a folder`);
  state.nodes.set(path, { kind: "file", text: append && old ? old.text + text : text });
}

/** Runs one simple command, with its input, and returns what it prints. */
function runSimple(state: ShellState, argv: string[], input: string | null): string {
  const [name, ...args] = argv;
  const flags = args.filter((a) => /^-[a-z]+$/.test(a));
  const plain = args.filter((a) => !/^-[a-z]+$/.test(a));
  const at = (p: string) => resolvePath(state.cwd, p);
  switch (name) {
    case "pwd":
      return `${state.cwd}\n`;
    case "cd": {
      const to = at(plain[0] ?? "~");
      need(state, to, "dir");
      state.cwd = to;
      return "";
    }
    case "ls": {
      const dir = at(plain[0] ?? ".");
      need(state, dir, "dir");
      return children(state, dir)
        .sort(byteOrder)
        .map((n) => `${n}\n`)
        .join("");
    }
    case "mkdir": {
      for (const p of plain) {
        const path = at(p);
        if (flags.includes("-p")) {
          let so = "";
          for (const part of path.split("/").slice(1)) {
            so += `/${part}`;
            if (!state.nodes.has(so) && (so === START || so.startsWith(`${START}/`)))
              state.nodes.set(so, { kind: "dir" });
          }
        } else {
          need(state, parent(path), "dir");
          if (state.nodes.has(path)) throw new ShellError(`${path} exists`);
          state.nodes.set(path, { kind: "dir" });
        }
      }
      return "";
    }
    case "touch":
      for (const p of plain) if (!state.nodes.has(at(p))) write(state, at(p), "", false);
      return "";
    case "echo":
      return `${args.join(" ")}\n`;
    case "printf":
      // Only the form the pipes lesson teaches: each word on a line of its own.
      if (args[0] !== "%s\\n") throw new ShellError("printf: only '%s\\n' is taught");
      return args
        .slice(1)
        .map((a) => `${a}\n`)
        .join("");
    case "cat":
      if (plain.length === 0) return input ?? "";
      return plain.map((p) => (need(state, at(p), "file") as { text: string }).text).join("");
    case "cp":
    case "mv": {
      const [from, to] = plain.map(at);
      const node = need(state, from, "file") as { kind: "file"; text: string };
      const target = state.nodes.get(to)?.kind === "dir" ? `${to}/${base(from)}` : to;
      write(state, target, node.text, false);
      if (name === "mv") state.nodes.delete(from);
      return "";
    }
    case "rm": {
      for (const p of plain) {
        const path = at(p);
        const node = state.nodes.get(path);
        if (!node) throw new ShellError(`${path} does not exist`);
        if (node.kind === "dir") {
          if (!flags.includes("-r")) throw new ShellError(`${path} is a folder`);
          for (const k of [...state.nodes.keys()]) if (k === path || k.startsWith(`${path}/`)) state.nodes.delete(k);
        } else state.nodes.delete(path);
      }
      return "";
    }
    default: {
      if (input !== null || !named(argv)) return runFilter(argv, input ?? "");
      const out = runFilter(argv, readFiles(state, argv));
      // wc names the file it counted, as `wc -l notes.txt` prints "3 notes.txt".
      return name === "wc" ? `${out.replace(/\n$/, "")} ${argv[argv.length - 1]}\n` : out;
    }
  }
}

/** Whether a filter names a file to read: a last word that is no option, and no option's value. */
function named(argv: string[]): boolean {
  const [name, ...args] = argv;
  const takesValue = new Set(["-n", "-d", "-f"]);
  const loose = args.filter((a, i) => !a.startsWith("-") && !takesValue.has(args[i - 1] ?? ""));
  // grep's first loose word is its pattern, not a file.
  return loose.length > (name === "grep" ? 1 : 0);
}

/** A filter named with a file reads the file, as `grep error log.txt` does. */
function readFiles(state: ShellState, argv: string[]): string {
  const file = argv[argv.length - 1];
  return (need(state, resolvePath(state.cwd, file), "file") as { text: string }).text;
}

const linesOf = (text: string) => (text === "" ? [] : text.replace(/\n$/, "").split("\n"));
const joinLines = (lines: string[]) => lines.map((l) => `${l}\n`).join("");

/** A number at the start of a line, as sort -n reads it: none counts as 0. */
const leadingNumber = (line: string) => {
  const m = /^\s*(-?\d+(\.\d+)?)/.exec(line);
  return m ? Number(m[1]) : 0;
};

/**
 * The filters the pipes lesson teaches, as GNU coreutils run them: grep,
 * sort, uniq, wc -l, head, tail and cut. A file named after the options is
 * read in place of the input.
 */
export function runFilter(argv: string[], input: string): string {
  const [name, ...args] = argv;
  const lines = linesOf(input);
  const option = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  switch (name) {
    case "grep": {
      const invert = args.includes("-v");
      const countOnly = args.includes("-c");
      const pattern = args.find((a) => !a.startsWith("-"))!;
      const kept = lines.filter((l) => l.includes(pattern) !== invert);
      return countOnly ? `${kept.length}\n` : joinLines(kept);
    }
    case "sort": {
      const reverse = args.some((a) => /^-[a-z]*r/.test(a));
      const numeric = args.some((a) => /^-[a-z]*n/.test(a));
      const sorted = [...lines].sort((a, b) => {
        const byNumber = numeric ? leadingNumber(a) - leadingNumber(b) : 0;
        return byNumber !== 0 ? byNumber : byteOrder(a, b);
      });
      return joinLines(reverse ? sorted.reverse() : sorted);
    }
    case "uniq": {
      const runs: Array<{ line: string; n: number }> = [];
      for (const l of lines) {
        const last = runs[runs.length - 1];
        if (last && last.line === l) last.n++;
        else runs.push({ line: l, n: 1 });
      }
      return joinLines(
        args.includes("-c") ? runs.map((r) => `${String(r.n).padStart(7)} ${r.line}`) : runs.map((r) => r.line),
      );
    }
    case "wc":
      return `${lines.length}\n`;
    case "head":
      return joinLines(lines.slice(0, Number(option("-n") ?? 10)));
    case "tail": {
      const n = Number(option("-n") ?? 10);
      return joinLines(n === 0 ? [] : lines.slice(-n));
    }
    case "cut": {
      const delimiter = option("-d") ?? "\t";
      const field = Number(option("-f"));
      return joinLines(lines.map((l) => (l.includes(delimiter) ? (l.split(delimiter)[field - 1] ?? "") : l)));
    }
    default:
      throw new ShellError(`${name}: not a command these lessons teach`);
  }
}

/**
 * Runs one line: commands joined by pipes, the last one's output perhaps
 * sent to a file with > or >>. Returns what reaches the screen.
 */
export function runLine(state: ShellState, line: string): string {
  const stages = line.split(" | ");
  let input: string | null = null;
  let out = "";
  for (const [i, stage] of stages.entries()) {
    const argv = words(stage);
    const redirect = argv.findIndex((w) => w === ">" || w === ">>");
    const command = redirect >= 0 ? argv.slice(0, redirect) : argv;
    out = runSimple(state, command, i === 0 ? null : input);
    if (redirect >= 0) {
      write(state, resolvePath(state.cwd, argv[redirect + 1]), out, argv[redirect] === ">>");
      out = "";
    }
    input = out;
  }
  return out;
}

/** A session run a line at a time, each line with what it printed and the folder after it. */
export function runSession(commands: readonly string[]): ShellStep[] {
  const state = emptyShell();
  return commands.map((command) => {
    const printed = runLine(state, command);
    return { command, printed, cwd: state.cwd, tree: treeOf(state), folders: treeOf(state, "dir") };
  });
}

/** A working directory as the prompt shows it: home as ~. */
export const promptPath = (cwd: string) =>
  cwd === HOME ? "~" : cwd.startsWith(`${HOME}/`) ? `~${cwd.slice(HOME.length)}` : cwd;

/** The sessions the shell lesson's visual steps through. */
export const SESSIONS = {
  "A notes folder": [
    "pwd",
    "mkdir notes",
    "cd notes",
    "touch todo.txt",
    'echo "buy milk" > todo.txt',
    'echo "call home" >> todo.txt',
    "cat todo.txt",
    "cd ..",
    "ls notes",
  ],
  "Copy and move": [
    "mkdir -p data/raw",
    'echo "3,4,5" > data/raw/marks.csv',
    "cp data/raw/marks.csv data/copy.csv",
    "mv data/copy.csv data/final.csv",
    "ls data",
    "rm data/raw/marks.csv",
    "ls data/raw",
    "cat data/final.csv",
  ],
  "Relative paths": [
    "mkdir -p school/maths school/python",
    "cd school/maths",
    "pwd",
    "cd ../python",
    "pwd",
    "cd ../..",
    "pwd",
    "cd ./school/maths/..",
    "pwd",
  ],
} as const satisfies Record<string, readonly string[]>;

export type SessionName = keyof typeof SESSIONS;

/** The log file the pipes lesson's visual reads, one visit a line: a date, who, and the page. */
export const VISITS =
  [
    "2026-03-01 asha /lessons",
    "2026-03-01 kabir /map",
    "2026-03-01 asha /map",
    "2026-03-02 meera /lessons",
    "2026-03-02 asha /lessons",
    "2026-03-02 kabir /lessons",
    "2026-03-03 asha /settings",
    "2026-03-03 meera /map",
    "2026-03-03 asha /lessons",
    "2026-03-04 kabir /lessons",
  ].join("\n") + "\n";

/** The pipelines the pipes lesson's visual takes apart, a stage at a time, each over visits.log. */
export const PIPELINES = {
  "Who visits most": ["cat visits.log", "cut -d ' ' -f 2", "sort", "uniq -c", "sort -rn", "head -n 2"],
  "Who visits lessons": ["cat visits.log", "grep /lessons", "cut -d ' ' -f 2", "sort", "uniq", "wc -l"],
  "Not the map": ["cat visits.log", "grep -v /map", "cut -d ' ' -f 3", "sort", "uniq -c"],
} as const satisfies Record<string, readonly string[]>;

export type PipelineName = keyof typeof PIPELINES;

/** A pipeline with only the stages switched on, the first always kept, as one line. */
export const pipelineLine = (stages: readonly string[], on: readonly boolean[]) =>
  stages.filter((_, i) => i === 0 || on[i]).join(" | ");

/** What comes out of each stage that is switched on, the first always kept. */
export function pipelineFlow(stages: readonly string[], on: readonly boolean[]): Array<{ stage: string; out: string }> {
  const state = emptyShell();
  state.nodes.set(`${START}/visits.log`, { kind: "file", text: VISITS });
  const flow: Array<{ stage: string; out: string }> = [];
  let input: string | null = null;
  for (const [i, stage] of stages.entries()) {
    if (i > 0 && !on[i]) continue;
    const out = runSimple(state, words(stage), input);
    flow.push({ stage, out });
    input = out;
  }
  return flow;
}
