"use client";

import { useState } from "react";
import { BRANCH_SESSIONS, type BranchSessionName, runGitSession } from "@/lib/viz/git";
import { Choice, Label, Readout, Reading, Steps } from "./controls";

const NAMES = Object.keys(BRANCH_SESSIONS) as BranchSessionName[];

const PANE =
  "dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink";

const short = (id: string) => id.slice(0, 7);

/**
 * Branches and merges a line at a time: the terminal, and every commit made
 * so far, newest first, each with its short id, message and parents, and
 * the branches that name it, with HEAD on the current one. A merge commit
 * is the one with two parents; a fast-forward makes none, and only moves a
 * name. Every id, parent and branch is checked against real Git. Built for
 * the lesson on branches and merging.
 */
export function BranchGraph() {
  const [name, setName] = useState<BranchSessionName>(NAMES[0]);
  const [step, setStep] = useState(0);
  const steps = runGitSession(BRANCH_SESSIONS[name]);
  const now = steps[step];
  const before = step > 0 ? steps[step - 1] : null;
  const commits = [...now.commits].reverse();
  const labels = (id: string) =>
    now.branches
      .filter(([, at]) => at === id)
      .map(([b]) => (b === now.current ? `HEAD -> ${b}` : b))
      .join(", ");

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
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Terminal</Label>
          <pre tabIndex={0} aria-label="Terminal" aria-live="polite" className={PANE}>
            {steps.slice(0, step + 1).map((s, i) => (
              <span key={i} className={i === step ? "text-ink" : "text-ink-secondary"}>
                <span className="text-ink-faint">$ </span>
                {s.command}
                {"\n"}
                {s.printed}
              </span>
            ))}
          </pre>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Commits, newest first</Label>
          <pre tabIndex={0} aria-label="Commits" className={PANE}>
            {commits.length === 0 ? (
              <span className="text-ink-faint">No commits yet</span>
            ) : (
              commits.map((c) => (
                <span
                  key={c.id}
                  className={`block ${labels(c.id).includes("HEAD") ? "bg-active-fill text-active-ink" : ""}`}
                >
                  {`${short(c.id)} ${c.message}`}
                  {labels(c.id) ? `  (${labels(c.id)})` : ""}
                  {"\n"}
                  <span className="text-ink-faint">
                    {c.parents.length === 0
                      ? "  first commit, no parent"
                      : `  parent${c.parents.length > 1 ? "s" : ""} ${c.parents.map(short).join(" and ")}`}
                  </span>
                </span>
              ))
            )}
          </pre>
        </div>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="On branch">{now.current}</Reading>
        <Reading label="Files in the folder">{now.work.map(([f]) => f).join(", ") || "none"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {describe(now.command, before?.commits.length ?? 0, now.commits.length, now.current)}
      </p>
    </div>
  );
}

/** What the line just run did, in words. */
function describe(command: string, commitsBefore: number, commitsAfter: number, current: string): string {
  if (command.startsWith("git switch -q -c"))
    return `git switch -c makes a new branch at the commit you are on and moves HEAD to it. Nothing else changes: ${current} and the branch you left name the same commit.`;
  if (command.startsWith("git switch"))
    return `git switch moves HEAD to ${current} and puts that commit's files in the folder, so files made on another branch are not there.`;
  if (command.startsWith("git branch") && command.trim() !== "git branch")
    return "git branch with a name makes a new branch at the commit you are on, without moving to it.";
  if (command.trim() === "git branch") return "git branch lists the branches, with a star by the one HEAD is on.";
  if (command.startsWith("git merge"))
    return commitsAfter > commitsBefore
      ? "Both branches had commits the other lacked, so git merge made a merge commit with two parents, holding the changes of both."
      : "The current branch had nothing the other lacked, so git merge only moved its name forward to the other's commit: a fast-forward, with no new commit.";
  if (command.startsWith("git commit"))
    return `git commit makes a commit whose parent is the commit ${current} named, and moves ${current} forward to it. Other branches stay where they were.`;
  if (command === "ls") return "ls lists the files in the folder: those of the commit HEAD is on.";
  return "";
}
