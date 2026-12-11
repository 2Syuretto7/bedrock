"use client";

import { useState } from "react";
import { decadeText, niceCeiling, num, place, powerLawText, type Scale, straightness, unplace } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider } from "./controls";

const CURVES = ["Power law", "Exponential"] as const;
type Curve = (typeof CURVES)[number];
const AXES = ["Ordinary", "Log y", "Log both"] as const;
type Axes = (typeof AXES)[number];

/** The stretch of x drawn: a hundredfold, so that a log axis across has two decades. */
const FROM = 0.1;
const TO = 10;
const W = 300;
const H = 240;
const LEFT = 52;
const RIGHT = 14;
const TOP = 12;
const BOTTOM = 28;
const STEPS = 240;

/** Where each axis sits, in its own measure: x and y, or their logarithms. */
function scales(axes: Axes): { across: Scale; up: Scale } {
  return { across: axes === "Log both" ? "log" : "linear", up: axes === "Ordinary" ? "linear" : "log" };
}

/** The marks along an axis: whole decades on a log axis, with fainter ones at 2 to 9 times each. */
function marks(scale: Scale, lo: number, hi: number) {
  if (scale === "log") {
    const major = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const minor = major.slice(0, -1).flatMap((n) => [2, 3, 4, 5, 6, 7, 8, 9].map((m) => n + Math.log10(m)));
    return { major: major.map((p) => ({ p, text: decadeText(p) })), minor };
  }
  const step = (hi - lo) / (scale === "linear" && hi === TO ? 5 : 2);
  const major = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  return { major: major.map((p) => ({ p, text: Number(p.toPrecision(6)).toLocaleString("en-IN") })), minor: [] };
}

/**
 * One curve, y = xᵏ or y = bˣ, drawn on ordinary axes, with a log scale up
 * the side, or with log scales on both. A log scale gives equal room to each
 * tenfold step, so its marks bunch up towards each power of ten; a power law
 * comes out straight on log axes both ways, with its power as the gradient,
 * and an exponential on a log scale up the side, with log b as the gradient.
 * Built for the lesson on logarithms.
 */
export function LogAxes() {
  const [curve, setCurve] = useState<Curve>("Power law");
  const [k, setK] = useState(2);
  const [b, setB] = useState(2);
  const [axes, setAxes] = useState<Axes>("Ordinary");
  const { across, up } = scales(axes);
  const f = curve === "Power law" ? (x: number) => x ** k : (x: number) => b ** x;
  const rule = curve === "Power law" ? powerLawText(k) : `y = ${num(b)}^x`;

  const xs = Array.from({ length: STEPS + 1 }, (_, i) => {
    const a = place(across, FROM);
    return unplace(across, a + ((place(across, TO) - a) * i) / STEPS);
  });
  const ys = xs.map((x) => place(up, f(x)));
  const low = Math.min(...ys);
  const high = Math.max(...ys);
  const [y0, y1] =
    up === "log"
      ? Math.floor(low) === Math.ceil(high)
        ? [Math.floor(low) - 1, Math.ceil(high) + 1]
        : [Math.floor(low + 1e-9), Math.ceil(high - 1e-9)]
      : [0, niceCeiling(high * 1.05)];
  const [x0, x1] = across === "log" ? [place("log", FROM), place("log", TO)] : [0, TO];
  const px = (p: number) => LEFT + ((p - x0) / (x1 - x0)) * W;
  const py = (q: number) => TOP + ((y1 - q) / (y1 - y0)) * H;
  const path = xs
    .map((x, i) => `${i === 0 ? "M" : "L"}${px(place(across, x)).toFixed(2)} ${py(ys[i]).toFixed(2)}`)
    .join(" ");
  const acrossMarks = marks(across, x0, x1);
  const upMarks = marks(up, y0, y1);

  const line = straightness(f, across, up, FROM, TO);
  const gradient = num(line.gradient);
  const where = {
    Ordinary: "On ordinary axes",
    "Log y": "With a log scale up the side",
    "Log both": "On log axes both ways",
  }[axes];
  const why =
    curve === "Power law"
      ? across === "log" && up === "log"
        ? `, because log y = ${num(k)} log x: the power is the gradient`
        : ""
      : across === "linear" && up === "log"
        ? `, because log y = x log ${num(b)}, and log₁₀ ${num(b)} is ${gradient}`
        : "";
  const hint = line.straight
    ? ""
    : curve === "Power law"
      ? " Put log scales on both axes to straighten a power law."
      : " Put a log scale up the side alone to straighten an exponential.";
  const sentence = `${where}, ${rule} ${line.straight ? `is a straight line of gradient ${gradient}${why}.` : "bends: its gradient changes along it."}${hint}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Choice label="Curve" options={CURVES} value={curve} onChange={setCurve} />
        {curve === "Power law" ? (
          <Slider code label="Power k" value={k} min={-2} max={3} step={0.5} display={num(k)} onChange={setK} />
        ) : (
          <Slider code label="Base b" value={b} min={1.5} max={3} step={0.5} display={num(b)} onChange={setB} />
        )}
        <Choice label="Axes" options={AXES} value={axes} onChange={setAxes} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${W + LEFT + RIGHT} ${H + TOP + BOTTOM}`}
          role="img"
          aria-label={`The graph of ${rule} for x from 0.1 to 10, with ${across === "log" ? "a log scale" : "an ordinary scale"} across and ${up === "log" ? "a log scale" : "an ordinary scale"} up. ${sentence}`}
          className="w-full max-w-[360px] text-ink-faint"
        >
          {acrossMarks.minor.map((p) => (
            <line
              key={`ax${p}`}
              x1={px(p)}
              x2={px(p)}
              y1={TOP}
              y2={TOP + H}
              stroke="currentColor"
              strokeOpacity={0.15}
            />
          ))}
          {upMarks.minor.map((q) => (
            <line
              key={`uy${q}`}
              x1={LEFT}
              x2={LEFT + W}
              y1={py(q)}
              y2={py(q)}
              stroke="currentColor"
              strokeOpacity={0.15}
            />
          ))}
          {acrossMarks.major.map(({ p, text }) => (
            <g key={`mx${p}`}>
              <line x1={px(p)} x2={px(p)} y1={TOP} y2={TOP + H} stroke="currentColor" strokeOpacity={0.4} />
              <text x={px(p)} y={TOP + H + 18} textAnchor="middle" className="fill-current font-mono text-mono-label">
                {text}
              </text>
            </g>
          ))}
          {upMarks.major.map(({ p, text }) => (
            <g key={`my${p}`}>
              <line x1={LEFT} x2={LEFT + W} y1={py(p)} y2={py(p)} stroke="currentColor" strokeOpacity={0.4} />
              <text x={LEFT - 6} y={py(p) + 4} textAnchor="end" className="fill-current font-mono text-mono-label">
                {text}
              </text>
            </g>
          ))}
          <path d={path} fill="none" className="stroke-link" strokeWidth={2} />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Curve">{rule}</Reading>
          <Reading label="Across">{across === "log" ? "x, log scale" : "x, ordinary"}</Reading>
          <Reading label="Up">{up === "log" ? "y, log scale" : "y, ordinary"}</Reading>
          <Reading label="Shape">{line.straight ? `straight, gradient ${gradient}` : "bends"}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {sentence}
      </p>
    </div>
  );
}
