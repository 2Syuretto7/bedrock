"use client";

import { useState } from "react";
import { promptPath, runSession, SESSIONS, type SessionName, START } from "@/lib/viz/shell";
import { Choice, Label, Readout, Reading, Steps } from "./controls";

const NAMES = Object.keys(SESSIONS) as SessionName[];

/** The folder as an indented list, from the start folder down; folders end in a slash. */
function folderLines(tree: string[], folders: string[], cwd: string) {
  const here = cwd === START ? "." : cwd.startsWith(`${START}/`) ? `.${cwd.slice(START.length)}` : null;
  return tree.map((path) => {
    const depth = path === "." ? 0 : path.split("/").length - 1;
    const name = path === "." ? "work" : path.slice(path.lastIndexOf("/") + 1);
    const folder = folders.includes(path);
    return { path, text: `${"  ".repeat(depth)}${name}${folder ? "/" : ""}`, here: path === here };
  });
}

/**
 * A terminal session run a line at a time, beside the folder it works in.
 * Each step shows the line typed after its prompt, what it printed, the
 * working directory after it, and every folder and file under work, with
 * the folder the shell is in marked. What each line prints and does is
 * checked against real bash. Built for the lesson on the shell.
 */
export function ShellSession() {
  const [name, setName] = useState<SessionName>(NAMES[0]);
  const [step, setStep] = useState(0);
  const steps = runSession(SESSIONS[name]);
  const shown = steps.slice(0, step + 1);
  const now = steps[step];
  const cwdBefore = (i: number) => (i === 0 ? START : steps[i - 1].cwd);
  const folder = folderLines(now.tree, now.folders, now.cwd);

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
          <pre
            tabIndex={0}
            aria-label="Terminal"
            aria-live="polite"
            className="dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
          >
            {shown.map((s, i) => (
              <span key={i} className={i === step ? "text-ink" : "text-ink-secondary"}>
                <span className="text-ink-faint">{promptPath(cwdBefore(i))} $ </span>
                {s.command}
                {"\n"}
                {s.printed}
              </span>
            ))}
          </pre>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label>The work folder</Label>
          <pre
            tabIndex={0}
            aria-label="The work folder"
            className="dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
          >
            {folder.map((line) => (
              <span key={line.path} className={`block ${line.here ? "bg-active-fill text-active-ink" : ""}`}>
                {line.text}
                {line.here ? "   ← you are here" : ""}
              </span>
            ))}
          </pre>
        </div>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Working directory">{now.cwd}</Reading>
        <Reading label="Printed">
          {now.printed === ""
            ? "nothing"
            : `${now.printed.split("\n").length - 1} line${now.printed.split("\n").length - 1 === 1 ? "" : "s"}`}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {describe(now.command)}
      </p>
    </div>
  );
}

/** What the line just run did, in words. */
function describe(command: string): string {
  const [name] = command.split(" ");
  switch (name) {
    case "pwd":
      return "pwd prints the working directory: the folder every other command works in, and the folder relative paths start from.";
    case "cd":
      return "cd changes the working directory and prints nothing. A path without a slash at the front starts from where you are: .. is the folder above, and . is the folder you are in.";
    case "mkdir":
      return command.includes("-p")
        ? "mkdir -p makes the folder and any folders above it that are missing, and prints nothing."
        : "mkdir makes a new, empty folder inside the working directory, and prints nothing.";
    case "touch":
      return "touch makes an empty file, or leaves a file that is already there as it is, apart from its time.";
    case "echo":
      return command.includes(">>")
        ? "With >>, what echo prints goes onto the end of the file instead of the screen, after what was there."
        : "With >, what echo prints goes into the file instead of the screen, replacing whatever the file held.";
    case "cat":
      return "cat prints what the file holds.";
    case "ls":
      return "ls prints the names in a folder, the working directory unless it is given another, in order, one a line.";
    case "cp":
      return "cp copies the file: the first one stays where it was, and a new one with the same text is made at the second path.";
    case "mv":
      return "mv moves the file, or renames it, which is the same thing: it is no longer at the first path.";
    case "rm":
      return "rm deletes the file for good. There is no bin to get it back from.";
    default:
      return "";
  }
}
