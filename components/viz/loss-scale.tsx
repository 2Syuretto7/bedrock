"use client";

import { useState } from "react";
import { type Fate, FP16, largest, SCALE_MOST, scaledGradients, show, smallest } from "@/lib/viz/numerical";
import { raised } from "./log-plot";
import { Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 92;
const PAD = 14;
const [LOW, HIGH] = [-9.5, 6.5];

/** A size as a learner writes it: 4 × 10⁻⁸, or 0.02 when it is easy to read. */
const size = (x: number) => {
  if (x === 0) return "0";
  if (!Number.isFinite(x)) return "inf";
  if (x >= 0.01 && x < 1e5) return show(x, 3);
  const power = Math.floor(Math.log10(x) + 1e-12);
  return `${show(x / 10 ** power, 2)} × 10${raised(power)}`;
};

const FATES: Record<Fate, string> = {
  lost: "Lost: stored as 0",
  "few bits": "Subnormal: few bits",
  kept: "Kept",
  overflow: "Overflow",
};

/**
 * Eight gradients of a network, multiplied by a loss scale and stored in
 * fp16: which fall below the smallest fp16 value and become 0, which keep
 * their digits, and which overflow. A log scale shows them slide through
 * fp16's range as the scale grows. Built for the lesson on low precision.
 */
export function LossScale() {
  const [s, setS] = useState(0);
  const rows = scaledGradients(s);
  const x = (v: number) => PAD + ((Math.log10(v) - LOW) / (HIGH - LOW)) * (WIDTH - 2 * PAD);
  const count = (fate: Fate) => rows.filter((r) => r.fate === fate).length;
  const [lost, few, over] = [count("lost"), count("few bits"), count("overflow")];
  const verdict = over
    ? `${over === 1 ? "One gradient overflows" : `${over} gradients overflow`}. The scale is too large, so a training loop would skip this step and halve it.`
    : lost
      ? `${lost === 1 ? "One gradient is" : `${lost} gradients are`} lost. ${lost === 1 ? "That weight" : "Those weights"} would not move at all.`
      : few
        ? `Nothing is lost, but ${few === 1 ? "one gradient has" : `${few} gradients have`} only a few bits left.`
        : "Every gradient keeps all its bits, and nothing overflows.";

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Loss scale"
        value={s}
        min={0}
        max={SCALE_MOST}
        onChange={setS}
        display={`2^${s} = ${(2 ** s).toLocaleString("en-US")}`}
      />
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`The scaled gradients on a log scale, with fp16's range from 6 times 10 to the minus 8 up to 65,504 marked. ${verdict}`}
        className="w-full max-w-[480px]"
      >
        <rect
          x={x(smallest(FP16))}
          width={x(largest(FP16)) - x(smallest(FP16))}
          y={8}
          height={54}
          className="fill-active-fill stroke-hairline"
        />
        <line x1={PAD} x2={WIDTH - PAD} y1={62} y2={62} className="stroke-ink-faint" />
        {[-8, -4, 0, 4].map((k) => (
          <text
            key={k}
            x={x(10 ** k)}
            y={HEIGHT - 12}
            textAnchor="middle"
            className="fill-ink-faint font-mono text-mono-label"
          >
            {k === 0 ? "1" : `10${raised(k)}`}
          </text>
        ))}
        {rows.map((r) => {
          const inside = r.fate === "kept" || r.fate === "few bits";
          const at = Math.min(WIDTH - PAD, Math.max(PAD, x(r.scaled)));
          return (
            <circle
              key={r.g}
              cx={at}
              cy={35}
              r={4.5}
              strokeWidth={1.5}
              className={inside ? "fill-ink stroke-ink" : "fill-canvas stroke-ink"}
            />
          );
        })}
      </svg>
      <Readout className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {rows.map((r) => (
          <Reading key={r.g} code label={size(r.g)}>
            {FATES[r.fate]}
          </Reading>
        ))}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The shaded band is what fp16 can store. A filled dot is a gradient it keeps, and a ring one it does
        not.
      </p>
    </div>
  );
}
