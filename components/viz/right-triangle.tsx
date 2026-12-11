"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const WIDTH = 280;
const HEIGHT = 240;
const UNIT = 18;

/** A number to four decimal places, with any trailing zeros dropped. */
const four = (x: number) => String(Math.round(x * 10000) / 10000);

/** A length to two decimal places, with any trailing zeros dropped. */
const two = (x: number) => String(Math.round(x * 100) / 100);

/**
 * A right-angled triangle with an angle θ and a hypotenuse that can be
 * scaled. The sides opposite and adjacent to θ are drawn and labelled, and
 * the readout divides them: the three ratios change with θ but not with the
 * size, which is why each angle has one sine, one cosine and one tangent.
 * Built for the lesson on sine, cosine and tangent.
 */
export function RightTriangle() {
  const [angle, setAngle] = useState(35);
  const [hyp, setHyp] = useState(8);
  const t = (angle * Math.PI) / 180;
  const adj = hyp * Math.cos(t);
  const opp = hyp * Math.sin(t);
  // θ at the bottom left, the right angle at the bottom right, the top corner above it.
  const A = [44, HEIGHT - 24] as const;
  const C = [A[0] + adj * UNIT, A[1]] as const;
  const B = [C[0], A[1] - opp * UNIT] as const;
  // The right-angle box, and the arc marking θ, kept small enough to fit a small triangle.
  const box = Math.min(10, (opp * UNIT) / 3, (adj * UNIT) / 3);
  const r = Math.min(16, (adj * UNIT) / 2);
  const arc = `M ${A[0] + r} ${A[1]} A ${r} ${r} 0 0 0 ${A[0] + r * Math.cos(t)} ${A[1] - r * Math.sin(t)}`;
  // The hypotenuse's label sits just outside its middle, on the side away from the right angle.
  const hypLabel = [(A[0] + B[0]) / 2 - 10 * Math.sin(t), (A[1] + B[1]) / 2 - 10 * Math.cos(t)] as const;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="Angle θ" value={angle} min={5} max={85} onChange={setAngle} display={`${angle}°`} />
        <Slider label="Hypotenuse" value={hyp} min={2} max={11} onChange={setHyp} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`A right-angled triangle with an angle of ${angle} degrees and a hypotenuse of ${hyp}: the side opposite the angle is ${two(opp)} and the side next to it is ${two(adj)}.`}
          className="w-full max-w-[280px]"
        >
          <polygon
            points={`${A[0]},${A[1]} ${C[0]},${C[1]} ${B[0]},${B[1]}`}
            className="fill-active-fill stroke-ink"
            strokeWidth={2}
          />
          <polyline
            points={`${C[0] - box},${C[1]} ${C[0] - box},${C[1] - box} ${C[0]},${C[1] - box}`}
            className="fill-none stroke-ink-secondary"
            strokeWidth={1}
          />
          <path d={arc} className="fill-none stroke-ink" strokeWidth={1} />
          <text x={A[0] - 8} y={A[1] + 4} textAnchor="end" className="fill-ink font-mono text-mono-label">
            θ
          </text>
          <text x={(A[0] + C[0]) / 2} y={A[1] + 16} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            adj
          </text>
          <text x={C[0] + 6} y={(C[1] + B[1]) / 2 + 4} className="fill-ink font-mono text-mono-label">
            opp
          </text>
          <text
            x={hypLabel[0]}
            y={hypLabel[1]}
            textAnchor={angle < 45 ? "middle" : "end"}
            className="fill-ink font-mono text-mono-label"
          >
            hyp
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Opposite">{two(opp)}</Reading>
          <Reading label="Adjacent">{two(adj)}</Reading>
          <Reading code label="sin θ = opp ÷ hyp">
            {four(Math.sin(t))}
          </Reading>
          <Reading code label="cos θ = adj ÷ hyp">
            {four(Math.cos(t))}
          </Reading>
          <Reading code label="tan θ = opp ÷ adj">
            {four(Math.tan(t))}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The shaded triangle has a right angle, marked by the small square, and an angle of ${angle}° at θ, marked by the small arc. Its sides are ${two(opp)} opposite θ, ${two(adj)} next to it and ${hyp} across from the right angle. Change the hypotenuse and every side grows or shrinks by the same factor, so the three ratios stay as they are; change θ and the shape changes, and the ratios with it.`}
      </p>
    </div>
  );
}
