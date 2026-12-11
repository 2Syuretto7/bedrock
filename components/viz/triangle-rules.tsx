"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const WIDTH = 300;
const HEIGHT = 200;
const PAD = 22;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** A number to two decimal places, with any trailing zeros dropped. */
const two = (x: number) => String(Math.round(x * 100) / 100);
/** An angle to one decimal place, with a trailing zero dropped. */
const one = (x: number) => String(Math.round(x * 10) / 10);

/**
 * Any triangle, set by two sides and the angle between them. The sliders set
 * the sides a and b and the angle C; the third side comes from the cosine
 * rule, the area from ½ab sin C, and the other two angles from the cosine
 * rule again, and the three ratios of the sine rule are shown equal. A dashed
 * height from A shows where ½ab sin C comes from, and it falls outside the
 * triangle when C is obtuse. Built for the lesson on the sine and cosine rules.
 */
export function TriangleRules() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(5);
  const [angleC, setAngleC] = useState(60);

  const C = rad(angleC);
  const cos = Math.abs(Math.cos(C)) < 1e-12 ? 0 : Math.cos(C);
  const sin = Math.sin(C);
  const c2 = a * a + b * b - 2 * a * b * cos;
  const c = Math.sqrt(c2);
  const area = 0.5 * a * b * sin;
  const angleA = deg(Math.acos((b * b + c2 - a * a) / (2 * b * c)));
  const angleB = 180 - angleC - angleA;
  const ratio = a / Math.sin(rad(angleA));

  // C at the origin, B along the base and A at b(cos C, sin C), as on the unit circle scaled by b.
  const pa = [b * cos, b * sin] as const;
  const pb = [a, 0] as const;
  const minX = Math.min(0, pa[0]);
  const maxX = Math.max(a, pa[0]);
  const scale = Math.min((WIDTH - 2 * PAD) / (maxX - minX), (HEIGHT - 2 * PAD) / Math.max(pa[1], 1));
  const x = (u: number) => PAD + (u - minX) * scale + (WIDTH - 2 * PAD - (maxX - minX) * scale) / 2;
  const y = (v: number) => HEIGHT - PAD - v * scale;
  const corner = (p: readonly number[]) => `${x(p[0])},${y(p[1])}`;
  const mid = (p: readonly number[], q: readonly number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
  const [ma, mb, mc] = [mid([0, 0], pb), mid([0, 0], pa), mid(pa, pb)];

  const compare =
    cos === 0
      ? "Angle C is a right angle, so cos C is 0 and the cosine rule is Pythagoras' theorem: c² = a² + b²."
      : cos > 0
        ? `Angle C is acute, so cos C is positive and c² is ${two(2 * a * b * cos)} less than a² + b².`
        : `Angle C is obtuse, so cos C is negative and c² is ${two(-2 * a * b * cos)} more than a² + b²; the height from A falls outside the triangle, beyond C.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Side a" value={a} min={2} max={10} onChange={setA} />
        <Slider label="Side b" value={b} min={2} max={10} onChange={setB} />
        <Slider
          label="Angle C"
          value={angleC / 5}
          min={2}
          max={34}
          onChange={(v) => setAngleC(v * 5)}
          display={`${angleC}°`}
        />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`A triangle with sides a = ${a} and b = ${b} and the angle C = ${angleC}° between them. Its third side c is ${two(c)}, its area ${two(area)}, and its other angles are A = ${one(angleA)}° and B = ${one(angleB)}°.`}
          className="w-full max-w-[300px]"
        >
          {pa[0] < 0 ? (
            <line
              x1={x(pa[0])}
              y1={y(0)}
              x2={x(0)}
              y2={y(0)}
              className="stroke-ink-faint"
              strokeWidth={1}
              strokeDasharray="4 3"
            />
          ) : null}
          <line
            x1={x(pa[0])}
            y1={y(pa[1])}
            x2={x(pa[0])}
            y2={y(0)}
            className="stroke-link"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <polygon
            points={`${corner([0, 0])} ${corner(pb)} ${corner(pa)}`}
            className="fill-active-fill stroke-ink"
            strokeWidth={2}
          />
          <text x={x(0) - 8} y={y(0) + 14} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            C
          </text>
          <text x={x(pb[0]) + 8} y={y(0) + 14} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            B
          </text>
          <text x={x(pa[0])} y={y(pa[1]) - 7} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            A
          </text>
          <text x={x(ma[0])} y={y(0) + 14} textAnchor="middle" className="fill-ink-secondary font-mono text-mono-label">
            a
          </text>
          <text
            x={x(mb[0]) - 10}
            y={y(mb[1])}
            textAnchor="middle"
            className="fill-ink-secondary font-mono text-mono-label"
          >
            b
          </text>
          <text
            x={x(mc[0]) + 10}
            y={y(mc[1])}
            textAnchor="middle"
            className="fill-ink-secondary font-mono text-mono-label"
          >
            c
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Cosine rule">{`c² = ${a}² + ${b}² − 2 × ${a} × ${b} × cos ${angleC}° = ${two(c2)}, so c = ${two(c)}`}</Reading>
          <Reading label="Area">{`½ × ${a} × ${b} × sin ${angleC}° = ${two(area)}`}</Reading>
          <Reading label="Angles">{`A = ${one(angleA)}°, B = ${one(angleB)}°, C = ${angleC}°`}</Reading>
          <Reading label="Sine rule">{`a ÷ sin A = b ÷ sin B = c ÷ sin C = ${two(ratio)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The dashed line is the height from A, b sin C = ${two(b * sin)}, so the area is half of a × b sin C. ${compare}`}
      </p>
    </div>
  );
}
