"use client";

import { useId, useState } from "react";
import { ARROW_DOMAIN, ARROW_LETTERS, arrowReport } from "@/lib/viz/discrete";
import { Choice, Label, Readout, Reading } from "./controls";

const SIZES = [3, 4, 5] as const;
const ROW = 36;
const TOP = 24;

/**
 * A function from {1, 2, 3, 4} to a set of three, four or five letters,
 * drawn as arrows. Press an element to send it to the next letter. The
 * visual says whether the function is injective, with two elements that
 * share an image when it is not, whether it is surjective, with a letter
 * nothing reaches when it is not, and, for a bijection, its inverse. Built
 * for the lesson on functions and relations.
 */
export function ArrowDiagram() {
  const head = `arrowhead${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [size, setSize] = useState<(typeof SIZES)[number]>(4);
  const [arrows, setArrows] = useState<string[]>(["b", "a", "d", "b"]);
  const codomain = ARROW_LETTERS.slice(0, size);
  const shown = arrows.map((b) => (codomain.includes(b as (typeof ARROW_LETTERS)[number]) ? b : codomain[0]));
  const report = arrowReport(shown, size);
  const height = TOP * 2 + ROW * (Math.max(size, ARROW_DOMAIN.length) - 1);
  const y = (i: number, n: number) => TOP + ((Math.max(size, ARROW_DOMAIN.length) - n) * ROW) / 2 + i * ROW;

  const turn = (i: number) => {
    const next = [...shown];
    next[i] = codomain[(codomain.indexOf(shown[i] as (typeof ARROW_LETTERS)[number]) + 1) % size];
    setArrows(next);
  };
  const resize = (n: (typeof SIZES)[number]) => {
    setSize(n);
    setArrows(arrows.map((b) => (ARROW_LETTERS.slice(0, n).includes(b as (typeof ARROW_LETTERS)[number]) ? b : "a")));
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Size of B" options={SIZES} value={size} onChange={resize} />
      <div className="flex flex-col gap-2">
        <Label>Send each element on</Label>
        <div role="group" aria-label="The elements of A" className="flex flex-wrap gap-1">
          {ARROW_DOMAIN.map((a, i) => (
            <button
              key={a}
              type="button"
              onClick={() => turn(i)}
              aria-label={`f(${a}) = ${shown[i]}: press to send ${a} to the next element of B`}
              className="min-h-8 rounded-control border border-hairline px-2.5 py-1 font-mono text-small text-ink-secondary transition-colors duration-150 ease-standard hover:bg-raised hover:text-ink"
            >
              {`f(${a}) = ${shown[i]}`}
            </button>
          ))}
        </div>
      </div>
      <svg
        viewBox={`0 0 260 ${height}`}
        role="img"
        aria-label={`Arrows from A to B: ${ARROW_DOMAIN.map((a, i) => `${a} to ${shown[i]}`).join(", ")}`}
        className="w-full max-w-[320px]"
      >
        <text x="40" y="14" className="fill-ink-faint font-mono text-[11px]">
          A
        </text>
        <text x="212" y="14" className="fill-ink-faint font-mono text-[11px]">
          B
        </text>
        {ARROW_DOMAIN.map((a, i) => {
          const j = codomain.indexOf(shown[i] as (typeof ARROW_LETTERS)[number]);
          return (
            <line
              key={`line${a}`}
              x1="56"
              y1={y(i, ARROW_DOMAIN.length)}
              x2="200"
              y2={y(j, size)}
              className="stroke-ink-secondary"
              markerEnd={`url(#${head})`}
            />
          );
        })}
        <defs>
          <marker id={head} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" className="fill-ink-secondary" />
          </marker>
        </defs>
        {ARROW_DOMAIN.map((a, i) => (
          <text key={a} x="40" y={y(i, ARROW_DOMAIN.length) + 4} className="fill-ink font-mono text-[13px]">
            {a}
          </text>
        ))}
        {codomain.map((b, j) => {
          const reached = shown.includes(b);
          return (
            <text
              key={b}
              x="210"
              y={y(j, size) + 4}
              className={`font-mono text-[13px] ${reached ? "fill-ink" : "fill-ink-faint"}`}
            >
              {reached ? b : `${b} (missed)`}
            </text>
          );
        })}
      </svg>
      <Readout className="flex flex-col gap-1">
        <Reading label="f as a dict" code>
          {`{${ARROW_DOMAIN.map((a, i) => `${a}: '${shown[i]}'`).join(", ")}}`}
        </Reading>
        <Reading label="Image">{`{${report.image.join(", ")}}`}</Reading>
        <Reading label="Injective">
          {report.injective
            ? "yes: no two elements share an image"
            : `no: f(${report.clash?.[0]}) = f(${report.clash?.[1]})`}
        </Reading>
        <Reading label="Surjective">
          {report.surjective ? "yes: every letter is reached" : `no: nothing goes to ${report.missed.join(", ")}`}
        </Reading>
        <Reading label="Inverse">
          {report.inverse
            ? report.inverse.map(([b, a]) => `${b} → ${a}`).join(", ")
            : "none: only a bijection can be undone"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {size === 3
          ? "Four elements and three letters: two elements must share a letter, so no function here is injective. That is the pigeonhole principle."
          : size === 5
            ? "Four elements and five letters: some letter is always missed, so no function here is surjective."
            : report.inverse
              ? "A bijection: each letter is reached by exactly one element, so the arrows can be turned round to give the inverse."
              : "Four elements and four letters: a function here is injective exactly when it is surjective. Make one that is both."}
      </p>
    </div>
  );
}
