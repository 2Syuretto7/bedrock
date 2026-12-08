"use client";

import { useState } from "react";
import { floatRepr, roundHalfEven } from "@/lib/viz/python";
import { Slider } from "./controls";

const LOW = -5;
const HIGH = 5;
const at = (n: number) => `${((n - LOW) / (HIGH - LOW)) * 100}%`;

/**
 * Five ways to make a float whole, side by side on the number line:
 * math.floor goes left, math.ceil goes right, int goes towards 0, and round
 * goes to the nearest, a half to the even neighbour. Built for the lesson
 * on built-ins and modules; x is a slider in quarters.
 */
export function RoundingTools() {
  const [x, setX] = useState(2.5);
  const rows = [
    {
      code: "round(x)",
      value: roundHalfEven(x),
      says: Math.abs(x % 1) === 0.5 ? "a half: to the even neighbour" : "to the nearest",
    },
    { code: "int(x)", value: Math.trunc(x) + 0, says: "towards 0" },
    { code: "math.floor(x)", value: Math.floor(x), says: "down, to the left" },
    { code: "math.ceil(x)", value: Math.ceil(x) + 0, says: "up, to the right" },
  ];
  const ticks = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);

  return (
    <div className="flex flex-col gap-4">
      <Slider code label="x" value={x} min={-4.75} max={4.75} step={0.25} onChange={setX} display={floatRepr(x)} />
      <div
        role="img"
        aria-label={`The number line from ${LOW} to ${HIGH}, with x at ${floatRepr(x)}`}
        className="relative mx-3 h-16"
      >
        <span className="absolute top-8 right-0 left-0 border-t border-ink-faint" />
        {ticks.map((n) => (
          <span key={n}>
            <span className="absolute top-6 h-4 border-l border-ink-faint" style={{ left: at(n) }} />
            <span
              className="absolute top-11 -translate-x-1/2 font-mono text-mono-label text-ink-faint"
              style={{ left: at(n) }}
            >
              {n}
            </span>
          </span>
        ))}
        <span
          className="absolute top-[1.6875rem] size-2.5 -translate-x-1/2 rounded-full bg-link transition-all duration-150 ease-standard"
          style={{ left: at(x) }}
        />
        <span
          className="absolute top-0 -translate-x-1/2 font-mono text-mono-label whitespace-nowrap text-link"
          style={{ left: at(x) }}
        >
          x
        </span>
      </div>
      {/* Last in its block: the block's closing rule ends it, so it draws none below. */}
      <table aria-live="polite" className="w-full border-t border-hairline text-left">
        <caption className="sr-only">What each function gives for x = {floatRepr(x)}</caption>
        <thead>
          <tr className="border-b border-hairline">
            {["Code", "Gives", "Which way"].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint uppercase"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-hairline">
            <td className="py-2 pr-4 font-mono text-small text-ink">abs(x)</td>
            <td className="py-2 pr-4 font-mono text-small text-ink">{floatRepr(Math.abs(x))}</td>
            <td className="py-2 text-small text-ink-secondary">the distance from 0, still a float</td>
          </tr>
          {rows.map((row) => (
            <tr key={row.code} className="border-b border-hairline last:border-b-0">
              <td className="py-2 pr-4 font-mono text-small text-ink">{row.code}</td>
              <td className="py-2 pr-4 font-mono text-small text-ink">{row.value}</td>
              <td className="py-2 text-small text-ink-secondary">{row.says}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
