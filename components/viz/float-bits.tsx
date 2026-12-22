"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { biasOf, show, TINY, TINY_VALUES, tinyView } from "@/lib/viz/numerical";
import { Readout, Reading } from "./controls";

const PLACES = [7, 6, 5, 4, 3, 2, 1, 0];
/** Each field, and the columns its bits fill. */
const FIELDS = [
  ["Sign", "col-span-1"],
  ["Exponent", "col-span-4"],
  ["Fraction", "col-span-3"],
] as const;
const field = (place: number) => (place === 7 ? "Sign" : place > 2 ? "Exponent" : "Fraction");
const NAMED = { "1": 0b0_0111_000, Largest: 0b0_1110_111, Infinity: 0b0_1111_000, NaN: 0b0_1111_100 } as const;

const WIDTH = 340;
const PAD = 10;
/** The line shows values from 0 to 4, where the gaps can still be seen. */
const TOP = 4;

const text = (x: number) => (Number.isNaN(x) ? "NaN" : Object.is(x, -0) ? "−0" : show(x, 10));

/**
 * An eight-bit float to flip bit by bit: its sign, four bits of exponent and
 * three of fraction, the value they stand for with the sum that gives it,
 * and where it lies among all the values from 0 to 4, whose gaps double at
 * each power of two. Built for the lesson on floating point.
 */
export function FloatBits() {
  const [bits, setBits] = useState(0b0_1000_010);
  const at = tinyView(bits);
  const x = (v: number) => PAD + (v / TOP) * (WIDTH - 2 * PAD);
  const size = Math.abs(at.value);
  const fraction = at.fraction.toString(2).padStart(TINY.fb, "0");
  const words = {
    normal: `The exponent bits say ${at.E}, less the bias of ${biasOf(TINY)}: 2 to the ${show(at.exponent)}. A 1 stands in front of the fraction.`,
    subnormal: `The exponent bits are all 0, so this is subnormal: the power stays at ${show(at.exponent)}, and a 0 stands in front of the fraction.`,
    zero: "Every bit but the sign is 0. There are two zeros, and they compare as equal.",
    infinity: "The exponent bits are all 1 and the fraction is 0: infinity, where results too large to store end up.",
    NaN: "The exponent bits are all 1 and the fraction is not 0: not a number.",
  }[at.kind];

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label={`Bits: ${bits.toString(2).padStart(8, "0")}`}
        className="grid border-t border-l border-hairline"
        style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))" }}
      >
        {/* The fields are named once, over their bits, so a button shows its bit alone and its name says the rest. */}
        {FIELDS.map(([name, columns]) => (
          <span
            key={name}
            aria-hidden
            className={`border-r border-hairline pt-1.5 text-center font-mono text-mono-label text-ink-faint uppercase ${columns}`}
          >
            {name}
          </span>
        ))}
        {PLACES.map((place) => {
          const on = Math.floor(bits / 2 ** place) % 2;
          return (
            <button
              key={place}
              type="button"
              aria-pressed={on === 1}
              aria-label={`${field(place)}, bit ${place}, ${on}`}
              onClick={() => setBits((v) => v ^ (1 << place))}
              className={`border-r border-b border-hairline py-1.5 font-mono text-h5 transition-colors duration-150 ease-standard ${
                on ? "bg-active-fill text-active-ink" : "text-ink-secondary hover:bg-raised"
              }`}
            >
              {on}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(NAMED).map(([name, value]) => (
          <Button key={name} variant="secondary" size="sm" onClick={() => setBits(value)}>
            {name}
          </Button>
        ))}
      </div>
      <Readout className="flex flex-wrap gap-x-5 gap-y-1">
        <Reading label="Kind">{at.kind}</Reading>
        <Reading label="Value">{text(at.value)}</Reading>
        {at.gap === null || at.kind === "zero" ? null : (
          <Reading label="As">
            {`${at.sign ? "−" : ""}${at.kind === "normal" ? 1 : 0}.${fraction} × 2^${show(at.exponent)}`}
          </Reading>
        )}
        {at.gap === null ? null : <Reading label="Gap to the next">{show(at.gap, 10)}</Reading>}
      </Readout>
      <svg
        viewBox={`0 0 ${WIDTH} 52`}
        role="img"
        aria-label={`Every value from 0 to 4 as a mark on a line. The gaps double at 1, 2 and 4.${size <= TOP ? ` The size of this one, ${show(size, 10)}, is marked.` : ""}`}
        className="w-full max-w-[480px]"
      >
        <line x1={x(0)} x2={x(TOP)} y1={30} y2={30} className="stroke-ink-faint" />
        {TINY_VALUES.filter((v) => v <= TOP).map((v) => (
          <line key={v} x1={x(v)} x2={x(v)} y1={22} y2={30} className="stroke-ink-secondary" strokeWidth={0.8} />
        ))}
        {[0, 1, 2, 4].map((v) => (
          <text
            key={v}
            x={x(v)}
            y={46}
            textAnchor={v === 0 ? "start" : v === TOP ? "end" : "middle"}
            className="fill-ink-faint font-mono text-mono-label"
          >
            {v}
          </text>
        ))}
        {size <= TOP ? (
          <path d={`M${x(size)},20 l-5,-9 l10,0 z`} className="fill-link" />
        ) : (
          <text x={x(TOP)} y={12} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {at.kind === "NaN" ? "nowhere on the line" : "off to the right"}
          </text>
        )}
      </svg>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {words} The triangle marks the size of the value.
      </p>
    </div>
  );
}
