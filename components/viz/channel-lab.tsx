"use client";

import { useState } from "react";
import {
  capacity,
  CHANNEL_NAMES,
  CHANNELS,
  channelRows,
  inBits,
  show,
  throughChannel,
  type ChannelName,
} from "@/lib/viz/information";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 180;
const PAD = 26;

/**
 * A noisy channel with two inputs. Slide the noise and how often a 1 is
 * sent: the output's entropy, less what the noise put there, is what the
 * output says about the input. The curve is that mutual information for
 * every input, and its highest point is the capacity. Built for the lesson
 * on mutual information and channels.
 */
export function ChannelLab() {
  const [name, setName] = useState<ChannelName>("Flips");
  const [noise, setNoise] = useState(2);
  const [ones, setOnes] = useState(4);
  const f = noise / 20;
  const p = ones / 20;
  const rows = channelRows(name, f);
  const at = throughChannel(rows, p);
  const top = capacity(rows);
  const x = (v: number) => PAD + v * (WIDTH - 2 * PAD);
  const y = (bits: number) => HEIGHT - PAD - bits * (HEIGHT - 2 * PAD);
  const outputs = name === "Erasures" ? ["0", "?", "1"] : ["0", "1"];
  const place = (j: number) => 18 + (j * 64) / (outputs.length - 1);
  const dead = top.bits < 1e-9;
  const verdict = dead
    ? "At this noise the output is the same whatever is sent, so nothing gets through."
    : Math.abs(at.shared - top.bits) < 5e-4
      ? `This input is as good as any: ${inBits(at.shared)} for each use, the capacity.`
      : ones === 0 || ones === 20
        ? "The same bit is always sent, so there is nothing to say, and nothing is said."
        : `This input gets ${inBits(at.shared)} through for each use. The best one, a 1 with chance ${show(top.p)}, gets ${show(top.bits)}.`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Channel" options={CHANNEL_NAMES} value={name} onChange={setName} />
      <p className="text-small text-ink-secondary">{CHANNELS[name]}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Noise" value={noise} min={0} max={20} onChange={setNoise} display={show(f)} />
        <Slider label="Chance of sending 1" value={ones} min={0} max={20} onChange={setOnes} display={show(p)} />
      </div>
      <svg
        viewBox="0 0 220 100"
        role="img"
        aria-label={`The channel as arrows. ${[0, 1]
          .map((i) =>
            outputs
              .map((out, j) => (rows[i][j] > 0 ? `${i} arrives as ${out} with chance ${show(rows[i][j])}` : ""))
              .filter(Boolean),
          )
          .flat()
          .join("; ")}.`}
        className="w-full max-w-[240px]"
      >
        {[0, 1].map((i) =>
          outputs.map((out, j) =>
            rows[i][j] > 0 ? (
              <line
                key={`${i}${out}`}
                x1={34}
                y1={18 + i * 64}
                x2={186}
                y2={place(j)}
                className="stroke-link"
                strokeWidth={0.5 + 3 * rows[i][j]}
                strokeOpacity={0.35 + 0.65 * rows[i][j]}
              />
            ) : null,
          ),
        )}
        {[0, 1].map((i) => (
          <text key={i} x={24} y={23 + i * 64} textAnchor="end" className="fill-ink font-mono text-small">
            {i}
          </text>
        ))}
        {outputs.map((out, j) => (
          <text key={out} x={196} y={place(j) + 5} className="fill-ink font-mono text-small">
            {out}
          </text>
        ))}
      </svg>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Mutual information in bits against the chance of sending 1. It is 0 at both ends and highest, ${show(top.bits)}, at ${show(top.p)}. The input chosen is at ${show(p)}, with ${show(at.shared)}.`}
          className="w-full max-w-[360px]"
        >
          <line x1={PAD} y1={y(1)} x2={WIDTH - PAD} y2={y(1)} className="stroke-hairline" />
          <line x1={PAD} y1={y(0)} x2={WIDTH - PAD} y2={y(0)} className="stroke-ink-faint" />
          <line
            x1={PAD}
            y1={y(top.bits)}
            x2={WIDTH - PAD}
            y2={y(top.bits)}
            className="stroke-ink-secondary"
            strokeDasharray="4 3"
          />
          <polyline
            points={Array.from({ length: 81 }, (_, i) => i / 80)
              .map((v) => `${x(v).toFixed(1)},${y(throughChannel(rows, v).shared).toFixed(1)}`)
              .join(" ")}
            className="fill-none stroke-ink"
            strokeWidth={2}
          />
          <circle cx={x(p)} cy={y(at.shared)} r={4} className="fill-link" />
          {[0, 1].map((v) => (
            <g key={v}>
              <text x={PAD - 8} y={y(v) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
                {v}
              </text>
              <text x={x(v)} y={HEIGHT - 8} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
                {v}
              </text>
            </g>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="H(Y)">
            {inBits(at.hy)}
          </Reading>
          <Reading code label="H(Y | X)">
            {inBits(at.noise)}
          </Reading>
          <Reading code label="I(X; Y)">
            {inBits(at.shared)}
          </Reading>
          <Reading label="Capacity">{inBits(top.bits)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The dot is the input chosen, and the dashed line the capacity.
      </p>
    </div>
  );
}
