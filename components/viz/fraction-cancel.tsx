"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

/** A fraction p/q kept whole and in its lowest terms, or null where q is 0. */
type Value = { p: number; q: number } | null;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
function ratio(top: number, bottom: number): Value {
  if (bottom === 0) return null;
  const sign = bottom < 0 ? -1 : 1;
  const g = gcd(top, bottom) || 1;
  return { p: (sign * top) / g, q: Math.abs(bottom) / g };
}
const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));
const shown = (v: Value) => (v === null ? "no value" : v.q === 1 ? minus(v.p) : `${minus(v.p)}/${v.q}`);
const same = (a: Value, b: Value) => a !== null && b !== null && a.p === b.p && a.q === b.q;

/**
 * Each fraction, and the simpler form someone wrote for it: right when a
 * common factor was cancelled, wrong when a term was. Tops and bottoms are
 * whole-number expressions in x, so every value is exact.
 */
const CASES = {
  "(2x + 6)/(x + 3)": {
    claim: "2",
    top: (x: number) => 2 * x + 6,
    bottom: (x: number) => x + 3,
    simple: () => ratio(2, 1),
    why: "2x + 6 = 2(x + 3), so x + 3 is a factor of the top and of the bottom, and cancelling it is fair.",
  },
  "(x² − 9)/(x − 3)": {
    claim: "x + 3",
    top: (x: number) => x * x - 9,
    bottom: (x: number) => x - 3,
    simple: (x: number) => ratio(x + 3, 1),
    why: "x² − 9 = (x − 3)(x + 3) by the difference of two squares, so x − 3 is a common factor.",
  },
  "(x² + 4x)/x": {
    claim: "x + 4",
    top: (x: number) => x * x + 4 * x,
    bottom: (x: number) => x,
    simple: (x: number) => ratio(x + 4, 1),
    why: "x² + 4x = x(x + 4), so x is a common factor.",
  },
  "(x + 6)/6": {
    claim: "x + 1",
    top: (x: number) => x + 6,
    bottom: () => 6,
    simple: (x: number) => ratio(x + 1, 1),
    why: "The 6 on top is added to x, a term and not a factor. Cancelling it divides part of the top by 6 and leaves the rest alone.",
  },
  "(x + 2)/(x + 5)": {
    claim: "2/5",
    top: (x: number) => x + 2,
    bottom: (x: number) => x + 5,
    simple: () => ratio(2, 5),
    why: "x is a term of the top and of the bottom, not a factor of either, so it cannot be cancelled.",
  },
} as const;
type Case = keyof typeof CASES;
const NAMES = Object.keys(CASES) as Case[];
const XS = Array.from({ length: 13 }, (_, k) => k - 6);

/**
 * Cancelling in an algebraic fraction, tested at every whole number from −6
 * to 6: a fraction and the simpler form someone wrote for it, worked out
 * exactly at each x. Cancelling a common factor gives a fraction that
 * agrees everywhere the first one is defined; cancelling a term does not.
 * Built for the lesson on formulas and algebraic fractions.
 */
export function FractionCancel() {
  const [name, setName] = useState<Case>("(x² − 9)/(x − 3)");
  const [x, setX] = useState(2);
  const c = CASES[name];
  const value = (at: number) => ratio(c.top(at), c.bottom(at));
  const here = value(x);
  const simple = c.simple(x);
  const marks = XS.map((at) => {
    const v = value(at);
    return v === null ? "none" : same(v, c.simple(at)) ? "agree" : "differ";
  });
  const differ = XS.filter((_, i) => marks[i] === "differ");
  const holes = XS.filter((_, i) => marks[i] === "none");
  const verdict =
    differ.length > 0
      ? `Wrong: they differ at ${differ.length} of the 13 values, x = ${differ.map(minus).join(", ")}. ${c.why}`
      : `Right: they agree at every x where the fraction is defined${holes.length > 0 ? `, which is every x but ${holes.map(minus).join(" and ")}` : ""}. ${c.why}`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Fraction" options={NAMES} value={name} onChange={setName} />
      <Slider code label="x" value={x} min={-6} max={6} onChange={setX} display={minus(x)} />
      <Readout className="flex flex-col gap-1">
        <Reading label="Fraction">{`${name} = ${shown(here)}${here === null ? ", since the bottom is 0" : ""}`}</Reading>
        <Reading label="Simplified">{`${c.claim} = ${shown(simple)}`}</Reading>
        <Reading code label="At this x">
          {here === null
            ? "the fraction has no value to agree with"
            : same(here, simple)
              ? "they agree"
              : "they differ"}
        </Reading>
      </Readout>
      <div className="flex flex-col gap-2">
        <span className="font-mono text-mono-label text-ink-faint uppercase">Every x from −6 to 6</span>
        <ol aria-label="Whether the two agree at each x" className="grid grid-cols-7 gap-1 sm:grid-cols-13">
          {XS.map((at, i) => (
            <li
              key={at}
              aria-label={`x = ${minus(at)}: ${marks[i] === "none" ? "the fraction has no value" : `they ${marks[i]}`}`}
              className={`flex flex-col items-center border py-1 font-mono text-mono-label ${
                at === x ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-secondary"
              }`}
            >
              <span aria-hidden="true">{minus(at)}</span>
              <span aria-hidden="true">{marks[i] === "agree" ? "=" : marks[i] === "differ" ? "≠" : "÷0"}</span>
            </li>
          ))}
        </ol>
        <span className="text-small text-ink-secondary">= agree, ≠ differ, ÷0 the fraction has no value.</span>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict}
      </p>
    </div>
  );
}
