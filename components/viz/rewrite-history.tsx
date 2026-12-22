"use client";

import { useState } from "react";
import { type Kept, reached, REWRITE_NAMES, type RewriteName, REWRITES } from "@/lib/viz/rewrite-history";
import { Choice, Label, Readout, Reading, Steps } from "./controls";

const PANE =
  "dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink";

/**
 * A rebase, a fixup, a reset and a revert, a command at a time: the commits
 * some branch reaches, with their ids and parents, and beside them those
 * that no branch reaches any more. Built for the lesson on rewriting history.
 */
export function RewriteHistory() {
  const [name, setName] = useState<RewriteName>("rebase");
  const [at, setAt] = useState(0);
  const { before, steps, kept } = REWRITES[name];
  const now: Kept = kept[at];
  const old = new Set((at > 0 ? kept[at - 1] : now).commits.map(([id]) => id));
  const live = reached(now);
  const newestFirst = [...now.commits].reverse();
  const names = (id: string) =>
    Object.entries(now.branches)
      .filter(([, head]) => head === id)
      .map(([branch]) => (branch === now.on ? `HEAD -> ${branch}` : branch))
      .join(", ");
  const list = (commits: Kept["commits"], none: string) =>
    commits.length === 0 ? (
      <span className="text-ink-faint">{none}</span>
    ) : (
      commits.map(([id, message, parents]) => (
        <span
          key={id}
          className={`block ${names(id).includes("HEAD") ? "bg-active-fill text-active-ink" : live.has(id) ? "" : "text-ink-secondary"}`}
        >
          {`${id} ${message}`}
          {names(id) ? `  (${names(id)})` : ""}
          {old.has(id) ? "" : "  new"}
          {"\n"}
          <span className={names(id).includes("HEAD") ? "" : "text-ink-faint"}>
            {parents ? `  parent ${parents}` : "  no parent"}
          </span>
        </span>
      ))
    );

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="What is done"
        options={REWRITE_NAMES}
        value={name}
        onChange={(next) => {
          setName(next);
          setAt(0);
        }}
      />
      <Steps
        step={at}
        count={kept.length}
        onStep={setAt}
        next="Run the next command"
        where={at === 0 ? "Before" : `Command ${at} of ${steps.length}`}
      />
      <Readout className="break-words">
        {at === 0 ? (
          <span className="text-ink-faint">Nothing run yet</span>
        ) : (
          <>
            <span className="text-ink-faint">$ </span>
            {steps[at - 1].command}
          </>
        )}
      </Readout>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label>Reached by a branch, newest first</Label>
          <pre tabIndex={0} aria-label="Commits a branch reaches" className={PANE}>
            {list(
              newestFirst.filter(([id]) => live.has(id)),
              "None",
            )}
          </pre>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label>In the store, reached by no branch</Label>
          <pre tabIndex={0} aria-label="Commits no branch reaches" className={PANE}>
            {list(
              newestFirst.filter(([id]) => !live.has(id)),
              "None",
            )}
          </pre>
        </div>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Staged">{now.staged || "nothing"}</Reading>
        <Reading label="Files in the folder">{now.files}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at === 0 ? before : steps[at - 1].says}
      </p>
    </div>
  );
}
