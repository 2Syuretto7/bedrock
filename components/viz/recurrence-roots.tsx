"use client";

import { useState } from "react";
import {
  closedForm,
  closedFormAt,
  exactish,
  RECURRENCES,
  type RecurrenceName,
  recurrenceTerms,
} from "@/lib/viz/discrete";
import { Choice, Readout, Reading, Slider } from "./controls";

const COUNT = 10;

/** A term such as 3aₙ₋₁, −2aₙ₋₂, x or −6, with its sign. */
function term(c: number, unknown: string, first: boolean): string {
  const sign = c < 0 ? (first ? "−" : " − ") : first ? "" : " + ";
  const size = unknown && Math.abs(c) === 1 ? "" : String(Math.abs(c));
  return `${sign}${size}${unknown}`;
}

/** A power such as 2ⁿ or (−1)ⁿ, with its coefficient. */
function power(coefficient: number, base: string): string {
  return `${exactish(coefficient)}·${base}ⁿ`;
}

/**
 * A second-order linear recurrence, chosen from six, with its first two
 * terms on sliders. It shows the characteristic equation, its roots, the
 * closed form fitted to a₀ and a₁, and the first ten terms worked out both
 * by the rule and by the formula, which agree. Complex roots get the terms
 * alone. Built for the lesson on recurrences.
 */
export function RecurrenceRoots() {
  const [name, setName] = useState<RecurrenceName>("Fibonacci");
  const [a0, setA0] = useState(0);
  const [a1, setA1] = useState(1);
  const { r, s } = RECURRENCES.find((rec) => rec.name === name)!;
  const terms = recurrenceTerms(r, s, a0, a1, COUNT);
  const form = closedForm(r, s, a0, a1);
  const fitted = terms.map((_, n) => closedFormAt(form, n));
  const agree = fitted.every((v, n) => v !== null && Math.abs(v - terms[n]) < 1e-6);

  const rule = `aₙ = ${term(r, "aₙ₋₁", true)}${term(s, "aₙ₋₂", false)}`;
  const equation = `x² = ${term(r, "x", true)}${term(s, "", false)}`;
  const name0 = (x: number) => (x < 0 ? `(${exactish(x)})` : exactish(x));
  const roots =
    form.kind === "complex"
      ? `none real: r² + 4s = ${r * r + 4 * s} is negative`
      : form.kind === "repeated"
        ? `${exactish(form.alpha)}, twice`
        : `${exactish(form.alpha)} and ${exactish(form.beta)}`;
  const closed =
    form.kind === "complex"
      ? "the terms cycle or spiral; this method needs real roots"
      : form.kind === "repeated"
        ? `aₙ = (${exactish(form.A)} + ${exactish(form.B)}n)·${name0(form.alpha)}ⁿ`
        : `aₙ = ${power(form.A, name0(form.alpha))} + ${power(form.B, name0(form.beta))}`;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Recurrence"
        options={RECURRENCES.map((rec) => rec.name)}
        value={name}
        onChange={(next) => setName(next as RecurrenceName)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="a₀" value={a0} min={-3} max={5} onChange={setA0} code />
        <Slider label="a₁" value={a1} min={-3} max={5} onChange={setA1} code />
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Rule">{rule}</Reading>
        <Reading label="Equation">{equation}</Reading>
        <Reading label="Roots">{roots}</Reading>
        <Reading label="Closed form">{closed}</Reading>
      </Readout>
      <table className="border-collapse font-mono text-small">
        <caption className="sr-only">The first ten terms, by the rule and by the closed form</caption>
        <thead>
          <tr className="text-ink-faint">
            <th scope="col" className="py-1 pr-4 text-left font-normal">
              n
            </th>
            <th scope="col" className="py-1 pr-4 text-left font-normal">
              By the rule
            </th>
            <th scope="col" className="py-1 text-left font-normal">
              By the formula
            </th>
          </tr>
        </thead>
        <tbody>
          {terms.map((value, n) => (
            <tr key={n} className="border-t border-hairline">
              <td className="py-1 pr-4 text-ink-faint">{n}</td>
              <td className="py-1 pr-4 text-ink">{value}</td>
              <td className="py-1 text-ink-secondary">
                {fitted[n] === null
                  ? "–"
                  : Math.abs(fitted[n]! - Math.round(fitted[n]!)) < 1e-6
                    ? Math.round(fitted[n]!)
                    : fitted[n]!.toFixed(3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {form.kind === "complex"
          ? "With complex roots the closed form needs complex numbers, so only the rule's terms are shown."
          : agree
            ? "The formula, fitted to a₀ and a₁ alone, gives every term the rule gives: both follow the same rule from the same start."
            : "The formula and the rule differ, which should never happen."}
      </p>
    </div>
  );
}
