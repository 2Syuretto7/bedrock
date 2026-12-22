"use client";

import { useState } from "react";
import {
  type Branch,
  BRANCHES,
  keyOf,
  LOCKS,
  PYTHONS,
  type Restore,
  RESTORE_NAMES,
  restoreKeys,
  SAVED,
  search,
} from "@/lib/viz/cache-search";
import { Choice, Label, Readout, Reading } from "./controls";

/**
 * The search for a cache: the ones that are saved, each look a run takes,
 * and what it gets and saves. Built for the lesson on fast CI.
 */
export function CacheSearch() {
  const [branch, setBranch] = useState<Branch>("plots");
  const [python, setPython] = useState<(typeof PYTHONS)[number]>("3.14");
  const [lock, setLock] = useState<(typeof LOCKS)[number]>("d90");
  const [restore, setRestore] = useState<Restore>("same Python");
  const key = keyOf(python, lock);
  const looks = search(branch, key, restoreKeys(restore, python));
  const last = looks.at(-1)!;
  const got = last.found;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Branch of the run" options={BRANCHES} value={branch} onChange={setBranch} />
        <Choice label="Python" options={PYTHONS} value={python} onChange={setPython} />
        <Choice label="Hash of the lockfile" options={LOCKS} value={lock} onChange={setLock} />
        <Choice label="Restore keys" options={RESTORE_NAMES} value={restore} onChange={setRestore} />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Saved caches, newest first</Label>
        <ul className="border border-hairline font-mono text-small">
          {[...SAVED].reverse().map((s) => (
            <li
              key={s.key}
              className={`flex flex-wrap justify-between gap-x-4 px-3 py-1.5 ${s.key === got ? "bg-active-fill text-active-ink" : "text-ink"}`}
            >
              <span>{s.key}</span>
              <span className={s.key === got ? "" : "text-ink-faint"}>
                on {s.branch}
                {s.key === got ? ", this one" : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2">
        <Label>
          The search for <span className="normal-case">{key}</span>
        </Label>
        <ol className="border border-hairline font-mono text-small">
          {looks.map((look, i) => (
            <li
              key={i}
              className={`flex flex-wrap justify-between gap-x-4 px-3 py-1.5 ${look.found ? "text-ink" : "text-ink-faint"}`}
            >
              <span>
                {look.branch}: {look.whole ? "exactly" : "begins with"} {look.wanted}
              </span>
              <span>{look.found ?? "none"}</span>
            </li>
          ))}
        </ol>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Used">{got ?? "nothing"}</Reading>
        <Reading label="Saved when the job is done">{last.whole && got ? "nothing" : `${key}, on ${branch}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {!got
          ? "Nothing fits, so everything is fetched, and the next run with this key is quick."
          : last.whole
            ? "An exact hit. What was saved is what is wanted, and there is nothing to fetch or to save."
            : got.includes(`-${python}-`)
              ? "Something close. Only the packages that differ are fetched, and the whole is saved under the new key."
              : "The restore key left out the Python version, so these packages were built for another one. The job has to notice that and fetch its own."}
      </p>
    </div>
  );
}
