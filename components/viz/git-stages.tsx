"use client";

import { useState } from "react";
import { GIT_SESSIONS, type GitSessionName, runGitSession } from "@/lib/viz/git";
import { Choice, Label, Steps } from "./controls";

const NAMES = Object.keys(GIT_SESSIONS) as GitSessionName[];

const PANE =
  "dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink";

/** Files and what each holds, as a short list: each name, then its lines after a colon. */
const filesText = (files: Array<[string, string]>) =>
  files.length === 0
    ? ""
    : files.map(([name, text]) => `${name}: ${text.replace(/\n$/, "").split("\n").join(" / ")}`).join("\n");

/**
 * A Git session a line at a time, beside the three places a file can be:
 * the folder you edit, the staging area that the next commit will hold, and
 * the commits, newest first, each with its short id. Files are shown with
 * what they hold, lines separated by slashes. Every line's printing, the
 * staging area and every commit id are checked against real Git. Built for
 * the lesson on Git.
 */
export function GitStages() {
  const [name, setName] = useState<GitSessionName>(NAMES[0]);
  const [step, setStep] = useState(0);
  const steps = runGitSession(GIT_SESSIONS[name]);
  const now = steps[step];
  const latest = now.log[0];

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
      <div className="flex flex-col gap-2">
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
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-2">
          <Label>The folder</Label>
          <pre tabIndex={0} aria-label="The folder" className={PANE}>
            {filesText(now.work) || <span className="text-ink-faint">No files</span>}
          </pre>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Staging area</Label>
          <pre tabIndex={0} aria-label="Staging area" className={PANE}>
            {filesText(now.index) || <span className="text-ink-faint">Nothing staged yet</span>}
          </pre>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Commits, newest first</Label>
          <pre tabIndex={0} aria-label="Commits" className={PANE}>
            {now.log.length === 0 ? (
              <span className="text-ink-faint">No commits yet</span>
            ) : (
              now.log.map((c) => `${c.id.slice(0, 7)} ${c.message}`).join("\n")
            )}
          </pre>
        </div>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {describe(now.command, latest?.id)}
      </p>
    </div>
  );
}

/** What the line just run did, in words. */
function describe(command: string, id: string | undefined): string {
  if (command.startsWith("git init"))
    return "git init makes the folder a repository: Git starts keeping its history in a hidden folder, .git, inside it.";
  if (command.startsWith("echo") || command.startsWith("cat"))
    return command.startsWith("cat")
      ? "cat prints the file as it is in the folder."
      : "Editing a file changes only the folder. The staging area and the commits still hold what they held.";
  if (command.startsWith("git add"))
    return "git add copies the file as it is now into the staging area. A later edit is not staged until it is added again.";
  if (command.startsWith("git commit"))
    return `git commit makes a snapshot of everything in the staging area, with its message and the commit before it. Its id, ${id}, is worked out from all of that, so it names this snapshot and its whole history.`;
  if (command.startsWith("git status"))
    return "git status --short prints a line for each file that differs: the first letter compares the staging area with the last commit, the second the folder with the staging area. ?? is a file Git is not tracking, and no line at all means everything matches.";
  if (command.startsWith("git log"))
    return "git log --oneline prints the commits, newest first, each with the first 7 characters of its id.";
  if (command.startsWith("git restore --staged"))
    return "git restore --staged puts the last commit's version back in the staging area, so the change is no longer staged; the folder keeps it.";
  if (command.startsWith("git restore"))
    return "git restore puts the staged version back in the folder, throwing the edit away. That cannot be undone, as the edit was never committed.";
  return "";
}
