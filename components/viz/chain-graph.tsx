"use client";

import { useState } from "react";
import { CHAIN_CASES, CHAIN_NAMES, CHAIN_STEPS, type ChainName, chainRates, fixed } from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

/**
 * The chain rule as two rates multiplied: over a step h, how fast the
 * inner function u moves for each unit of x, times how fast the outer one
 * moves for each unit of u, is how fast the whole moves for each unit of
 * x. As h shrinks the two rates close in on g′(a) and f′(g(a)). Built for
 * the lesson on the chain rule.
 */
export function ChainGraph() {
  const [name, setName] = useState<ChainName>("sin(x²) at 1");
  const [h, setH] = useState<number>(0.5);
  const c = CHAIN_CASES[name];
  const r = chainRates(name, h);
  const whole = (x: number) => c.outer(c.inner(x));
  const ya = whole(c.a);
  const exact = c.innerRate * c.outerRate;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={CHAIN_NAMES} value={name} onChange={setName} />
      <Choice code label="h" options={[...CHAIN_STEPS]} value={h as (typeof CHAIN_STEPS)[number]} onChange={setH} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name.split(" at ")[0]}, the secant from x = ${c.a} to x = ${fixed(c.a + h)} with slope ${fixed(r.direct, 4)}, and the tangent at ${c.a}, dashed, with slope ${fixed(exact, 4)}.`}
        >
          {(p) => (
            <>
              <path d={p.path(whole)} fill="none" className="stroke-link" strokeWidth={2} />
              <path
                d={p.path((x) => ya + exact * (x - c.a))}
                fill="none"
                className="stroke-ink-faint"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <path
                d={p.path((x) => ya + r.direct * (x - c.a))}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
              />
              <circle cx={p.x(c.a)} cy={p.y(ya)} r={4} className="fill-ink" />
              <circle
                cx={p.x(c.a + h)}
                cy={p.y(whole(c.a + h))}
                r={4}
                className="fill-canvas stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Δu ÷ Δx">
            {fixed(r.du, 6)}
          </Reading>
          <Reading code label="Δy ÷ Δu">
            {fixed(r.dy, 6)}
          </Reading>
          <Reading label="Product">{fixed(r.product, 6)}</Reading>
          <Reading code label="Δy ÷ Δx">
            {fixed(r.direct, 6)}
          </Reading>
          <Reading
            code
            label="g′(a) · f′(g(a))"
          >{`${fixed(c.innerRate, 4)} × ${fixed(c.outerRate, 4)} = ${fixed(exact, 6)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Split the function as {c.innerText} and {c.outerText}. Over a step of {h} from x = {c.a}, u moves{" "}
        {fixed(r.du, 4)} for each unit of x, and y moves {fixed(r.dy, 4)} for each unit of u, so y moves{" "}
        {fixed(r.product, 4)} for each unit of x: the slope of the solid secant. As h shrinks the two rates close in on{" "}
        {fixed(c.innerRate, 4)} and {fixed(c.outerRate, 4)}, and their product on the slope of the dashed tangent.
      </p>
    </div>
  );
}
