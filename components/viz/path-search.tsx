"use client";

import { useState } from "react";
import { COMMANDS, PATHS, search } from "@/lib/viz/path";
import { Choice, Printed, Readout, Reading } from "./controls";

const TITLES = PATHS.map((p) => p.title);
const FOUND = { none: "nothing there", "not executable": "there, but its x bit is not set", runs: "found: this runs" };

/**
 * How bash finds the program for a command: each folder of PATH in turn,
 * what it finds in each, and what runs, or the error and the exit status
 * when nothing does. Built for the lesson on the environment.
 */
export function PathSearch() {
  const [title, setTitle] = useState<string>(TITLES[1]);
  const [name, setName] = useState<string>(COMMANDS[0]);
  const path = PATHS.find((p) => p.title === title)!.path;
  const s = search(name, path);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="PATH" options={TITLES} value={title} onChange={setTitle} />
      <Choice label="Command" options={[...COMMANDS]} value={name} onChange={setName} code />
      <p className="font-mono text-small break-all text-ink-secondary">PATH={path}</p>
      <ol aria-label="Where bash looks, in order" className="flex flex-col border-t border-hairline">
        {s.looks.map((l) => (
          <li
            key={l.at}
            className={`flex flex-wrap justify-between gap-x-3 border-b border-hairline py-1 font-mono text-small transition-colors duration-150 ease-standard ${
              l.found === "runs" ? "bg-active-fill text-active-ink" : "text-ink"
            }`}
          >
            <span className="break-all">{l.at}</span>
            <span className="font-sans text-ink-secondary">{FOUND[l.found]}</span>
          </li>
        ))}
      </ol>
      <Printed text={s.printed || (s.error ? `bash: ${s.error}` : "")} label="What the terminal shows" />
      <Readout>
        <Reading label="$?">{s.status}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {name.includes("/")
          ? "A name with a slash in it is a path, so bash runs that file and searches nothing."
          : s.ran
            ? `bash looked in each folder of PATH in order and ran the first ${name} it could run; any later one is never reached.`
            : s.status === 126
              ? "bash found a file of that name but could not run any: without its x bit it is refused, with status 126."
              : "No folder of PATH holds a program of that name, so bash gives up with status 127."}
      </p>
    </div>
  );
}
