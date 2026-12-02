"use client";

import { useId, useState } from "react";

const MIN = -20;
const MAX = 20;
const WIDTH = 600;
const PAD = 24;
const x = (n: number) => PAD + ((n - MIN) / (MAX - MIN)) * (WIDTH - 2 * PAD);

/**
 * Addition as a move on the number line: start somewhere, then move by a
 * step, right for a positive step and left for a negative one. Built for
 * the lesson on the integers; both numbers are sliders, so it works from
 * the keyboard.
 */
export function NumberLine({ start = -3, step = 5 }: { start?: number; step?: number }) {
  const id = useId();
  const [a, setA] = useState(start);
  const [b, setB] = useState(step);
  const end = a + b;
  const inRange = end >= MIN && end <= MAX;
  const ticks = Array.from({ length: MAX - MIN + 1 }, (_, index) => MIN + index);
  const sign = (n: number) => (n < 0 ? `(${n})` : String(n));

  return (
    <div className="flex flex-col gap-4">
      <svg
        viewBox={`0 0 ${WIDTH} 84`}
        role="img"
        aria-label={`A number line from ${MIN} to ${MAX}, with a move from ${a} by ${b} to ${end}`}
        className="w-full text-ink-faint"
      >
        <line x1={PAD} x2={WIDTH - PAD} y1={52} y2={52} stroke="currentColor" strokeWidth={1} />
        {ticks.map((n) => (
          <g key={n}>
            <line x1={x(n)} x2={x(n)} y1={n % 5 === 0 ? 46 : 49} y2={n % 5 === 0 ? 58 : 55} stroke="currentColor" />
            {n % 5 === 0 ? (
              <text x={x(n)} y={76} textAnchor="middle" className="fill-current font-mono text-mono-label">
                {n}
              </text>
            ) : null}
          </g>
        ))}
        {inRange ? (
          <g className="text-link">
            <path
              d={`M ${x(a)} 46 Q ${(x(a) + x(end)) / 2} ${b === 0 ? 46 : 10} ${x(end)} 46`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
            />
            <circle cx={x(end)} cy={52} r={4} fill="currentColor" />
          </g>
        ) : null}
        <circle cx={x(a)} cy={52} r={4} className="fill-canvas stroke-current text-ink" strokeWidth={1.5} />
      </svg>
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={`${id}-a`} className="flex flex-col gap-2">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Start · {a}</span>
          <input
            id={`${id}-a`}
            type="range"
            min={-10}
            max={10}
            value={a}
            onChange={(event) => setA(Number(event.target.value))}
            className="accent-focus"
          />
        </label>
        <label htmlFor={`${id}-b`} className="flex flex-col gap-2">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Move by · {b}</span>
          <input
            id={`${id}-b`}
            type="range"
            min={-10}
            max={10}
            value={b}
            onChange={(event) => setB(Number(event.target.value))}
            className="accent-focus"
          />
        </label>
      </div>
      <p aria-live="polite" className="font-mono text-small text-ink">
        {a} + {sign(b)} = {end}
      </p>
    </div>
  );
}
