"use client";

import { useState } from "react";
import {
  comprehend,
  comprehensionText,
  FILTERS,
  itemRepr,
  listText,
  MAPS,
  SOURCES,
  type SourceName,
} from "@/lib/viz/collections";
import { Choice, CodeLines, Readout, Reading } from "./controls";

const NAMES = Object.keys(SOURCES) as SourceName[];

/**
 * A list comprehension put together from three parts: the list it reads,
 * what each item becomes, and the test that decides which items are kept.
 * Every item of the old list is shown with whether the test keeps it and
 * what it becomes, beside the same work written as a loop, and the readout
 * shows the new list as Python prints it. Built for the lesson on words and
 * comprehensions.
 */
export function ComprehensionBuilder() {
  const [source, setSource] = useState<SourceName>("numbers");
  const [map, setMap] = useState("x * x");
  const [filter, setFilter] = useState("x > 6");
  const { name, variable, items } = SOURCES[source];
  const maps = Object.keys(MAPS[source]);
  const filters = Object.keys(FILTERS[source]);
  const { rows, result } = comprehend(source, map, filter);
  const loop = [
    "out = []",
    `for ${variable} in ${name}:`,
    ...(filter ? [`    if ${filter}:`, `        out.append(${map})`] : [`    out.append(${map})`]),
  ];
  const kept = rows.filter((r) => r.kept).length;

  const pick = (s: SourceName) => {
    setSource(s);
    setMap(Object.keys(MAPS[s])[1]);
    setFilter(Object.keys(FILTERS[s])[1]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="The list" options={NAMES} value={source} onChange={pick} render={(s) => SOURCES[s].name} />
      <Choice code label="Each item becomes" options={maps} value={map} onChange={setMap} />
      <Choice
        code
        label="Kept if"
        options={filters}
        value={filter}
        onChange={setFilter}
        render={(f) => f || "every item"}
      />
      <p className="font-mono text-small break-all text-ink">{`${name} = ${listText(items)}`}</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each item of {name}, whether it is kept, and what it becomes</caption>
          <thead>
            <tr className="text-left text-ink-faint">
              <th scope="col" className="border border-hairline px-2 py-1 font-normal">
                {variable}
              </th>
              <th scope="col" className="border border-hairline px-2 py-1 font-normal uppercase">
                Test
              </th>
              <th scope="col" className="border border-hairline px-2 py-1 font-normal">
                {map}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={row.kept ? "text-ink" : "text-ink-faint"}>
                <td className="border border-hairline px-2 py-1">{itemRepr(row.item)}</td>
                <td className="border border-hairline px-2 py-1">{row.kept ? "kept" : "left out"}</td>
                <td
                  className={`border px-2 py-1 ${row.kept ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline"}`}
                >
                  {row.kept ? itemRepr(row.value as string | number) : "–"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CodeLines lines={loop} label="The same list built with a loop" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Comprehension">{comprehensionText(source, map, filter)}</Reading>
        <Reading label="New list">{listText(result)}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The test keeps ${kept} of the ${items.length} items, and only those become items of the new list, in the order they came: the filter decides which items, and the expression at the front decides what each becomes. The loop below the table builds the same list in ${loop.length} lines. ${name} itself is not changed.`}
      </p>
    </div>
  );
}
