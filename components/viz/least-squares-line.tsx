"use client";

import { useState } from "react";
import { qText, signed } from "@/lib/viz/linear";
import { bestLine, DATA_NAMES, DATASETS, type DataName, fixed2, qNum, squaredError } from "@/lib/viz/spaces";
import { Choice, Readout, Reading, Slider } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

const show = (x: number) => signed(Number(x.toFixed(2)));

/**
 * Fitting a line y = C + Dt to points by least squares: move C and D and
 * watch the sum of the squared vertical errors, drawn as segments, against
 * the best line from the normal equations, drawn dashed, which no other
 * line beats. Built for the lesson on projections and least squares.
 */
export function LeastSquaresLine() {
  const [name, setName] = useState<DataName>("Four points");
  const [c, setC] = useState(0);
  const [d, setD] = useState(1);
  const points = DATASETS[name];
  const best = bestLine(points);
  const error = squaredError(points, c, d);
  const bestError = qNum(best.error);
  const [cb, db] = [qNum(best.c), qNum(best.d)];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Points" options={DATA_NAMES} value={name} onChange={setName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="C" value={c} min={-2} max={3} step={0.1} onChange={setC} display={show(c)} />
        <Slider code label="D" value={d} min={-1} max={3} step={0.1} onChange={setD} display={show(d)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -3, xMax: 4, yMin: -2, yMax: 8 }}
          every={1}
          label={`The points ${points.map(([t, y]) => `(${signed(t)}, ${signed(y)})`).join(", ")}, the line y = ${show(c)} + ${show(d)}t with its vertical errors, and the best line y = ${qText(best.c)} + ${qText(best.d)}t, dashed.`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(-3)}
                y1={p.y(cb - 3 * db)}
                x2={p.x(4)}
                y2={p.y(cb + 4 * db)}
                className="stroke-ink-secondary"
                strokeDasharray="5 4"
              />
              <line
                x1={p.x(-3)}
                y1={p.y(c - 3 * d)}
                x2={p.x(4)}
                y2={p.y(c + 4 * d)}
                className="stroke-link"
                strokeWidth={2}
              />
              {points.map(([t, y], k) => (
                <g key={k}>
                  <line
                    x1={p.x(t)}
                    y1={p.y(y)}
                    x2={p.x(t)}
                    y2={p.y(c + d * t)}
                    className="stroke-link"
                    strokeOpacity={0.6}
                  />
                  <circle cx={p.x(t)} cy={p.y(y)} r={4} className="fill-ink" />
                </g>
              ))}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Your line">{`y = ${show(c)} + ${show(d)}t`}</Reading>
          <Reading label="Squared error">{fixed2(error)}</Reading>
          <Reading label="Best line">{`y = ${qText(best.c)} + ${qText(best.d)}t`}</Reading>
          <Reading label="Least squared error">{`${qText(best.error)} ≈ ${fixed2(bestError)}`}</Reading>
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">AᵀA</span>
            <MatrixGrid label="The matrix A transposed times A" rows={best.normal.map((r) => r.map(signed))} />
            <span className="text-ink-faint">Aᵀb</span>
            <MatrixGrid label="A transposed times b" rows={best.right.map((x) => [signed(x)])} />
          </div>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {Math.abs(error - bestError) < 1e-9
          ? `This is the best line: its errors are perpendicular to the columns of A, (1, …, 1) and the t values, so they add to 0 and so do the errors times the t values. No other line has a smaller sum of squares than ${qText(best.error)}.`
          : `Your line's squared error is ${fixed2(error)}, more than the least, ${fixed2(bestError)}. The best line solves the normal equations AᵀAx̂ = Aᵀb, with the column of 1s and the column of t values in A.${name === "A point far off" ? " The point far off pulls the best line towards it, since its error counts squared." : ""}`}
      </p>
    </div>
  );
}
