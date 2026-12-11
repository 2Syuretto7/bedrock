"use client";

import { useState } from "react";
import { COUNT, declaration, draw, LAYOUTS, LINE, STRUCTS, type Layout } from "@/lib/viz/layout";
import { Choice, CodeLines, Label, Readout, Reading, Toggle } from "./controls";

const NAMES = STRUCTS.map((s) => s.name);

/**
 * Sixteen records as an array of structs or a struct of arrays, drawn as
 * the 64-byte cache lines they fill, with the fields a loop reads filled
 * and every line it must fetch marked: how many bytes come from memory, and
 * how many of them the loop uses. Built for the lesson on data layout.
 */
export function CacheLines() {
  const [name, setName] = useState(NAMES[0]);
  const [layout, setLayout] = useState<Layout>(LAYOUTS[0]);
  const s = STRUCTS.find((x) => x.name === name)!;
  const [read, setRead] = useState<string[]>(["x"]);
  const reading = read.filter((f) => s.fields.some((x) => x.name === f));
  const chosen = reading.length > 0 ? reading : [s.fields[0].name];
  const { lines, fetched, used } = draw(s, layout, chosen);
  const flip = (f: string) =>
    setRead(chosen.includes(f) ? (chosen.length > 1 ? chosen.filter((x) => x !== f) : chosen) : [...chosen, f]);
  const pickStruct = (n: string) => {
    setName(n);
    setRead([STRUCTS.find((x) => x.name === n)!.fields[0].name]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="Record" options={NAMES} value={name} onChange={pickStruct} code />
        <Choice label="Layout" options={LAYOUTS} value={layout} onChange={setLayout} />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <Label>Fields the loop reads</Label>
        <div role="group" aria-label="Fields the loop reads" className="flex flex-wrap gap-1">
          {s.fields.map((f) => (
            <Toggle key={f.name} on={chosen.includes(f.name)} onClick={() => flip(f.name)}>
              {f.name}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={declaration(s, layout)} label={`The ${COUNT} records, in C++`} />
      <div
        className="flex flex-col gap-1"
        aria-label={`Memory, ${LINE} bytes to a row, one row to a cache line`}
        role="img"
      >
        {lines.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className={`w-16 shrink-0 font-mono text-mono-label uppercase ${line.fetched ? "text-ink" : "text-ink-faint"}`}
            >
              {line.fetched ? "Fetched" : "Skipped"}
            </span>
            <div className={`flex h-7 min-w-0 flex-1 border ${line.fetched ? "border-active-ink" : "border-hairline"}`}>
              {line.spans.map((span, j) => {
                const on = span.field !== null && chosen.includes(span.field);
                return (
                  <span
                    key={j}
                    title={span.field === null ? "padding" : `${span.field}[${span.index}]`}
                    style={{ width: `${(span.bytes / LINE) * 100}%` }}
                    className={`flex items-center justify-center overflow-hidden border-r border-hairline font-mono text-[10px] last:border-r-0 ${
                      span.field === null
                        ? "text-ink-faint"
                        : on
                          ? "bg-active-fill text-active-ink"
                          : "bg-raised text-ink-secondary"
                    }`}
                  >
                    {span.bytes >= 4 ? (span.field === null ? "·" : span.field[0]) : ""}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="text-small text-ink-secondary">
        Each row is one {LINE}-byte cache line. Filled cells are the fields the loop reads, letters name each field, and
        dots are padding. A line is fetched whole if the loop reads any byte of it.
      </p>
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Lines fetched">{fetched / LINE}</Reading>
        <Reading label="Bytes fetched">{fetched}</Reading>
        <Reading label="Bytes used">{used}</Reading>
        <Reading label="Used">{Math.round((used / fetched) * 100)}%</Reading>
      </Readout>
    </div>
  );
}
