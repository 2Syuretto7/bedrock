"use client";

import { useState } from "react";
import { apply, BITWISE_OPS, bitsOf, OP_WORDS, OPS, type Op, pattern, signed } from "@/lib/viz/bits";
import { Choice, Readout, Reading } from "./controls";

const N = 8;
const PLACES = Array.from({ length: N }, (_, i) => N - 1 - i);
const UNARY: readonly Op[] = ["~a", "a << 1", "a >> 1", "-a"];

const hex = (x: number) => "0x" + pattern(x, N).toString(16).toUpperCase().padStart(2, "0");

/** One byte as a row of eight bits, each a button when it can be changed. */
function Row({ name, value, onFlip }: { name: string; value: number; onFlip?: (place: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div
        role="group"
        aria-label={`${name}: ${bitsOf(value, N)}`}
        className="grid border-t border-l border-hairline"
        style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}
      >
        {PLACES.map((place) => {
          const on = Math.floor(pattern(value, N) / 2 ** place) % 2;
          const worth = place === N - 1 ? "−128 or 128" : String(2 ** place);
          const cell = `flex flex-col-reverse items-center gap-1 border-r border-b border-hairline py-1.5 font-mono ${
            on ? "bg-active-fill text-active-ink" : "text-ink-secondary"
          }`;
          return onFlip ? (
            <button
              key={place}
              type="button"
              aria-pressed={on === 1}
              aria-label={`${name}, bit ${place}, ${on}`}
              onClick={() => onFlip(place)}
              className={`${cell} transition-colors duration-150 ease-standard ${on ? "" : "hover:bg-raised"}`}
            >
              <span className="text-mono-label text-ink-faint">{place}</span> <span className="text-h5">{on}</span>
            </button>
          ) : (
            <span key={place} className={cell} aria-label={`bit ${place} worth ${worth}, ${on}`}>
              <span className="text-mono-label text-ink-faint">{place}</span> <span className="text-h5">{on}</span>
            </span>
          );
        })}
      </div>
      <Readout className="flex flex-wrap gap-x-5 gap-y-1">
        <Reading label={name} code>
          {bitsOf(value, N)}
        </Reading>
        <Reading label="Unsigned">{pattern(value, N)}</Reading>
        <Reading label="Signed">{String(signed(value, N)).replace("-", "−")}</Reading>
        <Reading label="Hex">{hex(value)}</Reading>
      </Readout>
    </div>
  );
}

const minus = (x: number) => String(x).replace("-", "−");

/**
 * A byte to work on bit by bit: two rows of eight bits, a and b, to flip,
 * an operation, and the result's eight bits, each row read as unsigned, as
 * two's complement and in hex. For + and − it says whether the true answer
 * fits in eight bits, read each way, and what it wraps to when it does
 * not. Built for the lesson on bitwise operations and masks, where it
 * offers the bitwise operations alone (`ops="bitwise"`).
 */
export function BitLab({ ops = "all" }: { ops?: "all" | "bitwise" }) {
  const offered = ops === "bitwise" ? BITWISE_OPS : OPS;
  const [a, setA] = useState(0b0110_0100);
  const [b, setB] = useState(0b0011_0010);
  const [op, setOp] = useState<Op>("a & b");
  const out = apply(op, a, b, N);
  const unary = UNARY.includes(op);
  const arithmetic = op === "a + b" || op === "-a" || op === "a << 1";

  const fits = (isSigned: boolean) => {
    const value = isSigned ? out.signedTrue : out.unsignedTrue;
    const shown = isSigned ? signed(out.bits, N) : out.bits;
    const ok = isSigned ? out.signedFits : out.unsignedFits;
    const reading = isSigned ? "signed" : "unsigned";
    return ok
      ? `Read as ${reading}, the answer ${minus(value)} fits.`
      : `Read as ${reading}, the true answer ${minus(value)} does not fit in 8 bits, so it wraps round to ${minus(shown)}, 256 ${
          shown > value ? "more" : "less"
        }${isSigned ? ": an overflow" : ""}.`;
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="Operation" options={offered} value={op} onChange={setOp} />
      <Row name="a" value={a} onFlip={(place) => setA((v) => v ^ (1 << place))} />
      {unary ? null : <Row name="b" value={b} onFlip={(place) => setB((v) => v ^ (1 << place))} />}
      <Row name={op} value={out.bits} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {op} gives {OP_WORDS[op]}. {arithmetic ? `${fits(false)} ${fits(true)}` : "The same eight bits, read two ways."}
      </p>
    </div>
  );
}
