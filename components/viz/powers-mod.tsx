"use client";

import { useState } from "react";
import { extendedEuclid, inverseMod, isPrime, powersMod, timesRow } from "@/lib/viz/discrete";
import { Label, Readout, Reading, Slider } from "./controls";

/** A row of remainders, each with its x or k above it, wrapping on a phone. */
function Row({ label, heads, values, mark }: { label: string; heads: number[]; values: number[]; mark: number }) {
  return (
    <div className="flex flex-col gap-1">
      <Label>{label}</Label>
      <ol className="flex flex-wrap gap-x-1 gap-y-2 font-mono text-small">
        {values.map((value, i) => (
          <li key={i} className="flex w-9 flex-col items-center border border-hairline py-1">
            <span className="text-ink-faint">{heads[i]}</span>
            <span className={value === mark ? "text-active-ink" : "text-ink"}>
              {value}
              {value === mark ? "*" : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Multiplying by a, and raising a to powers, modulo n. The first row is
 * x ↦ ax mod n, which says whether multiplying by a is a bijection and
 * finds the inverse of a when there is one; the second is a¹ to aⁿ⁻¹ mod
 * n, which ends in 1 whenever n is prime, as Fermat's little theorem says,
 * and so tests n for being prime. A 1 is starred, not only coloured. Built
 * for the lesson on congruences.
 */
export function PowersMod() {
  const [n, setN] = useState(7);
  const [a, setA] = useState(3);
  const base = Math.min(a, n - 1);
  const row = timesRow(base, n);
  const powers = powersMod(base, n, n - 1);
  const d = extendedEuclid(base, n).gcd;
  const inverse = inverseMod(base, n);
  const order = powers.indexOf(1) + 1;
  const last = powers[n - 2];
  const prime = isPrime(n);

  const times =
    inverse === null
      ? `Not a bijection: gcd(${base}, ${n}) = ${d}, so ${base} × ${n / d} ≡ 0 ≡ ${base} × 0, and ${base} has no inverse modulo ${n}.`
      : `A bijection: every remainder appears once, and ${base} × ${inverse} ≡ 1, so ${inverse} is the inverse of ${base} modulo ${n}.`;
  const fermat = prime
    ? `${n} is prime, so ${base}^${n - 1} ≡ 1, as Fermat's little theorem says${order > 0 ? `; the powers first reach 1 at k = ${order}, which divides ${n - 1}` : ""}.`
    : last === 1
      ? `${n} is not prime, yet ${base}^${n - 1} ≡ 1: ${base} is a liar for the Fermat test on ${n}.`
      : `${base}^${n - 1} ≡ ${last}, not 1, so ${n} cannot be prime: the Fermat test proves it composite without finding a factor.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Modulus n" value={n} min={2} max={20} onChange={setN} />
        <Slider label="a" value={base} min={1} max={n - 1} onChange={setA} code />
      </div>
      <Row label={`x, then ${base}x mod ${n} (1 is starred)`} heads={row.map((_, x) => x)} values={row} mark={1} />
      {n > 2 ? (
        <Row
          label={`k, then ${base}^k mod ${n} (1 is starred)`}
          heads={powers.map((_, k) => k + 1)}
          values={powers}
          mark={1}
        />
      ) : null}
      <Readout className="flex flex-col gap-1">
        <Reading label="Times a">{times}</Reading>
        <Reading label="Powers">{n > 2 ? fermat : "With n = 2 there is only a¹."}</Reading>
      </Readout>
    </div>
  );
}
