"use client";

import { useState } from "react";
import { bitsOf, circleStep, signed } from "@/lib/viz/bits";
import { Choice, Readout, Reading, Slider } from "./controls";

const N = 4;
const COUNT = 2 ** N;
const SIZE = 300;
const C = SIZE / 2;
const R = 96;
const OPS = ["a + b", "a − b"] as const;

const minus = (x: number) => String(x).replace("-", "−");
/** Where pattern p sits: 0 at the top, going round clockwise. */
const angle = (p: number) => ((p / COUNT) * 360 - 90) * (Math.PI / 180);
const at = (p: number, r: number): [number, number] => [C + r * Math.cos(angle(p)), C + r * Math.sin(angle(p))];
/** The angle halfway between two neighbouring patterns, where a cut is drawn. */
const between = (p: number, r: number): [number, number] => at(p + 0.5, r);

/**
 * The 16 patterns of four bits bent into a circle, each with its unsigned
 * reading outside and its signed one inside. Adding b steps b places round
 * clockwise from a, subtracting steps back, and the answer is where the step
 * lands. Two cuts mark where each reading wraps: between 15 and 0 for
 * unsigned, between 7 and −8 for signed. Built for the lesson on
 * fixed-width integers and overflow.
 */
export function WrapCircle() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(5);
  const [op, setOp] = useState<(typeof OPS)[number]>("a + b");
  const sign = op === "a + b" ? "+" : "−";
  const out = circleStep(sign, a, b, N);

  // The arc of b steps, clockwise for + and anticlockwise for −.
  const [x0, y0] = at(a, R);
  const [x1, y1] = at(out.bits, R);
  const arc =
    b === 0
      ? ""
      : `M ${x0} ${y0} A ${R} ${R} 0 ${b > COUNT / 2 ? 1 : 0} ${sign === "+" ? 1 : 0} ${x1} ${y1}`;
  const cut = (p: number) => {
    const [ax, ay] = between(p, R - 12);
    const [bx, by] = between(p, R + 12);
    return { ax, ay, bx, by };
  };
  const unsignedCut = cut(COUNT - 1);
  const signedCut = cut(COUNT / 2 - 1);

  const said = (reading: "unsigned" | "signed") => {
    const isSigned = reading === "signed";
    const left = isSigned ? signed(a, N) : a;
    const right = isSigned ? signed(b, N) : b;
    const truth = isSigned ? out.signedTrue : out.unsignedTrue;
    const shown = isSigned ? signed(out.bits, N) : out.bits;
    const over = isSigned ? out.signedOverflow : out.unsignedOverflow;
    const sum = `${minus(left)} ${sign} ${minus(right)} is ${minus(truth)}`;
    return over
      ? `Read as ${reading}, ${sum}, outside ${isSigned ? "−8 to 7" : "0 to 15"}: the step crosses the ${reading} cut and lands on ${minus(shown)}, 16 ${shown > truth ? "more" : "less"} than the true answer. An overflow.`
      : `Read as ${reading}, ${sum}, which fits.`;
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="Operation" options={OPS} value={op} onChange={setOp} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          code
          label="a"
          value={a}
          min={0}
          max={COUNT - 1}
          onChange={setA}
          display={`${bitsOf(a, N)}, ${a} or ${minus(signed(a, N))}`}
        />
        <Slider
          code
          label="b"
          value={b}
          min={0}
          max={COUNT - 1}
          onChange={setB}
          display={`${bitsOf(b, N)}, ${b} or ${minus(signed(b, N))}`}
        />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`The 16 patterns of four bits in a circle. ${op} starts at ${bitsOf(a, N)} and steps ${b} places ${sign === "+" ? "clockwise" : "anticlockwise"} to land on ${bitsOf(out.bits, N)}.`}
          className="w-full max-w-[300px]"
        >
          <circle cx={C} cy={C} r={R} className="fill-none stroke-hairline" strokeWidth={1} />
          {arc ? <path d={arc} className="fill-none stroke-link" strokeWidth={3} /> : null}
          <line
            x1={unsignedCut.ax}
            y1={unsignedCut.ay}
            x2={unsignedCut.bx}
            y2={unsignedCut.by}
            className="stroke-ink"
            strokeWidth={2}
          />
          <line
            x1={signedCut.ax}
            y1={signedCut.ay}
            x2={signedCut.bx}
            y2={signedCut.by}
            className="stroke-ink"
            strokeWidth={2}
            strokeDasharray="3 2"
          />
          {Array.from({ length: COUNT }, (_, p) => {
            const [x, y] = at(p, R);
            const [ox, oy] = at(p, R + 26);
            const [ix, iy] = at(p, R - 24);
            const isA = p === a;
            const isOut = p === out.bits;
            return (
              <g key={p}>
                {isOut ? (
                  <rect x={x - 6} y={y - 6} width={12} height={12} className="fill-ink" />
                ) : (
                  <rect x={x - 3} y={y - 3} width={6} height={6} className="fill-ink-faint" />
                )}
                {isA ? (
                  <rect x={x - 9} y={y - 9} width={18} height={18} className="fill-none stroke-link" strokeWidth={2} />
                ) : null}
                <text
                  x={ox}
                  y={oy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={`font-mono text-mono-label ${isOut || isA ? "fill-ink" : "fill-ink-secondary"}`}
                >
                  {p}
                </text>
                <text
                  x={ix}
                  y={iy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={`font-mono text-mono-label ${isOut || isA ? "fill-ink" : "fill-ink-faint"}`}
                >
                  {minus(signed(p, N))}
                </text>
              </g>
            );
          })}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="a" code>
            {bitsOf(a, N)}
          </Reading>
          <Reading label="b" code>
            {bitsOf(b, N)}
          </Reading>
          <Reading label={op} code>
            {bitsOf(out.bits, N)}
          </Reading>
          <Reading label="Unsigned">{out.bits}</Reading>
          <Reading label="Signed">{minus(signed(out.bits, N))}</Reading>
        </Readout>
      </div>
      <p className="text-small text-ink-secondary">
        Outside the circle each pattern is read as unsigned, inside as signed. The outlined square is a, the arc is the
        step, and the filled square is where it lands. The solid cut lies between 15 and 0, the dashed cut between 7
        and −8.
      </p>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {said("unsigned")} {said("signed")}
      </p>
    </div>
  );
}
