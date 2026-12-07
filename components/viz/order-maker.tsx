"use client";

import { useState } from "react";
import { Choice, Readout, Reading } from "./controls";

const LETTERS = ["A", "B", "C", "D", "E", "F"];
const SHOWN = 24;

/** Every way of filling k places in order from the given letters, in dictionary order, up to a limit. */
function orders(letters: string[], k: number, limit: number): string[] {
  const out: string[] = [];
  const walk = (prefix: string, left: string[]) => {
    if (out.length >= limit) return;
    if (prefix.length === k) {
      out.push(prefix);
      return;
    }
    for (const x of left)
      walk(
        prefix + x,
        left.filter((y) => y !== x),
      );
  };
  walk("", letters);
  return out;
}

/**
 * Letters to put in order, three to six of them, and how many places to
 * fill. The readout builds the count place by place, one fewer choice each
 * time, and the list shows the arrangements themselves, the first two
 * dozen of them when there are more. Built for the lesson on arrangements.
 */
export function OrderMaker() {
  const [n, setN] = useState(4);
  const [k, setK] = useState(4);
  const places = Math.min(k, n);
  const factors = Array.from({ length: places }, (_, i) => n - i);
  const total = factors.reduce((a, b) => a * b, 1);
  const letters = LETTERS.slice(0, n);
  const shown = orders(letters, places, SHOWN);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Letters"
        options={[3, 4, 5, 6]}
        value={n}
        onChange={(v) => {
          setN(v);
          setK((was) => Math.min(was, v));
        }}
        render={(v) => LETTERS.slice(0, v).join("")}
      />
      <Choice
        label="Places to fill"
        options={[1, 2, 3, 4, 5, 6].filter((v) => v <= n)}
        value={places}
        onChange={setK}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Ways">{`${factors.join(" × ")} = ${total}`}</Reading>
        <Reading label="As factorials">{`${n}! ÷ ${n - places}! = ${total}`}</Reading>
      </Readout>
      <ul aria-label="The arrangements" className="flex flex-wrap gap-1 font-mono text-small">
        {shown.map((o) => (
          <li key={o} className="border border-hairline px-2 py-1 text-ink">
            {o}
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {places === 1
          ? `The one place can take any of the ${n} letters: ${total}. `
          : places === 2
            ? `The first place can take any of the ${n} letters and the second any of the ${n - 1} left: ${factors.join(" × ")} = ${total}. `
            : `The first place can take any of the ${n} letters, the next any of the ${n - 1} left, and so on, one fewer each time, for ${places} places: ${factors.join(" × ")} = ${total}. `}
        {total > SHOWN
          ? `The list shows the first ${SHOWN} in dictionary order; ${total - SHOWN} more follow.`
          : `The list shows all ${total}.`}
        {places === n ? ` Filling every place puts all ${n} letters in order: ${n}!, and ${n - places}! = 1.` : ""}
      </p>
    </div>
  );
}
