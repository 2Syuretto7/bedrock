"use client";

import { useState } from "react";
import { HEAP_VALUES, heapFrames } from "@/lib/viz/algorithms";
import { Readout, Reading, Steps } from "./controls";

const WIDTH = 320;
const LEVEL = 56;

/** Where position i of a heap's list sits in its tree: level by level, left to right. */
function place(i: number): { x: number; y: number } {
  const level = Math.floor(Math.log2(i + 1));
  const first = 2 ** level - 1;
  return { x: ((i - first + 0.5) * WIDTH) / 2 ** level, y: 22 + level * LEVEL };
}

/**
 * A min-heap drawn twice, as a tree and as the list Python keeps: seven
 * values pushed one at a time, each swapping up past larger parents, then
 * popped one at a time, the last item moving to the root and swapping down.
 * The values come out in order: heap sort. Built for the lesson on stacks,
 * queues and heaps.
 */
export function HeapTree() {
  const frames = heapFrames(HEAP_VALUES);
  const [step, setStep] = useState(0);
  const at = frames[step];
  const moved = new Set(at.swaps.flat());
  const pushes = HEAP_VALUES.length;

  return (
    <div className="flex flex-col gap-4">
      <Steps
        step={step}
        count={frames.length}
        onStep={setStep}
        next={step < pushes ? "Next push" : "Next pop"}
        where={
          step === 0 ? "Empty" : step <= pushes ? `Push ${step} of ${pushes}` : `Pop ${step - pushes} of ${pushes}`
        }
      />
      <svg
        viewBox={`0 0 ${WIDTH} ${22 + 2 * LEVEL + 24}`}
        role="img"
        aria-label={`The heap as a tree: ${at.heap.length === 0 ? "empty" : at.heap.map((v, i) => `position ${i} holds ${v}`).join(", ")}.`}
        className="w-full max-w-[360px]"
      >
        {at.heap.map((_, i) =>
          i === 0 ? null : (
            <line
              key={`e${i}`}
              x1={place((i - 1) >> 1).x}
              y1={place((i - 1) >> 1).y}
              x2={place(i).x}
              y2={place(i).y}
              className="stroke-ink-faint"
            />
          ),
        )}
        {at.heap.map((v, i) => (
          <g key={`n${i}`}>
            <rect
              x={place(i).x - 17}
              y={place(i).y - 14}
              width={34}
              height={28}
              className={moved.has(i) ? "fill-active-fill stroke-active-ink" : "fill-raised stroke-ink-secondary"}
            />
            <text
              x={place(i).x}
              y={place(i).y + 5}
              textAnchor="middle"
              className={`font-mono text-small ${moved.has(i) ? "fill-active-ink" : "fill-ink"}`}
            >
              {v}
            </text>
          </g>
        ))}
      </svg>
      <ol aria-label="The heap as a list" className="grid grid-cols-7 gap-1">
        {Array.from({ length: pushes }, (_, i) => (
          <li
            key={i}
            aria-label={i < at.heap.length ? `Position ${i}: ${at.heap[i]}` : `Position ${i}: empty`}
            className={`flex flex-col items-center border py-1 font-mono text-mono-label ${
              moved.has(i)
                ? "border-active-ink bg-active-fill text-active-ink"
                : i < at.heap.length
                  ? "border-input text-ink"
                  : "border-hairline text-ink-faint"
            }`}
          >
            <span aria-hidden="true" className="text-ink-faint">
              {i}
            </span>
            <span aria-hidden="true">{i < at.heap.length ? at.heap[i] : "·"}</span>
          </li>
        ))}
      </ol>
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading code label="heap">{`[${at.heap.join(", ")}]`}</Reading>
        <Reading label="Popped">{at.popped.length === 0 ? "nothing yet" : at.popped.join(", ")}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.note} Filled places took part in a swap. The children of position i are at 2i + 1 and 2i + 2.
      </p>
    </div>
  );
}
