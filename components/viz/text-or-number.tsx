"use client";

import { useState } from "react";
import { combine, convert, float, int, type Outcome, type PyValue, repr, str, typeName } from "@/lib/viz/python";
import { Choice, Readout } from "./controls";

const VALUES: Record<string, PyValue> = {
  '"7"': str("7"),
  "7": int(7),
  '"2.5"': str("2.5"),
  "2.5": float(2.5),
  '"hi"': str("hi"),
};
const NAMES = Object.keys(VALUES);
const CONVERSIONS = ["as it is", "int( )", "float( )", "str( )"] as const;
type Conversion = (typeof CONVERSIONS)[number];

/** A value, perhaps converted, and the code that writes it. */
function operand(name: string, conversion: Conversion): { code: string; outcome: Outcome } {
  const value = VALUES[name];
  if (conversion === "as it is") return { code: repr(value), outcome: { ok: true, value } };
  const to = conversion.slice(0, -3) as "int" | "float" | "str";
  return { code: `${to}(${repr(value)})`, outcome: convert(value, to) };
}

/**
 * Text and numbers meeting + and *: what Python gives back, or the error it
 * stops with, and what converting either side first does. Built for the
 * lesson on text; every choice is a button.
 */
export function TextOrNumber() {
  const [left, setLeft] = useState('"7"');
  const [leftAs, setLeftAs] = useState<Conversion>("as it is");
  const [op, setOp] = useState<"+" | "*">("+");
  const [right, setRight] = useState("7");
  const [rightAs, setRightAs] = useState<Conversion>("as it is");
  const a = operand(left, leftAs);
  const b = operand(right, rightAs);
  const outcome: Outcome = !a.outcome.ok
    ? a.outcome
    : !b.outcome.ok
      ? b.outcome
      : combine(a.outcome.value, op, b.outcome.value);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex flex-col gap-3">
          <Choice label="Left value" options={NAMES} value={left} onChange={setLeft} />
          <Choice label="Convert it" options={CONVERSIONS} value={leftAs} onChange={setLeftAs} />
        </div>
        <Choice label="Operator" options={["+", "*"] as const} value={op} onChange={setOp} />
        <div className="flex flex-col gap-3">
          <Choice label="Right value" options={NAMES} value={right} onChange={setRight} />
          <Choice label="Convert it" options={CONVERSIONS} value={rightAs} onChange={setRightAs} />
        </div>
      </div>
      <Readout className="flex flex-col gap-1 border border-hairline bg-raised px-4 py-3">
        <span className="break-all">
          <span className="text-ink-faint">{">>> "}</span>
          {`${a.code} ${op} ${b.code}`}
        </span>
        {outcome.ok ? (
          <>
            <span className="break-all">{repr(outcome.value)}</span>
            <span className="font-sans text-ink-secondary">
              {typeName(outcome.value) === "int" ? "An" : "A"} {typeName(outcome.value)}.
            </span>
          </>
        ) : (
          <span className="text-error">{outcome.error}</span>
        )}
      </Readout>
    </div>
  );
}
