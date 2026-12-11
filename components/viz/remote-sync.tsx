"use client";

import { useEffect, useRef, useState } from "react";
import { REMOTE_SESSIONS, type RemoteSessionName, type RepoView, runWorldSession } from "@/lib/viz/git";
import { Choice, Label, Readout, Reading, Steps } from "./controls";

const NAMES = Object.keys(REMOTE_SESSIONS) as RemoteSessionName[];

const PANE =
  "dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink";

const short = (id: string) => id.slice(0, 7);

/** The folder a session is in, as its prompt shows it. */
const where = (cwd: string) => cwd || "work";

/**
 * Remotes a line at a time: the terminal, with the folder each line runs in,
 * and below it every repository the session has made so far, each with its branches,
 * its remote-tracking branches and whether they are out of date, and how
 * far the current branch is ahead of or behind its upstream. A bare one
 * stands for the copy a hosting service keeps. Every branch, commit and
 * line printed is checked against real Git. Built for the lesson on remotes
 * and pull requests.
 */
export function RemoteSync() {
  const [name, setName] = useState<RemoteSessionName>(NAMES[0]);
  const [step, setStep] = useState(0);
  const terminal = useRef<HTMLPreElement>(null);
  const steps = runWorldSession(REMOTE_SESSIONS[name]);
  // A session runs to twenty lines and more: the terminal keeps its newest line in view, as a terminal does.
  useEffect(() => {
    const pane = terminal.current;
    if (pane) pane.scrollTop = pane.scrollHeight;
  }, [name, step]);
  const now = steps[step];
  const after = steps[step + 1]?.cwd ?? folderAfter(now.command, now.cwd);
  const message = (repo: RepoView, id: string) => repo.commits.find((c) => c.id === id)?.message ?? "";

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Session"
        options={NAMES}
        value={name}
        onChange={(n) => {
          setName(n);
          setStep(0);
        }}
      />
      <Steps step={step} count={steps.length} onStep={setStep} next="Run the next line" />
      <div className="flex flex-col gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Terminal</Label>
          <pre ref={terminal} tabIndex={0} aria-label="Terminal" aria-live="polite" className={`${PANE} max-h-80`}>
            {steps.slice(0, step + 1).map((s, i) => (
              <span key={i} className={i === step ? "text-ink" : "text-ink-secondary"}>
                <span className="text-ink-faint">{`${where(s.cwd)} $ `}</span>
                {s.command}
                {"\n"}
                {s.printed}
                {s.errors.map((e) => `${e}\n`).join("")}
              </span>
            ))}
          </pre>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Repositories</Label>
          <pre tabIndex={0} aria-label="Repositories" className={PANE}>
            {now.repos.length === 0 ? (
              <span className="text-ink-faint">None yet</span>
            ) : (
              now.repos.map((repo) => {
                const width = (names: Array<[string, string]>) => Math.max(...names.map(([n]) => n.length), 4);
                const remote = (tracked: string) => {
                  const [r, b] = tracked.split("/");
                  const folder = repo.remotes.find(([n]) => n === r)?.[1];
                  return now.repos.find((x) => x.folder === folder)?.branches.find(([x]) => x === b)?.[1];
                };
                return (
                  <span key={repo.folder} className="block">
                    <span className={`block ${repo.folder === after ? "bg-active-fill text-active-ink" : ""}`}>
                      {repo.folder}
                      <span className="text-ink-faint">
                        {repo.bare ? "  bare: history only" : repo.folder === after ? "  you are here" : ""}
                      </span>
                    </span>
                    {repo.branches.length === 0 && <span className="block text-ink-faint">{"  no commits yet"}</span>}
                    {repo.branches.map(([b, id]) => (
                      <span key={b} className="block">
                        {`${!repo.bare && b === repo.current ? "*" : " "} ${b.padEnd(width(repo.branches))} ${short(id)} ${message(repo, id)}`}
                      </span>
                    ))}
                    {repo.tracking.map(([t, id]) => (
                      <span key={t} className="block text-ink-secondary">
                        {`  ${t.padEnd(width(repo.tracking))} ${short(id)}`}
                        <span className="text-ink-faint">{remote(t) === id ? "  up to date" : "  out of date"}</span>
                      </span>
                    ))}
                    {repo.status && <span className="block text-ink-faint">{`  ${statusWords(repo.status)}`}</span>}
                    {"\n"}
                  </span>
                );
              })
            )}
          </pre>
        </div>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="In the folder">{where(after)}</Reading>
        <Reading label="Commits held">
          {now.repos.map((r) => `${r.folder} ${r.commits.length}`).join(", ") || "none"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {describe(now.command, now.errors.length > 0)}
      </p>
    </div>
  );
}

/** The folder a session is in once a line has run, for the last line, which has no next one to say. */
function folderAfter(command: string, cwd: string): string {
  const m = /^cd (\S+)$/.exec(command);
  if (!m) return cwd;
  const parts = cwd ? cwd.split("/") : [];
  for (const p of m[1].split("/")) {
    if (p === "..") parts.pop();
    else if (p) parts.push(p);
  }
  return parts.join("/");
}

/** `git status -sb`'s first line in words. */
function statusWords(line: string): string {
  const m = /^## (\S+?)\.\.\.(\S+)(?: \[(.*)\])?$/.exec(line);
  if (!m) return "no upstream";
  return `${m[1]} tracks ${m[2]}: ${m[3] ?? "level with it"}`;
}

/** What the line just run did, in words. */
function describe(command: string, failed: boolean): string {
  if (command.startsWith("git init -q --bare"))
    return "git init --bare makes a bare repository: the history alone, with no folder of files to work in, as a hosting service keeps one. Nobody works in it; everyone pushes to it and fetches from it.";
  if (command.startsWith("git init"))
    return "git init with a name makes a repository in a new folder of that name: your own project, with nothing shared yet.";
  if (command.startsWith("cd"))
    return "cd moves into another folder. Each repository is a folder of its own, and git works on the one you are in.";
  if (command.startsWith("git remote add"))
    return "git remote add gives another repository a short name, origin, by its path or URL. Nothing is sent yet.";
  if (command.startsWith("git clone"))
    return "git clone copies every commit, names the source origin, keeps a remote-tracking branch for each of its branches, and makes main here, tracking origin/main.";
  if (command.startsWith("git push") && failed)
    return "Turned away. origin's main has a commit this main lacks, so moving it here would lose that commit. Fetch it and merge it first, then push.";
  if (command.startsWith("git push -q -u"))
    return "git push sends the commits origin lacks and moves origin's branch to yours. -u makes this branch track origin's, so a plain git push, git pull and git status know where to look from now on.";
  if (command.startsWith("git push"))
    return "git push sends the new commits and moves origin's branch forward to this one, and the remote-tracking branch with it. Nobody else's copy changes until they fetch.";
  if (command.startsWith("git fetch"))
    return "git fetch downloads the commits this repository lacks and moves the remote-tracking branches to where origin's branches are now. Your own branches and files do not move.";
  if (command.startsWith("git pull"))
    return command.includes("--no-rebase")
      ? "git pull --no-rebase fetches, then joins main and origin/main with a merge commit, since each had a commit the other lacked."
      : "git pull fetches, then merges the upstream into the current branch: here a fast-forward, so the branch moves to origin's commit and its files arrive.";
  if (command === "git status -sb")
    return "git status -sb compares the branch with its upstream: ahead counts commits only you have, behind commits only the upstream has. It knows the upstream only as it was when you last fetched, pulled or pushed.";
  if (command === "git branch -a")
    return "git branch -a lists your branches, then the remote-tracking ones under remotes/: this repository's record of where origin's branches were when it last heard from origin.";
  if (command.startsWith("git log --oneline main..origin/feature"))
    return "main..origin/feature lists the commits origin/feature has and main lacks: what the pull request asks to merge.";
  if (command.startsWith("git merge -q --no-ff"))
    return "--no-ff makes a merge commit even where main could simply move forward, as a pull request's merge button does, so the history shows where the work came in.";
  if (command.startsWith("git branch -q -d"))
    return "git branch -d deletes a branch whose commits are merged. Its work lives on in main.";
  if (command.startsWith("git switch -q -c"))
    return "git switch -c makes a branch at the commit you are on and moves to it.";
  if (command.startsWith("git switch"))
    return "git switch moves back to main, which has not moved yet: the merge happened in another repository.";
  if (command.startsWith("git commit"))
    return "git commit makes a commit in this repository only. No other copy has it until it is pushed.";
  if (command === "ls") return "ls lists the files in this repository's folder.";
  return "";
}
