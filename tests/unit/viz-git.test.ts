import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  BRANCH_SESSIONS,
  blobId,
  commitId,
  GIT_SESSIONS,
  REMOTE_SESSIONS,
  type RepoView,
  runGitSession,
  runWorldSession,
  sha1,
  treeId,
} from "@/lib/viz/git";
import { hasCurrentGit, hasGit, runShell } from "./support/shell";

/**
 * The Git visual against real Git: each session a line at a time, with
 * what it printed, then the staging area and every commit's full id, as
 * Git itself lists them after that line.
 */

const STEP = "@@step@@";
const INDEX = "@@index@@";
const LOG = "@@log@@";

describe("SHA-1 and Git's ids", () => {
  it("hashes as SHA-1 does", () => {
    for (const text of ["", "abc", "hello\n", "x".repeat(55), "y".repeat(56), "z".repeat(64), "é and ü\n".repeat(20)]) {
      const bytes = new TextEncoder().encode(text);
      expect(sha1(bytes), JSON.stringify(text)).toBe(createHash("sha1").update(bytes).digest("hex"));
    }
  });

  it("names files, folders and commits as Git does", () => {
    expect(blobId("hello\n")).toBe("ce013625030ba8dba906f756967f9e9ca394464a");
    expect(blobId("")).toBe("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
    // The first commit of the lesson's first session, as Git made it in a fixed clock.
    const tree = treeId(new Map([["a.py", "x = 1\n"]]));
    expect(tree).toBe("4e71d83239356f2f4ca6efe3ccd6ffd93adf4750");
    expect(commitId(tree, [], "Add a.py").slice(0, 7)).toBe("6edf210");
  });
});

describe("the Git sessions", () => {
  it("has Git to check them with", () => expect(hasGit).toBe(true));

  for (const [name, commands] of Object.entries(GIT_SESSIONS)) {
    it(`"${name}" prints and stores what Git does, a line at a time`, () => {
      const script = commands
        .map((command) =>
          [
            `printf '%s\\n' '${STEP}'`,
            command,
            `printf '%s\\n' '${INDEX}'`,
            "git ls-files -s",
            `printf '%s\\n' '${LOG}'`,
            "git log --format='%H %s' 2> /dev/null || true",
          ].join("\n"),
        )
        .join("\n");
      const { stdout, stderr } = runShell(script);
      expect(stderr, script).toBe("");
      const real = stdout.split(`${STEP}\n`).slice(1);
      const steps = runGitSession(commands);
      expect(real.length).toBe(steps.length);
      for (const [i, step] of steps.entries()) {
        const [printed, rest] = real[i].split(`${INDEX}\n`);
        const [index, log] = rest.split(`${LOG}\n`);
        const where = `${name}: ${step.command}`;
        expect(step.printed, where).toBe(printed);
        expect(step.index.map(([file, text]) => `100644 ${blobId(text)} 0\t${file}\n`).join(""), where).toBe(index);
        expect(step.log.map((c) => `${c.id} ${c.message}\n`).join(""), where).toBe(log);
      }
    });
  }
});

const REFS = "@@refs@@";
const ALL = "@@all@@";

describe("the branch sessions", () => {
  for (const [name, commands] of Object.entries(BRANCH_SESSIONS)) {
    it(`"${name}" prints, branches and merges as Git does, a line at a time`, () => {
      const script = commands
        .map((command) =>
          [
            `printf '%s\\n' '${STEP}'`,
            command,
            `printf '%s\\n' '${INDEX}'`,
            "git ls-files -s",
            `printf '%s\\n' '${REFS}'`,
            "git symbolic-ref --short HEAD",
            "git for-each-ref --format='%(refname:short) %(objectname)' refs/heads",
            `printf '%s\\n' '${ALL}'`,
            "git rev-list --all --parents 2> /dev/null | sort",
          ].join("\n"),
        )
        .join("\n");
      const { stdout, stderr } = runShell(script);
      expect(stderr, script).toBe("");
      const real = stdout.split(`${STEP}\n`).slice(1);
      const steps = runGitSession(commands);
      expect(real.length).toBe(steps.length);
      for (const [i, step] of steps.entries()) {
        const [printed, rest] = real[i].split(`${INDEX}\n`);
        const [index, more] = rest.split(`${REFS}\n`);
        const [refs, all] = more.split(`${ALL}\n`);
        const where = `${name}: ${step.command}`;
        expect(step.printed, where).toBe(printed);
        expect(step.index.map(([file, text]) => `100644 ${blobId(text)} 0\t${file}\n`).join(""), where).toBe(index);
        expect(`${step.current}\n${step.branches.map(([b, id]) => `${b} ${id}\n`).join("")}`, where).toBe(refs);
        const lines = step.commits.map((c) => [c.id, ...c.parents].join(" ")).sort();
        expect(lines.map((l) => `${l}\n`).join(""), where).toBe(all);
      }
    });
  }
});

const STATE = "@@state@@";

/** What Git lists of one repository: HEAD's branch, every ref with its upstream, every commit, and the staging area. */
function listed(repo: RepoView): string {
  const refs = [
    ...repo.branches.map(([b, id]) => [`refs/heads/${b}`, id, repo.upstream.find(([u]) => u === b)?.[1] ?? ""]),
    ...repo.tracking.map(([t, id]) => [`refs/remotes/${t}`, id, ""]),
    ...(repo.remoteHead
      ? [["refs/remotes/origin/HEAD", repo.tracking.find(([t]) => t === `origin/${repo.remoteHead}`)![1], ""]]
      : []),
  ].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const commits = repo.commits.map((c) => [c.id, ...c.parents].join(" ")).sort();
  const lines = [
    `@@repo ${repo.folder}@@`,
    repo.current,
    ...refs.map((r) => r.join(" ")),
    ...commits,
    ...(repo.bare ? [] : repo.index.map(([file, text]) => `100644 ${blobId(text)} 0\t${file}`)),
  ];
  return lines.map((l) => `${l}\n`).join("");
}

/** The commands that list a repository as listed() does, run from wherever the session has gone. */
const listing = (repo: RepoView) =>
  [
    `printf '%s\\n' '@@repo ${repo.folder}@@'`,
    `git -C "$W/${repo.folder}" symbolic-ref --short HEAD`,
    `git -C "$W/${repo.folder}" for-each-ref --format='%(refname) %(objectname) %(upstream:short)'`,
    `git -C "$W/${repo.folder}" rev-list --all --parents | sort`,
    ...(repo.bare ? [] : [`git -C "$W/${repo.folder}" ls-files -s`]),
  ].join("\n");

// An older Git than CI's keeps no origin/HEAD after a first fetch; CI always runs these.
describe.skipIf(!hasCurrentGit && !process.env.CI)("the remote sessions", () => {
  for (const [name, commands] of Object.entries(REMOTE_SESSIONS)) {
    it(`"${name}" prints, clones, fetches, pulls and pushes as Git does, a line at a time`, () => {
      const steps = runWorldSession(commands);
      const script = [
        "W=$(pwd)",
        ...steps.map((step) =>
          [
            `printf '%s\\n' '${STEP}'`,
            `printf '%s\\n' '${STEP}' >&2`,
            step.command,
            `printf '%s\\n' '${STATE}'`,
            ...step.repos.map(listing),
          ].join("\n"),
        ),
      ].join("\n");
      const { stdout, stderr } = runShell(script);
      const real = stdout.split(`${STEP}\n`).slice(1);
      const errors = stderr.split(`${STEP}\n`).slice(1);
      expect(real.length).toBe(steps.length);
      for (const [i, step] of steps.entries()) {
        const [printed, state] = real[i].split(`${STATE}\n`);
        const where = `${name}: ${step.command}`;
        expect(step.printed, where).toBe(printed);
        expect(step.repos.map(listed).join(""), where).toBe(state);
        // Git says more than the visual shows when it turns a push away: each line the visual shows is one Git wrote.
        const wrote = errors[i].split("\n").filter(Boolean);
        if (step.errors.length === 0) expect(wrote, where).toEqual([]);
        for (const line of step.errors) expect(wrote, where).toContain(line);
      }
    });
  }
});
