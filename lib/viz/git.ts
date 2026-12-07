/**
 * Git, as the Git lessons' visuals show it: a folder of files, the staging
 * area and the commits, run a command at a time, with every object named by
 * the SHA-1 of its content as Git names it. With one author and a fixed
 * clock, as the questions' sessions have (tests/unit/support/shell.ts),
 * every id comes out as real Git gives it, and tests/unit/viz-git.test.ts
 * checks each session's printing against real Git.
 */
import { words } from "./shell";

/** The author and the clock every commit is made with, as in the shell questions. */
export const AUTHOR = "Arnav <arnav@example.com> 1767225600 +0000";

const encoder = new TextEncoder();

/** SHA-1 of some bytes, as 40 hex digits. */
export function sha1(bytes: Uint8Array): string {
  const length = bytes.length;
  const padded = new Uint8Array(((length + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor((length * 8) / 2 ** 32));
  view.setUint32(padded.length - 4, (length * 8) >>> 0);
  let [h0, h1, h2, h3, h4] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w = new Uint32Array(80);
  const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n));
  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let [a, b, c, d, e] = [h0, h1, h2, h3, h4];
    for (let i = 0; i < 80; i++) {
      const [f, k] =
        i < 20
          ? [(b & c) | (~b & d), 0x5a827999]
          : i < 40
            ? [b ^ c ^ d, 0x6ed9eba1]
            : i < 60
              ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc]
              : [b ^ c ^ d, 0xca62c1d6];
      const t = (rotl(a, 5) + f + e + k + w[i]) >>> 0;
      [e, d, c, b, a] = [d, c, rotl(b, 30) >>> 0, a, t];
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }
  return [h0, h1, h2, h3, h4].map((h) => h.toString(16).padStart(8, "0")).join("");
}

const join = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};

/** An object's id: the SHA-1 of its kind, its length in bytes, a zero byte, and its content. */
function objectId(kind: "blob" | "tree" | "commit", content: Uint8Array): string {
  return sha1(join(encoder.encode(`${kind} ${content.length}\0`), content));
}

/** A file's id, as `git hash-object` prints it. */
export const blobId = (text: string) => objectId("blob", encoder.encode(text));

const hexBytes = (hex: string) => Uint8Array.from(hex.match(/../g)!.map((h) => parseInt(h, 16)));

/** A folder of files' id: each file's mode, name and blob id, in order of name. */
export function treeId(files: ReadonlyMap<string, string>): string {
  const names = [...files.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return objectId(
    "tree",
    join(...names.flatMap((name) => [encoder.encode(`100644 ${name}\0`), hexBytes(blobId(files.get(name)!))])),
  );
}

/** A commit's id: its tree, its parents, author and committer, and message. */
export function commitId(tree: string, parents: string[], message: string): string {
  const text = `tree ${tree}\n${parents.map((p) => `parent ${p}\n`).join("")}author ${AUTHOR}\ncommitter ${AUTHOR}\n\n${message}\n`;
  return objectId("commit", encoder.encode(text));
}

export type Commit = { id: string; parent: string | null; message: string; files: Map<string, string> };

export type GitState = {
  started: boolean;
  /** The files in the folder, by name, with what each holds. */
  work: Map<string, string>;
  /** The staging area: what the next commit will hold. */
  index: Map<string, string>;
  /** Every commit, newest last. */
  commits: Commit[];
};

export const emptyGit = (): GitState => ({ started: false, work: new Map(), index: new Map(), commits: [] });

const head = (state: GitState) => state.commits.at(-1) ?? null;

/**
 * `git status --short`: two letters for each tracked file that differs, the
 * staging area against the last commit, then the folder against the staging
 * area; then ?? for each file Git does not track. Each group is in order of
 * name.
 */
export function statusLines(state: GitState): string[] {
  const committed = head(state)?.files ?? new Map<string, string>();
  const names = [...new Set([...state.work.keys(), ...state.index.keys(), ...committed.keys()])].sort();
  const tracked: string[] = [];
  const untracked: string[] = [];
  for (const name of names) {
    if (!state.index.has(name) && !committed.has(name)) {
      if (state.work.has(name)) untracked.push(`?? ${name}`);
      continue;
    }
    const x = !committed.has(name) ? "A" : committed.get(name) !== state.index.get(name) ? "M" : " ";
    const y = state.work.get(name) !== state.index.get(name) ? "M" : " ";
    if (x !== " " || y !== " ") tracked.push(`${x}${y} ${name}`);
  }
  return [...tracked, ...untracked];
}

const text = (xs: string[]) => xs.map((x) => `${x}\n`).join("");

/** Runs one line of a session and returns what it prints. */
export function runGitLine(state: GitState, line: string): string {
  const redirect = /^echo (.*?) (>>?) (\S+)$/.exec(line);
  if (redirect) {
    const [, said, how, name] = redirect;
    const added = `${words(said).join(" ")}\n`;
    state.work.set(name, how === ">>" ? (state.work.get(name) ?? "") + added : added);
    return "";
  }
  const argv = words(line);
  if (argv[0] === "cat") return state.work.get(argv[1]) ?? "";
  if (argv[0] !== "git") throw new Error(`${line}: not a command these visuals run`);
  const [, command, ...rest] = argv;
  switch (command) {
    case "init":
      state.started = true;
      return "";
    case "add":
      for (const name of rest[0] === "." ? [...state.work.keys()] : rest) state.index.set(name, state.work.get(name)!);
      return "";
    case "commit": {
      const message = rest[rest.indexOf("-m") + 1];
      const files = new Map(state.index);
      const parent = head(state)?.id ?? null;
      const id = commitId(treeId(files), parent ? [parent] : [], message);
      state.commits.push({ id, parent, message, files });
      return "";
    }
    case "status":
      return text(statusLines(state));
    case "log":
      return text([...state.commits].reverse().map((c) => `${c.id.slice(0, 7)} ${c.message}`));
    case "restore": {
      const staged = rest[0] === "--staged";
      const name = staged ? rest[1] : rest[0];
      if (staged) {
        const committed = head(state)?.files.get(name);
        if (committed === undefined) state.index.delete(name);
        else state.index.set(name, committed);
      } else state.work.set(name, state.index.get(name)!);
      return "";
    }
    default:
      throw new Error(`git ${command}: not a command these visuals run`);
  }
}

export type GitStep = {
  command: string;
  printed: string;
  work: Array<[string, string]>;
  index: Array<[string, string]>;
  log: Array<{ id: string; message: string }>;
};

/** A session run a line at a time, with the folder, the staging area and the commits after each line. */
export function runGitSession(commands: readonly string[]): GitStep[] {
  const state = emptyGit();
  return commands.map((command) => {
    const printed = runGitLine(state, command);
    const sorted = (m: Map<string, string>) => [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
    return {
      command,
      printed,
      work: sorted(state.work),
      index: sorted(state.index),
      log: [...state.commits].reverse().map((c) => ({ id: c.id, message: c.message })),
    };
  });
}

/** The sessions the Git lesson's visual steps through. */
export const GIT_SESSIONS = {
  "A first commit": [
    "git init -q",
    'echo "x = 1" > a.py',
    "git status --short",
    "git add a.py",
    "git status --short",
    'git commit -q -m "Add a.py"',
    "git status --short",
    'echo "y = 2" >> a.py',
    "git status --short",
    "git add a.py",
    'git commit -q -m "Add y"',
    "git log --oneline",
  ],
  "Stage part of a change": [
    "git init -q",
    "echo one > notes.txt",
    "echo draft > plan.md",
    "git add .",
    'git commit -q -m "Start"',
    "echo two >> notes.txt",
    "echo final > plan.md",
    "echo idea > a-new.txt",
    "git add plan.md",
    "git status --short",
    'git commit -q -m "Finish the plan"',
    "git status --short",
    "git log --oneline",
  ],
  "Take a change back": [
    "git init -q",
    "echo kept > a.txt",
    "git add a.txt",
    'git commit -q -m "Keep a"',
    "echo oops > a.txt",
    "git add a.txt",
    "git status --short",
    "git restore --staged a.txt",
    "git status --short",
    "git restore a.txt",
    "cat a.txt",
    "git status --short",
  ],
} as const satisfies Record<string, readonly string[]>;

export type GitSessionName = keyof typeof GIT_SESSIONS;
