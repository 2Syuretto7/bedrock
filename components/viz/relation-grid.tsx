"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  type Pair,
  pairName,
  presetPairs,
  RELATION_PRESETS,
  RELATION_SIZE,
  type RelationPreset,
  relationReport,
} from "@/lib/viz/discrete";
import { Label, Readout, Reading, Toggle } from "./controls";

const ELEMENTS = Array.from({ length: RELATION_SIZE }, (_, i) => i + 1);

/**
 * A relation on {1, 2, 3, 4} as a grid of pairs switched on and off: row a,
 * column b is the pair (a, b). It says which of reflexive, symmetric,
 * antisymmetric and transitive hold, with the pair that breaks each one
 * that does not, and then the classes of an equivalence relation or the
 * edges of a partial order's Hasse diagram. Built for the lesson on
 * relations.
 */
export function RelationGrid() {
  const [pairs, setPairs] = useState<Pair[]>(presetPairs("Same parity").filter(([a, b]) => !(a === 3 && b === 1)));
  const has = (a: number, b: number) => pairs.some(([x, y]) => x === a && y === b);
  const flip = (a: number, b: number) =>
    setPairs(has(a, b) ? pairs.filter(([x, y]) => !(x === a && y === b)) : [...pairs, [a, b] as const]);
  const report = relationReport(pairs);
  const listed = [...pairs].sort((p, q) => p[0] - q[0] || p[1] - q[1]);

  const lines = [
    {
      label: "Reflexive",
      text: report.notReflexive === null ? "yes" : `no: (${report.notReflexive}, ${report.notReflexive}) is missing`,
    },
    {
      label: "Symmetric",
      text:
        report.notSymmetric === null
          ? "yes"
          : `no: ${pairName(report.notSymmetric)} without ${pairName([report.notSymmetric[1], report.notSymmetric[0]])}`,
    },
    {
      label: "Antisymmetric",
      text:
        report.notAntisymmetric === null
          ? "yes"
          : `no: ${pairName(report.notAntisymmetric)} and ${pairName([report.notAntisymmetric[1], report.notAntisymmetric[0]])}`,
    },
    {
      label: "Transitive",
      text:
        report.notTransitive === null
          ? "yes"
          : `no: ${pairName(report.notTransitive[0])} and ${pairName(report.notTransitive[1])} without ${pairName([report.notTransitive[0][0], report.notTransitive[1][1]])}`,
    },
  ];
  const verdict = report.classes
    ? `An equivalence relation. Its classes are ${report.classes.map((c) => `{${c.join(", ")}}`).join(", ")}: every element is in exactly one.`
    : report.covers
      ? `A partial order. Its Hasse diagram has ${report.covers.length === 0 ? "no edges" : `the edges ${report.covers.map(([a, b]) => `${a}–${b}`).join(", ")}, each from an element up to one just above it`}.`
      : "Neither an equivalence relation nor a partial order.";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>Pairs: row a, column b</Label>
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">Each pair (a, b) of the set 1 to 4, pressed when a is related to b</caption>
          <thead>
            <tr>
              <th scope="col" className="w-8 py-1 text-left font-normal text-ink-faint">
                <span className="sr-only">a</span>
              </th>
              {ELEMENTS.map((b) => (
                <th key={b} scope="col" className="w-12 py-1 text-left font-normal text-ink-faint">
                  {b}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ELEMENTS.map((a) => (
              <tr key={a}>
                <th scope="row" className="py-1 pr-2 text-left font-normal text-ink-faint">
                  {a}
                </th>
                {ELEMENTS.map((b) => (
                  <td key={b} className="py-0.5 pr-1">
                    <Toggle
                      on={has(a, b)}
                      onClick={() => flip(a, b)}
                      label={`Pair (${a}, ${b}): ${has(a, b) ? "in" : "not in"}`}
                    >
                      {has(a, b) ? "in" : "–"}
                    </Toggle>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Start from</Label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(RELATION_PRESETS) as RelationPreset[]).map((name) => (
            <Button key={name} variant="secondary" size="sm" onClick={() => setPairs(presetPairs(name))}>
              {name}
            </Button>
          ))}
        </div>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="R">{listed.length === 0 ? "∅" : `{${listed.map(pairName).join(", ")}}`}</Reading>
        {lines.map((line) => (
          <Reading key={line.label} label={line.label}>
            {line.text}
          </Reading>
        ))}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict}
      </p>
    </div>
  );
}
