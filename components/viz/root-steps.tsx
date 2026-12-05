"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

/** Bases that are perfect powers, each with the roots it has as whole numbers. */
const BASES = [4, 8, 9, 16, 27, 32, 64, 81] as const;
type Base = (typeof BASES)[number];

/** The whole-number nth root of a, or null when there is none. */
function root(a: number, n: number): number | null {
  const r = Math.round(a ** (1 / n));
  return r ** n === a ? r : null;
}

/** The roots a base has as whole numbers, from 1 up. */
const rootsOf = (a: number) => [1, 2, 3, 4, 5, 6].filter((n) => root(a, n) !== null);

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** r to a whole index k, written as a whole number or 1 over one. */
const value = (r: number, k: number) => (k >= 0 ? String(r ** k) : `1/${r ** -k}`);

/** An index m/n as text, reduced, with a true minus sign. */
function index(m: number, n: number): string {
  const g = gcd(m, n) || 1;
  const p = m / g;
  const q = n / g;
  const sign = p < 0 ? "−" : "";
  return q === 1 ? `${sign}${Math.abs(p)}` : `${sign}${Math.abs(p)}/${q}`;
}

/** The name of the nth root. */
const ROOT_NAME: Record<number, string> = {
  1: "first root (the number itself)",
  2: "square root",
  3: "cube root",
  4: "fourth root",
  5: "fifth root",
  6: "sixth root",
};

/**
 * A fractional index worked out in two moves: the bottom of the index takes
 * a root and the top raises it to a power. Below, the index climbs from 0
 * to 1 in steps of 1/n, and each step multiplies by the same number, the nth
 * root, so n steps of it make the base. Built for the lesson on roots and
 * fractional powers.
 */
export function RootSteps() {
  const [base, setBase] = useState<Base>(8);
  const [n, setN] = useState(3);
  const [m, setM] = useState(2);
  const roots = rootsOf(base);
  const bottom = roots.includes(n) ? n : roots[roots.length - 1];
  const r = root(base, bottom) as number;
  const top = m;
  const result = value(r, top);
  const steps = Array.from({ length: bottom + 1 }, (_, k) => k);
  const reduced = index(top, bottom);
  const written = `${top < 0 ? "−" : ""}${Math.abs(top)}/${bottom}`;

  const pick = (b: Base) => {
    setBase(b);
    const available = rootsOf(b);
    if (!available.includes(n)) setN(available[available.length - 1]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Base" options={BASES} value={base} onChange={pick} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Bottom of the index" options={roots} value={bottom} onChange={setN} />
        <Slider
          label="Top of the index"
          value={top}
          min={-3}
          max={4}
          display={top < 0 ? `−${-top}` : String(top)}
          onChange={setM}
        />
      </div>
      <ol
        aria-label={`The powers of ${base} from index 0 to 1, in steps of 1/${bottom}`}
        className="grid gap-px"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((k) => (
          <li
            key={k}
            className={`flex min-w-0 flex-col items-center gap-1 border px-1 py-2 font-mono text-small ${
              k === 1 ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-secondary"
            }`}
          >
            <span className="text-ink-faint">{k === 0 ? "0" : k === bottom ? "1" : `${k}/${bottom}`}</span>
            <span>{r ** k}</span>
          </li>
        ))}
      </ol>
      <Readout className="flex flex-col gap-1">
        <Reading label="Root">{`${ROOT_NAME[bottom]} of ${base} = ${r}, since ${bottom === 1 ? `${r}` : Array(bottom).fill(r).join(" × ")} = ${base}`}</Reading>
        <Reading label="Power">{`${r} to the ${top < 0 ? `−${-top}` : top} = ${result}`}</Reading>
        <Reading label="So">{`${base}^(${written}) = ${result}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The strip runs the index from 0 to 1 in ${bottom} equal step${bottom === 1 ? "" : "s"} of 1/${bottom}, and every step multiplies by the same number, ${r}, marked: ${bottom} of them must make ${base}, so ${base}^(1/${bottom}) is the ${ROOT_NAME[bottom]}, ${r}. The top of the index then raises that root to the power ${top < 0 ? `−${-top}` : top}${top < 0 ? ", and a negative power is a reciprocal" : ""}.${reduced !== written ? ` The index ${written} is ${reduced} in lowest terms, and gives the same value.` : ""}`}
      </p>
    </div>
  );
}
