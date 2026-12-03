"use client";

import { useState } from "react";
import { bool, float, int, NONE, type PyValue, repr, str, truthy, typeName } from "@/lib/viz/python";
import { Label, Readout, Reading, Toggle } from "./controls";

const TRUTH_VALUES: PyValue[] = [
  int(0),
  int(7),
  int(-1),
  float(0),
  float(0.5),
  str(""),
  str(" "),
  str("0"),
  str("False"),
  NONE,
  bool(true),
  bool(false),
];

/**
 * Values sorted by whether they count as true, with what type, bool, or
 * and is None say about the one you pick. Built for the lesson on types,
 * where the rule is short: zero and empty are false, and so is None.
 */
export function Truthiness() {
  const [picked, setPicked] = useState(0);
  const value = TRUTH_VALUES[picked];
  const groups = [
    { label: "Counts as false", values: TRUTH_VALUES.map((v, i) => [v, i] as const).filter(([v]) => !truthy(v)) },
    { label: "Counts as true", values: TRUTH_VALUES.map((v, i) => [v, i] as const).filter(([v]) => truthy(v)) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-2">
            <Label>{group.label}</Label>
            <div className="flex flex-wrap gap-1 border border-hairline p-2">
              {group.values.map(([v, i]) => (
                <Toggle key={i} on={i === picked} onClick={() => setPicked(i)}>
                  {repr(v)}
                </Toggle>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Readout className="flex flex-col gap-1 border border-hairline bg-raised px-4 py-3">
        <Reading code label="x =">
          {repr(value)}
        </Reading>
        <Reading code label="type(x)">{`<class '${typeName(value)}'>`}</Reading>
        <Reading code label="bool(x)">
          {truthy(value) ? "True" : "False"}
        </Reading>
        <Reading code label='x or "default"'>
          {truthy(value) ? repr(value) : "'default'"}
        </Reading>
        <Reading code label="x is None">
          {value.kind === "none" ? "True" : "False"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {truthy(value)
          ? `${repr(value)} is not zero or empty, so it counts as true, and or gives it back.`
          : value.kind === "none"
            ? "None counts as false. x is None is the precise way to ask for it."
            : `${repr(value)} is zero, empty or False, so it counts as false, and or passes over it to the default, even though it is not None.${
                value.kind === "int" ? " A real count of 0 would be lost this way." : ""
              }`}
      </p>
    </div>
  );
}
