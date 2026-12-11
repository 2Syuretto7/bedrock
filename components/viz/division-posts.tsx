"use client";

import { useState } from "react";
import { floorDiv, mod } from "@/lib/viz/python";
import { Readout, Reading, Slider } from "./controls";

const LOW = -40;
const HIGH = 40;
const at = (n: number) => `${((n - LOW) / (HIGH - LOW)) * 100}%`;

/**
 * The division theorem on the number line: posts at every multiple of b,
 * a dot at a, and the remainder as the distance from the post at or before
 * a. Built for the lesson on division; a and b are sliders, and a may be
 * negative, which shows why Python's // rounds down.
 */
export function DivisionPosts() {
  const [a, setA] = useState(-7);
  const [b, setB] = useState(2);
  const q = floorDiv(a, b);
  const r = mod(a, b);
  const post = q * b;
  const posts = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).filter((n) => mod(n, b) === 0);
  const towardsZero = Math.trunc(a / b);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="a, the number" value={a} min={-30} max={30} onChange={setA} />
        <Slider code label="b, the gap between posts" value={b} min={1} max={10} onChange={setB} />
      </div>
      <div
        role="img"
        aria-label={`Posts at every multiple of ${b}. ${a} lies ${r} past the post at ${post}.`}
        className="relative mx-3 h-24"
      >
        <span className="absolute top-12 right-0 left-0 border-t border-ink-faint" />
        {posts.map((n) => (
          <span
            key={n}
            className={`absolute top-9 h-6 border-l ${n === post ? "border-link" : "border-ink-faint"}`}
            style={{ left: at(n) }}
          />
        ))}
        <span
          className="absolute top-[2.875rem] h-1.5 bg-link transition-all duration-150 ease-standard"
          style={{ left: at(post), width: `${(r / (HIGH - LOW)) * 100}%` }}
        />
        <span
          className="absolute top-[2.75rem] size-2.5 -translate-x-1/2 rounded-full border border-ink bg-canvas"
          style={{ left: at(a) }}
        />
        <span
          className="absolute top-2 -translate-x-1/2 font-mono text-mono-label whitespace-nowrap text-ink"
          style={{ left: at(a) }}
        >
          a = {a}
        </span>
        <span
          className="absolute top-16 -translate-x-1/2 font-mono text-mono-label whitespace-nowrap text-link"
          style={{ left: at(post) }}
        >
          post {post}
        </span>
        <span className="absolute top-16 left-0 -translate-x-1/2 font-mono text-mono-label text-ink-faint">{LOW}</span>
        <span className="absolute top-16 right-0 translate-x-1/2 font-mono text-mono-label text-ink-faint">{HIGH}</span>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Theorem">{`${a} = ${q} × ${b} + ${r}, and 0 ≤ ${r} < ${b}`}</Reading>
        <Reading label="Python">{`divmod(${a}, ${b}) == (${q}, ${r})`}</Reading>
        {a < 0 && r !== 0 ? (
          <span className="font-sans text-ink-secondary">
            Rounding towards zero, as C and JavaScript do, would give {towardsZero} and {a - towardsZero * b}: a
            negative remainder, which the theorem does not allow.
          </span>
        ) : null}
      </Readout>
    </div>
  );
}
