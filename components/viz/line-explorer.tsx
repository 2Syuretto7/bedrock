"use client";

import { useState } from "react";
import { fraction, fractionText, lineText, minus } from "@/lib/viz/graphs";
import { Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
const signed = (n: number) => minus(String(n));

/**
 * The line through two points the learner places. The run and the rise
 * between them are drawn as a right-angled step, and beside it the
 * gradient, rise over run in lowest terms, and the line's equation, worked
 * out from the gradient and either point. Built for the lesson on
 * straight-line graphs.
 */
export function LineExplorer() {
  const [x1, setX1] = useState(-2);
  const [y1, setY1] = useState(-1);
  const [x2, setX2] = useState(2);
  const [y2, setY2] = useState(3);
  const run = x2 - x1;
  const rise = y2 - y1;
  const same = run === 0 && rise === 0;
  const vertical = run === 0 && !same;
  const m = run === 0 ? null : fraction(rise, run);
  const c = run === 0 ? null : fraction(y1 * run - rise * x1, run);
  const gradient = run === 0 ? null : fractionText(rise, run);
  const slope = m === null ? "" : m.n > 0 ? "slopes up" : m.n < 0 ? "slopes down" : "is flat";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Slider code label="First point x" value={x1} min={-4} max={4} display={signed(x1)} onChange={setX1} />
        <Slider code label="First point y" value={y1} min={-4} max={4} display={signed(y1)} onChange={setY1} />
        <Slider code label="Second point x" value={x2} min={-4} max={4} display={signed(x2)} onChange={setX2} />
        <Slider code label="Second point y" value={y2} min={-4} max={4} display={signed(y2)} onChange={setY2} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The points (${signed(x1)}, ${signed(y1)}) and (${signed(x2)}, ${signed(y2)}), ${
            same
              ? "which are the same point."
              : vertical
                ? `on the vertical line x = ${signed(x1)}.`
                : `and the line through them, ${lineText(m!, c!)}.`
          }`}
        >
          {(p) => (
            <>
              {vertical ? (
                <line
                  x1={p.x(x1)}
                  x2={p.x(x1)}
                  y1={p.y(VIEW.yMax)}
                  y2={p.y(VIEW.yMin)}
                  className="stroke-link"
                  strokeWidth={2}
                />
              ) : null}
              {m !== null && c !== null ? (
                <path
                  d={p.path((x) => (m.n * x) / m.d + c.n / c.d)}
                  fill="none"
                  className="stroke-link"
                  strokeWidth={2}
                />
              ) : null}
              {!same ? (
                <path
                  d={`M${p.x(x1)} ${p.y(y1)} L${p.x(x2)} ${p.y(y1)} L${p.x(x2)} ${p.y(y2)}`}
                  fill="none"
                  className="stroke-ink-secondary"
                  strokeDasharray="4 4"
                />
              ) : null}
              <rect x={p.x(x1) - 5} y={p.y(y1) - 5} width={10} height={10} className="fill-ink" />
              <rect
                x={p.x(x2) - 5}
                y={p.y(y2) - 5}
                width={10}
                height={10}
                className="fill-canvas stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Run">{`${signed(x2)} − ${x1 < 0 ? `(${signed(x1)})` : x1} = ${signed(run)}`}</Reading>
          <Reading label="Rise">{`${signed(y2)} − ${y1 < 0 ? `(${signed(y1)})` : y1} = ${signed(rise)}`}</Reading>
          <Reading label="Gradient">
            {gradient === null
              ? "none: the run is 0"
              : `${signed(rise)} ÷ ${run < 0 ? `(${signed(run)})` : run} = ${gradient}`}
          </Reading>
          <Reading label="Line">{same ? "not one line" : vertical ? `x = ${signed(x1)}` : lineText(m!, c!)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {same
          ? "The two points are the same, and many lines pass through one point: move one of them."
          : vertical
            ? `The run is 0, so rise over run has no value: the line x = ${signed(x1)} is vertical and has no gradient, and it is not the graph of a function.`
            : `The dashed step goes ${signed(run)} across and ${signed(rise)} up, so the line ${slope}, with gradient ${gradient}. It crosses the y-axis at ${fractionText(c!.n, c!.d)}, the c in y = mx + c. The filled square is the first point, the hollow one the second.`}
      </p>
    </div>
  );
}
