"use client";

import { useState } from "react";
import { type Decoration, DECORATIONS, decoratedProgram, decoratedRun } from "@/lib/viz/depth";
import { Choice, CodeLines, Printed, Readout, Reading, Slider } from "./controls";

/**
 * Fibonacci wrapped in a decorator that prints each call it sees, indented
 * by depth, with a cache under it, over it, or not at all. The trace shows
 * how many calls are made, and how the order of two decorators changes
 * which calls the tracer sees. Built for the lesson on closures and
 * decorators.
 */
export function DecoratorTrace() {
  const [decoration, setDecoration] = useState<Decoration>("@traced");
  const [n, setN] = useState(4);
  const code = decoratedProgram(decoration, n);
  const run = decoratedRun(decoration, n);
  const firstDecorator = code.findIndex((line) => line.startsWith("@"));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Decorated with" options={DECORATIONS} value={decoration} onChange={setDecoration} />
      <Slider label="n" code value={n} min={1} max={7} onChange={setN} />
      <CodeLines
        lines={code}
        faint={(i) => i < firstDecorator}
        label="The program: a tracing decorator, then fib with its decorators"
      />
      <Readout className="flex flex-col gap-1">
        <Reading label={`fib(${n})`} code>
          {String(run.value)}
        </Reading>
        <Reading label="Calls traced">{String(run.calls)}</Reading>
      </Readout>
      <Printed text={run.printed.join("\n")} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {decoration === "@traced"
          ? `With no cache, every call makes two more until n is below 2, so fib(${n}) makes ${run.calls} calls, and the same small cases are worked out again and again.`
          : decoration === "@traced over @cache"
            ? `traced is outside, so every call is printed, but the cache answers a repeat at once: a call already worked out has nothing under it. ${run.calls} calls.`
            : `The cache is outside, so a repeated call is answered before traced sees it, and each n is printed once: ${run.calls} calls.`}
      </p>
    </div>
  );
}
