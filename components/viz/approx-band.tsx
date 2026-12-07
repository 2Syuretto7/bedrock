"use client";

import { useState } from "react";
import { floatRepr } from "@/lib/viz/python";
import {
  APPROX_ABSES,
  APPROX_EXPECTED,
  APPROX_OFFSETS,
  APPROX_RELS,
  approxEqual,
  approxRepr,
  approxTolerance,
} from "@/lib/viz/testing";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

type Setting = number | null;
const asText = (v: Setting) => (v === null ? "default" : String(v));
const RELS = APPROX_RELS.map(asText);
const ABSES = APPROX_ABSES.map(asText);
const fromText = (t: string): Setting => (t === "default" ? null : Number(t));

/**
 * pytest.approx with its tolerance in view: choose the expected value, a
 * relative and an absolute tolerance, and how far the actual value is off.
 * pytest writes the approx as the value and its tolerance, and the assert
 * passes when the actual value lies within it. Built for the lesson on
 * testing errors and floats.
 */
export function ApproxBand() {
  const [expected, setExpected] = useState<number>(2.4);
  const [rel, setRel] = useState<Setting>(null);
  const [abs, setAbs] = useState<Setting>(null);
  const [off, setOff] = useState(3);
  const offset = APPROX_OFFSETS[off];
  const actual = expected + offset;
  const tolerance = approxTolerance(expected, rel, abs);
  const passes = approxEqual(actual, expected, rel, abs);
  const args = [floatRepr(expected), rel === null ? null : `rel=${rel}`, abs === null ? null : `abs=${abs}`]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Choice
          label="expected"
          code
          options={APPROX_EXPECTED}
          value={expected as (typeof APPROX_EXPECTED)[number]}
          onChange={setExpected}
          render={(v) => floatRepr(v)}
        />
        <Choice label="rel" code options={RELS} value={asText(rel)} onChange={(t) => setRel(fromText(t))} />
        <Choice label="abs" code options={ABSES} value={asText(abs)} onChange={(t) => setAbs(fromText(t))} />
      </div>
      <Slider
        label="actual is off by"
        value={off}
        min={0}
        max={APPROX_OFFSETS.length - 1}
        onChange={setOff}
        display={floatRepr(offset)}
      />
      <CodeLines lines={[`assert ${floatRepr(actual)} == pytest.approx(${args})`]} label="The assert" />
      <Readout className="flex flex-col gap-1">
        <Reading label="pytest writes the approx as">{approxRepr(expected, rel, abs)}</Reading>
        <Reading label="The assert">{passes ? "passes" : "fails"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The tolerance is ${floatRepr(tolerance)}: `}
        {rel === null && abs !== null
          ? `abs given alone sets it, and the relative tolerance is not used. `
          : abs === null
            ? `${rel === null ? "a millionth" : `${rel}`} of ${floatRepr(Math.abs(expected))}, or 1e-12 if that is larger. `
            : `the larger of ${rel} of ${floatRepr(Math.abs(expected))} and abs. `}
        {passes
          ? offset === 0
            ? "The values are equal, so the assert passes."
            : `${floatRepr(actual)} is no further than that from ${floatRepr(expected)}, so the assert passes.`
          : `${floatRepr(actual)} is further than that from ${floatRepr(expected)}, so the assert fails.`}
      </p>
    </div>
  );
}
