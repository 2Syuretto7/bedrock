"use client";

import { useState } from "react";
import {
  jacobianZoom,
  PLANE_MAP_NAMES,
  PLANE_MAPS,
  type PlaneMapName,
  show,
  SQUARE_SIZES,
} from "@/lib/viz/multivariable";
import { Choice, Readout, Reading, Slider } from "./controls";
import { MatrixGrid } from "./matrix-grid";

const POINTS: [number, number][] = [
  [1, 0.5],
  [0.5, 1],
  [-0.5, 0.5],
  [1, -1],
];

/**
 * A map of the plane, a point and a small square at it: the square's image
 * under the map, solid and curved, against its image under the linear map
 * f(a) + Jh, dashed and straight. Shrink the square and the two close in,
 * the gap shrinking faster than the square: the Jacobian is the best linear
 * approximation. Built for the lesson on the derivative as a linear map.
 */
export function JacobianZoom() {
  const [name, setName] = useState<PlaneMapName>("Squaring");
  const [at, setAt] = useState(0);
  const [size, setSize] = useState(0);
  const [x, y] = POINTS[at];
  const z = jacobianZoom(name, x, y, SQUARE_SIZES[size]);
  // The view follows the image, so a small square is drawn large.
  const xs = [...z.curved, ...z.straight].map((p) => p[0]);
  const ys = [...z.curved, ...z.straight].map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.2) * 0.75;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  // The picture is 300 across, and its middle is the middle of the two images.
  const scale = 100 / span;
  const path = (pts: [number, number][]) =>
    pts
      .map(
        ([u, v], k) => `${k ? "L" : "M"}${(150 + (u - cx) * scale).toFixed(1)},${(150 - (v - cy) * scale).toFixed(1)}`,
      )
      .join(" ") + " Z";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Map" options={PLANE_MAP_NAMES} value={name} onChange={setName} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Choice
          label="Point a"
          options={POINTS.map((_, k) => k)}
          value={at}
          onChange={setAt}
          render={(k) => `(${show(POINTS[k][0])}, ${show(POINTS[k][1])})`}
        />
        <Slider
          label="Side of the square"
          value={size}
          min={0}
          max={SQUARE_SIZES.length - 1}
          onChange={setSize}
          display={show(SQUARE_SIZES[size])}
        />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox="0 0 300 300"
          role="img"
          aria-label={`The image of a square of side ${show(SQUARE_SIZES[size])} at (${show(x)}, ${show(y)}) under the map ${PLANE_MAPS[name].text}, solid, and under its linear approximation, dashed, drawn to fill the picture.`}
          className="w-full max-w-[360px]"
        >
          <path d={path(z.straight)} className="fill-none stroke-ink-secondary" strokeDasharray="5 4" />
          <path d={path(z.curved)} className="fill-none stroke-link" strokeWidth={2} />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="f">
            {PLANE_MAPS[name].text}
          </Reading>
          <Reading code label="f(a)">
            {`(${show(z.fa[0])}, ${show(z.fa[1])})`}
          </Reading>
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">J</span>
            <MatrixGrid label="The Jacobian matrix at a" rows={z.j.map((r) => r.map((v) => show(v)))} />
          </div>
          <Reading code label="det J">
            {show(z.det)}
          </Reading>
          <Reading label="Largest gap">{show(z.gap, 4)}</Reading>
          <Reading label="Gap ÷ side">{show(z.ratio, 4)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The picture zooms in as the square shrinks. The map bends the square's edges; the Jacobian keeps them straight, a parallelogram of ${show(Math.abs(z.det))} times the square's area. The largest gap between them is ${show(z.ratio, 4)} of the side: halve the side and the gap shrinks to about a quarter, so it vanishes faster than the square does.`}
      </p>
    </div>
  );
}
