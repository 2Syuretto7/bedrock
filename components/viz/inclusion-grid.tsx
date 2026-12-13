"use client";

import { useState } from "react";
import { DICE_EVENT_NAMES, DICE_EVENTS, inclusionExclusion, ratio } from "@/lib/viz/probability";
import { Choice, Readout, Reading } from "./controls";

const CELL = 44;
const PAD = 24;
const SIZE = 6 * CELL + PAD;
const LETTERS = ["A", "B", "C"] as const;

/**
 * The 36 throws of two dice, with three events chosen from a list. Each
 * throw is marked with the letters of the events it is in, and filled more
 * strongly the more events hold it. Beside the grid, inclusion–exclusion
 * term by term: the three singles added, the pairs taken away and the
 * triple put back, which comes to the union counted directly, with the
 * union bound, the singles alone. Built for the lesson on probability
 * spaces.
 */
export function InclusionGrid() {
  const [a, setA] = useState("Total ≥ 9");
  const [b, setB] = useState("A 6 shows");
  const [c, setC] = useState("A double");
  const at = inclusionExclusion([a, b, c]);
  const over = (n: number) => `${n}/36${n === 0 || ratio(n, 36) === `${n}/36` ? "" : ` = ${ratio(n, 36)}`}`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Event A" options={DICE_EVENT_NAMES} value={a} onChange={setA} />
      <Choice label="Event B" options={DICE_EVENT_NAMES} value={b} onChange={setB} />
      <Choice label="Event C" options={DICE_EVENT_NAMES} value={c} onChange={setC} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE + 2} ${SIZE + 2}`}
          role="img"
          aria-label={`The 36 throws of two dice, first die along and second down. A is "${DICE_EVENTS[a].words}", B is "${DICE_EVENTS[b].words}" and C is "${DICE_EVENTS[c].words}". ${at.union} throws are in at least one of them.`}
          className="w-full max-w-[320px]"
        >
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <g key={k}>
              <text
                x={PAD + (k - 0.5) * CELL}
                y={PAD - 8}
                textAnchor="middle"
                className="fill-ink-faint font-mono text-mono-label"
              >
                {k}
              </text>
              <text
                x={PAD - 10}
                y={PAD + (k - 0.5) * CELL + 4}
                textAnchor="middle"
                className="fill-ink-faint font-mono text-mono-label"
              >
                {k}
              </text>
            </g>
          ))}
          {at.cells.map(({ a: x, b: y, inside }) => {
            const n = inside.filter(Boolean).length;
            return (
              <g key={`${x}${y}`}>
                <rect
                  x={PAD + (x - 1) * CELL}
                  y={PAD + (y - 1) * CELL}
                  width={CELL}
                  height={CELL}
                  className="fill-link stroke-hairline"
                  fillOpacity={n === 0 ? 0 : 0.15 + 0.22 * n}
                  strokeWidth={1}
                />
                <text
                  x={PAD + (x - 0.5) * CELL}
                  y={PAD + (y - 0.5) * CELL + 4}
                  textAnchor="middle"
                  className={`font-mono text-mono-label ${n === 0 ? "fill-ink-faint" : "fill-ink"}`}
                >
                  {n === 0 ? "·" : LETTERS.filter((_, i) => inside[i]).join("")}
                </text>
              </g>
            );
          })}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="|A|, |B|, |C|">{`${at.singles.join(" + ")} = ${at.sumSingles}`}</Reading>
          <Reading label="Pairs">{`|A∩B| + |A∩C| + |B∩C| = ${at.pairs.join(" + ")} = ${at.sumPairs}`}</Reading>
          <Reading label="Triple">{`|A∩B∩C| = ${at.triple}`}</Reading>
          <Reading label="Inclusion–exclusion">{`${at.sumSingles} − ${at.sumPairs} + ${at.triple} = ${at.alternating}`}</Reading>
          <Reading label="Counted directly">{`|A∪B∪C| = ${at.union}`}</Reading>
          <Reading label="P(A∪B∪C)">{over(at.union)}</Reading>
          <Reading label="Union bound">{`${over(at.bound)}${at.bound > 36 ? ", more than 1" : ""}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Each square is a throw, first die along and second down, marked with the events it is in; the more events, the stronger its fill. Adding |A|, |B| and |C| counts a throw in two events twice and one in all three three times, so the pairs are taken away and the triple put back: ${at.sumSingles} − ${at.sumPairs} + ${at.triple} = ${at.union}, the union. The union bound stops after the first step, at ${at.bound}${at.bound === at.union ? ", exact here because no two events overlap" : `, ${at.bound - at.union} more than the union`}.`}
      </p>
    </div>
  );
}
