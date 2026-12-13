"use client";

import { useState } from "react";
import { JOINT_NAMES, JOINT_TABLES, jointView, show } from "@/lib/viz/probability";
import { Choice, Readout, Reading } from "./controls";

/** A value for a table heading, with a real minus sign. */
const label = (v: number) => String(v).replace("-", "−");

/**
 * A joint table of X and Y with both marginals, shaded by chance. Choose
 * a value of Y to condition on: its row is picked out, and the
 * conditional law of X given that value is drawn beside the marginal law
 * of X, so you can see whether knowing Y changes anything. Built for the
 * lesson on joint distributions.
 */
export function JointTable() {
  const [name, setName] = useState(JOINT_NAMES[0]);
  const [given, setGiven] = useState<string>("Nothing");
  const t = JOINT_TABLES[name];
  const y = given === "Nothing" ? null : Number(given.replace("Y = ", "").replace("−", "-"));
  const at = jointView(name, y);
  const top = Math.max(...at.cells.flat().map((c) => c.p));
  const conditions = ["Nothing", ...t.ys.map((v) => `Y = ${label(v)}`)];
  const choose = (next: string) => {
    setName(next);
    setGiven("Nothing");
  };
  const bars = at.conditional ? Math.max(...at.conditional, ...at.px) : 1;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Joint law" options={JOINT_NAMES} value={name} onChange={choose} />
      <Choice label="Condition on" options={conditions} value={given} onChange={setGiven} />
      <p className="text-small text-ink-secondary">{t.words}</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            {`The joint law of X and Y: each cell is P(X = x, Y = y), with P(Y = y) at the end of each row and P(X = x) along the bottom.`}
          </caption>
          <thead>
            <tr className="border-b border-hairline text-ink-faint">
              <th scope="col" className="py-1 pr-2 text-left font-normal">
                y \ x
              </th>
              {t.xs.map((x) => (
                <th key={x} scope="col" className="px-1 py-1 text-center font-normal">
                  {label(x)}
                </th>
              ))}
              <th scope="col" className="py-1 pl-2 text-right font-normal">
                P(Y = y)
              </th>
            </tr>
          </thead>
          <tbody>
            {[...t.ys.keys()].reverse().map((j) => {
              const picked = y === t.ys[j];
              return (
                <tr
                  key={t.ys[j]}
                  className={`border-b border-hairline ${picked ? "bg-active-fill text-active-ink" : "text-ink"}`}
                >
                  <th scope="row" className="py-1 pr-2 text-left font-normal">
                    {label(t.ys[j])}
                    {picked ? <span className="sr-only"> (the row conditioned on)</span> : null}
                  </th>
                  {at.cellText[j].map((text, i) => (
                    <td key={i} className="relative px-1 py-1 text-center">
                      <span
                        aria-hidden="true"
                        className="absolute inset-0.5 bg-link"
                        style={{ opacity: (at.cells[j][i].p / top) * 0.35 }}
                      />
                      <span className="relative">{text}</span>
                    </td>
                  ))}
                  <td className="py-1 pl-2 text-right">{at.pyText[j]}</td>
                </tr>
              );
            })}
            <tr className="text-ink-secondary">
              <th scope="row" className="py-1 pr-2 text-left font-normal">
                P(X = x)
              </th>
              {at.pxText.map((text, i) => (
                <td key={i} className="px-1 py-1 text-center">
                  {text}
                </td>
              ))}
              <td className="py-1 pl-2 text-right">1</td>
            </tr>
          </tbody>
        </table>
      </div>
      {at.conditional ? (
        <svg
          viewBox="0 0 340 120"
          role="img"
          aria-label={`For each value of X, two bars: on the left P(X = x), on the right P(X = x | Y = ${label(y!)}). ${t.xs.map((x, i) => `At ${label(x)}: ${show(at.px[i])} and ${show(at.conditional![i])}`).join("; ")}.`}
          className="w-full max-w-[340px]"
        >
          {t.xs.map((x, i) => {
            const slot = 300 / t.xs.length;
            const left = 20 + i * slot + slot / 2;
            const h = (p: number) => (p / bars) * 80;
            return (
              <g key={x}>
                <rect
                  x={left - 13}
                  y={96 - h(at.px[i])}
                  width={11}
                  height={h(at.px[i])}
                  className="fill-none stroke-ink-secondary"
                />
                <rect
                  x={left + 2}
                  y={96 - h(at.conditional![i])}
                  width={11}
                  height={h(at.conditional![i])}
                  className="fill-link"
                />
                <text x={left} y={112} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
                  {label(x)}
                </text>
              </g>
            );
          })}
          <line x1={10} y1={96} x2={330} y2={96} className="stroke-ink-faint" />
        </svg>
      ) : null}
      <Readout className="flex min-w-0 flex-col gap-2">
        <Reading label="E[X], E[Y]">{`${show(at.ex)}, ${show(at.ey)}`}</Reading>
        <Reading label="Cov(X, Y)">{show(at.cov)}</Reading>
        <Reading label="Independent">
          {at.witness
            ? `No: P(X = ${label(at.witness.x)}, Y = ${label(at.witness.y)}) = ${show(at.witness.p)}, but P(X = ${label(at.witness.x)}) P(Y = ${label(at.witness.y)}) = ${show(at.witness.product)}`
            : "Yes: every cell is the product of its marginals"}
        </Reading>
        {at.conditional ? (
          <Reading label={`X given Y = ${label(y!)}`}>
            {`${t.xs.map((x, i) => `${label(x)}: ${at.conditionalText![i]}`).join(", ")}; mean ${show(at.conditionalMean!)}`}
          </Reading>
        ) : null}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.conditional
          ? `Given Y = ${label(y!)}, only its row is possible, so each chance in it is divided by the row's total, P(Y = ${label(y!)}) = ${at.pyText[t.ys.indexOf(y!)]}. The outlined bars are the law of X alone, the filled ones the law of X given Y = ${label(y!)}: ${at.independent ? "they match, as X and Y are independent" : "they differ, so knowing Y tells you something about X"}.`
          : `Each cell is the chance of that pair; a deeper shade means a larger chance. Adding along a row gives the marginal law of Y, and down a column the marginal law of X. Choose a value of Y to condition on.`}
      </p>
    </div>
  );
}
