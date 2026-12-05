"use client";

import { useState } from "react";
import { fractionText, num } from "@/lib/viz/graphs";
import { Readout, Reading, Slider } from "./controls";

const SIZE = 260;
const SCALE = 11;

/** k times π for a readout: π, 3π, or (9/2)π when k is a fraction. */
function piText(numerator: number, denominator: number) {
  const k = fractionText(numerator, denominator);
  return k === "1" ? "π" : k.includes("/") ? `(${k})π` : `${k}π`;
}

/**
 * A circle of radius r with a sector of angle θ shaded. The sector is θ/360
 * of the circle, so its arc is θ/360 of the circumference 2πr and its area
 * θ/360 of the area πr², each shown exactly as a multiple of π and to two
 * decimal places. Built for the lesson on area and circles.
 */
export function SectorExplorer() {
  const [r, setR] = useState(6);
  const [angle, setAngle] = useState(120);
  const c = SIZE / 2;
  const R = r * SCALE;
  // The sector runs anticlockwise from the radius pointing right, as angles are measured.
  const t = (angle * Math.PI) / 180;
  const end = [c + R * Math.cos(t), c - R * Math.sin(t)];
  const whole = angle === 360;
  const path = whole ? "" : `M ${c} ${c} L ${c + R} ${c} A ${R} ${R} 0 ${angle > 180 ? 1 : 0} 0 ${end[0]} ${end[1]} Z`;
  // The arc as a multiple of π: angle/360 × 2r = angle × r / 180; the area: angle/360 × r².
  const arc = piText(angle * r, 180);
  const area = piText(angle * r * r, 360);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Radius" value={r} min={1} max={10} onChange={setR} display={`${r} cm`} />
        <Slider label="Angle" value={angle} min={10} max={360} step={10} onChange={setAngle} display={`${angle}°`} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`A circle of radius ${r} centimetres with a sector of ${angle} degrees shaded.`}
          className="w-full max-w-[260px]"
        >
          <circle cx={c} cy={c} r={R} className="fill-raised stroke-ink-secondary" strokeWidth={1} />
          {whole ? (
            <circle cx={c} cy={c} r={R} className="fill-active-fill stroke-ink" strokeWidth={2} />
          ) : (
            <path d={path} className="fill-active-fill stroke-ink" strokeWidth={2} />
          )}
          <rect x={c - 3} y={c - 3} width={6} height={6} className="fill-ink" />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Fraction of the circle">{`${angle}/360 = ${fractionText(angle, 360)}`}</Reading>
          <Reading label="Arc length">{`${fractionText(angle, 360)} × 2π × ${r} = ${arc} ≈ ${num((angle / 360) * 2 * Math.PI * r)} cm`}</Reading>
          <Reading label="Sector area">{`${fractionText(angle, 360)} × π × ${r}² = ${area} ≈ ${num((angle / 360) * Math.PI * r * r)} cm²`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {whole
          ? `The whole circle is shaded: its edge, the circumference, is 2π × ${r} = ${piText(2 * r, 1)} cm, and its area is π × ${r}² = ${piText(r * r, 1)} cm².`
          : `The shaded sector has an angle of ${angle}° at the centre, out of the 360° round it, so it is ${fractionText(angle, 360)} of the circle: its curved edge is ${fractionText(angle, 360)} of the circumference, and its area ${fractionText(angle, 360)} of the circle's area. The rest of the circle is unshaded.`}
      </p>
    </div>
  );
}
