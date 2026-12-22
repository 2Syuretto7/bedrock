"use client";

import { useState } from "react";
import { INDEX, type Project, PROJECT_NAMES, resolve, stateOf, versionsOf } from "@/lib/viz/resolver";
import { Choice, Label, Readout, Reading, Steps } from "./controls";

const FILL = {
  chosen: "border-active-ink bg-active-fill text-active-ink",
  open: "border-hairline text-ink",
  tried: "border-hairline text-ink-faint",
  "ruled out": "border-hairline text-ink-faint",
};

/**
 * A resolver at work on three packages, a move at a time: the version it
 * takes, what that rules out, and when it must go back. Built for the
 * lesson on reproducible environments.
 */
export function Resolver() {
  const [project, setProject] = useState<Project>("trainer, tokens");
  const [at, setAt] = useState(0);
  const { moves, found } = resolve(project);
  const move = moves[at];
  const done = at === moves.length - 1;
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="What the project asks for"
        options={PROJECT_NAMES}
        value={project}
        onChange={(next) => {
          setProject(next);
          setAt(0);
        }}
        code
      />
      <Steps
        step={at}
        count={moves.length}
        onStep={setAt}
        next="Next move"
        where={`Move ${at + 1} of ${moves.length}`}
      />
      <div className="flex flex-col gap-3">
        {Object.keys(INDEX).map((name) => (
          <div key={name} className="flex flex-col gap-2">
            <Label code>{name}</Label>
            <ul className="grid grid-cols-2 gap-1 font-mono text-small sm:grid-cols-4">
              {versionsOf(name).map((version) => {
                const state = stateOf(project, move, name, version);
                const needs = Object.entries(INDEX[name][version]).map(([n, range]) => n + range);
                return (
                  <li
                    key={version}
                    className={`flex flex-col gap-0.5 border px-2 py-1.5 transition-colors duration-150 ease-standard ${FILL[state]}`}
                  >
                    <span>{version}</span>
                    <span className="text-mono-label">{state}</span>
                    <span className="text-mono-label">
                      {needs.length ? `needs ${needs.join(" ")}` : "needs nothing"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {move.says}
      </p>
      <Readout>
        <Reading label="The set">
          {done
            ? found
              ? Object.entries(found)
                  .map(([name, version]) => `${name} ${version}`)
                  .join(", ")
              : "there is none"
            : "not yet"}
        </Reading>
      </Readout>
    </div>
  );
}
