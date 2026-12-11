"use client";

import { useState } from "react";
import {
  declaration,
  type FieldOrder,
  layoutStruct,
  ORDERS,
  ordered,
  paddingOf,
  sizeOf,
  STRUCTS,
} from "@/lib/viz/structs";
import { Choice, CodeLines, Readout, Reading } from "./controls";

const TITLES = STRUCTS.map((s) => s.title);

/**
 * A C struct laid out byte by byte as gcc lays it out on 64-bit Linux: each
 * field at its offset, the padding bytes the compiler leaves so that each
 * field starts at a multiple of its alignment, and the padding at the end
 * that keeps every element of an array aligned. Reordering the fields shows
 * how much of the struct was padding. Built for the lesson on structs.
 */
export function StructLayout() {
  const [title, setTitle] = useState(TITLES[0]);
  const [order, setOrder] = useState<FieldOrder>("As written");
  const spec = STRUCTS.find((s) => s.title === title)!;
  const fields = ordered(spec.fields, order);
  const layout = layoutStruct(fields);
  const padding = paddingOf(layout);
  const fieldBytes = fields.reduce((n, f) => n + sizeOf(f), 0);
  const cells = Array.from({ length: layout.size }, (_, at) => {
    const owner = layout.fields.find((f) => at >= f.offset && at < f.offset + f.size);
    return { at, owner: owner?.field.name ?? null };
  });
  const firstGap = layout.fields.find((f) => f.padBefore > 0);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Struct" options={TITLES} value={title} onChange={setTitle} />
      <Choice label="Fields" options={[...ORDERS]} value={order} onChange={setOrder} />
      <CodeLines lines={declaration(spec.tag, fields)} label={`struct ${spec.tag}, in C`} />
      <ol
        aria-label={`The ${layout.size} bytes of struct ${spec.tag}, in order`}
        className="grid grid-cols-8 border-t border-l border-hairline"
      >
        {cells.map(({ at, owner }) => (
          <li
            key={at}
            aria-label={`Offset ${at}: ${owner ?? "padding"}`}
            className={`flex min-w-0 flex-col items-center gap-0.5 border-r border-b border-hairline px-1 py-1.5 font-mono transition-colors duration-150 ease-standard ${
              owner ? "bg-active-fill text-active-ink" : "text-ink-faint"
            }`}
          >
            <span className="text-mono-label text-ink-faint">{at}</span>
            <span className="max-w-full truncate text-mono-label">{owner ?? "pad"}</span>
          </li>
        ))}
      </ol>
      <div role="region" aria-label="Fields" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            Each field, its size, its alignment, the padding before it and its offset
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              {["Field", "Bytes", "Padding before", "Offset"].map((h) => (
                <th key={h} scope="col" className="py-1 pr-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {layout.fields.map((f) => (
              <tr key={f.field.name} className="border-b border-hairline text-ink">
                <th scope="row" className="py-1 pr-3 text-left font-normal">
                  {f.field.name}
                </th>
                <td className="py-1 pr-3">{f.size}</td>
                <td className="py-1 pr-3">{f.padBefore}</td>
                <td className="py-1">{f.offset}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Fields" code>
          {fieldBytes} bytes
        </Reading>
        <Reading label="Padding" code>
          {padding} bytes{layout.padEnd > 0 ? `, ${layout.padEnd} of them at the end` : ""}
        </Reading>
        <Reading label={`sizeof(struct ${spec.tag})`} code>
          {layout.size}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Filled bytes belong to a field; bytes marked pad are padding, which no field uses.{" "}
        {firstGap
          ? `${firstGap.field.name} needs an offset that is a multiple of ${firstGap.size / (firstGap.field.count ?? 1)}, so ${firstGap.padBefore} ${firstGap.padBefore === 1 ? "byte is" : "bytes are"} skipped before it.`
          : "No field needs padding before it."}{" "}
        {layout.padEnd > 0
          ? `The size is raised to the next multiple of ${layout.align}, the largest alignment, so that the next struct in an array starts aligned.`
          : `The size is already a multiple of ${layout.align}, the largest alignment.`}
      </p>
    </div>
  );
}
