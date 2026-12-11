"use client";

import { useState } from "react";
import { fractionText } from "@/lib/viz/graphs";
import { Readout, Reading, Slider } from "./controls";

const SIZE = 280;
const R = 100;

/** A number to four decimal places, with any trailing zeros dropped and a true minus sign. */
const four = (x: number) => {
  const near = Math.round(x * 10000) / 10000;
  return String(Object.is(near, -0) ? 0 : near).replace("-", "−");
};

/** θ degrees in radians, as a multiple of π: 0, π/6, 3π/4, 2π. */
function radians(degrees: number) {
  const k = fractionText(degrees, 180);
  if (k === "0") return "0";
  const [n, d] = k.split("/");
  const top = n === "1" ? "π" : `${n}π`;
  return d ? `${top}/${d}` : top;
}

/** Which quarter of the plane a point at θ degrees is in, or the axis it is on. */
function quarter(degrees: number) {
  const d = degrees % 360;
  if (d % 90 === 0)
    return ["on the positive x-axis", "on the positive y-axis", "on the negative x-axis", "on the negative y-axis"][
      d / 90
    ];
  return ["in the first quarter", "in the second quarter", "in the third quarter", "in the fourth quarter"][
    Math.floor(d / 90)
  ];
}

/**
 * The unit circle: a point P turns anticlockwise from (1, 0) through an angle
 * θ, and its coordinates are cos θ and sin θ, for any angle at all. The arc
 * from (1, 0) to P is θ measured in radians, as the radius is 1, and the
 * dashed lines from P to the axes show the two coordinates with their signs.
 * Built for the lesson on radians and the unit circle.
 */
export function UnitCircle() {
  const [angle, setAngle] = useState(30);
  const c = SIZE / 2;
  const t = (angle * Math.PI) / 180;
  const [x, y] = [Math.cos(t), Math.sin(t)];
  const P = [c + R * x, c - R * y] as const;
  const full = angle === 360;
  const arc = angle === 0 ? "" : full ? "" : `M ${c + R} ${c} A ${R} ${R} 0 ${angle > 180 ? 1 : 0} 0 ${P[0]} ${P[1]}`;
  const tan = Math.abs(x) < 1e-9 ? "undefined: cos θ is 0" : four(y / x);

  return (
    <div className="flex flex-col gap-4">
      <Slider
        code
        label="Angle θ"
        value={angle}
        min={0}
        max={360}
        step={15}
        onChange={setAngle}
        display={`${angle}°`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`The unit circle with a point turned ${angle} degrees anticlockwise from (1, 0), at (${four(x)}, ${four(y)}).`}
          className="w-full max-w-[280px]"
        >
          <line x1={10} x2={SIZE - 10} y1={c} y2={c} className="stroke-ink-faint" strokeWidth={1} />
          <line x1={c} x2={c} y1={10} y2={SIZE - 10} className="stroke-ink-faint" strokeWidth={1} />
          <circle cx={c} cy={c} r={R} className="fill-none stroke-ink-secondary" strokeWidth={1} />
          {full ? (
            <circle cx={c} cy={c} r={R} className="fill-none stroke-link" strokeWidth={3} />
          ) : arc ? (
            <path d={arc} className="fill-none stroke-link" strokeWidth={3} />
          ) : null}
          <line
            x1={P[0]}
            x2={P[0]}
            y1={P[1]}
            y2={c}
            className="stroke-ink-secondary"
            strokeWidth={1}
            strokeDasharray="4 3"
          />
          <line
            x1={P[0]}
            x2={c}
            y1={P[1]}
            y2={P[1]}
            className="stroke-ink-secondary"
            strokeWidth={1}
            strokeDasharray="4 3"
          />
          <line x1={c} y1={c} x2={P[0]} y2={P[1]} className="stroke-ink" strokeWidth={2} />
          <rect x={P[0] - 4} y={P[1] - 4} width={8} height={8} className="fill-ink" />
          <text x={c + R + 4} y={c + 14} className="fill-ink-secondary font-mono text-mono-label">
            1
          </text>
          <text
            x={P[0] + (x >= 0 ? 8 : -8)}
            y={P[1] + (y >= 0 ? -8 : 16)}
            textAnchor={x >= 0 ? "start" : "end"}
            className="fill-ink font-mono text-mono-label"
          >
            P
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="θ in radians">{`${radians(angle)} ≈ ${four(t)}`}</Reading>
          <Reading code label="cos θ, the x-coordinate">
            {four(x)}
          </Reading>
          <Reading code label="sin θ, the y-coordinate">
            {four(y)}
          </Reading>
          <Reading code label="tan θ = sin θ ÷ cos θ">
            {tan}
          </Reading>
          <Reading code label="sin²θ + cos²θ">
            {four(x * x + y * y)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {angle === 0
          ? "P starts at (1, 0), where θ is 0: cos 0 = 1 and sin 0 = 0."
          : `P has turned ${angle}° anticlockwise from (1, 0) and is ${quarter(angle)}. The thick arc from (1, 0) to P is ${four(t)} long, which is θ in radians, as the radius is 1. The dashed lines drop from P to the axes: across ${four(x)}, which is cos θ, and up ${four(y)}, which is sin θ${x < -1e-9 || y < -1e-9 ? "; a minus sign means left of or below the centre" : ""}.`}
      </p>
    </div>
  );
}
