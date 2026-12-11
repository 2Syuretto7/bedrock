"use client";

import { useState } from "react";
import { formatOf, hex2, type Order, packRecord, RECORDS } from "@/lib/viz/bytes";
import { Choice, Readout, Reading, Slider } from "./controls";

const TITLES = RECORDS.map((r) => r.title);
const ORDERS: Order[] = ["little", "big"];

const minus = (x: number | string) => String(x).replace("-", "−");
const literal = (v: number | string) => (typeof v === "string" ? `b"${v}"` : String(v));

/**
 * A binary record laid out byte by byte, as struct.pack lays it out: each
 * field's bytes at their offsets, in the byte order chosen, with the call
 * that makes them. A slider moves one field through a few values, so the
 * learner sees which bytes change and where the lowest byte goes in each
 * order. Built for the lesson on byte order and binary formats.
 */
export function StructPacker() {
  const [title, setTitle] = useState(TITLES[0]);
  const [order, setOrder] = useState<Order>("little");
  const spec = RECORDS.find((r) => r.title === title)!;
  const [pick, setPick] = useState(spec.choices.indexOf(Number(spec.values[spec.vary])));
  const index = Math.min(Math.max(pick, 0), spec.choices.length - 1);
  const values = spec.values.map((v, i) => (i === spec.vary ? spec.choices[index] : v));
  const fields = packRecord(spec, values, order);
  const format = formatOf(spec, order);
  const varied = spec.fields[spec.vary];
  const total = fields.reduce((n, f) => n + f.bytes.length, 0);
  const wide = fields.find((f) => f.field.code !== "4s" && f.bytes.length > 1 && f.field === varied) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Record"
        options={TITLES}
        value={title}
        onChange={(t) => {
          setTitle(t);
          const next = RECORDS.find((r) => r.title === t)!;
          setPick(next.choices.indexOf(Number(next.values[next.vary])));
        }}
      />
      <Choice label="Byte order" options={ORDERS} value={order} onChange={setOrder} />
      <Slider
        code
        label={varied.name}
        value={index}
        min={0}
        max={spec.choices.length - 1}
        onChange={setPick}
        display={minus(spec.choices[index])}
      />
      <ol
        aria-label={`The ${total} bytes of the record, in order`}
        className="flex flex-wrap border-t border-l border-hairline"
      >
        {fields.flatMap((f) =>
          f.bytes.map((b, k) => {
            const changes = f.field === varied;
            return (
              <li
                key={`${f.field.name}-${k}`}
                aria-label={`Offset ${f.offset + k}: ${hex2(b)}, byte ${k + 1} of ${f.field.name}`}
                className={`flex flex-col items-center gap-0.5 border-r border-b border-hairline px-1.5 py-1.5 font-mono transition-colors duration-150 ease-standard ${
                  changes ? "bg-active-fill text-active-ink" : "text-ink"
                }`}
              >
                <span className="text-mono-label text-ink-faint">{f.offset + k}</span>
                <span className="text-small">{hex2(b)}</span>
                <span className="text-mono-label text-ink-faint">{f.field.name}</span>
              </li>
            );
          }),
        )}
      </ol>
      <div role="region" aria-label="Fields" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each field, its format code, its offset, its bytes and its value</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              {["Field", "Code", "Offset", "Bytes", "Value"].map((h) => (
                <th key={h} scope="col" className="py-1 pr-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map((f, i) => (
              <tr key={f.field.name} className="border-b border-hairline text-ink">
                <th scope="row" className="py-1 pr-3 text-left font-normal">
                  {f.field.name}
                </th>
                <td className="py-1 pr-3">{f.field.code}</td>
                <td className="py-1 pr-3">{f.offset}</td>
                <td className="py-1 pr-3 whitespace-nowrap">{f.bytes.map(hex2).join(" ")}</td>
                <td className="py-1">{minus(literal(values[i]))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="In Python" code>
          {`struct.pack("${format}", ${values.map(literal).join(", ")})`}
        </Reading>
        <Reading label="calcsize" code>
          {total}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The filled bytes are {varied.name}&rsquo;s.{" "}
        {wide
          ? order === "little"
            ? `Little-endian: its lowest byte, ${hex2(wide.bytes[0])}, comes first, at offset ${wide.offset}.`
            : `Big-endian: its highest byte, ${hex2(wide.bytes[0])}, comes first, at offset ${wide.offset}, as the number is written.`
          : ""}{" "}
        {Number(values[spec.vary]) < 0 ? "A negative value's bytes are its two's complement pattern." : ""}
      </p>
    </div>
  );
}
