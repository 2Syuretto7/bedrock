"use client";

import { useState } from "react";
import {
  COMP_GRAPH_NAMES,
  COMP_GRAPHS,
  type CompGraphName,
  graphGradient,
  graphSteps,
  show,
} from "@/lib/viz/multivariable";
import { Choice, Readout, Reading, Steps } from "./controls";

const LANE = 124;
const LEVEL = 74;
const BOX_W = 114;
const BOX_H = 48;
const PAD = 8;

/**
 * A small computational graph, inputs at the top and the output at the
 * foot, worked a step at a time: the forward pass fills in each node's
 * value, then the backward pass runs from the output up, edge by edge,
 * adding each node's share to the adjoints of its arguments. Built for the
 * lesson on backpropagation.
 */
export function BackpropSteps() {
  const [name, setName] = useState<CompGraphName>("Fan-out");
  const [step, setStep] = useState(0);
  const g = COMP_GRAPHS[name];
  const steps = graphSteps(name);
  const at = steps[Math.min(step, steps.length - 1)];
  const levels = Math.max(...g.nodes.map((n) => n.at[0])) + 1;
  const lanes = Math.max(...g.nodes.map((n) => n.at[1])) + 1;
  const width = (lanes - 1) * LANE + BOX_W + 2 * PAD;
  const height = (levels - 1) * LEVEL + BOX_H + 2 * PAD;
  const centre = (k: number) => {
    const [level, lane] = g.nodes[k].at;
    return [PAD + lane * LANE + BOX_W / 2, PAD + level * LEVEL + BOX_H / 2] as const;
  };
  const done = step === steps.length - 1;
  const gradient = graphGradient(name);
  const pick = (n: CompGraphName) => {
    setName(n);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={COMP_GRAPH_NAMES} value={name} onChange={pick} />
      <p className="text-small text-ink-secondary">{g.text}</p>
      <Steps step={step} count={steps.length} onStep={setStep} />
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`The computational graph of ${g.text}, inputs at the top and the output at the foot. Each node shows its value once the forward pass reaches it and its adjoint once the backward pass does; the nodes and edge the current step works on are drawn heavier.`}
        className="w-full max-w-[420px]"
      >
        {g.nodes.flatMap((node, k) =>
          node.args.map((j) => {
            const [x1, y1] = centre(j);
            const [x2, y2] = centre(k);
            const on = at.edge !== null && at.edge[0] === j && at.edge[1] === k;
            return (
              <line
                key={`${j}-${k}`}
                x1={x1}
                y1={y1 + BOX_H / 2}
                x2={x2}
                y2={y2 - BOX_H / 2}
                className={on ? "stroke-link" : "stroke-ink-faint"}
                strokeWidth={on ? 2.5 : 1}
              />
            );
          }),
        )}
        {g.nodes.map((node, k) => {
          const [x, y] = centre(k);
          const on = at.active.includes(k);
          const value = at.values[k];
          const adjoint = at.adjoints[k];
          return (
            <g key={k}>
              <rect
                x={x - BOX_W / 2}
                y={y - BOX_H / 2}
                width={BOX_W}
                height={BOX_H}
                className={on ? "fill-raised stroke-link" : "fill-canvas stroke-hairline"}
                strokeWidth={on ? 2 : 1}
              />
              <text x={x} y={y - 6} textAnchor="middle" className="fill-ink font-mono text-[12px]">
                {node.label}
              </text>
              <text x={x} y={y + 14} textAnchor="middle" className="fill-ink-secondary font-mono text-[11px]">
                {`${value === null ? "·" : show(value, 3)} | ${adjoint === null ? "·" : `v̄ ${show(adjoint, 3)}`}`}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-small text-ink-secondary">
        Each box shows its node&apos;s value from the forward pass, then its adjoint v̄ from the backward pass; a dot is
        a number not yet worked out.
      </p>
      <Readout className="flex min-w-0 flex-col gap-2">
        <span>{at.text}</span>
        {done && (
          <Reading code label="∇f">
            {`(${gradient.map((v) => show(v, 3)).join(", ")}), in ${g.names.join(", ")}`}
          </Reading>
        )}
      </Readout>
    </div>
  );
}
