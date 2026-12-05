"use client";

import { useState } from "react";
import { Choice, Readout, Reading } from "./controls";

/** A sequence, its limit, and the exact distance of each term from it, so that no rounding decides a boundary. */
type Seq = { term: (n: number) => number; limit: number | null; gap: (n: number) => number; why: string };
const SEQUENCES: Record<string, Seq> = {
  "1/n": {
    term: (n) => 1 / n,
    limit: 0,
    gap: (n) => 1 / n,
    why: "1/n shrinks towards 0 as n grows, and never goes back up.",
  },
  "(n + 1)/n": {
    term: (n) => (n + 1) / n,
    limit: 1,
    gap: (n) => 1 / n,
    why: "(n + 1)/n is 1 + 1/n, so it closes in on 1 from above.",
  },
  "(−½)ⁿ": {
    term: (n) => (-0.5) ** n,
    limit: 0,
    gap: (n) => 0.5 ** n,
    why: "(−½)ⁿ swings either side of 0, each swing half the last, so it closes in on 0 from both sides.",
  },
  "(−1)ⁿ": {
    term: (n) => (-1) ** n,
    limit: null,
    gap: () => 1,
    why: "(−1)ⁿ jumps between −1 and 1 for ever, so it closes in on no single value: it has no limit.",
  },
};
const NAMES = Object.keys(SEQUENCES);
const TOLERANCES = ["0.1", "0.01", "0.001"] as const;
type Tolerance = (typeof TOLERANCES)[number];
const COUNT = 20;
const W = 320;
const H = 180;
const PAD = 24;

/** The first n from which every term lies within eps of the limit, checked far beyond. */
function settlesFrom(seq: Seq, eps: number): number | null {
  if (seq.limit === null) return null;
  let from = 1;
  for (let n = 1; n <= 5000; n++) if (seq.gap(n) >= eps) from = n + 1;
  return from;
}

const show = (v: number) => {
  const s = Math.abs(v) < 1e-9 ? "0" : Number(v.toFixed(4)).toString();
  return s.startsWith("-") ? `−${s.slice(1)}` : s;
};

/**
 * A sequence's first twenty terms as points, with a band either side of
 * its limit as wide as the chosen tolerance. A sequence tends to a limit
 * when, however narrow the band, its terms enter it and stay; the readout
 * says from which term on they all lie inside. Built for the lesson on
 * where a sequence goes.
 */
export function ClosingIn() {
  const [name, setName] = useState("1/n");
  const [tolerance, setTolerance] = useState<Tolerance>("0.1");
  const seq = SEQUENCES[name];
  const eps = Number(tolerance);
  const terms = Array.from({ length: COUNT }, (_, i) => seq.term(i + 1));
  const lo = Math.min(-1, ...terms);
  const hi = Math.max(1, ...terms);
  const x = (n: number) => PAD + ((n - 1) / (COUNT - 1)) * (W - 2 * PAD);
  const y = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);
  const from = settlesFrom(seq, eps);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Sequence" options={NAMES} value={name} onChange={setName} />
      <Choice label="Tolerance" options={TOLERANCES} value={tolerance} onChange={setTolerance} />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`The first ${COUNT} terms of ${name}${seq.limit === null ? "" : `, with a band of ${tolerance} either side of ${seq.limit}`}`}
        className="w-full max-w-xl border border-hairline"
      >
        {seq.limit !== null && (
          <>
            <rect
              x={PAD}
              y={y(seq.limit + eps)}
              width={W - 2 * PAD}
              height={Math.max(1, y(seq.limit - eps) - y(seq.limit + eps))}
              className="fill-active-fill"
            />
            <line
              x1={PAD}
              x2={W - PAD}
              y1={y(seq.limit)}
              y2={y(seq.limit)}
              className="stroke-active-ink"
              strokeWidth={1}
              strokeDasharray="4 3"
            />
          </>
        )}
        {terms.map((t, i) => (
          <circle key={i} cx={x(i + 1)} cy={y(t)} r={3} className="fill-ink" />
        ))}
        {[1, 5, 10, 15, 20].map((n) => (
          <text key={n} x={x(n)} y={H - 6} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            {n}
          </text>
        ))}
      </svg>
      <p className="text-small text-ink-secondary">
        Dots are the terms for n = 1 to {COUNT}. The dashed line is the limit, and the filled band reaches the tolerance
        either side of it.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="First terms">{terms.slice(0, 5).map(show).join(", ")}, …</Reading>
        <Reading label="Limit">{seq.limit === null ? "none" : String(seq.limit)}</Reading>
        <Reading label={`Within ${tolerance} for good`}>{from === null ? "never" : `from n = ${from}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {seq.why}{" "}
        {from === null
          ? "No band of tolerance 1 or less, round any value, holds every term from some point on."
          : `Every term from n = ${from} on lies within ${tolerance} of ${seq.limit}; a narrower band needs a later start, but always has one.`}
      </p>
    </div>
  );
}
