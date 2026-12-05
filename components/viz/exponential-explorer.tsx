"use client";

import { useState } from "react";
import { num } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider, Toggle } from "./controls";
import { Plane } from "./plane";

const BASES = { "1/3": 1 / 3, "1/2": 1 / 2, "2": 2, "3": 3 } as const;
type Base = keyof typeof BASES;
const VIEW = { xMin: -5, xMax: 5, yMin: -3, yMax: 7 };

/** The base as it is written in a rule: 2, or (1/2) in brackets. */
const baseText = (b: Base) => (b.includes("/") ? `(${b})` : b);

/** What goes in the index in place of x: x, −x, x − 2 or −x + 1. */
function inside(h: number, flip: boolean): string {
  const x = flip ? "−x" : "x";
  if (h === 0) return x;
  return `${x} ${h > 0 ? "−" : "+"} ${num(Math.abs(h))}`;
}

/**
 * The graph of y = bˣ, dashed, and a copy moved across and up, and turned
 * over in the y-axis, drawn over it, with its asymptote. Choose the base:
 * above 1 it grows, between 0 and 1 it decays, and putting −x in place of x
 * turns one into the other. Built for the lesson on exponential growth and
 * decay.
 */
export function ExponentialExplorer() {
  const [name, setName] = useState<Base>("2");
  const [h, setH] = useState(1);
  const [k, setK] = useState(-1);
  const [flip, setFlip] = useState(false);
  const b = BASES[name];
  const original = (x: number) => b ** x;
  const rule = (x: number) => b ** ((flip ? -x : x) - h) + k;
  // The original's point (0, 1) is where the index is 0.
  const px = flip ? -h : h;
  const effective = flip ? 1 / b : b;
  const grows = effective > 1;
  const factor = effective > 1 ? num(effective) : `1/${num(1 / effective)}`;
  const index = inside(h, flip);
  const text = `y = ${baseText(name)}^${index === "x" ? "x" : `(${index})`}${k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${num(Math.abs(k))}`}`;
  const steps = [
    flip ? "reflect in the y-axis" : null,
    h === 0 ? null : `move ${num(Math.abs(h))} ${px > 0 ? "right" : "left"}`,
    k === 0 ? null : `move ${num(Math.abs(k))} ${k > 0 ? "up" : "down"}`,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="b =" options={Object.keys(BASES) as Base[]} value={name} onChange={setName} />
      <div className="grid grid-cols-2 gap-4">
        <Slider label="h" code value={h} min={-3} max={3} display={num(h)} onChange={setH} />
        <Slider label="k" code value={k} min={-3} max={3} display={num(k)} onChange={setK} />
      </div>
      <div>
        <Toggle on={flip} onClick={() => setFlip(!flip)}>
          Put −x in place of x
        </Toggle>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The graph of y = ${baseText(name)}^x, dashed, and its copy ${text}, solid, which ${grows ? "grows" : "decays"} towards the right and never meets its asymptote y = ${num(k)}.`}
        >
          {(p) => (
            <>
              <path
                d={p.path(original)}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <line
                x1={p.x(VIEW.xMin)}
                x2={p.x(VIEW.xMax)}
                y1={p.y(k)}
                y2={p.y(k)}
                className="stroke-ink-faint"
                strokeWidth={1.5}
                strokeDasharray="1 4"
              />
              <path d={p.path(rule)} fill="none" className="stroke-link" strokeWidth={2} />
              <rect x={p.x(px) - 5} y={p.y(1 + k) - 5} width={10} height={10} className="fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Original">{`y = ${baseText(name)}^x, dashed`}</Reading>
          <Reading label="Copy">{text}</Reading>
          <Reading label="Asymptote">{`y = ${num(k)}, dotted`}</Reading>
          <Reading label="The point (0, 1), the square,">{`has moved to (${num(px)}, ${num(1 + k)})`}</Reading>
          <Reading label="Each step right">{`multiplies the height above y = ${num(k)} by ${factor}: ${grows ? "growth" : "decay"}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${steps.length === 0 ? "The copy lies on the dashed graph." : `From the dashed graph to the solid one: ${steps.join(", then ")}.`} The copy ${grows ? "climbs ever faster to the right, and to the left it" : "falls towards its asymptote to the right, and to the left it"} ${grows ? "comes down towards" : "climbs away from"} the line y = ${num(k)}${grows ? " but never reaches it" : ""}.`}
      </p>
    </div>
  );
}
