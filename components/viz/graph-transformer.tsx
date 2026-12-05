"use client";

import { useState } from "react";
import { minus, num } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider, Toggle } from "./controls";
import { Plane } from "./plane";

const BASES = {
  "x²": { rule: (x: number) => x * x, inside: (x: string) => (x === "x" ? "x²" : `(${x})²`), point: "vertex" },
  "|x|": { rule: (x: number) => Math.abs(x), inside: (x: string) => `|${x}|`, point: "corner" },
} as const;
type Base = keyof typeof BASES;
const STRETCHES = ["−2", "−1", "−0.5", "0.5", "1", "2"] as const;
type Stretch = (typeof STRETCHES)[number];
const VIEW = { xMin: -7, xMax: 7, yMin: -7, yMax: 7 };

/** What goes in place of x, as text: x, −x, x − 2 or −x + 1. */
function shifted(h: number, flip: boolean): string {
  const x = flip ? "−x" : "x";
  if (h === 0) return x;
  return `${x} ${h > 0 ? "−" : "+"} ${num(Math.abs(h))}`;
}

/**
 * A graph and its transformed copy, y = a·f(±x − h) + k, drawn over the
 * original. Sliders move it across and up, a choice stretches it and turns
 * it over, and a toggle reflects it in the y-axis; beside it, the new rule
 * and where the original's vertex or corner has gone. Built for the lesson
 * on transforming graphs.
 */
export function GraphTransformer() {
  const [h, setH] = useState(2);
  const [k, setK] = useState(-1);
  const [stretch, setStretch] = useState<Stretch>("1");
  const [flip, setFlip] = useState(false);
  const [name, setName] = useState<Base>("x²");
  const base = BASES[name];
  const a = Number(stretch.replace("−", "-"));
  const inner = (x: number) => (flip ? -x : x) - h;
  const rule = (x: number) => a * base.rule(inner(x)) + k;
  // The original's vertex or corner, (0, 0), is where the inside is 0.
  const px = flip ? -h : h;
  const lead = a === 1 ? "" : a === -1 ? "−" : `${minus(String(a))}`;
  const body = base.inside(shifted(h, flip));
  const text = `y = ${lead}${body}${k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${num(Math.abs(k))}`}`;
  const steps = [
    flip ? "reflect in the y-axis" : null,
    h === 0 ? null : `move ${num(Math.abs(h))} ${(flip ? -h : h) > 0 ? "right" : "left"}`,
    a < 0 ? "reflect in the x-axis" : null,
    Math.abs(a) === 1
      ? null
      : `${Math.abs(a) < 1 ? "squash" : "stretch"} vertically by a factor of ${num(Math.abs(a))}`,
    k === 0 ? null : `move ${num(Math.abs(k))} ${k > 0 ? "up" : "down"}`,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Slider label="h" code value={h} min={-4} max={4} display={num(h)} onChange={setH} />
        <Slider label="k" code value={k} min={-4} max={4} display={num(k)} onChange={setK} />
      </div>
      <Choice code label="f(x) =" options={Object.keys(BASES) as Base[]} value={name} onChange={setName} />
      <Choice code label="a =" options={STRETCHES} value={stretch} onChange={setStretch} />
      <div>
        <Toggle on={flip} onClick={() => setFlip(!flip)}>
          Put −x in place of x
        </Toggle>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          every={2}
          label={`The graph of y = ${name}, dashed, and its transformed copy, ${text}, with the ${base.point} at (${num(px)}, ${num(k)}).`}
        >
          {(p) => (
            <>
              <path
                d={p.path(base.rule)}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <path d={p.path(rule)} fill="none" className="stroke-link" strokeWidth={2} />
              <rect x={p.x(px) - 5} y={p.y(k) - 5} width={10} height={10} className="fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Original">{`y = ${name}, dashed`}</Reading>
          <Reading label="Transformed">{text}</Reading>
          <Reading label={`The ${base.point}`}>{`(0, 0) has moved to (${num(px)}, ${num(k)})`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {steps.length === 0
          ? "Nothing has changed yet: the solid graph lies on the dashed one."
          : `From the dashed graph to the solid one: ${steps.join(", then ")}.`}
      </p>
    </div>
  );
}
