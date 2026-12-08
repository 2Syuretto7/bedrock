"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SET_START, SET_VALUES, setAdd, setLookUp, setSlots, setValue, SLOTS, slotOf } from "@/lib/viz/depth";
import { Choice, Readout, Reading } from "./controls";

type Mode = "add" | "look up";

/** The last value pressed, and for an add whether it went in. */
type Last = { mode: Mode; code: string; added: boolean } | null;

/**
 * A set as a table of eight slots. Adding a value puts it in the slot its
 * hash picks, hash % 8, unless an equal value is there already; looking a
 * value up goes straight to that slot, while a list of the same values is
 * compared from the start. A list cannot be hashed, so it has no slot. The
 * picture keeps values that clash in one slot, where Python moves them on
 * to another, but the slot each one starts from is Python's own. Built for
 * the lesson on sets and hashing.
 */
export function SetBuckets() {
  const [mode, setMode] = useState<Mode>("add");
  const [members, setMembers] = useState<string[]>([...SET_START]);
  const [last, setLast] = useState<Last>(null);
  const slots = setSlots(members);

  const press = (code: string) => {
    const result = setAdd(members, code);
    if (mode === "add") setMembers(result.members);
    setLast({ mode, code, added: result.added });
  };
  const choose = (next: Mode) => {
    setMode(next);
    setLast(null);
  };
  const reset = () => {
    setMembers([...SET_START]);
    setLast(null);
  };

  const value = last ? setValue(last.code) : null;
  const look = last?.mode === "look up" ? setLookUp(members, last.code) : null;
  const slot = value && value.hash !== null ? slotOf(value.hash) : null;
  const error = value && value.hash === null ? (look?.error ?? setAdd(members, value.code).error) : null;

  let said: string;
  if (!last || !value) {
    said =
      mode === "add"
        ? "Press a value to add it to s. It goes in the slot its hash picks."
        : "Press a value to look for it in s. The set looks in one slot only; a list of the same values is compared from the start.";
  } else if (error) {
    said = `A list can change, so Python gives it no hash and it has no slot: ${error}.`;
  } else if (look) {
    said = `${last.code} in s looks in slot ${look.slot} only and checks ${look.checked} ${look.checked === 1 ? "value" : "values"} there: ${look.found ? "True" : "False"}. A list of the same ${members.length} values would compare ${last.code} with ${look.listComparisons} of them.`;
  } else if (last.added) {
    said = `hash(${last.code}) % ${SLOTS} is ${slot}, so ${last.code} goes in slot ${slot}.`;
  } else {
    const twin = members.find((m) => setValue(m).equals === value.equals);
    said =
      twin === last.code
        ? `${last.code} is already in s, in slot ${slot}, so nothing changes: a set holds each value once.`
        : `${last.code} == ${twin} and the two have the same hash, so the set counts ${last.code} as already in s and nothing changes.`;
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
        {last ? (last.mode === "add" ? `s.add(${last.code})` : `${last.code} in s`) : "s = {3, 11, 6, 42}"}
      </p>
      <table className="w-full border-collapse font-mono text-small">
        <caption className="sr-only">The eight slots of the set s and the values in each</caption>
        <thead>
          <tr className="border-b border-hairline text-left text-ink-faint">
            <th scope="col" className="py-1 pr-4 font-normal">
              Slot
            </th>
            <th scope="col" className="py-1 font-normal">
              Values
            </th>
          </tr>
        </thead>
        <tbody>
          {slots.map((inSlot, i) => {
            const here = slot === i && !error;
            return (
              <tr
                key={i}
                className={`border-b border-hairline ${here ? "bg-active-fill text-active-ink" : "text-ink"}`}
              >
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {i}
                  {here ? <span className="sr-only"> (the slot just used)</span> : null}
                </th>
                <td className="py-1">
                  {inSlot.length ? inSlot.join(", ") : <span className="text-ink-faint">empty</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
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
