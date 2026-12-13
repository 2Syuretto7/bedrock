"use client";

import { useState } from "react";
import { POLAR_RADII, POLAR_RINGS, POLAR_SECTORS, polarCells, show } from "@/lib/viz/multivariable";
import { Choice, Readout, Reading } from "./controls";
import { Plane, type Projector } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };

/** The path of the polar cell between two radii and two angles, on a Plane. */
function cellPath(p: Projector, inner: number, outer: number, start: number, end: number) {
  const scale = p.x(1) - p.x(0);
  const at = (r: number, t: number) => `${p.x(r * Math.cos(t))} ${p.y(r * Math.sin(t))}`;
  if (inner === 0)
    return `M ${at(0, 0)} L ${at(outer, start)} A ${outer * scale} ${outer * scale} 0 0 0 ${at(outer, end)} Z`;
  return `M ${at(outer, start)} A ${outer * scale} ${outer * scale} 0 0 0 ${at(outer, end)} L ${at(inner, end)} A ${inner * scale} ${inner * scale} 0 0 1 ${at(inner, start)} Z`;
}

/**
 * A disc cut into polar cells, each shaded by the height of e^(−r²) at its
 * middle: choose the radius and how finely to cut. The outermost cell of
 * the first sector is outlined, with its area beside r Δr Δθ, and the sum
 * of e^(−r²) r Δr Δθ over every cell beside the exact integral over the
 * disc, π(1 − e^(−R²)), which tends to π. Built for the lesson on multiple
 * integrals.
 */
export function PolarCells() {
  const [radius, setRadius] = useState(2);
  const [rings, setRings] = useState(4);
  const [sectors, setSectors] = useState(16);
  const at = polarCells(radius, rings, sectors);
  const marked = at.cells[(rings - 1) * sectors];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Radius R" options={POLAR_RADII} value={radius} onChange={setRadius} />
      <Choice label="Rings" options={POLAR_RINGS} value={rings} onChange={setRings} />
      <Choice label="Sectors" options={POLAR_SECTORS} value={sectors} onChange={setSectors} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`The disc of radius ${radius} cut into ${rings} rings and ${sectors} sectors. Each cell is shaded by the height of e^(−r²) at its middle radius, darker where it is lower; the outermost cell of the first sector is outlined.`}
        >
          {(p) => (
            <>
              {at.cells.map((c, k) => (
                <path
                  key={k}
                  d={cellPath(p, c.inner, c.outer, c.start, c.end)}
                  className="fill-link stroke-ink-faint"
                  fillOpacity={0.08 + 0.72 * c.weight}
                  strokeWidth={0.75}
                />
              ))}
              <path
                d={cellPath(p, marked.inner, marked.outer, marked.start, marked.end)}
                className="fill-none stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Δr, Δθ">
            {`${show(at.dr, 3)}, ${show(at.dt, 3)}`}
          </Reading>
          <Reading code label="Outlined cell's area">
            {show(at.cellArea, 4)}
          </Reading>
          <Reading code label="r Δr Δθ, r in the middle">
            {show(at.rule, 4)}
          </Reading>
          <Reading code label="Δr Δθ alone">
            {show(at.flat, 4)}
          </Reading>
          <Reading code label="Σ e^(−r²) r Δr Δθ">
            {show(at.sum, 4)}
          </Reading>
          <Reading code label="Exact, π(1 − e^(−R²))">
            {show(at.exact, 4)}
          </Reading>
          <Reading code label="π">
            {show(Math.PI, 4)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`A cell's fill is stronger where e^(−r²) is higher, near the centre. The outlined cell, ${show(marked.inner, 2)} to ${show(marked.outer, 2)} from the centre, has area r Δr Δθ with r its middle radius: a polar cell is not Δr by Δθ but r times that, as the Jacobian determinant r says. The sum over the cells is within ${show(Math.abs(at.sum - at.exact), 4)} of the exact ${show(at.exact, 4)}, and as R grows the exact value tends to π.`}
      </p>
    </div>
  );
}
