"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider, Steps } from "./controls";

type Equation = {
  /** Each line of the working, with the move that led to it. */
  steps: Array<{ move: string; equation: string }>;
  left: (x: number) => number;
  right: (x: number) => number;
};

const EQUATIONS: Record<string, Equation> = {
  "3x + 5 = 2x + 9": {
    steps: [
      { move: "The equation", equation: "3x + 5 = 2x + 9" },
      { move: "Take 2x from both sides", equation: "x + 5 = 9" },
      { move: "Take 5 from both sides", equation: "x = 4" },
    ],
    left: (x) => 3 * x + 5,
    right: (x) => 2 * x + 9,
  },
  "4(x − 2) = 2x + 6": {
    steps: [
      { move: "The equation", equation: "4(x − 2) = 2x + 6" },
      { move: "Expand the bracket", equation: "4x − 8 = 2x + 6" },
      { move: "Take 2x from both sides", equation: "2x − 8 = 6" },
      { move: "Add 8 to both sides", equation: "2x = 14" },
      { move: "Divide both sides by 2", equation: "x = 7" },
    ],
    left: (x) => 4 * (x - 2),
    right: (x) => 2 * x + 6,
  },
  "5 − 2x = 3x − 10": {
    steps: [
      { move: "The equation", equation: "5 − 2x = 3x − 10" },
      { move: "Add 2x to both sides", equation: "5 = 5x − 10" },
      { move: "Add 10 to both sides", equation: "15 = 5x" },
      { move: "Divide both sides by 5", equation: "3 = x" },
    ],
    left: (x) => 5 - 2 * x,
    right: (x) => 3 * x - 10,
  },
};
type Name = keyof typeof EQUATIONS;
const NAMES = Object.keys(EQUATIONS) as Name[];

const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));

/**
 * An equation as a balance. Try values of x and the beam tips towards the
 * heavier side until it levels at the solution; step through the working
 * and each line does the same to both sides, so the balance never moves.
 * Built for the lesson on linear equations.
 */
export function BalanceSolver() {
  const [x, setX] = useState(0);
  const [name, setName] = useState<Name>(NAMES[0]);
  const [step, setStep] = useState(0);
  const equation = EQUATIONS[name];
  const left = equation.left(x);
  const right = equation.right(x);
  const tilt = Math.max(-12, Math.min(12, (right - left) * 2));
  const verdict =
    left === right
      ? `Both sides are ${minus(left)}: the beam is level, so x = ${minus(x)} is the solution.`
      : left > right
        ? `The left side is heavier, ${minus(left)} against ${minus(right)}, so x = ${minus(x)} is not the solution.`
        : `The right side is heavier, ${minus(right)} against ${minus(left)}, so x = ${minus(x)} is not the solution.`;

  return (
    <div className="flex flex-col gap-4">
      <Slider code label="Try x" value={x} min={-10} max={10} onChange={setX} display={minus(x)} />
      <Choice
        label="Equation"
        options={NAMES}
        value={name}
        onChange={(n) => {
          setName(n);
          setStep(0);
        }}
      />
      <svg viewBox="0 0 320 120" role="img" aria-label={verdict} className="w-full max-w-[420px] text-ink-faint">
        <polygon points="160,108 148,120 172,120" className="fill-current" />
        <line x1={160} x2={160} y1={60} y2={108} stroke="currentColor" />
        <g transform={`rotate(${tilt} 160 60)`} className="transition-transform duration-150 ease-standard">
          <line x1={40} x2={280} y1={60} y2={60} stroke="currentColor" strokeWidth={2} />
          <rect x={20} y={30} width={80} height={28} className="fill-raised stroke-current" />
          <rect x={220} y={30} width={80} height={28} className="fill-raised stroke-current" />
          <text x={60} y={49} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            {minus(left)}
          </text>
          <text x={260} y={49} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            {minus(right)}
          </text>
        </g>
      </svg>
      <Readout className="flex flex-col gap-1">
        <Reading label="Left side">{minus(left)}</Reading>
        <Reading label="Right side">{minus(right)}</Reading>
        <span className="font-sans text-ink-secondary">{verdict}</span>
      </Readout>
      <div className="flex flex-col gap-3 border-t border-hairline pt-4">
        <ol aria-label="The working" className="flex flex-col gap-1 font-mono text-small">
          {equation.steps.slice(0, step + 1).map((s, k) => (
            <li key={k} className={`flex flex-wrap gap-x-4 ${k === step ? "text-ink" : "text-ink-faint"}`}>
              <span className="min-w-40">{s.equation}</span>
              <span className="font-sans">{s.move}</span>
            </li>
          ))}
        </ol>
        <Steps step={step} count={equation.steps.length} onStep={setStep} next="Next move" />
      </div>
    </div>
  );
}
