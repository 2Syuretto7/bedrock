"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 320;
const HEIGHT = 200;
const PAD = 24;
const X_MAX = 2 * Math.PI;
const Y_MAX = 5;

const FUNCTIONS = ["sin", "cos", "tan"] as const;
type Fn = (typeof FUNCTIONS)[number];
const RULES: Record<Fn, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const SPEEDS = ["½", "1", "2", "3"] as const;
type Speed = (typeof SPEEDS)[number];
const SPEED: Record<Speed, number> = { "½": 0.5, "1": 1, "2": 2, "3": 3 };

/** A number to two decimal places, with any trailing zeros dropped and a true minus sign. */
const two = (x: number) => {
  const near = Math.round(x * 100) / 100;
  return String(Object.is(near, -0) ? 0 : near).replace("-", "−");
};

/** k twelfths of π as text: 0, π/12, π/6, π/4, 2π. */
function twelfths(k: number) {
  if (k === 0) return "0";
  const sign = k < 0 ? "−" : "";
  const n = Math.abs(k);
  const g = [12, 6, 4, 3, 2, 1].find((d) => n % d === 0 && 12 % d === 0)!;
  const [top, bottom] = [n / g, 12 / g];
  return `${sign}${top === 1 ? "" : top}π${bottom === 1 ? "" : `/${bottom}`}`;
}

/**
 * The graph of y = a·f(b(x − c)) + d, for f sine, cosine or tangent, drawn
 * from 0 to 2π over the plain wave, dashed. Sliders set the amplitude, the
 * phase shift and the middle line, and a choice how many times faster it
 * repeats; the readout gives the period and, for sine and cosine, the
 * highest and lowest values. Built for the lesson on radians, the unit
 * circle and the graphs.
 */
export function TrigGraphs() {
  const [fn, setFn] = useState<Fn>("sin");
  const [a, setA] = useState(2);
  const [speed, setSpeed] = useState<Speed>("1");
  const [shift, setShift] = useState(0);
  const [d, setD] = useState(0);
  const b = SPEED[speed];
  const c = (shift * Math.PI) / 12;
  const x = (v: number) => PAD + (v / X_MAX) * (WIDTH - 2 * PAD);
  const y = (v: number) => HEIGHT / 2 - (v / Y_MAX) * (HEIGHT / 2 - 12);
  const curve = (f: (v: number) => number) => {
    // Break the path wherever it leaves the view, so tangent's branches are not joined across a gap.
    let path = "";
    let pen = false;
    const steps = 480;
    for (let i = 0; i <= steps; i++) {
      const v = (i / steps) * X_MAX;
      const w = f(v);
      if (!Number.isFinite(w) || Math.abs(w) > Y_MAX + 1) {
        pen = false;
        continue;
      }
      path += `${pen ? "L" : "M"} ${x(v).toFixed(1)} ${y(w).toFixed(1)} `;
      pen = true;
    }
    return path;
  };
  const rule = (v: number) => a * RULES[fn](b * (v - c)) + d;
  const period = fn === "tan" ? Math.PI / b : (2 * Math.PI) / b;
  const periodText = fn === "tan" ? twelfths(12 / b) : twelfths(24 / b);
  const inside = `${b === 1 ? "" : speed}${shift === 0 ? "x" : `(x ${shift > 0 ? "−" : "+"} ${twelfths(Math.abs(shift))})`}`;
  const text = `y = ${a === 1 ? "" : `${two(a)} `}${fn} ${b === 1 && shift === 0 ? "x" : inside}${d === 0 ? "" : ` ${d > 0 ? "+" : "−"} ${Math.abs(d)}`}`;
  const ticks = [0, 1, 2, 3, 4];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={FUNCTIONS} value={fn} onChange={setFn} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Amplitude a" value={a * 2} min={1} max={6} onChange={(v) => setA(v / 2)} display={two(a)} />
        <Slider label="Shift right c" value={shift} min={-6} max={6} onChange={setShift} display={twelfths(shift)} />
        <Slider label="Middle line d" value={d} min={-2} max={2} onChange={setD} display={two(d)} />
        <Choice label="Faster by b" options={SPEEDS} value={speed} onChange={setSpeed} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The graph of ${text} from 0 to 2π, drawn over the graph of y = ${fn} x, dashed.`}
          className="w-full max-w-[320px]"
        >
          {ticks.map((k) => (
            <g key={k}>
              <line
                x1={x((k * Math.PI) / 2)}
                x2={x((k * Math.PI) / 2)}
                y1={8}
                y2={HEIGHT - 8}
                className="stroke-ink-faint"
                strokeOpacity={0.35}
              />
              {k > 0 ? (
                <text
                  x={x((k * Math.PI) / 2)}
                  y={HEIGHT / 2 + 14}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  {["0", "π/2", "π", "3π/2", "2π"][k]}
                </text>
              ) : null}
            </g>
          ))}
          <line x1={PAD} x2={WIDTH - PAD} y1={y(0)} y2={y(0)} className="stroke-ink-secondary" />
          <line x1={x(0)} x2={x(0)} y1={8} y2={HEIGHT - 8} className="stroke-ink-secondary" />
          {[-4, -2, 2, 4].map((v) => (
            <text
              key={v}
              x={x(0) - 4}
              y={y(v) + 4}
              textAnchor="end"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {String(v).replace("-", "−")}
            </text>
          ))}
          {d !== 0 ? (
            <line x1={PAD} x2={WIDTH - PAD} y1={y(d)} y2={y(d)} className="stroke-ink-faint" strokeDasharray="2 3" />
          ) : null}
          <path
            d={curve(RULES[fn])}
            fill="none"
            className="stroke-ink-secondary"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
          <path d={curve(rule)} fill="none" className="stroke-link" strokeWidth={2} />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Rule">{text}</Reading>
          <Reading label="Period">{`${periodText} ≈ ${two(period)}`}</Reading>
          {fn === "tan" ? (
            <Reading label="Values">every number: tan has no highest or lowest</Reading>
          ) : (
            <>
              <Reading label="Highest">{two(d + a)}</Reading>
              <Reading label="Lowest">{two(d - a)}</Reading>
            </>
          )}
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The dashed curve is y = ${fn} x and the solid one ${text}. ${
          fn === "tan"
            ? `It repeats every ${periodText}, and has no value where the inside is π/2 more than a multiple of π.`
            : `It swings ${two(a)} above and below its middle line y = ${two(d)}, from ${two(d - a)} up to ${two(d + a)}, and repeats every ${periodText}.`
        }${shift === 0 ? "" : ` It is moved ${twelfths(Math.abs(shift))} to the ${shift > 0 ? "right" : "left"}.`}`}
      </p>
    </div>
  );
}
