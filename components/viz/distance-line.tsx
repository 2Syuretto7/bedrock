"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const MIN = -12;
const MAX = 12;
const WIDTH = 600;
const PAD = 20;
const at = (n: number) => PAD + ((n - MIN) / (MAX - MIN)) * (WIDTH - 2 * PAD);

const RELATIONS = ["<", "≤", ">", "≥"] as const;
type Relation = (typeof RELATIONS)[number];
const holds = (d: number, r: Relation, b: number) =>
  r === "<" ? d < b : r === "≤" ? d <= b : r === ">" ? d > b : d >= b;

const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));
/** x − a as text, with the sign worked out: x + 3 for a = −3. */
const less = (a: number) => (a === 0 ? "x" : a > 0 ? `x − ${a}` : `x + ${-a}`);

/** The set |x − a| r b, as interval notation and as inequalities without the bars. */
function solution(a: number, r: Relation, b: number): { interval: string; plain: string } {
  const [lo, hi] = [minus(a - b), minus(a + b)];
  if (r === "<" || r === "≤") {
    if (b === 0 && r === "<") return { interval: "∅, the empty set", plain: "no x: a distance is never below 0" };
    if (b === 0) return { interval: `{${minus(a)}}`, plain: `x = ${minus(a)} alone` };
    const [l, rb] = r === "<" ? ["(", ")"] : ["[", "]"];
    return { interval: `${l}${lo}, ${hi}${rb}`, plain: `${lo} ${r} x ${r} ${hi}` };
  }
  if (b === 0 && r === "≥") return { interval: "(−∞, ∞), every number", plain: "every x: a distance is never below 0" };
  const [l, rb] = r === ">" ? [")", "("] : ["]", "["];
  const flip = r === ">" ? "<" : "≤";
  return {
    interval: `(−∞, ${lo}${l} ∪ ${rb}${hi}, ∞)`,
    plain: `x ${flip} ${lo} or x ${r} ${hi}`,
  };
}

/**
 * |x − a| as the distance from x to a on the number line. Choose the centre
 * a, the distance b and the comparison, and the numbers within (or beyond)
 * b of a are drawn, with each end filled when it is in the set and hollow
 * when it is not, then written in interval notation and as inequalities
 * without the bars. A point x shows its own distance from a. Built for the
 * lesson on inequalities.
 */
export function DistanceLine() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [r, setR] = useState<Relation>("<");
  const [x, setX] = useState(4);
  const d = Math.abs(x - a);
  const inside = r === "<" || r === "≤";
  const closed = r === "≤" || r === "≥";
  const { interval, plain } = solution(a, r, b);
  const ticks = Array.from({ length: MAX - MIN + 1 }, (_, k) => MIN + k);
  const [lo, hi] = [a - b, a + b];
  const band = "stroke-link";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider code label="a" value={a} min={-5} max={5} onChange={setA} display={minus(a)} />
        <Slider code label="b" value={b} min={0} max={6} onChange={setB} />
        <Slider code label="x" value={x} min={MIN} max={MAX} onChange={setX} display={minus(x)} />
      </div>
      <Choice label="Compare" options={RELATIONS} value={r} onChange={setR} render={(o) => `|${less(a)}| ${o} ${b}`} />
      <svg
        viewBox={`0 0 ${WIDTH} 72`}
        role="img"
        aria-label={`The numbers x with |${less(a)}| ${r} ${b}: ${plain}. The point x = ${minus(x)} is ${d} from ${minus(a)}.`}
        className="w-full text-ink-faint"
      >
        <line x1={PAD} x2={WIDTH - PAD} y1={40} y2={40} stroke="currentColor" />
        {ticks.map((n) => (
          <g key={n}>
            <line x1={at(n)} x2={at(n)} y1={n % 4 === 0 ? 34 : 37} y2={n % 4 === 0 ? 46 : 43} stroke="currentColor" />
            {n % 4 === 0 ? (
              <text x={at(n)} y={64} textAnchor="middle" className="fill-current font-mono text-mono-label">
                {minus(n)}
              </text>
            ) : null}
          </g>
        ))}
        {inside ? (
          b > 0 ? (
            <line x1={at(lo)} x2={at(hi)} y1={40} y2={40} className={band} strokeWidth={4} />
          ) : null
        ) : (
          <>
            <line x1={PAD} x2={at(Math.max(lo, MIN))} y1={40} y2={40} className={band} strokeWidth={4} />
            <line x1={at(Math.min(hi, MAX))} x2={WIDTH - PAD} y1={40} y2={40} className={band} strokeWidth={4} />
          </>
        )}
        {(b > 0 || r === "≤" || r === ">") &&
          [...new Set([lo, hi])].map((end) => (
            <circle
              key={end}
              cx={at(end)}
              cy={40}
              r={5}
              strokeWidth={2}
              className={closed ? "fill-current stroke-current text-link" : "fill-canvas stroke-current text-link"}
            />
          ))}
        <line x1={at(a)} x2={at(x)} y1={18} y2={18} className="stroke-ink-secondary" strokeDasharray="3 3" />
        <rect x={at(a) - 3} y={15} width={6} height={6} className="fill-ink" />
        <text x={at(a)} y={11} textAnchor="middle" className="fill-ink font-mono text-mono-label">
          a
        </text>
        <rect x={at(x) - 3} y={15} width={6} height={6} className="fill-canvas stroke-ink" />
        <text x={at(x)} y={a === x ? 2 : 11} textAnchor="middle" className="fill-ink font-mono text-mono-label">
          x
        </text>
      </svg>
      <Readout className="flex flex-col gap-1">
        <Reading label="Without bars">{plain}</Reading>
        <Reading label="Interval">{interval}</Reading>
        <Reading
          code
          label="This x"
        >{`|${minus(x)} − ${a < 0 ? `(${minus(a)})` : a}| = ${d}, so x is ${holds(d, r, b) ? "in" : "not in"} the set`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`|${less(a)}| is the distance from x to ${minus(a)}. `}
        {inside
          ? `The numbers ${r === "<" ? "less than" : "at most"} ${b} from ${minus(a)} lie between ${minus(lo)} and ${minus(hi)}.`
          : `The numbers ${r === ">" ? "more than" : "at least"} ${b} from ${minus(a)} lie outside ${minus(lo)} to ${minus(hi)}, on both sides.`}{" "}
        {closed
          ? "A filled circle marks an end that is in the set, since a distance of exactly b is allowed."
          : "A hollow circle marks an end left out, since a distance of exactly b is not allowed."}
      </p>
    </div>
  );
}
