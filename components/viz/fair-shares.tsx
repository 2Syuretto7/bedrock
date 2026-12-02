"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { floatRepr } from "@/lib/viz/python";
import { Readout, Reading } from "./controls";

const MAX = 15;
const NAMES = ["Asha", "Ben", "Chitra", "Dev", "Esha", "Farid"];

/**
 * The mean as a fair share: each friend's sweets as a stack, a line at the
 * mean across them all, and how far each stack is above or below it. The
 * amounts above and below always balance, and the mean need not be a
 * whole number. Built for the lesson on the mean of a list.
 */
export function FairShares() {
  const [counts, setCounts] = useState([3, 5, 6, 10]);
  const n = counts.length;
  const total = counts.reduce((a, b) => a + b, 0);
  const mean = total / n;
  const change = (i: number, by: number) =>
    setCounts(counts.map((c, j) => (j === i ? Math.max(0, Math.min(MAX, c + by)) : c)));
  const gaps = counts.map((c) => c - mean);
  const signed = (x: number) => (Math.abs(x) < 1e-9 ? "0" : `${x > 0 ? "+" : "−"}${Number(Math.abs(x).toFixed(2))}`);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Each friend's sweets"
        >
          {counts.map((count, i) => (
            <div key={i} className="flex min-w-0 flex-col items-center gap-2">
              <div
                role="img"
                aria-label={`${NAMES[i]} has ${count}, ${signed(gaps[i])} from the mean`}
                className="flex h-44 w-full max-w-12 flex-col-reverse gap-px"
              >
                {Array.from({ length: count }, (_, k) => (
                  <span key={k} className={`h-2.5 w-full shrink-0 ${k < mean - 1e-9 ? "bg-link/40" : "bg-hairline"}`} />
                ))}
              </div>
              <span className="font-mono text-small text-ink">{count}</span>
              <span className="font-mono text-mono-label text-ink-faint">{signed(gaps[i])}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label={`One fewer for ${NAMES[i]}`}
                  aria-disabled={count === 0}
                  onClick={() => change(i, -1)}
                  className="size-8 rounded-control border border-hairline font-mono text-small text-ink-secondary hover:bg-raised hover:text-ink aria-disabled:text-disabled aria-disabled:hover:bg-transparent"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={`One more for ${NAMES[i]}`}
                  aria-disabled={count === MAX}
                  onClick={() => change(i, 1)}
                  className="size-8 rounded-control border border-hairline font-mono text-small text-ink-secondary hover:bg-raised hover:text-ink aria-disabled:text-disabled aria-disabled:hover:bg-transparent"
                >
                  +
                </button>
              </div>
              <span className="truncate text-small text-ink-secondary">{NAMES[i]}</span>
            </div>
          ))}
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 left-0 border-t border-dashed border-ink transition-all duration-150 ease-standard"
          style={{ top: `calc(11rem - ${mean * 11}px)` }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={n >= NAMES.length}
          onClick={() => n < NAMES.length && setCounts([...counts, 0])}
        >
          Add a friend
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={n <= 2}
          onClick={() => n > 2 && setCounts(counts.slice(0, -1))}
        >
          Remove one
        </Button>
      </div>
      <p className="text-small text-ink-secondary">
        The dashed line is the mean. Filled sweets sit below it, grey ones above: the grey ones, dealt out, fill every
        gap below the line exactly.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Sum">{`${counts.join(" + ")} = ${total}`}</Reading>
        <Reading label="Mean">{`${total} / ${n} = ${floatRepr(mean)}`}</Reading>
        <Reading label="Above and below">
          {`${gaps.map(signed).join(" ")} → ${Number(gaps.reduce((a, b) => a + b, 0).toFixed(9)) === 0 ? "0" : "not 0"}`}
        </Reading>
        <span className="font-sans text-ink-secondary">
          In Python, sum(xs) / len(xs) prints {floatRepr(mean)}: / always gives a float.
        </span>
      </Readout>
    </div>
  );
}
