"use client";

import { useState } from "react";
import { minus, num, quadraticText, roots } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -8, xMax: 8, yMin: -11, yMax: 8 };
const bracketed = (n: number) => (n < 0 ? `(${minus(String(n))})` : String(n));

/**
 * The parabola y = ax² + bx + c, set by a choice of a and two sliders, with
 * its discriminant b² − 4ac worked out beside it and the roots the quadratic
 * formula gives, marked where the curve meets the x-axis. As the
 * discriminant passes through 0, two roots meet in one and then vanish.
 * Built for the lesson on quadratic equations.
 */
export function DiscriminantExplorer() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const d = b * b - 4 * a * c;
  const found = roots(a, b, c);
  const count = found.length === 2 ? "two roots" : found.length === 1 ? "one root" : "no roots";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="a" code options={[-2, -1, 1, 2]} value={a} onChange={setA} render={(v) => minus(String(v))} />
      <div className="grid grid-cols-2 gap-4">
        <Slider label="b" code value={b} min={-6} max={6} display={minus(String(b))} onChange={setB} />
        <Slider label="c" code value={c} min={-6} max={6} display={minus(String(c))} onChange={setC} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          every={2}
          label={`The parabola y = ${quadraticText(a, b, c)}, whose discriminant is ${minus(String(d))}, so it has ${count}${
            found.length ? `: ${found.map(num).join(" and ")}.` : "."
          }`}
        >
          {(p) => (
            <>
              <path d={p.path((x) => a * x * x + b * x + c)} fill="none" className="stroke-link" strokeWidth={2} />
              {found.map((r) => (
                <rect key={r} x={p.x(r) - 5} y={p.y(0) - 5} width={10} height={10} className="fill-ink" />
              ))}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Quadratic">{`y = ${quadraticText(a, b, c)}`}</Reading>
          <Reading label="Discriminant">
            {`${bracketed(b)}² − 4 × ${bracketed(a)} × ${bracketed(c)} = ${minus(String(d))}`}
          </Reading>
          <Reading label="Roots">
            {found.length === 2
              ? `two: (${minus(String(-b))} ± √${d}) ÷ ${minus(String(2 * a))} = ${num(found[0])} and ${num(found[1])}${
                  found.every((r) => Number.isInteger(r)) ? "" : ", to two decimal places"
                }`
              : found.length === 1
                ? `one: ${minus(String(-b))} ÷ ${bracketed(2 * a)} = ${num(found[0])}`
                : "none: no number squares to a negative"}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The filled squares are the roots, where the curve meets the x-axis.{" "}
        {d > 0
          ? `The discriminant is ${d}, above 0, so it has a square root, and the formula's plus and minus give two different roots.`
          : d === 0
            ? "The discriminant is 0, so the plus and the minus add and take away nothing: the two roots have met in one, and the curve just touches the x-axis there."
            : `The discriminant is ${minus(String(d))}, below 0. No number squares to it, so the formula gives no roots, and the curve stays ${
                a > 0 ? "above" : "below"
              } the x-axis all the way along.`}{" "}
        {a < 0 ? "With a below 0 the parabola opens downwards." : ""}
      </p>
    </div>
  );
}
