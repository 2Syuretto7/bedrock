"use client";

import { useState } from "react";
import { num, type Rule } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

type Fn = { rule: Rule; working: (x: number) => string; domain: string; range: string };

const show = (x: number) => (x < 0 ? `(${num(x)})` : num(x));

const FUNCTIONS: Record<string, Fn> = {
  "2x − 1": {
    rule: (x) => 2 * x - 1,
    working: (x) => `2 × ${show(x)} − 1`,
    domain: "every number",
    range: "every number: any output y comes from the input (y + 1) ÷ 2",
  },
  "x² − 2": {
    rule: (x) => x * x - 2,
    working: (x) => `${show(x)}² − 2`,
    domain: "every number",
    range: "every number from −2 up: a square is never negative, so x² − 2 is never below −2",
  },
  "|x|": {
    rule: (x) => Math.abs(x),
    working: (x) => `|${num(x)}|`,
    domain: "every number",
    range: "every number from 0 up: a distance is never negative",
  },
  "6 ÷ x": {
    rule: (x) => (x === 0 ? null : 6 / x),
    working: (x) => `6 ÷ ${show(x)}`,
    domain: "every number except 0, since 6 ÷ 0 has no value",
    range: "every number except 0: 6 ÷ x is never 0",
  },
};
type Name = keyof typeof FUNCTIONS;
const NAMES = Object.keys(FUNCTIONS) as Name[];
const VIEW = { xMin: -5, xMax: 5, yMin: -5, yMax: 7 };

/**
 * A function's graph, with one input picked out: the point above it is
 * (x, f(x)), worked out beside it, and a vertical line through it meets the
 * graph once at most, since a function gives one output for each input.
 * Built for the lesson on functions and their graphs.
 */
export function FunctionPlot() {
  const [x, setX] = useState(2);
  const [name, setName] = useState<Name>("x² − 2");
  const fn = FUNCTIONS[name];
  const y = fn.rule(x);
  const shown = y !== null && y >= VIEW.yMin && y <= VIEW.yMax;

  return (
    <div className="flex flex-col gap-4">
      <Slider code label="x" value={x} min={-4} max={4} step={0.5} display={num(x)} onChange={setX} />
      <Choice code label="f(x) =" options={NAMES} value={name} onChange={setName} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The graph of f(x) = ${name}, with x from −5 to 5. ${
            y === null
              ? `There is no point above x = ${num(x)}.`
              : shown
                ? `The point (${num(x)}, ${num(y)}) is marked.`
                : `The point (${num(x)}, ${num(y)}) is off the picture.`
          }`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(x)}
                x2={p.x(x)}
                y1={p.y(VIEW.yMax)}
                y2={p.y(VIEW.yMin)}
                className="stroke-ink-secondary"
                strokeDasharray="4 4"
              />
              <path d={p.path(fn.rule)} fill="none" className="stroke-link" strokeWidth={2} />
              {shown ? <rect x={p.x(x) - 5} y={p.y(y) - 5} width={10} height={10} className="fill-ink" /> : null}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Input">{`x = ${num(x)}`}</Reading>
          <Reading label="Output">
            {y === null ? "none: 0 is not in the domain" : `f(${num(x)}) = ${fn.working(x)} = ${num(y)}`}
          </Reading>
          <Reading label="Point">
            {y === null ? "none" : `(${num(x)}, ${num(y)})${shown ? "" : ", off the picture"}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The dashed line stands at x = {num(x)}. It meets the graph {y === null ? "nowhere" : "exactly once"}: a function
        gives at most one output for each input. Domain: {fn.domain}. Range: {fn.range}.
      </p>
    </div>
  );
}
