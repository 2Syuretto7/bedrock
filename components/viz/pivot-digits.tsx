"use client";

import { useState } from "react";
import { pivotSteps, show } from "@/lib/viz/numerical";
import { Choice, Readout, Reading, Slider } from "./controls";

const DIGITS = [3, 5, 8] as const;
const ORDERS = ["As written", "Rows exchanged"] as const;

const num = (x: number) => (Math.abs(x) >= 1e6 ? show(x, 0) : show(x, 9));

/** One row of the system, as it stands. */
function Row({ label, a, b, c }: { label: string; a: number; b: number; c: number }) {
  return (
    <Reading code label={label}>
      {`${num(a)}  ${num(b)}  |  ${num(c)}`}
    </Reading>
  );
}

/**
 * Elimination on εx + y = 1, x + y = 2, keeping a few significant digits,
 * with the rows as written and exchanged. The tiny pivot makes a huge
 * multiplier that swamps the second row; the exchange does not. Built for
 * the lesson on solving linear systems.
 */
export function PivotDigits() {
  const [k, setK] = useState(4);
  const [digits, setDigits] = useState<(typeof DIGITS)[number]>(3);
  const [order, setOrder] = useState<(typeof ORDERS)[number]>("As written");
  const at = pivotSteps(k, digits, order === "Rows exchanged");
  const wrong = Math.abs(at.x - at.truth.x) > 0.01;

  return (
    <div className="flex flex-col gap-4">
      <Slider code label="ε" value={k} min={1} max={9} onChange={setK} display={`10^−${k}`} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Digits kept" options={DIGITS} value={digits} onChange={setDigits} />
        <Choice label="Rows" options={ORDERS} value={order} onChange={setOrder} />
      </div>
      <Readout className="flex flex-col gap-2">
        <Row label="Pivot row" a={at.top[0]} b={at.top[1]} c={at.top[2]} />
        <Row label="Other row" a={at.bottom[0]} b={at.bottom[1]} c={at.bottom[2]} />
        <Reading label="Multiplier">{num(at.m)}</Reading>
        <Row label="Other row after" a={0} b={at.u} c={at.c} />
        <Reading code label="Computed (x, y)">{`(${num(at.x)}, ${num(at.y)})`}</Reading>
        <Reading code label="True (x, y)">{`(${show(at.truth.x, 6)}, ${show(at.truth.y, 6)})`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {wrong
          ? `x is wrong. The multiplier ${num(at.m)} is so large that the 1 and the 2 of the other row were lost in the rounding.`
          : order === "Rows exchanged"
            ? "The multiplier is at most 1, so nothing in either row is swamped, and the answer is right to the digits kept."
            : "With this many digits the large multiplier does little harm yet. Make ε smaller or keep fewer digits."}
      </p>
    </div>
  );
}
