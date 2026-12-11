"use client";

import { useState } from "react";
import {
  combine,
  lengthText,
  SCALARS,
  signed,
  vecText,
  VECTOR_NAMES,
  VECTORS,
  type VectorName,
} from "@/lib/viz/linear";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

/**
 * Two vectors and a linear combination of them, au + bv, drawn tip to
 * tail: pick u, v and the two numbers, and read the combination's entries
 * and length, and whether u and v are parallel, so that their combinations
 * fill only a line. Built for the lesson on vectors.
 */
export function VectorSum() {
  const [un, setU] = useState<VectorName>("(2, 1)");
  const [vn, setV] = useState<VectorName>("(−1, 2)");
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(1);
  const u = VECTORS[un];
  const v = VECTORS[vn];
  const au: [number, number] = [a * u[0] + 0, a * u[1] + 0];
  const w = combine(a, u, b, v);
  // u and v are parallel, or one is 0, exactly when u₁v₂ − u₂v₁ is 0.
  const parallel = u[0] * v[1] - u[1] * v[0] === 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice code label="u" options={VECTOR_NAMES} value={un} onChange={setU} />
        <Choice code label="v" options={VECTOR_NAMES} value={vn} onChange={setV} />
        <Choice code label="a" options={SCALARS} value={a} onChange={setA} render={signed} />
        <Choice code label="b" options={SCALARS} value={b} onChange={setB} render={signed} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -8, xMax: 8, yMin: -8, yMax: 8 }}
          every={2}
          label={`The vectors u = ${vecText(u)} and v = ${vecText(v)} from the origin, and ${signed(a)}u followed by ${signed(b)}v, tip to tail, ending at ${vecText(w)}.`}
        >
          {(p) => (
            <>
              <Arrow p={p} from={[0, 0]} to={u} name="u" className="stroke-ink-faint fill-ink-faint" width={1.5} />
              <Arrow p={p} from={[0, 0]} to={v} name="v" className="stroke-ink-faint fill-ink-faint" width={1.5} />
              <Arrow p={p} from={[0, 0]} to={au} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={p} from={au} to={w} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={p} from={[0, 0]} to={w} name="au + bv" className="stroke-link fill-link" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="au + bv">
            {vecText(w)}
          </Reading>
          <Reading code label="length">
            {lengthText(w)}
          </Reading>
          <Reading code label="u and v">
            {parallel ? "parallel" : "not parallel"}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${signed(a)} × ${vecText(u)} + ${signed(b)} × ${vecText(v)} = ${vecText(w)}: the dashed arrows go ${signed(a)}u and then ${signed(b)}v, tip to tail, and the solid arrow goes straight to where they end. `}
        {parallel
          ? "u and v are parallel, so every combination of them lies on one line through the origin."
          : "u and v point different ways, so their combinations fill the whole plane: every point is au + bv for one pair of numbers a and b."}
      </p>
    </div>
  );
}
