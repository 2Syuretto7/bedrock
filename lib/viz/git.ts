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

export type Commit = { id: string; parents: string[]; message: string; files: Map<string, string> };

export type GitState = {
  started: boolean;
  /** The files in the folder, by name, with what each holds. */
  work: Map<string, string>;
  /** The staging area: what the next commit will hold. */
  index: Map<string, string>;
  /** Every commit by its id, in the order they were made. */
  commits: Map<string, Commit>;
  /** Each branch and the commit it names; a branch with no commit yet names none. */
  branches: Map<string, string | null>;
  /** The branch HEAD is on. */
  current: string;
};

export const emptyGit = (): GitState => ({
  started: false,
  work: new Map(),
  index: new Map(),
  commits: new Map(),
  branches: new Map([["main", null]]),
  current: "main",
});

const head = (state: GitState) => {
  const id = state.branches.get(state.current);
  return id ? state.commits.get(id)! : null;
};

/** Every commit a commit can reach by its parents, itself first, nearest first. */
export function ancestors(state: GitState, id: string): string[] {
  const seen: string[] = [];
  const queue = [id];
  while (queue.length) {
    const at = queue.shift()!;
    if (seen.includes(at)) continue;
    seen.push(at);
    queue.push(...state.commits.get(at)!.parents);
  }
  return seen;
}

/** The nearest commit both can reach: where two lines of work split. */
export function mergeBase(state: GitState, a: string, b: string): string {
  const theirs = new Set(ancestors(state, b));
  return ancestors(state, a).find((id) => theirs.has(id))!;
}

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

/** Makes a commit of the staging area on the current branch. */
function commit(state: GitState, message: string, parents: string[]) {
  const files = new Map(state.index);
  const id = commitId(treeId(files), parents, message);
  state.commits.set(id, { id, parents, message, files });
  state.branches.set(state.current, id);
}

/** Puts a commit's files in the folder and the staging area, as switching to it does. */
function checkOut(state: GitState, id: string | null) {
  const files = id ? state.commits.get(id)!.files : new Map<string, string>();
  state.work = new Map(files);
  state.index = new Map(files);
}

/** Joins another branch into the current one: a fast-forward when one holds the other, or a merge commit. */
function merge(state: GitState, other: string, message: string) {
  const ours = state.branches.get(state.current)!;
  const theirs = state.branches.get(other)!;
  if (ancestors(state, ours).includes(theirs)) return;
  if (ancestors(state, theirs).includes(ours)) {
    state.branches.set(state.current, theirs);
    checkOut(state, theirs);
    return;
  }
  const base = state.commits.get(mergeBase(state, ours, theirs))!.files;
  const a = state.commits.get(ours)!.files;
  const b = state.commits.get(theirs)!.files;
  const merged = new Map<string, string>();
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    const [was, mine, yours] = [base.get(name), a.get(name), b.get(name)];
    const kept = mine === yours ? mine : mine === was ? yours : yours === was ? mine : null;
    if (kept === null) throw new Error(`${name}: both branches changed it, which these visuals do not merge`);
    if (kept !== undefined) merged.set(name, kept);
  }
  state.index = new Map(merged);
  state.work = new Map(merged);
  commit(state, message, [ours, theirs]);
}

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
  if (argv[0] === "ls")
    return text([...state.work.keys()].sort((a, b) => (a < b ? -1 : 1)));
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
      const parent = state.branches.get(state.current);
      commit(state, rest[rest.indexOf("-m") + 1], parent ? [parent] : []);
      return "";
    }
    case "status":
      return text(statusLines(state));
    case "log": {
      const tip = state.branches.get(state.current);
      // Only a line of commits, each with one parent, has an order these visuals can be sure of.
      const line = tip ? ancestors(state, tip) : [];
      return text(line.map((id) => `${id.slice(0, 7)} ${state.commits.get(id)!.message}`));
    }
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
    case "branch":
      if (rest.length === 0) {
        return text(
          [...state.branches.keys()]
            .filter((b) => state.branches.get(b) !== null)
            .sort()
            .map((b) => `${b === state.current ? "*" : " "} ${b}`),
        );
      }
      state.branches.set(rest[0], state.branches.get(state.current)!);
      return "";
    case "switch": {
      const plain = rest.filter((w) => w !== "-q");
      const create = plain[0] === "-c";
      const name = create ? plain[1] : plain[0];
      if (create) state.branches.set(name, state.branches.get(state.current)!);
      state.current = name;
      checkOut(state, state.branches.get(name)!);
      return "";
    }
    case "merge": {
      const other = rest[rest.length - 1];
      const m = rest.indexOf("-m");
      merge(state, other, m >= 0 ? rest[m + 1] : `Merge branch '${other}'`);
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
  /** The current branch's commits, newest first, for a line of commits. */
  log: Array<{ id: string; message: string }>;
  /** Every commit, in the order they were made, with its parents. */
  commits: Array<{ id: string; parents: string[]; message: string }>;
  /** Each branch with a commit, and the commit it names. */
  branches: Array<[string, string]>;
  current: string;
};

/** A session run a line at a time, with the folder, the staging area, the commits and the branches after each line. */
export function runGitSession(commands: readonly string[]): GitStep[] {
  const state = emptyGit();
  return commands.map((command) => {
    const printed = runGitLine(state, command);
    const sorted = (m: Map<string, string>) => [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
    const tip = state.branches.get(state.current);
    return {
      command,
      printed,
      work: sorted(state.work),
      index: sorted(state.index),
      log: (tip ? ancestors(state, tip) : []).map((id) => ({ id, message: state.commits.get(id)!.message })),
      commits: [...state.commits.values()].map((c) => ({ id: c.id, parents: c.parents, message: c.message })),
      branches: [...state.branches.entries()]
        .filter((e): e is [string, string] => e[1] !== null)
        .sort(([a], [b]) => (a < b ? -1 : 1)),
      current: state.current,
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

/** The sessions the branches lesson's visual steps through. */
export const BRANCH_SESSIONS = {
  "Fast-forward": [
    "git init -q",
    "echo start > notes.txt",
    "git add .",
    'git commit -q -m "Start"',
    "git switch -q -c feature",
    "echo idea > idea.txt",
    "git add idea.txt",
    'git commit -q -m "Add the idea"',
    "git switch -q main",
    "ls",
    "git merge -q feature",
    "ls",
    "git branch",
  ],
  "A merge commit": [
    "git init -q",
    "echo start > notes.txt",
    "git add .",
    'git commit -q -m "Start"',
    "git switch -q -c feature",
    "echo test > test.py",
    "git add test.py",
    'git commit -q -m "Add a test"',
    "git switch -q main",
    "echo fix >> notes.txt",
    "git add notes.txt",
    'git commit -q -m "Fix the notes"',
    'git merge -q -m "Merge feature" feature',
    "ls",
    "git branch",
  ],
  "Two branches from one": [
    "git init -q",
    "echo 1 > a.txt",
    "git add .",
    'git commit -q -m "One"',
    "git branch left",
    "git branch right",
    "git switch -q left",
    "echo L > left.txt",
    "git add left.txt",
    'git commit -q -m "Left"',
    "git switch -q right",
    "echo R > right.txt",
    "git add right.txt",
    'git commit -q -m "Right"',
    "git switch -q main",
    'git merge -q -m "Take left" left',
    'git merge -q -m "Take right" right',
    "ls",
  ],
} as const satisfies Record<string, readonly string[]>;

export type BranchSessionName = keyof typeof BRANCH_SESSIONS;
