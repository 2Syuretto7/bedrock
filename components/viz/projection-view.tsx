"use client";

import { useState } from "react";
import {
  angleDegrees,
  lengthText,
  parseVec,
  project,
  PROJECT_ONTO,
  PROJECTED,
  type ProjectOnto,
  type Projected,
  qText,
  signed,
  vecText,
} from "@/lib/viz/linear";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

const qVec = (v: { n: number; d: number }[]) => `(${v.map(qText).join(", ")})`;

/**
 * A vector v split into its projection onto u and the part left across u:
 * pick u and v, and read the dot product, the number u is multiplied by,
 * the two parts, the angle, and the two sides of the Cauchy–Schwarz
 * inequality. Built for the lesson on the dot product.
 */
export function ProjectionView() {
  const [un, setU] = useState<ProjectOnto>("(2, 1)");
  const [vn, setV] = useState<Projected>("(2, 3)");
  const u = parseVec(un);
  const v = parseVec(vn);
  const p = project(u, v);
  const along: [number, number] = [p.along[0].n / p.along[0].d, p.along[1].n / p.along[1].d];
  const angle = angleDegrees(u, v);
  const parallel = p.dotSquared === p.lengthsSquared;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice code label="u" options={PROJECT_ONTO} value={un} onChange={setU} />
        <Choice code label="v" options={PROJECTED} value={vn} onChange={setV} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -5, xMax: 5, yMin: -5, yMax: 5 }}
          every={1}
          label={`The vectors u = ${vecText(u)} and v = ${vecText(v)} from the origin; the projection of v onto u, ${qVec(p.along)}, along u; and the part of v across u, from the tip of the projection to the tip of v.`}
        >
          {(pt) => (
            <>
              <Arrow p={pt} from={[0, 0]} to={u} name="u" className="stroke-ink-faint fill-ink-faint" width={1.5} />
              <Arrow
                p={pt}
                from={[0, 0]}
                to={v}
                name="v"
                className="stroke-ink-secondary fill-ink-secondary"
                width={1.5}
              />
              <Arrow p={pt} from={along} to={v} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={pt} from={[0, 0]} to={along} name="projection" className="stroke-link fill-link" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="u · v">
            {signed(p.dot)}
          </Reading>
          <Reading code label="u · u">
            {p.uu}
          </Reading>
          <Reading code label="along">
            {`${qText(p.coefficient)}u = ${qVec(p.along)}`}
          </Reading>
          <Reading code label="across">
            {`${qVec(p.across)}, and across · u = ${qText(p.check)}`}
          </Reading>
          <Reading code label="angle">
            {angle === null ? "none" : `${angle}°`}
          </Reading>
          <Reading code label="|u · v| and |u||v|">
            {`${Math.abs(p.dot)} and ${lengthText(u)} × ${lengthText(v)}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The solid arrow is the projection of v onto u: (u · v)/(u · u) = ${signed(p.dot)}/${p.uu} = ${qText(p.coefficient)} times u. The dashed arrow is what is left, ${qVec(p.across)}, and its dot product with u is 0, so it is perpendicular to u. `}
        {parallel
          ? `v is a multiple of u, so nothing is left across it, and Cauchy–Schwarz holds with equality: (u · v)² = ${p.dotSquared} = |u|²|v|².`
          : `Cauchy–Schwarz: (u · v)² = ${p.dotSquared} is less than |u|²|v|² = ${p.lengthsSquared}, as it must be when v is not a multiple of u.`}
      </p>
    </div>
  );
}
