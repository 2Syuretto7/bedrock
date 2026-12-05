"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const BASES = [2, 3, 5, 10] as const;
const OPS = ["×", "÷"] as const;
const SUPER: Record<string, string> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

/** A power as text with a raised index: 2⁻³. */
const power = (b: number, k: number) => `${b}${[...String(k)].map((c) => SUPER[c]).join("")}`;

/** The value of b to the k: a whole number, or 1 over one. */
const value = (b: number, k: number) => (k >= 0 ? String(b ** k) : `1/${b ** -k}`);

const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

/**
 * The powers of a base as the rungs of a ladder: each rung up multiplies by
 * the base, each rung down divides by it, and below a⁰ = 1 come the
 * fractions. Choose two powers and multiply or divide them: the result is
 * as many rungs from the first as the second's index says, so the indices
 * add or take away. Built for the lesson on powers and their laws.
 */
export function PowerLadder() {
  const [base, setBase] = useState<(typeof BASES)[number]>(2);
  const [m, setM] = useState(3);
  const [n, setN] = useState(2);
  const [op, setOp] = useState<(typeof OPS)[number]>("×");
  const k = op === "×" ? m + n : m - n;
  const lo = Math.min(-3, k);
  const hi = Math.max(4, k);
  const rungs = Array.from({ length: hi - lo + 1 }, (_, i) => hi - i);
  const steps = op === "×" ? n : -n;
  const direction =
    steps === 0
      ? "no rungs"
      : `${Math.abs(steps)} rung${Math.abs(steps) === 1 ? "" : "s"} ${steps > 0 ? "up" : "down"}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Choice label="Base" options={BASES} value={base} onChange={setBase} />
        <Choice label="Operation" options={OPS} value={op} onChange={setOp} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="First index" value={m} min={-3} max={4} display={signed(m)} onChange={setM} />
        <Slider label="Second index" value={n} min={-3} max={4} display={signed(n)} onChange={setN} />
      </div>
      <ol aria-label={`The powers of ${base}, from the highest shown down`} className="flex flex-col gap-px">
        {rungs.map((r) => {
          const marks = [r === m ? "first" : "", r === k ? "result" : ""].filter(Boolean);
          const on = r === k;
          return (
            <li
              key={r}
              className={`flex items-baseline justify-between gap-4 border px-3 py-1 font-mono text-small ${
                on
                  ? "border-active-ink bg-active-fill text-active-ink"
                  : r === m
                    ? "border-ink-secondary text-ink"
                    : "border-hairline text-ink-secondary"
              }`}
            >
              <span>
                {power(base, r)} = {value(base, r)}
              </span>
              <span className="text-ink-faint uppercase">{marks.join(" and ")}</span>
            </li>
          );
        })}
      </ol>
      <Readout className="flex flex-col gap-1">
        <Reading label="Laws">
          {`${power(base, m)} ${op} ${power(base, n)} = ${base}^(${signed(m)} ${op === "×" ? "+" : "−"} ${n < 0 ? `(${signed(n)})` : n}) = ${power(base, k)}`}
        </Reading>
        <Reading label="Value">{value(base, k)}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Each rung up multiplies by ${base} and each rung down divides by ${base}. ${op === "×" ? "Multiplying" : "Dividing"} by ${power(base, n)} moves ${direction} from the first rung, marked first, to the result, so the indices ${op === "×" ? "add" : "take away"}: ${signed(m)} ${op === "×" ? "+" : "−"} ${n < 0 ? `(${signed(n)})` : n} = ${signed(k)}. Below ${power(base, 0)} = 1 the rungs are fractions: ${power(base, -1)} = 1/${base}.`}
      </p>
    </div>
  );
}
