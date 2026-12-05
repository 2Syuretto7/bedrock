"use client";

import { useState } from "react";
import { num, quadraticText, roots, vertexText } from "@/lib/viz/graphs";
import { Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -8, xMax: 8, yMin: -11, yMax: 8 };

/** x − r as text, with the sign worked out: x + 3 for r = −3. */
const less = (r: number) => (r === 0 ? "x" : `x ${r > 0 ? "−" : "+"} ${num(Math.abs(r))}`);

/**
 * The parabola y = x² + bx + c, shaped by two sliders. Its roots are marked
 * where it meets the x-axis, its vertex at the bottom, and its line of
 * symmetry dashed through the vertex; beside it, the same quadratic
 * factorised, when it factorises over the whole numbers, and with its square
 * completed. Built for the lesson on quadratic graphs.
 */
export function ParabolaExplorer() {
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const h = -b / 2;
  const k = c - (b * b) / 4;
  const found = roots(1, b, c);
  const whole = found.length > 0 && found.every((r) => Number.isInteger(r));
  const factorised =
    found.length === 0
      ? "none: it never meets the x-axis"
      : !whole
        ? "no factors with integers"
        : found.length === 1
          ? `(${less(found[0])})²`
          : `(${less(found[0])})(${less(found[1])})`;
  const rootText =
    found.length === 0
      ? "none"
      : found.length === 1
        ? `x = ${num(found[0])}, the vertex itself`
        : `x = ${num(found[0])} and x = ${num(found[1])}${whole ? "" : ", to two decimal places"}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Slider label="b" code value={b} min={-4} max={4} display={num(b)} onChange={setB} />
        <Slider label="c" code value={c} min={-6} max={6} display={num(c)} onChange={setC} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          every={2}
          label={`The parabola y = ${quadraticText(1, b, c)}, with its vertex at (${num(h)}, ${num(k)}) and ${
            found.length === 0
              ? "no roots."
              : found.length === 1
                ? `one repeated root, ${num(found[0])}.`
                : `roots ${num(found[0])} and ${num(found[1])}.`
          }`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(h)}
                x2={p.x(h)}
                y1={p.y(VIEW.yMax)}
                y2={p.y(VIEW.yMin)}
                className="stroke-ink-secondary"
                strokeDasharray="4 4"
              />
              <path d={p.path((x) => x * x + b * x + c)} fill="none" className="stroke-link" strokeWidth={2} />
              {found.map((r) => (
                <rect key={r} x={p.x(r) - 5} y={p.y(0) - 5} width={10} height={10} className="fill-ink" />
              ))}
              <rect
                x={p.x(h) - 5}
                y={p.y(k) - 5}
                width={10}
                height={10}
                className="fill-canvas stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Quadratic">{`y = ${quadraticText(1, b, c)}`}</Reading>
          <Reading label="Factorised">{factorised}</Reading>
          <Reading label="Roots">{rootText}</Reading>
          <Reading label="Square completed">{`y = ${vertexText(h, k)}`}</Reading>
          <Reading label="Vertex">{`(${num(h)}, ${num(k)}), on the line x = ${num(h)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The hollow square is the vertex, the lowest point, where the squared bracket is 0; the dashed line through it is
        the line of symmetry. The filled squares are the roots, where y = 0.{" "}
        {found.length === 0
          ? `The vertex is above the x-axis, at y = ${num(k)}, so the parabola never reaches it: there are no roots.`
          : found.length === 1
            ? "The vertex sits on the x-axis, so the two roots have met in one."
            : `The roots sit ${whole ? "" : "about "}${num(found[1] - h)} either side of the line of symmetry.`}
      </p>
    </div>
  );
}
