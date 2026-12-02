"use client";

import { useState } from "react";
import { gcd } from "@/lib/viz/python";
import { Label, Readout, Reading, Slider } from "./controls";

/**
 * Bars of one whole each, cut into equal parts, with the first `shaded`
 * parts filled with the accent and the `more` after them filled grey.
 */
export function Bars({
  parts,
  shaded,
  more = 0,
  label,
}: {
  parts: number;
  shaded: number;
  more?: number;
  label: string;
}) {
  const wholes = Math.max(1, Math.ceil((shaded + more) / parts));
  const described = `${shaded}${more ? ` and ${more} more` : ""} of ${parts} equal parts${wholes > 1 ? `, over ${wholes} wholes` : ""}`;
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div role="img" aria-label={described} className="flex flex-col gap-1">
        {Array.from({ length: wholes }, (_, whole) => (
          <div
            key={whole}
            className="grid h-8 border-t border-l border-hairline"
            style={{ gridTemplateColumns: `repeat(${parts}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: parts }, (_, i) => {
              const at = whole * parts + i;
              const fill = at < shaded ? "bg-link/40" : at < shaded + more ? "bg-hairline" : "";
              const end = at === shaded + more - 1 || (more > 0 && at === shaded - 1);
              return (
                <span
                  key={i}
                  className={`border-r border-b border-hairline transition-colors duration-150 ease-standard ${fill} ${end ? "border-r-ink" : ""}`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Equivalent fractions as lengths: a/b, and the same bar cut k times as
 * finely, with k times as many parts filled. The filled length never
 * changes. Built for the lesson on fractions.
 */
export function EquivalentFractions() {
  const [top, setTop] = useState(3);
  const [bottom, setBottom] = useState(4);
  const [k, setK] = useState(2);
  const g = gcd(top, bottom) || 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Numerator" value={top} min={0} max={2 * bottom} onChange={setTop} />
        <Slider
          label="Denominator"
          value={bottom}
          min={1}
          max={8}
          onChange={(next) => {
            setBottom(next);
            setTop((current) => Math.min(current, 2 * next));
          }}
        />
        <Slider label="Cut each part into" value={k} min={1} max={4} onChange={setK} />
      </div>
      <Bars parts={bottom} shaded={top} label={`${top}/${bottom}`} />
      <Bars parts={bottom * k} shaded={top * k} label={`${top * k}/${bottom * k}`} />
      <Readout className="flex flex-col gap-1">
        <Reading label="Same amount">{`${top}/${bottom} = ${top} × ${k} / ${bottom} × ${k} = ${top * k}/${bottom * k}`}</Reading>
        <Reading label="Simplest">
          {top === 0
            ? "0/1: nothing filled"
            : g === 1
              ? `${top}/${bottom} already, since gcd(${top}, ${bottom}) = 1`
              : `${top / g}/${bottom / g}, dividing both by gcd(${top}, ${bottom}) = ${g}`}
        </Reading>
        {top > bottom ? (
          <Reading label="Mixed">{`${Math.floor(top / bottom)} and ${top % bottom}/${bottom}, since ${top} = ${Math.floor(top / bottom)} × ${bottom} + ${top % bottom}`}</Reading>
        ) : null}
      </Readout>
    </div>
  );
}
