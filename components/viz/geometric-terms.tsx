"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const RATIOS = ["2", "3", "1/2", "2/3", "−1/2", "−2"] as const;
type Ratio = (typeof RATIOS)[number];
const VALUE: Record<Ratio, number> = { "2": 2, "3": 3, "1/2": 0.5, "2/3": 2 / 3, "−1/2": -0.5, "−2": -2 };
const W = 320;
const H = 180;
const PAD = 24;

/** A number for the readout: whole numbers as they are, others to three decimal places. */
const show = (v: number) => {
  const s = String(Number(v.toFixed(3)));
  return s.startsWith("-") ? `−${s.slice(1)}` : s;
};

/**
 * The terms of a geometric sequence as bars, with the running sum of the
 * series as squares above them. A ratio above 1 makes both grow faster and
 * faster; a ratio between −1 and 1 makes the terms shrink and the sums
 * settle; a negative ratio flips the sign of every other term. Built for
 * the lesson on geometric sequences.
 */
export function GeometricTerms() {
  const [a, setA] = useState(4);
  const [ratio, setRatio] = useState<Ratio>("1/2");
  const [n, setN] = useState(6);
  const r = VALUE[ratio];
  const terms = Array.from({ length: n }, (_, i) => a * r ** i);
  const sums = terms.map((_, i) => terms.slice(0, i + 1).reduce((s, t) => s + t, 0));
  const lo = Math.min(0, ...terms, ...sums);
  const hi = Math.max(1, ...terms, ...sums);
  const slot = (W - 2 * PAD) / n;
  const y = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);
  const total = sums[n - 1];
  const formula = (a * (1 - r ** n)) / (1 - r);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="First term a" value={a} min={1} max={10} onChange={setA} />
        <Slider code label="Number of terms n" value={n} min={1} max={10} onChange={setN} />
      </div>
      <Choice code label="Common ratio r" options={RATIOS} value={ratio} onChange={setRatio} />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Bars for the ${n} terms, from ${show(terms[0])} to ${show(terms[n - 1])}, and squares for the running sums, ending at ${show(total)}`}
        className="w-full max-w-xl border border-hairline"
      >
        <line x1={PAD} x2={W - PAD} y1={y(0)} y2={y(0)} className="stroke-ink-faint" strokeWidth={1} />
        {terms.map((t, i) => {
          const x = PAD + i * slot + slot * 0.2;
          const top = Math.min(y(t), y(0));
          return (
            <g key={i}>
              <rect x={x} y={top} width={slot * 0.6} height={Math.abs(y(t) - y(0))} className="fill-ink-faint" />
              <rect x={x + slot * 0.3 - 3} y={y(sums[i]) - 3} width={6} height={6} className="fill-active-ink" />
              <text
                x={x + slot * 0.3}
                y={H - 6}
                textAnchor="middle"
                className="fill-ink-faint font-mono text-mono-label"
              >
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-small text-ink-secondary">
        Grey bars are the terms, above or below the line for their sign. Filled squares are the running sums: the first
        term, then the first two added, and so on.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Terms">{terms.map(show).join(", ")}</Reading>
        <Reading label={`Sum of ${n} ${n === 1 ? "term" : "terms"}`}>{show(total)}</Reading>
        <Reading code label="a(1 − rⁿ) ÷ (1 − r)">
          {show(formula)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {Math.abs(r) > 1
          ? `With r = ${ratio} each term is ${Math.abs(r)} times the size of the last, so the terms and the sums grow without limit${r < 0 ? ", swinging between signs" : ""}.`
          : `With r = ${ratio} each term is a fraction of the last, so the terms shrink towards 0 and the sums settle${r < 0 ? ", swinging either side of where they settle" : ""}: ${n} terms add to ${show(total)}.`}
      </p>
    </div>
  );
}
