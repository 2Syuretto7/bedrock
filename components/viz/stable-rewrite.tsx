"use client";

import { useState } from "react";
import { REWRITE_NAMES, REWRITES, rewriteView } from "@/lib/viz/numerical";
import { floatRepr } from "@/lib/viz/python";
import { Choice, Label, Readout, Reading, Slider } from "./controls";

/**
 * A formula that subtracts nearly equal numbers beside a rewrite that does
 * not, both worked out in floats as x grows or shrinks, with the digits of
 * the first that are right shown as sixteen cells. Built for the lesson on
 * cancellation.
 */
export function StableRewrite() {
  const [name, setName] = useState(REWRITE_NAMES[0]);
  const [k, setK] = useState(6);
  const rule = REWRITES[name];
  const step = Math.min(k, rule.most);
  const at = rewriteView(name, step);
  const right = Math.floor(at.digits);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        code
        label="FORMULA"
        options={REWRITE_NAMES}
        value={name}
        onChange={(next) => {
          setName(next);
          setK((v) => Math.min(v, REWRITES[next].most));
        }}
      />
      <Slider code label="x" value={step} min={1} max={rule.most} onChange={setK} display={rule.written(step)} />
      <Readout className="flex flex-col gap-2">
        <Reading code label={rule.words[0]}>
          {floatRepr(at.plain)}
        </Reading>
        <Reading code label={rule.words[1]}>
          {floatRepr(at.stable)}
        </Reading>
      </Readout>
      <div className="flex flex-col gap-2">
        <Label>Digits the first gets right</Label>
        <div
          role="img"
          aria-label={`${right} of 16 digits right`}
          className="grid max-w-[420px] border-t border-l border-hairline"
          style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
        >
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} className={`h-6 border-r border-b border-hairline ${i < right ? "bg-active-fill" : ""}`} />
          ))}
        </div>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {right >= 15
          ? "The two agree to the last digit or so."
          : right === 0
            ? "The first has no digit right. Every digit was lost in the subtraction."
            : `About ${right} of 16 digits are right. The two numbers being subtracted share the first ${16 - right} or so, and those cancel.`}{" "}
        A filled cell is a digit that is right.
      </p>
    </div>
  );
}
