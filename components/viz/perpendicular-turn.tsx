"use client";

import { fractionText, minus } from "@/lib/viz/graphs";
import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
const signed = (n: number) => minus(String(n));
const bracketed = (n: number) => (n < 0 ? `(${signed(n)})` : String(n));

/**
 * A line through the origin, drawn from its step, a run across and a rise
 * up, and the same line given a quarter turn about the origin. The turn
 * sends the step's run up and its rise backwards, so the turned line's
 * gradient is the first one turned upside down with its sign changed, and
 * the two multiply to −1. A small square marks the right angle where they
 * cross. Built for the lesson on straight-line graphs.
 */
export function PerpendicularTurn() {
  const [run, setRun] = useState(2);
  const [rise, setRise] = useState(1);
  // A quarter turn anticlockwise sends a step (p, q) to (−q, p).
  const turnedRun = -rise;
  const turnedRise = run;
  const flat = rise === 0;
  const m = fractionText(rise, run);
  const n = flat ? null : fractionText(turnedRise, turnedRun);
  const length = Math.hypot(run, rise);
  const u = [(0.7 * run) / length, (0.7 * rise) / length];
  const v = [(0.7 * turnedRun) / length, (0.7 * turnedRise) / length];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Slider label="Run" value={run} min={1} max={4} display={signed(run)} onChange={setRun} />
        <Slider label="Rise" value={rise} min={-4} max={4} display={signed(rise)} onChange={setRise} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The line through the origin with gradient ${m}, and the same line turned a quarter turn, ${
            flat ? "which is the vertical line x = 0." : `with gradient ${n}.`
          }`}
        >
          {(p) => (
            <>
              <path d={p.path((x) => (rise * x) / run)} fill="none" className="stroke-link" strokeWidth={2} />
              {flat ? (
                <line
                  x1={p.x(0)}
                  x2={p.x(0)}
                  y1={p.y(VIEW.yMax)}
                  y2={p.y(VIEW.yMin)}
                  className="stroke-ink"
                  strokeWidth={2}
                />
              ) : (
                <path
                  d={p.path((x) => (turnedRise * x) / turnedRun)}
                  fill="none"
                  className="stroke-ink"
                  strokeWidth={2}
                />
              )}
              <path
                d={`M${p.x(0)} ${p.y(0)} L${p.x(run)} ${p.y(0)} L${p.x(run)} ${p.y(rise)}`}
                fill="none"
                className="stroke-ink-secondary"
                strokeDasharray="4 4"
              />
              <path
                d={`M${p.x(0)} ${p.y(0)} L${p.x(0)} ${p.y(turnedRise)} L${p.x(turnedRun)} ${p.y(turnedRise)}`}
                fill="none"
                className="stroke-ink-secondary"
                strokeDasharray="1 3"
              />
              <path
                d={`M${p.x(u[0])} ${p.y(u[1])} L${p.x(u[0] + v[0])} ${p.y(u[1] + v[1])} L${p.x(v[0])} ${p.y(v[1])}`}
                fill="none"
                className="stroke-ink"
              />
              <rect x={p.x(run) - 5} y={p.y(rise) - 5} width={10} height={10} className="fill-ink" />
              <rect
                x={p.x(turnedRun) - 5}
                y={p.y(turnedRise) - 5}
                width={10}
                height={10}
                className="fill-canvas stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Step">{`${run} across, ${signed(rise)} up`}</Reading>
          <Reading label="Gradient">{`${signed(rise)} ÷ ${run} = ${m}`}</Reading>
          <Reading label="Turned step">{`${signed(turnedRun)} across, ${turnedRise} up`}</Reading>
          <Reading label="Turned gradient">
            {flat ? "none: the run is 0, so the line is vertical" : `${turnedRise} ÷ ${bracketed(turnedRun)} = ${n}`}
          </Reading>
          <Reading label="Product">
            {flat
              ? "none: one line has no gradient"
              : `${m} × ${n} = ${fractionText(rise * turnedRise, run * turnedRun)}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The filled square ends the step of the first line, {run} across and {signed(rise)} up. A quarter turn
        anticlockwise about the origin turns that step into {signed(turnedRun)} across and {turnedRise} up, ending at
        the hollow square, and the small square where the lines cross marks the right angle.{" "}
        {flat
          ? "The first line is flat, so the turned one goes straight up: it has no gradient, and the rule about multiplying to −1 does not apply."
          : `The run and the rise swap places and one changes sign, so the turned gradient is ${n}, and ${m} × ${n} is −1 whatever the step.`}
      </p>
    </div>
  );
}
