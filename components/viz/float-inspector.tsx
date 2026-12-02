"use client";

import { useState } from "react";
import { exactDecimal, floatRepr } from "@/lib/viz/python";
import { Readout, Slider } from "./controls";

/** A float as typed, as stored, and whether the two are the same number. */
function Stored({ code, value }: { code: string; value: number }) {
  const exact = exactDecimal(value);
  const same = exact === floatRepr(value).replace(/\.0$/, "");
  return (
    <div className="flex flex-col gap-1 border-b border-hairline py-2 last:border-b-0">
      <span className="font-mono text-small text-ink">
        {code}
        <span className="text-ink-faint">{"  prints  "}</span>
        {floatRepr(value)}
      </span>
      <span className="font-mono text-small break-all text-ink-secondary">
        <span className="text-ink-faint uppercase">Stored </span>
        {exact}
      </span>
      <span className="font-mono text-mono-label text-ink-faint uppercase">
        {same ? "Exactly what it says" : "Rounded to the nearest float"}
      </span>
    </div>
  );
}

/**
 * What a float really holds: two tenths, their sum, and the exact value
 * behind each, so you can see why 0.1 + 0.2 == 0.3 is False and which
 * sums come out exact. Built for the lesson on floats; both numbers are
 * sliders in tenths.
 */
export function FloatInspector() {
  const [i, setI] = useState(1);
  const [j, setJ] = useState(2);
  const a = i / 10;
  const b = j / 10;
  const sum = a + b;
  const typed = (i + j) / 10;
  const equal = sum === typed;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="a" value={i} min={0} max={10} onChange={setI} display={floatRepr(a)} />
        <Slider code label="b" value={j} min={0} max={10} onChange={setJ} display={floatRepr(b)} />
      </div>
      <Readout className="flex flex-col border-y border-hairline">
        <Stored code={floatRepr(a)} value={a} />
        <Stored code={floatRepr(b)} value={b} />
        <Stored code={`${floatRepr(a)} + ${floatRepr(b)}`} value={sum} />
      </Readout>
      <Readout className="flex flex-col gap-1">
        <span>
          {`${floatRepr(a)} + ${floatRepr(b)} == ${floatRepr(typed)}`}
          <span className="text-ink-faint">{"  gives  "}</span>
          {equal ? "True" : "False"}
        </span>
        <span>
          {`math.isclose(${floatRepr(a)} + ${floatRepr(b)}, ${floatRepr(typed)})`}
          <span className="text-ink-faint">{"  gives  "}</span>
          True
        </span>
        <span className="font-sans text-ink-secondary">
          {equal
            ? "Here the rounding errors cancel, or there were none: the sum lands on the same float as the typed answer."
            : `The sum lands on a different float from ${floatRepr(typed)}, so == says False. isclose allows for the tiny difference.`}
        </span>
      </Readout>
    </div>
  );
}
