"use client";

import { useState } from "react";
import { encode, fits, hex2, NUMBERS, type Order, TEXTS, toBytes, uPlus } from "@/lib/viz/bytes";
import { Choice, Readout, Reading } from "./controls";

type Mode = "Text" | "A number";
const MODES: Mode[] = ["Text", "A number"];
const WIDTHS = [2, 4, 8] as const;
const ORDERS: Order[] = ["little", "big"];
const BASE = 0x1000;

const cell = "flex flex-col items-center gap-0.5 border-r border-b border-hairline px-1 py-1.5 font-mono";

/** One byte in memory: its address above and its value in hex below. */
function MemoryCell({ address, value, label }: { address: number; value: number; label: string }) {
  return (
    <li className={cell} aria-label={label}>
      <span className="text-mono-label text-ink-faint">{address.toString(16)}</span>
      <span className="text-small text-ink">{hex2(value)}</span>
    </li>
  );
}

const numberText = (x: number) => (Math.abs(x) >= 4096 ? `0x${x.toString(16)}` : String(x)).replace("-", "−");

/**
 * Bytes in memory, a cell for each with its address. Text is shown a
 * character at a time, each with its code point and the one to four bytes
 * UTF-8 gives it, the leading byte saying how many follow; a number is
 * shown as the bytes of int.to_bytes, in either order and at three widths.
 * Built for the lesson on bytes, text and byte order.
 */
export function ByteView() {
  const [mode, setMode] = useState<Mode>("Text");
  const [text, setText] = useState<(typeof TEXTS)[number]>("café");
  const [x, setX] = useState<(typeof NUMBERS)[number]>(258);
  const [width, setWidth] = useState<(typeof WIDTHS)[number]>(4);
  const [order, setOrder] = useState<Order>("little");

  if (mode === "Text") {
    const chars = encode(text);
    const total = chars.reduce((n, c) => n + c.bytes.length, 0);
    let address = BASE;
    return (
      <div className="flex flex-col gap-4">
        <Choice label="Show" options={MODES} value={mode} onChange={setMode} />
        <Choice label="Text" options={TEXTS} value={text} onChange={setText} />
        <ol aria-label={`The UTF-8 bytes of ${text}`} className="flex flex-wrap border-t border-l border-hairline">
          {chars.flatMap((c) =>
            c.bytes.map((b, k) => {
              const at = address++;
              return (
                <MemoryCell
                  key={at}
                  address={at}
                  value={b}
                  label={`Address ${at.toString(16)}: ${hex2(b)}, ${k === 0 ? `the first byte of ${c.char}` : `byte ${k + 1} of ${c.char}`}`}
                />
              );
            }),
          )}
        </ol>
        <div role="region" aria-label="Characters and their bytes" tabIndex={0} className="overflow-x-auto">
          <table className="w-full border-collapse font-mono text-small">
            <caption className="sr-only">Each character, its code point and its UTF-8 bytes</caption>
            <thead>
              <tr className="border-b border-hairline text-left text-ink-faint">
                <th scope="col" className="py-1 pr-4 font-normal">
                  Character
                </th>
                <th scope="col" className="py-1 pr-4 font-normal">
                  Code point
                </th>
                <th scope="col" className="py-1 font-normal">
                  Bytes
                </th>
              </tr>
            </thead>
            <tbody>
              {chars.map((c, i) => (
                <tr key={i} className="border-b border-hairline text-ink">
                  <th scope="row" className="py-1 pr-4 text-left font-normal">
                    {c.char}
                  </th>
                  <td className="py-1 pr-4">{uPlus(c.codePoint)}</td>
                  <td className="py-1">{c.bytes.map((b) => b.toString(2).padStart(8, "0")).join(" ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Readout className="flex flex-wrap gap-x-5 gap-y-1">
          <Reading label="Characters">{chars.length}</Reading>
          <Reading label="Bytes">{total}</Reading>
        </Readout>
        <p aria-live="polite" className="text-small text-ink-secondary">
          {chars.length === total
            ? "Every character here is ASCII, below 128, so each takes one byte whose top bit is 0."
            : `len gives ${chars.length} for the text and ${total} for its bytes. A character past ASCII takes two to four bytes: the first starts 110, 1110 or 11110, one 1 for each byte, and each byte after it starts 10.`}
        </p>
      </div>
    );
  }

  const ok = fits(x, width);
  const bytes = ok ? toBytes(x, width, order) : [];
  return (
    <div className="flex flex-col gap-4">
      <Choice label="Show" options={MODES} value={mode} onChange={setMode} />
      <Choice label="Number" options={NUMBERS} value={x} onChange={setX} render={numberText} />
      <Choice label="Bytes" options={WIDTHS} value={width} onChange={setWidth} />
      <Choice label="Order" options={ORDERS} value={order} onChange={setOrder} />
      {ok ? (
        <ol
          aria-label={`${numberText(x)} as ${width} bytes, ${order}-endian`}
          className="flex flex-wrap border-t border-l border-hairline"
        >
          {bytes.map((b, k) => (
            <MemoryCell key={k} address={BASE + k} value={b} label={`Address ${(BASE + k).toString(16)}: ${hex2(b)}`} />
          ))}
        </ol>
      ) : null}
      <Readout className="flex flex-wrap gap-x-5 gap-y-1">
        <Reading label="In Python" code>
          {ok ? `(${x}).to_bytes(${width}, "${order}"${x < 0 ? ", signed=True" : ""})` : "does not fit"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {!ok
          ? `${numberText(x)} needs more than ${width} bytes.`
          : order === "little"
            ? `Little-endian: the lowest byte, ${hex2(bytes[0])}, is at the lowest address, as on x86 and most ARM machines.`
            : `Big-endian: the highest byte, ${hex2(bytes[0])}, is at the lowest address, as in the order the digits are written and as networks send numbers.`}
        {ok && x < 0 ? " A negative number's bytes are its two's complement pattern, so −1 is every byte ff." : ""}
      </p>
    </div>
  );
}
