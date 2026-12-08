"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SET_START, SET_VALUES, setAdd, setLookUp, setTable, setValue, slotOf, type SetTable } from "@/lib/viz/depth";
import { Choice, Readout, Reading } from "./controls";

type Mode = "add" | "look up";

/** The last value pressed, and whether it was added or looked for. */
type Last = { mode: Mode; code: string } | null;

/** The slots a search looked at, in words: what each held, and the empty one it stopped at. */
function walk(table: SetTable, path: readonly number[], found: boolean): string {
  return path
    .map((i, k) => {
      const held = table.slots[i];
      if (held === null) return `slot ${i} is empty`;
      if (k === path.length - 1 && found) return `slot ${i} holds ${held}, equal to it`;
      return `slot ${i} holds ${held}`;
    })
    .join(", ");
}

/**
 * A set as Python keeps it: a table of slots, 8 in a new set. Adding a value
 * looks first in the slot its hash picks, hash % 8; if another member is
 * there, Python tries other slots in an order worked out from the hash, and
 * the value goes in the first empty one. Once the table is three fifths
 * full, Python builds one of 32 slots and puts every member in again.
 * Looking a value up follows the same slots, while a list of the same
 * values is compared from the start. A list cannot be hashed, so it has no
 * slot. Every slot is Python's own, checked in tests/unit/viz-depth.test.ts.
 * Built for the lesson on sets and hashing.
 */
export function SetBuckets() {
  const [mode, setMode] = useState<Mode>("add");
  const [members, setMembers] = useState<string[]>([...SET_START]);
  const [before, setBefore] = useState<string[]>([...SET_START]);
  const [last, setLast] = useState<Last>(null);
  const table = setTable(members);

  const press = (code: string) => {
    setBefore(members);
    if (mode === "add") setMembers(setAdd(members, code).members);
    setLast({ mode, code });
  };
  const choose = (next: Mode) => {
    setMode(next);
    setLast(null);
  };
  const reset = () => {
    setMembers([...SET_START]);
    setBefore([...SET_START]);
    setLast(null);
  };

  const value = last ? setValue(last.code) : null;
  const add = last?.mode === "add" ? setAdd(before, last.code) : null;
  const look = last?.mode === "look up" ? setLookUp(members, last.code) : null;
  const error = add?.error ?? look?.error ?? null;

  // The slots to mark in the table shown: the search's, or, once the table has grown, where the value is now.
  let tried: number[] = [];
  let here: number | null = null;
  if (last && add && !error) {
    if (add.grewFrom === null) {
      tried = add.path.slice(0, -1);
      here = add.path[add.path.length - 1];
    } else here = table.slots.indexOf(last.code);
  } else if (look && !error) {
    tried = look.path.slice(0, -1);
    here = look.path[look.path.length - 1];
  }

  let said: string;
  if (!last || !value) {
    said =
      mode === "add"
        ? `Press a value to add it to s. It goes in the slot its hash picks, hash % ${table.size}, or, if another member is there, in the first empty slot of those Python tries next.`
        : "Press a value to look for it in s. The set looks only in the slots its hash picks; a list of the same values is compared from the start.";
  } else if (error) {
    said = `A list can change, so Python gives it no hash and it has no slot: ${error}.`;
  } else if (look) {
    const start = slotOf(value.hash as number, table.size);
    said = `hash(${last.code}) % ${table.size} is ${start}; ${walk(table, look.path, look.found)}. So ${last.code} in s is ${look.found ? "True" : "False"}, after looking at ${look.path.length} ${look.path.length === 1 ? "slot" : "slots"}. A list of the same ${members.length} values would compare ${last.code} with ${look.listComparisons} of them.`;
  } else if (add && !add.added) {
    const twin = before.find((m) => setValue(m).equals === value.equals);
    said =
      twin === last.code
        ? `${last.code} is already in s, in slot ${here}, so nothing changes: a set holds each value once.`
        : `${last.code} == ${twin} and the two have the same hash, so the set finds ${twin} in slot ${here}, counts ${last.code} as already in s, and nothing changes.`;
  } else {
    const old = setTable(before);
    const path = add ? add.path : [];
    const start = slotOf(value.hash as number, old.size);
    const landed = path[path.length - 1];
    const how =
      path.length === 1
        ? `hash(${last.code}) % ${old.size} is ${start}, so ${last.code} goes in slot ${start}.`
        : `hash(${last.code}) % ${old.size} is ${start}, but ${walk(old, path, false)}, so ${last.code} goes in slot ${landed}.`;
    said =
      add?.grewFrom == null
        ? how
        : `${how} That makes ${members.length} members in ${old.size} slots, more than three fifths full, so Python builds a table of ${table.size} slots and puts every member in again: ${last.code} is now in slot ${here}.`;
  }

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Do" options={["add", "look up"] as const} value={mode} onChange={choose} />
      <div className="flex flex-col gap-2">
        <span className="font-mono text-mono-label text-ink-faint uppercase">Value</span>
        <div role="group" aria-label="Values" className="flex flex-wrap gap-1">
          {SET_VALUES.map((v) => (
            <button
              key={v.code}
              type="button"
              onClick={() => press(v.code)}
              aria-label={mode === "add" ? `Add ${v.code}` : `Look for ${v.code}`}
              className="min-h-8 rounded-control border border-hairline px-2.5 py-1 font-mono text-small whitespace-pre text-ink-secondary transition-colors duration-150 ease-standard hover:bg-raised hover:text-ink"
            >
              {v.code}
            </button>
          ))}
        </div>
      </div>
      <p className="font-mono text-small break-words text-ink">
        {last ? (last.mode === "add" ? `s.add(${last.code})` : `${last.code} in s`) : "s = {3, 6, 42}"}
      </p>
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-label text-ink-faint uppercase">Table of s: {table.size} slots</span>
        <ol
          aria-label={`The ${table.size} slots of the set s`}
          className="grid grid-cols-4 border-t border-l border-hairline font-mono text-small sm:grid-cols-8"
        >
          {table.slots.map((held, i) => {
            const mark = i === here ? "here" : tried.includes(i) ? "tried" : null;
            return (
              <li
                key={i}
                className={`flex min-h-12 flex-col justify-between border-r border-b border-hairline px-1.5 py-1 ${
                  mark === "here" ? "bg-active-fill text-active-ink" : "text-ink"
                }`}
              >
                <span className={mark === "here" ? "text-mono-label" : "text-mono-label text-ink-faint"}>
                  {i}
                  {mark === "tried" ? " tried" : null}
                  <span className="sr-only">
                    {held === null ? ": empty" : `: ${held}`}
                    {mark === "here" ? ", where the search ended" : ""}
                  </span>
                </span>
                <span aria-hidden="true">{held ?? <span className="text-ink-faint">empty</span>}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="hash(x)" code>
          {value ? (value.hash === null ? "none: a list cannot be hashed" : String(value.hash)) : "–"}
        </Reading>
        <Reading label="len(s)" code>
          {String(members.length)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {said}
      </p>
      <div>
        <Button variant="secondary" size="sm" onClick={reset}>
          Start again
        </Button>
      </div>
    </div>
  );
}
