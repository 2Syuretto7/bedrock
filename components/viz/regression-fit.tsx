"use client";

import { useState } from "react";
import { REGRESSION_NAMES, REGRESSION_SETS, regressionFit, show, type RegressionSet } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 200;
const PAD = 26;

/**
 * A least-squares line through a small data set, with each point's residual
 * drawn as a vertical segment to the line. Slide the last point up and down
 * and the line, R², the residual spread and the slope's standard error and
 * t statistic follow it: one point far from the rest pulls the line and
 * widens every interval. Built for the lesson on regression.
 */
export function RegressionFit() {
  const [name, setName] = useState<RegressionSet>(REGRESSION_NAMES[0]);
  const spec = REGRESSION_SETS[name];
  const [last, setLast] = useState<number>(spec.start);
  const at = regressionFit(name, last);
  const choose = (next: RegressionSet) => {
    setName(next);
    setLast(REGRESSION_SETS[next].start);
  };
  const [x0, x1] = [Math.min(...at.x) - 0.5, Math.max(...at.x) + 0.5];
  const [y0, y1] = [spec.low, spec.high];
  const x = (v: number) => PAD + ((v - x0) / (x1 - x0)) * (WIDTH - 2 * PAD);
  const y = (v: number) => HEIGHT - PAD - ((Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0)) * (HEIGHT - 2 * PAD);

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Last point's y"
        value={last}
        min={spec.low}
        max={spec.high}
        step={spec.step}
        onChange={setLast}
        display={show(last, 2)}
      />
      <Choice label="Data" options={REGRESSION_NAMES} value={name} onChange={choose} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${at.x.length} points with their least-squares line, ŷ = ${show(at.intercept)} + ${show(at.slope)}x, and each residual drawn from its point to the line. The last point, at x = ${at.x.at(-1)}, has y = ${show(last, 2)}.`}
          className="w-full max-w-[340px]"
        >
          <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          <line x1={PAD} y1={PAD} x2={PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          {at.x.map((xi, i) => (
            <line
              key={`r${i}`}
              x1={x(xi)}
              y1={y(at.y[i])}
              x2={x(xi)}
              y2={y(at.fitted[i])}
              className="stroke-ink-faint"
              strokeDasharray="3 2"
            />
          ))}
          <line
            x1={x(x0)}
            y1={y(at.intercept + at.slope * x0)}
            x2={x(x1)}
            y2={y(at.intercept + at.slope * x1)}
            className="stroke-link"
            strokeWidth={2}
          />
          {at.x.map((xi, i) => (
            <circle
              key={`p${i}`}
              cx={x(xi)}
              cy={y(at.y[i])}
              r={i === at.x.length - 1 ? 5 : 3.5}
              className={i === at.x.length - 1 ? "fill-ink" : "fill-ink-secondary"}
            />
          ))}
          <text x={PAD - 4} y={PAD + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {show(y1)}
          </text>
          <text x={PAD - 4} y={HEIGHT - PAD + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {show(y0)}
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Slope">{show(at.slope)}</Reading>
          <Reading label="Intercept">{show(at.intercept)}</Reading>
          <Reading label="R²">{show(at.r2)}</Reading>
          <Reading label="Residual SD s">{show(at.s)}</Reading>
          <Reading label="Slope's SE">{show(at.se)}</Reading>
          <Reading label="t for slope 0">{show(at.t, 2)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The least-squares line is ŷ = ${show(at.intercept)} + ${show(at.slope)}x, explaining ${show(at.r2 * 100, 1)} per cent of the variance. The residuals, the dashed segments, have standard deviation ${show(at.s)}, so the slope's standard error is ${show(at.se)} and its t statistic ${show(at.t, 2)}. The larger dot is the point the slider moves.`}
      </p>
    </div>
  );
}
