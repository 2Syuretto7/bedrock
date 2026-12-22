"use client";

import { useState } from "react";
import {
  inJavaScript,
  inPython,
  type Operator,
  OPERATORS,
  PYTHON_OPERATOR,
  trueInJavaScript,
  trueInPython,
  VALUES,
} from "@/lib/viz/javascript";
import { Choice, Label, Readout } from "./controls";

const NAMES = VALUES.map((v) => v.js);
const valueNamed = (name: string) => VALUES.find((v) => v.js === name)!;
/** One spelling, or Python's where it has its own. */
const agree = (js: string, py: string) => js.toLowerCase() === py.toLowerCase();

/**
 * Two values and an operator, as Python and JavaScript each work them out,
 * and whether each takes the left value for true. Built for the lesson on
 * JavaScript for someone who knows Python.
 */
export function SameLine() {
  const [left, setLeft] = useState('"1"');
  const [right, setRight] = useState("1");
  const [op, setOp] = useState<Operator>("+");
  const a = valueNamed(left);
  const b = valueNamed(right);
  const js = inJavaScript(a.make(), op, b.make());
  const py = inPython(a.make(), op, b.make());
  const truths = [trueInPython(a.make()), trueInJavaScript(a.make())];
  const same = agree(js, py);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Left" options={NAMES} value={left} onChange={setLeft} />
      <Choice label="Operator" options={OPERATORS} value={op} onChange={setOp} />
      <Choice label="Right" options={NAMES} value={right} onChange={setRight} />
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            name: "Python",
            code: `${a.py} ${PYTHON_OPERATOR[op]} ${b.py}`,
            gives: py,
            truth: truths[0],
            test: `if ${a.py}:`,
          },
          { name: "JavaScript", code: `${a.js} ${op} ${b.js}`, gives: js, truth: truths[1], test: `if (${a.js})` },
        ].map((side) => (
          <div key={side.name} className="flex min-w-0 flex-col gap-2 border border-hairline bg-raised p-4">
            <Label>{side.name}</Label>
            <Readout className="flex flex-col gap-1">
              <span className="break-all">
                <span className="text-ink-faint">{side.code} gives </span>
                {side.gives}
              </span>
              <span className="break-all">
                <span className="text-ink-faint">{side.test} </span>
                {side.truth ? "runs its block" : "skips its block"}
              </span>
            </Readout>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {same ? "Both languages give the same." : "The two differ."}{" "}
        {op === "==" && !same
          ? "JavaScript's == turns one side into the other's type before it compares, so use === instead."
          : py === "TypeError"
            ? "Python stops with a TypeError. JavaScript turns the values into something it can work with and goes on."
            : op === "===" && a.js === "[]" && b.js === "[]"
              ? "These are two different arrays, and JavaScript compares objects by identity, as Python's is does."
              : truths[0] !== truths[1]
                ? "An empty array counts as true in JavaScript, as every object does."
                : ""}
      </p>
    </div>
  );
}
