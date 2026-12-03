"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const NUMBERS = ["45720", "0.004572", "299792458", "3.14159", "0.0009995", "86400"] as const;

/** A number written in digits: its significant digits, and the place of the first, as a power of ten. */
function parse(text: string) {
  const point = text.includes(".") ? text.indexOf(".") : text.length;
  const all = text.replace(".", "");
  const first = all.search(/[1-9]/);
  return { digits: all.slice(first), exponent: point - 1 - first };
}

/** Rounded to n significant figures, half up, exactly, on the digits. */
function round(text: string, n: number) {
  const { digits, exponent } = parse(text);
  const padded = digits.padEnd(n + 1, "0");
  let kept = padded.slice(0, n);
  let power = exponent;
  if (Number(padded[n]) >= 5) {
    const up = String(Number(kept) + 1);
    if (up.length > n) {
      power += 1;
      kept = up.slice(0, n);
    } else kept = up;
  }
  return { kept, power };
}

/** kept × 10^(power - kept.length + 1), written out in full. */
function written(kept: string, power: number) {
  const shift = power - (kept.length - 1);
  let out: string;
  if (shift >= 0) out = kept + "0".repeat(shift);
  else if (-shift >= kept.length) out = `0.${"0".repeat(-shift - kept.length)}${kept}`;
  else out = `${kept.slice(0, kept.length + shift)}.${kept.slice(kept.length + shift)}`;
  const [whole, fraction] = out.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

/**
 * Rounding to significant figures, digit by digit: which digits count,
 * which one decides, the result in full and in scientific notation, and
 * how far it moved. Built for the lesson on estimation.
 */
export function SigFigs() {
  const [text, setText] = useState<(typeof NUMBERS)[number]>("45720");
  const [n, setN] = useState(2);
  const { digits } = parse(text);
  const { kept, power } = round(text, n);
  const result = written(kept, power);
  const exact = Number(text);
  const approx = Number(result.replace(/,/g, ""));
  const relative = Math.abs(approx - exact) / Math.abs(exact);
  // Each character of the number, with its part in the rounding.
  let seen = 0;
  const marks = [...text].map((c) => {
    if (c === ".") return { c, part: "point" as const };
    if (seen === 0 && c === "0") return { c, part: "placeholder" as const };
    seen += 1;
    return {
      c,
      part: seen <= n ? ("kept" as const) : seen === n + 1 ? ("decides" as const) : ("dropped" as const),
    };
  });

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Number" options={NUMBERS} value={text} onChange={setText} />
      <Slider label="Significant figures" value={n} min={1} max={6} onChange={setN} />
      <div
        role="img"
        aria-label={`${text}: the first ${n} significant figures are kept, and the next digit decides`}
        className="flex flex-wrap font-mono text-h4"
      >
        {marks.map((m, i) => (
          <span
            key={i}
            className={
              m.part === "kept"
                ? "bg-active-fill px-0.5 text-active-ink underline underline-offset-8"
                : m.part === "decides"
                  ? "border border-ink px-0.5 text-ink"
                  : "px-0.5 text-ink-faint"
            }
          >
            {m.c}
          </span>
        ))}
      </div>
      <p className="text-small text-ink-secondary">
        Underlined: the {n} kept. Boxed: the digit that decides
        {digits.length > n
          ? `, ${digits[n]}, so the last kept digit ${Number(digits[n]) >= 5 ? "goes up" : "stays"}`
          : ""}
        . Faint: zeros that only place the number, and digits dropped.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading label="Rounded">{result}</Reading>
        <Reading label="Scientific">
          <span>
            {kept.length > 1 ? `${kept[0]}.${kept.slice(1)}` : kept} × 10
            <sup>{power}</sup>
          </span>
        </Reading>
        <Reading label="Relative error">
          {relative === 0 ? "0: nothing was lost" : `about ${(relative * 100).toPrecision(2)} per cent`}
        </Reading>
      </Readout>
    </div>
  );
}
