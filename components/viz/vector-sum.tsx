"use client";

import { useState } from "react";
import {
  angleDegrees,
  combine,
  dot,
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
 * and length, the dot product of u and v, and the angle between them.
 * Built for the lesson on vectors and the dot product.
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
  const d = dot(u, v);
  const angle = angleDegrees(u, v);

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
          <Reading code label="u · v">
            {signed(d)}
          </Reading>
          <Reading code label="angle">
            {angle === null ? "none: a zero vector has no direction" : `${angle}°`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${signed(a)} × ${vecText(u)} + ${signed(b)} × ${vecText(v)} = ${vecText(w)}: the dashed arrows go ${signed(a)}u and then ${signed(b)}v, tip to tail, and the solid arrow goes straight to where they end. `}
        {d === 0
          ? "The dot product of u and v is 0, so they are perpendicular."
          : angle === 0
            ? "u and v point the same way, so their dot product is the product of their lengths."
            : d > 0
              ? `The dot product of u and v is ${d}, positive, so the angle between them is less than a right angle.`
              : `The dot product of u and v is ${signed(d)}, negative, so the angle between them is more than a right angle.`}
      </p>
    </div>
  );
}
