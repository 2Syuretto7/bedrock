"use client";

import { useState } from "react";
import { EUCLID_PRIMES, euclidNumber } from "@/lib/viz/discrete";
import { Label, Readout, Reading, Toggle } from "./controls";

type Prime = (typeof EUCLID_PRIMES)[number];

/** A list in words: 2, 3 and 5. */
const listed = (xs: readonly number[]) =>
  xs.length <= 1
    ? xs.map((x) => x.toLocaleString("en-IN")).join("")
    : `${xs
        .slice(0, -1)
        .map((x) => x.toLocaleString("en-IN"))
        .join(", ")} and ${xs[xs.length - 1].toLocaleString("en-IN")}`;

/**
 * Euclid's proof that the primes never run out, for a list chosen from the
 * first six: their product plus 1, what each leaves over when it divides
 * that number, and its prime factors, none of which is on the list. The
 * number itself need not be prime, as 2 × 3 × 5 × 7 × 11 × 13 + 1 shows.
 * Built for the lesson on proofs in words.
 */
export function EuclidPrimes() {
  const [chosen, setChosen] = useState<readonly Prime[]>([2, 3]);
  const flip = (p: Prime) =>
    setChosen((now) => {
      const next = now.includes(p) ? now.filter((q) => q !== p) : [...now, p].sort((a, b) => a - b);
      return next.length === 0 ? now : next;
    });
  const { product, n, factors } = euclidNumber(chosen);
  const prime = factors.length === 1;
  const sentence = `Suppose ${listed(chosen)} ${chosen.length === 1 ? "were the only prime" : "were all the primes"}. Their product plus 1 is ${n.toLocaleString("en-IN")}, and each of them leaves 1 over when it divides it, so none of them is a factor. ${prime ? `${n.toLocaleString("en-IN")} is itself prime` : `${n.toLocaleString("en-IN")} is not prime, but its prime factors ${listed(factors)} are`}, and not on the list: the list was not all the primes.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <Label>Primes on the list</Label>
        <div className="flex flex-wrap gap-1">
          {EUCLID_PRIMES.map((p) => (
            <Toggle key={p} on={chosen.includes(p)} onClick={() => flip(p)} label={`Prime ${p}`}>
              {String(p)}
            </Toggle>
          ))}
        </div>
      </div>
      <Readout className="flex min-w-0 flex-col gap-2">
        <Reading label="Product">{`${chosen.join(" × ")} = ${product.toLocaleString("en-IN")}`}</Reading>
        <Reading label="Plus 1">{n.toLocaleString("en-IN")}</Reading>
        <Reading label="Left over">{chosen.map((p) => `÷ ${p} leaves 1`).join(", ")}</Reading>
        <Reading label="Prime factors">
          {prime
            ? `${n.toLocaleString("en-IN")}, itself prime`
            : factors.map((f) => f.toLocaleString("en-IN")).join(" × ")}
        </Reading>
        <Reading label="New primes">{listed([...new Set(factors)])}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {sentence}
      </p>
    </div>
  );
}
