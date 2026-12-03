"use client";

import { useState } from "react";
import { arithmetic, type Operator, show } from "@/lib/viz/python";
import { Choice, Readout, Reading, Slider } from "./controls";

const OPERATORS: Operator[] = ["+", "-", "*", "/", "//", "%", "**"];

/**
 * Two whole numbers and an operator, and what Python gives back: the value,
 * its type, and for // and % how the two fit together. Built for the
 * lesson on arithmetic; the numbers are sliders and the operators buttons.
 */
export function OperatorExplorer({ a: startA = 7, b: startB = 2 }: { a?: number; b?: number }) {
  const [a, setA] = useState(startA);
  const [b, setB] = useState(startB);
  const [op, setOp] = useState<Operator>("/");
  const answer = arithmetic(a, op, b);
  const bracket = (n: number) => (n < 0 ? `(${n})` : String(n));
  const expression = `${bracket(a)} ${op} ${bracket(b)}`;
  const q = arithmetic(a, "//", b);
  const r = arithmetic(a, "%", b);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="a" value={a} min={-20} max={20} onChange={setA} />
        <Slider code label="b" value={b} min={-6} max={6} onChange={setB} />
      </div>
      <Choice label="Operator" options={OPERATORS} value={op} onChange={setOp} />
      <Readout className="flex flex-col gap-1 border border-hairline bg-raised px-4 py-3">
        <span>
          <span className="text-ink-faint">{">>> "}</span>
          {expression}
        </span>
        {answer.ok ? (
          <>
            <span>{show(answer.result)}</span>
            <span className="font-sans text-ink-secondary">
              {answer.result.kind === "int"
                ? "An int: whole and exact."
                : "A float, because / always gives one, and so does a negative power."}
            </span>
          </>
        ) : (
          <span className="text-error">{answer.error}</span>
        )}
      </Readout>
      {(op === "//" || op === "%") && q.ok && r.ok ? (
        <Readout className="flex flex-wrap gap-x-6 gap-y-1">
          <Reading code label="a // b">
            {show(q.result)}
          </Reading>
          <Reading code label="a % b">
            {show(r.result)}
          </Reading>
          <Reading label="Check">{`${show(q.result)} * ${bracket(b)} + ${show(r.result)} == ${a}`}</Reading>
        </Readout>
      ) : null}
    </div>
  );
}
