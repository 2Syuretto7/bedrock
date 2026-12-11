"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { allowed, apply, EMPTY, VECTOR_OPS, type VectorStep } from "@/lib/viz/vector";
import { Readout, Reading } from "./controls";

const START: VectorStep = {
  state: EMPTY,
  reallocated: false,
  note: "An empty vector has no block at all: its size and capacity are both 0.",
};

/**
 * A std::vector<int> and its block, cell by cell: elements in use filled
 * and numbered, spare capacity empty. Push, pop, reserve, clear and shrink
 * it, and see when it moves to a new block, how many elements it moved,
 * and that a reference into the old block now dangles. Built for the
 * lesson on C++ from C.
 */
export function VectorGrowth() {
  const [step, setStep] = useState<VectorStep>(START);
  const { state } = step;
  const size = state.values.length;

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Operations on v" className="flex flex-wrap gap-2">
        {VECTOR_OPS.map((op) => {
          const can = allowed(state, op);
          return (
            <Button
              key={op}
              variant="secondary"
              size="sm"
              aria-disabled={!can}
              onClick={() => can && setStep(apply(state, op))}
            >
              <span className="font-mono">
                v.{op === "push_back" ? `push_back(${state.next})` : op === "pop_back" ? "pop_back()" : op}
              </span>
            </Button>
          );
        })}
        <Button variant="secondary" size="sm" aria-disabled={step === START} onClick={() => setStep(START)}>
          Start again
        </Button>
      </div>
      <div
        role="img"
        aria-label={
          state.capacity === 0
            ? "No block"
            : `A block of ${state.capacity}: ${size} in use, ${state.capacity - size} spare`
        }
        className="flex min-h-9 flex-wrap gap-1"
      >
        {state.capacity === 0 ? (
          <span className="self-center font-mono text-mono-label text-ink-faint uppercase">No block yet</span>
        ) : (
          Array.from({ length: state.capacity }, (_, i) => {
            const used = i < size;
            return (
              <span
                key={i}
                className={`flex h-9 w-9 items-center justify-center border font-mono text-small transition-colors duration-150 ease-standard ${
                  used ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-faint"
                }`}
              >
                {used ? state.values[i] : "·"}
              </span>
            );
          })
        )}
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Size">{size}</Reading>
        <Reading label="Capacity">{state.capacity}</Reading>
        <Reading label="Moved so far">
          {state.moved} {state.moved === 1 ? "element" : "elements"}, over {state.pushes}{" "}
          {state.pushes === 1 ? "push" : "pushes"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {step.note}
      </p>
    </div>
  );
}
