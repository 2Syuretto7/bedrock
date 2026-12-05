"use client";

import { useState } from "react";
import { num } from "@/lib/viz/graphs";
import { Readout, Reading, Slider } from "./controls";

const SIZE = 260;
const R = 110;

/**
 * A regular polygon with n sides, cut into triangles by the diagonals from
 * one corner: n − 2 of them, each with angles adding up to 180°, so the
 * polygon's angles add up to (n − 2) × 180°. The triangles are filled in
 * turn, and the readout gives each interior and exterior angle. Built for
 * the lesson on angles and polygons.
 */
export function PolygonFan() {
  const [n, setN] = useState(5);
  const c = SIZE / 2;
  // Corners round the circle, the first at the bottom left so the fan opens upwards.
  const corners = Array.from({ length: n }, (_, k) => {
    const t = Math.PI / 2 + Math.PI / n + (2 * Math.PI * k) / n;
    return [c + R * Math.cos(t), c + R * Math.sin(t)] as const;
  });
  const triangles = Array.from({ length: n - 2 }, (_, k) => [corners[0], corners[k + 1], corners[k + 2]]);
  const sum = (n - 2) * 180;
  const interior = sum / n;
  const exterior = 360 / n;
  // Equal when whole, near when rounded to two places.
  const eq = (x: number) => (Number.isInteger(x) ? "=" : "≈");
  const points = (ps: readonly (readonly [number, number])[]) => ps.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <div className="flex flex-col gap-4">
      <Slider label="Sides" value={n} min={3} max={12} onChange={setN} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`A regular polygon with ${n} sides, cut by the diagonals from one corner into ${n - 2} triangles.`}
          className="w-full max-w-[260px]"
        >
          {triangles.map((t, k) => (
            <polygon
              key={k}
              points={points(t)}
              className={`${k % 2 === 0 ? "fill-active-fill" : "fill-raised"} stroke-ink-secondary`}
              strokeWidth={1}
            />
          ))}
          <polygon points={points(corners)} className="fill-none stroke-ink" strokeWidth={2} />
          {corners.map(([x, y], k) => (
            <rect key={k} x={x - 3} y={y - 3} width={6} height={6} className="fill-ink" />
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Triangles">{`${n} − 2 = ${n - 2}`}</Reading>
          <Reading label="Angle sum">{`${n - 2} × 180° = ${sum}°`}</Reading>
          <Reading label="Each interior angle">{`${sum}° ÷ ${n} ${eq(interior)} ${num(interior)}°`}</Reading>
          <Reading label="Each exterior angle">{`360° ÷ ${n} ${eq(exterior)} ${num(exterior)}°`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {n === 3
          ? "A triangle is one triangle: its angles add up to 180°."
          : `The diagonals from one corner cut the ${n}-sided polygon into ${n - 2} triangles, shaded in turn. Their angles together make up the polygon's angles exactly, so these add up to ${n - 2} × 180° = ${sum}°. In a regular polygon each interior angle and its exterior angle make a straight line, 180°, and the exterior angles make one full turn, 360°.`}
      </p>
    </div>
  );
}
