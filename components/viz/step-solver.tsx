"use client";

import { useState } from "react";
import { ODE_END, pullExact, PULLS, show, STEP_SIZES, stepPath, STEPPERS, type Stepper } from "@/lib/viz/numerical";
import { Choice, Readout, Reading } from "./controls";

const WIDTH = 340;
const HEIGHT = 200;
const PAD = 26;
const [LOW, HIGH] = [-1.6, 1.6];
const FINE = Array.from({ length: 161 }, (_, i) => (i / 160) * ODE_END);

/**
 * y′ = −λ(y − cos t) from y(0) = 0, stepped by Euler's method, by
 * Runge–Kutta 4 and by implicit Euler, against the exact curve. A strong
 * pull λ makes the explicit methods blow up at a step the implicit one takes
 * calmly. Built for the lesson on differential equations.
 */
export function StepSolver() {
  const [lambda, setLambda] = useState<(typeof PULLS)[number]>(1);
  const [h, setH] = useState<(typeof STEP_SIZES)[number]>(0.5);
  const [way, setWay] = useState<Stepper>("Euler");
  const { points, worst } = stepPath(way, lambda, h);
  const x = (t: number) => PAD + (t / ODE_END) * (WIDTH - 2 * PAD);
  const y = (v: number) =>
    HEIGHT - PAD - ((Math.max(LOW - 1, Math.min(HIGH + 1, v)) - LOW) / (HIGH - LOW)) * (HEIGHT - 2 * PAD);
  const blown = worst > 5;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Method" options={STEPPERS} value={way} onChange={setWay} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice code label="λ" options={PULLS} value={lambda} onChange={setLambda} />
        <Choice code label="STEP h" options={STEP_SIZES} value={h} onChange={setH} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The exact solution as a curve and ${way} as dots, from t = 0 to 4, with λ = ${lambda} and steps of ${h}. ${blown ? "The dots swing wildly away from the curve." : `The dots are within ${show(worst, 4)} of the curve.`}`}
          className="w-full max-w-[380px]"
        >
          <defs>
            <clipPath id="step-solver">
              <rect x={PAD} y={8} width={WIDTH - 2 * PAD + 6} height={HEIGHT - PAD - 8} />
            </clipPath>
          </defs>
          {[-1, 0, 1].map((v) => (
            <g key={v}>
              <line x1={PAD} x2={WIDTH - PAD} y1={y(v)} y2={y(v)} className="stroke-hairline" />
              <text x={PAD - 6} y={y(v) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
                {show(v)}
              </text>
            </g>
          ))}
          {[0, 1, 2, 3, 4].map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {t}
            </text>
          ))}
          <g clipPath="url(#step-solver)">
            <polyline
              points={FINE.map((t) => `${x(t)},${y(pullExact(lambda, t))}`).join(" ")}
              className="fill-none stroke-link"
              strokeWidth={2}
            />
            <polyline
              points={points.map((p) => `${x(p.t)},${y(p.y)}`).join(" ")}
              className="fill-none stroke-ink-secondary"
              strokeWidth={1}
            />
            {points.map((p) => (
              <circle key={p.t} cx={x(p.t)} cy={y(p.y)} r={points.length > 40 ? 2 : 3} className="fill-ink" />
            ))}
          </g>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Steps">{points.length - 1}</Reading>
          <Reading code label="hλ">
            {show(h * lambda)}
          </Reading>
          <Reading label="Largest error">{worst > 1000 ? "over 1000" : show(worst, worst < 0.001 ? 6 : 4)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {blown
          ? "The step is too long for this pull. Each step overshoots by more than the last, and the error explodes."
          : way === "Implicit Euler"
            ? "Implicit Euler never explodes here, however long the step. It is still only as accurate as Euler's method."
            : "The dots follow the curve. Halve the step and see how much of the error goes."}{" "}
        The curve is exact, and the dots are the method&apos;s steps.
      </p>
    </div>
  );
}
