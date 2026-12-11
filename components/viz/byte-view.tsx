"use client";

import { useState } from "react";
import { encode, hex2, TEXTS, uPlus } from "@/lib/viz/bytes";
import { Choice, Readout, Reading } from "./controls";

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

/**
 * Text in memory, a cell for each byte with its address, and a character
 * at a time, each with its code point and the one to four bytes UTF-8
 * gives it, the leading byte saying how many follow. Built for the lesson
 * on bytes and text.
 */
export function ByteView() {
  const [text, setText] = useState<(typeof TEXTS)[number]>("café");
  const chars = encode(text);
  const total = chars.reduce((n, c) => n + c.bytes.length, 0);
  let address = BASE;
  return (
    <div className="flex flex-col gap-4">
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
