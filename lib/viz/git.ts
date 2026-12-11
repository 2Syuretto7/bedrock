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
  /** A bare repository holds the history alone, with no folder of files to work in, as a server keeps one. */
  bare: boolean;
  /** Each remote by name: the folder it is, and the path it was given as, or null for a clone's, which Git keeps in full. */
  remotes: Map<string, { folder: string; shown: string | null }>;
  /** Remote-tracking branches, such as origin/main: where each of a remote's branches was when last heard from. */
  tracking: Map<string, string>;
  /**
   * The branch origin's HEAD was on when this repository cloned it or first
   * fetched from it, which it lists as origin/HEAD. A fetch records it only
   * when it is missing (Git 2.48 on), and never moves it after.
   */
  remoteHead: string | null;
  /** Each branch's upstream, such as origin/main, that status, pull and push go by. */
  upstream: Map<string, string>;
};

export const emptyGit = (): GitState => ({
  started: false,
  work: new Map(),
  index: new Map(),
  commits: new Map(),
  branches: new Map([["main", null]]),
  current: "main",
  bare: false,
  remotes: new Map(),
  tracking: new Map(),
  remoteHead: null,
  upstream: new Map(),
});

const head = (state: GitState) => {
  const id = state.branches.get(state.current);
  return id ? state.commits.get(id)! : null;
};

/** The commit a name stands for: HEAD, a branch, a remote-tracking branch such as origin/main, or an id. */
export function resolve(state: GitState, ref: string): string {
  const id =
    ref === "HEAD"
      ? state.branches.get(state.current)
      : (state.branches.get(ref) ??
        state.tracking.get(ref) ??
        (ref.length >= 4 ? [...state.commits.keys()].find((c) => c.startsWith(ref)) : undefined));
  if (!id) throw new Error(`${ref}: no such branch or commit here`);
  return id;
}

/** The commits `git rev-list` lists for a name, or for `a..b`: those b can reach and a cannot, nearest first. */
export function range(state: GitState, spec: string): string[] {
  const [from, to] = spec.includes("..") ? spec.split("..") : [null, spec];
  const left = from === null ? new Set<string>() : new Set(ancestors(state, resolve(state, from || "HEAD")));
  return ancestors(state, resolve(state, to || "HEAD")).filter((id) => !left.has(id));
}

/** What `git status -sb` prints first: the branch, its upstream, and how far each is ahead of the other. */
export function branchLine(state: GitState): string {
  const up = state.upstream.get(state.current);
  if (!up) return `## ${state.current}`;
  const ahead = range(state, `${up}..HEAD`).length;
  const behind = range(state, `HEAD..${up}`).length;
  const counts = [ahead ? `ahead ${ahead}` : "", behind ? `behind ${behind}` : ""].filter(Boolean).join(", ");
  return `## ${state.current}...${up}${counts ? ` [${counts}]` : ""}`;
}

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

/** The message Git gives a merge commit when none is given: what was merged, and into what unless main. */
function mergeMessage(state: GitState, other: string, from?: string): string {
  const what = from
    ? `branch '${other}' of ${from}`
    : state.tracking.has(other) && !state.branches.has(other)
      ? `remote-tracking branch '${other}'`
      : `branch '${other}'`;
  return `Merge ${what}${state.current === "main" || state.current === "master" ? "" : ` into ${state.current}`}`;
}

/**
 * Joins another branch into the current one: a fast-forward when one holds
 * the other, or a merge commit. With `noFastForward`, as a pull request's
 * merge button does, a merge commit even when the name could move forward.
 */
function merge(state: GitState, other: string, message: string, noFastForward = false) {
  const ours = state.branches.get(state.current)!;
  const theirs = resolve(state, other);
  if (ancestors(state, ours).includes(theirs)) return;
  if (ancestors(state, theirs).includes(ours) && !noFastForward) {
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

/** C's order, which Git lists names in: capitals before small letters. */
const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Runs one line of a session in one repository and returns what it prints. */
export function runGitLine(state: GitState, line: string): string {
  const quiet = / > \/dev\/null$/.exec(line);
  if (quiet) {
    runGitLine(state, line.slice(0, quiet.index));
    return "";
  }
  const redirect = /^echo (.*?) (>>?) (\S+)$/.exec(line);
  if (redirect) {
    const [, said, how, name] = redirect;
    const added = `${words(said).join(" ")}\n`;
    state.work.set(name, how === ">>" ? (state.work.get(name) ?? "") + added : added);
    return "";
  }
  const argv = words(line);
  if (argv[0] === "cat") return state.work.get(argv[1]) ?? "";
  if (argv[0] === "ls") return text([...state.work.keys()].sort(byName));
  if (argv[0] !== "git") throw new Error(`${line}: not a command these visuals run`);
  const [, command, ...rest] = argv;
  const named = rest.filter((w) => !w.startsWith("-"));
  switch (command) {
    case "init":
      state.started = true;
      return "";
    case "add":
      for (const name of rest[0] === "." ? [...state.work.keys()] : rest) state.index.set(name, state.work.get(name)!);
      return "";
    case "commit": {
      // -a stages every change to a file Git already tracks first.
      if (rest.some((w) => /^-[a-z]*a[a-z]*$/.test(w)))
        for (const name of state.index.keys()) if (state.work.has(name)) state.index.set(name, state.work.get(name)!);
      const parent = state.branches.get(state.current);
      commit(state, rest[rest.findIndex((w) => /^-[a-z]*m$/.test(w)) + 1], parent ? [parent] : []);
      return "";
    }
    case "status":
      return text([
        ...(rest.includes("-sb") || rest.includes("--branch") ? [branchLine(state)] : []),
        ...statusLines(state),
      ]);
    case "log": {
      // Only a line of commits, each with one parent, has an order these visuals can be sure of.
      const spec = named[0] ?? "HEAD";
      const listed = spec === "HEAD" && !state.branches.get(state.current) ? [] : range(state, spec);
      return text(listed.map((id) => `${id.slice(0, 7)} ${state.commits.get(id)!.message}`));
    }
    case "rev-list":
      return `${range(state, named[0]).length}\n`;
    case "rev-parse": {
      const id = resolve(state, named[0]);
      return `${rest.includes("--short") ? id.slice(0, 7) : id}\n`;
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
    case "branch": {
      const local = () =>
        [...state.branches.keys()]
          .filter((b) => state.branches.get(b) !== null)
          .sort(byName)
          .map((b) => `${b === state.current ? "*" : " "} ${b}`);
      const remote = (prefix: string) =>
        [...state.tracking.keys(), ...(state.remoteHead ? ["origin/HEAD"] : [])]
          .sort(byName)
          .map((r) => `  ${prefix}${r}${r === "origin/HEAD" ? ` -> origin/${state.remoteHead}` : ""}`);
      if (rest.includes("-d")) {
        const name = named[0];
        const id = state.branches.get(name)!;
        const up = state.upstream.get(name);
        const merged =
          ancestors(state, resolve(state, "HEAD")).includes(id) ||
          (up && ancestors(state, resolve(state, up)).includes(id));
        if (!merged) throw new Error(`${name}: not merged, which these visuals do not delete`);
        state.branches.delete(name);
        state.upstream.delete(name);
        return rest.includes("-q") ? "" : `Deleted branch ${name} (was ${id.slice(0, 7)}).\n`;
      }
      if (rest.includes("-r")) return text(remote(""));
      if (rest.includes("-a")) return text([...local(), ...remote("remotes/")]);
      if (named.length === 0) return text(local());
      state.branches.set(named[0], state.branches.get(state.current)!);
      return "";
    }
    case "switch": {
      const name = named[0];
      if (rest.includes("-c")) state.branches.set(name, state.branches.get(state.current)!);
      else if (!state.branches.has(name) && state.tracking.has(`origin/${name}`)) {
        // A branch only the remote has: Git makes it here, at the remote's commit, tracking it.
        state.branches.set(name, state.tracking.get(`origin/${name}`)!);
        state.upstream.set(name, `origin/${name}`);
      }
      state.current = name;
      checkOut(state, state.branches.get(name)!);
      return "";
    }
    case "merge": {
      const other = rest[rest.length - 1];
      const m = rest.indexOf("-m");
      merge(state, other, m >= 0 ? rest[m + 1] : mergeMessage(state, other), rest.includes("--no-ff"));
      return "";
    }
    default:
      throw new Error(`git ${command}: not a command these visuals run`);
  }
}

/**
 * Several repositories side by side, as the lesson on remotes has them: a
 * bare one standing for the copy a hosting service keeps, and a clone for
 * each person, in folders of one top folder, `""`, where a session starts.
 */
export type World = { repos: Map<string, GitState>; cwd: string };

export const emptyWorld = (): World => ({ repos: new Map(), cwd: "" });

/** The folder a path names from the current one: a name, `..`, or `../name`. */
function folderOf(world: World, path: string): string {
  const parts = world.cwd ? world.cwd.split("/") : [];
  for (const p of path.split("/")) {
    if (p === "..") parts.pop();
    else if (p && p !== ".") parts.push(p);
  }
  return parts.join("/");
}

const repoAt = (world: World, folder: string) => {
  const repo = world.repos.get(folder);
  if (!repo) throw new Error(`${folder || "the top folder"}: not a repository`);
  return repo;
};

/** A remote as Git shows it in a message: its path as given, without a closing .git, as a merge names it. */
const shownAs = (remote: { shown: string | null }) => {
  if (remote.shown === null) throw new Error("a clone keeps its remote's full path, which these sessions never print");
  return remote.shown;
};

/** Copies every commit one repository has and another lacks, in the order they were made. */
function copyCommits(from: GitState, to: GitState) {
  for (const [id, c] of from.commits) if (!to.commits.has(id)) to.commits.set(id, c);
}

/** `git fetch`: the remote's commits, and its branches as remote-tracking ones. Nothing of yours moves. */
function fetch(world: World, repo: GitState, name: string) {
  const remote = repo.remotes.get(name)!;
  const there = repoAt(world, remote.folder);
  copyCommits(there, repo);
  for (const [b, id] of there.branches) if (id) repo.tracking.set(`${name}/${b}`, id);
  // As a clone does, the first fetch records the branch origin's HEAD is on as origin/HEAD.
  if (name === "origin" && repo.remoteHead === null && there.branches.get(there.current))
    repo.remoteHead = there.current;
}

/** A line's outcome: what it printed, and the errors it wrote, which mean it failed. */
export type Ran = { printed: string; errors: string[] };

/**
 * Runs one line in whichever folder the session is in: the commands that
 * reach between repositories (init with a folder, clone, cd, remote, fetch,
 * pull and push) here, and the rest in the current repository. `2> /dev/null`
 * hides a line's errors, and `a || b` and `a && b` run b by whether a failed.
 */
export function runWorldLine(world: World, line: string): Ran {
  const or = line.lastIndexOf(" || ");
  const and = line.lastIndexOf(" && ");
  if (or > 0 || and > 0) {
    const at = Math.max(or, and);
    const first = runWorldLine(world, line.slice(0, at));
    const failed = first.errors.length > 0;
    if (failed === (at === or)) {
      const then = runWorldLine(world, line.slice(at + 4));
      return { printed: first.printed + then.printed, errors: [...first.errors, ...then.errors] };
    }
    return first;
  }
  const hidden = / 2> \/dev\/null$/.exec(line);
  if (hidden) {
    const ran = runWorldLine(world, line.slice(0, hidden.index));
    // Hidden, but still failed: an || after it still runs.
    return { printed: ran.printed, errors: ran.errors.map(() => "") };
  }
  const argv = words(line);
  const [program, command, ...rest] = argv;
  const named = rest.filter((w) => !w.startsWith("-"));
  const none: Ran = { printed: "", errors: [] };
  if (program === "cd") {
    world.cwd = folderOf(world, command);
    return none;
  }
  if (program === "echo" && !line.includes(">")) return { printed: `${words(line).slice(1).join(" ")}\n`, errors: [] };
  if (program === "git" && command === "init") {
    const folder = folderOf(world, named[0] ?? ".");
    world.repos.set(folder, { ...emptyGit(), started: true, bare: rest.includes("--bare") });
    return none;
  }
  if (program === "git" && command === "clone") {
    const from = repoAt(world, folderOf(world, named[0]));
    const repo: GitState = { ...emptyGit(), started: true };
    repo.remotes.set("origin", { folder: folderOf(world, named[0]), shown: null });
    copyCommits(from, repo);
    for (const [b, id] of from.branches) if (id) repo.tracking.set(`origin/${b}`, id);
    repo.remoteHead = from.current;
    repo.current = from.current;
    repo.branches = new Map([[from.current, from.branches.get(from.current)!]]);
    repo.upstream.set(from.current, `origin/${from.current}`);
    checkOut(repo, from.branches.get(from.current)!);
    world.repos.set(folderOf(world, named[1]), repo);
    return none;
  }
  const repo = repoAt(world, world.cwd);
  if (program === "git" && command === "remote") {
    if (named[0] === "add") {
      repo.remotes.set(named[1], { folder: folderOf(world, named[2]), shown: named[2] });
      return none;
    }
    if (rest.includes("-v"))
      return {
        printed: text(
          [...repo.remotes].flatMap(([n, r]) => [`${n}\t${shownAs(r)} (fetch)`, `${n}\t${shownAs(r)} (push)`]),
        ),
        errors: [],
      };
    return { printed: text([...repo.remotes.keys()]), errors: [] };
  }
  if (program === "git" && command === "fetch") {
    fetch(world, repo, named[0] ?? "origin");
    return none;
  }
  if (program === "git" && command === "pull") {
    const up = repo.upstream.get(repo.current)!;
    const [name, branch] = up.split("/");
    fetch(world, repo, name);
    const ours = resolve(repo, "HEAD");
    const theirs = resolve(repo, up);
    const diverged = !ancestors(repo, theirs).includes(ours) && !ancestors(repo, ours).includes(theirs);
    if (diverged && !rest.includes("--no-rebase"))
      return { printed: "", errors: ["fatal: Need to specify how to reconcile divergent branches."] };
    const from = shownAs(repo.remotes.get(name)!).replace(/\.git$/, "");
    merge(repo, up, mergeMessage(repo, branch, from));
    return none;
  }
  if (program === "git" && command === "push") {
    const [name, branch] =
      named.length >= 2 ? [named[0], named[1]] : (repo.upstream.get(repo.current)?.split("/") ?? ["", ""]);
    const remote = repo.remotes.get(name);
    if (!remote) return { printed: "", errors: [`fatal: The current branch ${repo.current} has no upstream branch.`] };
    const there = repoAt(world, remote.folder);
    if (!there.bare && there.current === branch) throw new Error("a push to a branch checked out there is refused");
    const ours = resolve(repo, branch);
    const theirs = there.branches.get(branch) ?? null;
    if (theirs && theirs !== ours && !ancestors(repo, ours).includes(theirs)) {
      // Turned away: the remote's branch has commits this one lacks, so moving it would lose them.
      const why = repo.commits.has(theirs) ? "non-fast-forward" : "fetch first";
      const to = remote.shown;
      return {
        printed: "",
        errors: [
          ...(to ? [`To ${to}`] : []),
          ` ! [rejected]        ${branch} -> ${branch} (${why})`,
          ...(to ? [`error: failed to push some refs to '${to}'`] : []),
        ],
      };
    }
    copyCommits(repo, there);
    there.branches.set(branch, ours);
    repo.tracking.set(`${name}/${branch}`, ours);
    if (rest.includes("-u")) repo.upstream.set(branch, `${name}/${branch}`);
    return none;
  }
  return { printed: runGitLine(repo, line), errors: [] };
}

/** One repository as a step of a session leaves it. */
export type RepoView = {
  folder: string;
  bare: boolean;
  current: string;
  /** Each branch with a commit, and the commit it names, in order of name. */
  branches: Array<[string, string]>;
  /** Each remote-tracking branch and the commit it names, in order of name. */
  tracking: Array<[string, string]>;
  /** Each branch's upstream. */
  upstream: Array<[string, string]>;
  /** origin/HEAD's branch, once cloned or fetched. */
  remoteHead: string | null;
  /** Each remote and the folder it is. */
  remotes: Array<[string, string]>;
  /** Every commit it holds, in the order they were made or arrived. */
  commits: Array<{ id: string; parents: string[]; message: string }>;
  work: Array<[string, string]>;
  index: Array<[string, string]>;
  /** What `git status -sb` says of the current branch: its upstream and how far ahead and behind. */
  status: string;
};

export type WorldStep = { command: string; cwd: string; printed: string; errors: string[]; repos: RepoView[] };

const sortedEntries = <T>(m: Map<string, T>) => [...m.entries()].sort(([a], [b]) => byName(a, b));

function view(folder: string, repo: GitState): RepoView {
  return {
    folder,
    bare: repo.bare,
    current: repo.current,
    branches: sortedEntries(repo.branches).filter((e): e is [string, string] => e[1] !== null),
    tracking: sortedEntries(repo.tracking),
    upstream: sortedEntries(repo.upstream),
    remoteHead: repo.remoteHead,
    remotes: sortedEntries(repo.remotes).map(([n, r]) => [n, r.folder]),
    commits: [...repo.commits.values()].map((c) => ({ id: c.id, parents: c.parents, message: c.message })),
    work: sortedEntries(repo.work),
    index: sortedEntries(repo.index),
    status: repo.bare || !repo.branches.get(repo.current) ? "" : branchLine(repo),
  };
}

/** A session over several repositories, a line at a time, with every repository after each line. */
export function runWorldSession(commands: readonly string[]): WorldStep[] {
  const world = emptyWorld();
  return commands.map((command) => {
    const cwd = world.cwd;
    const { printed, errors } = runWorldLine(world, command);
    return {
      command,
      cwd,
      printed,
      errors: errors.filter(Boolean),
      repos: [...world.repos].map(([folder, repo]) => view(folder, repo)),
    };
  });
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

/** A shared repository, standing for one on a hosting service, and your project pushed to it. */
const SHARED = [
  "git init -q --bare hub.git",
  "git init -q me",
  "cd me",
  "echo 1 > a.txt",
  "git add a.txt",
  'git commit -q -m "One"',
  "git remote add origin ../hub.git",
  "git push -q -u origin main",
];

/** The sessions the lesson on remotes steps through, each across several repositories. */
export const REMOTE_SESSIONS = {
  "Push, then clone": [
    ...SHARED,
    "git status -sb",
    "git branch -a",
    "cd ..",
    "git clone -q hub.git you",
    "cd you",
    "ls",
    "git branch -a",
  ],
  "Fetch, then pull": [
    ...SHARED,
    "cd ..",
    "git clone -q hub.git you",
    "cd you",
    "echo 2 > b.txt",
    "git add b.txt",
    'git commit -q -m "Two"',
    "git status -sb",
    "git push -q",
    "git status -sb",
    "cd ../me",
    "git status -sb",
    "git fetch -q",
    "git status -sb",
    "ls",
    "git pull -q",
    "ls",
    "git status -sb",
  ],
  "A push turned away": [
    ...SHARED,
    "cd ..",
    "git clone -q hub.git you",
    "cd you",
    "echo 2 > b.txt",
    "git add b.txt",
    'git commit -q -m "Two"',
    "git push -q",
    "cd ../me",
    "echo 3 > c.txt",
    "git add c.txt",
    'git commit -q -m "Three"',
    "git push -q",
    "git fetch -q",
    "git status -sb",
    "git pull -q --no-rebase",
    "git status -sb",
    "git push -q",
    "git status -sb",
  ],
  "A pull request": [
    ...SHARED,
    "git switch -q -c feature",
    "echo test > test.py",
    "git add test.py",
    'git commit -q -m "Add a test"',
    "git push -q -u origin feature",
    "cd ..",
    "git clone -q hub.git you",
    "cd you",
    "git log --oneline main..origin/feature",
    'git merge -q --no-ff -m "Merge pull request" origin/feature',
    "git push -q",
    "cd ../me",
    "git switch -q main",
    "git pull -q",
    "ls",
    "git branch -q -d feature",
    "git branch -a",
  ],
} as const satisfies Record<string, readonly string[]>;

export type RemoteSessionName = keyof typeof REMOTE_SESSIONS;
