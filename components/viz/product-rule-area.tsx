"use client";

import { useState } from "react";
import {
  fixed,
  PRODUCT_CASES,
  PRODUCT_NAMES,
  PRODUCT_STEPS,
  type ProductName,
  productPieces,
} from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";

/**
 * The product rule as a rectangle f by g that grows when x moves on by h:
 * a strip f·Δg along the top, a strip g·Δf down the side, and a corner
 * Δf·Δg. Divided by h, the strips tend to f·g′ and g·f′, and the corner
 * to 0. Built for the lesson on the rules of differentiation.
 */
export function ProductRuleArea() {
  const [name, setName] = useState<ProductName>("x² · x³ at 1");
  const [h, setH] = useState<number>(0.5);
  const c = PRODUCT_CASES[name];
  const p = productPieces(name, h);
  const most = productPieces(name, PRODUCT_STEPS[0]);
  const box = { w: 300, h: 220, pad: 8 };
  const scale = Math.min((box.w - 2 * box.pad) / (most.f + most.df), (box.h - 2 * box.pad) / (most.g + most.dg));
  const W = p.f * scale;
  const H = p.g * scale;
  const dW = p.df * scale;
  const dH = p.dg * scale;
  const left = box.pad;
  const bottom = box.h - box.pad;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Product" options={PRODUCT_NAMES} value={name} onChange={setName} />
      <Choice code label="h" options={[...PRODUCT_STEPS]} value={h as (typeof PRODUCT_STEPS)[number]} onChange={setH} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${box.w} ${box.h}`}
          role="img"
          aria-label={`A rectangle ${fixed(p.f)} wide and ${fixed(p.g)} tall, the value of ${c.fText} times ${c.gText} at ${c.a}. Moving x on by ${h} adds a strip ${fixed(p.fdg)} in area along the top, a strip ${fixed(p.gdf)} down the side, and a corner ${fixed(p.corner, 6)}.`}
          className="w-full max-w-[360px]"
        >
          <rect x={left} y={bottom - H} width={W} height={H} className="fill-active-fill stroke-ink-faint" />
          <rect x={left} y={bottom - H - dH} width={W} height={dH} className="fill-raised stroke-ink-secondary" />
          <rect x={left + W} y={bottom - H} width={dW} height={H} className="fill-raised stroke-ink-secondary" />
          <rect x={left + W} y={bottom - H - dH} width={dW} height={dH} className="fill-canvas stroke-ink" />
          <text x={left + W / 2} y={bottom - H / 2} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            f·g
          </text>
          {dH > 14 ? (
            <text
              x={left + W / 2}
              y={bottom - H - dH / 2 + 4}
              textAnchor="middle"
              className="fill-ink font-mono text-mono-label"
            >
              f·Δg
            </text>
          ) : null}
          {dW > 30 ? (
            <text
              x={left + W + dW / 2}
              y={bottom - H / 2}
              textAnchor="middle"
              className="fill-ink font-mono text-mono-label"
            >
              g·Δf
            </text>
          ) : null}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Δ(fg) ÷ h">
            {fixed(p.change / h, 6)}
          </Reading>
          <Reading code label="f·Δg ÷ h">
            {fixed(p.fdg / h, 6)}
          </Reading>
          <Reading code label="g·Δf ÷ h">
            {fixed(p.gdf / h, 6)}
          </Reading>
          <Reading code label="Δf·Δg ÷ h">
            {fixed(p.corner / h, 6)}
          </Reading>
          <Reading code label="(fg)′">{`${c.exactText} = ${fixed(c.exact, 6)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The shaded rectangle is f({c.a}) × g({c.a}), with f = {c.fText} and g = {c.gText}. Moving x on by {h} adds the
        strip along the top, f·Δg, the strip down the side, g·Δf, and the corner, Δf·Δg. Divided by h the two strips
        give {fixed(p.fdg / h, 4)} + {fixed(p.gdf / h, 4)}, while the corner gives only {fixed(p.corner / h, 6)}: it
        shrinks twice over, so it vanishes in the limit, leaving f·g′ + g·f′.
      </p>
    </div>
  );
}
