"use client";

import { useId, useState } from "react";
import { index, sliceIndexes, strRepr } from "@/lib/viz/python";
import { Choice, Label, Readout, Slider, Toggle } from "./controls";

/** A slider for one end of a slice, which can also be left out. */
function End({
  label,
  value,
  length,
  onChange,
}: {
  label: string;
  value: number | null;
  length: number;
  onChange: (value: number | null) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Slider
        code
        label={label}
        value={value ?? 0}
        min={-length}
        max={length}
        onChange={onChange}
        display={value === null ? "left out" : value}
      />
      <div>
        <Toggle on={value === null} onClick={() => onChange(value === null ? 0 : null)}>
          Leave it out
        </Toggle>
      </div>
    </div>
  );
}

/**
 * A string's characters with their indexes from the front and the back,
 * and the ones s[i] or s[start:stop:step] picks out, numbered in the
 * order the slice takes them. Built for the lesson on indexing; type any
 * word.
 */
export function StringSlicer() {
  const id = useId();
  const [word, setWord] = useState("bedrock");
  const [mode, setMode] = useState<"s[i]" | "s[start:stop:step]">("s[start:stop:step]");
  const [i, setI] = useState(-1);
  const [start, setStart] = useState<number | null>(0);
  const [stop, setStop] = useState<number | null>(3);
  const [step, setStep] = useState(1);
  const n = word.length;
  const clampEnd = (v: number | null) => (v === null ? null : Math.max(-n, Math.min(n, v)));
  const at = Math.max(-n - 1, Math.min(n, i));

  const picked =
    mode === "s[i]"
      ? index(word, at).ok
        ? [at < 0 ? at + n : at]
        : []
      : sliceIndexes(n, clampEnd(start), clampEnd(stop), step);
  const code =
    mode === "s[i]" ? `s[${at}]` : `s[${clampEnd(start) ?? ""}:${clampEnd(stop) ?? ""}${step === 1 ? "" : `:${step}`}]`;
  const outcome = mode === "s[i]" ? index(word, at) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={id} className="flex flex-col gap-2">
          <Label>The string s</Label>
          <input
            id={id}
            value={word}
            maxLength={12}
            onChange={(event) => setWord(event.target.value)}
            className="h-10 w-full border border-input bg-transparent px-3 font-mono text-small text-ink hover:border-control-hover"
          />
        </label>
        <Choice label="Take" options={["s[i]", "s[start:stop:step]"] as const} value={mode} onChange={setMode} />
      </div>
      {mode === "s[i]" ? (
        <Slider code label="i" value={at} min={-n - 1} max={n} onChange={setI} />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <End label="start" value={start} length={n} onChange={setStart} />
          <End label="stop" value={stop} length={n} onChange={setStop} />
          <Choice code label="step" options={[1, 2, 3, -1, -2]} value={step} onChange={setStep} />
        </div>
      )}
      <div
        role="img"
        aria-label={`The characters of ${strRepr(word)}, with ${picked.length} picked out`}
        className="overflow-hidden"
      >
        <div
          className="grid font-mono"
          style={{
            gridTemplateColumns: `repeat(${Math.max(n, 1)}, minmax(0, 2.75rem))`,
          }}
        >
          {[...word].map((c, k) => {
            const order = picked.indexOf(k);
            const on = order >= 0;
            return (
              <div key={k} className="flex flex-col items-center gap-1">
                <span className="text-mono-label text-ink-faint">{k}</span>
                <span
                  className={`flex h-10 w-full items-center justify-center border border-hairline text-body transition-colors duration-150 ease-standard ${
                    on ? "border-active-ink bg-active-fill text-active-ink" : "text-ink"
                  } ${k > 0 ? "-ml-px" : ""}`}
                >
                  {c === " " ? "␣" : c}
                </span>
                <span className="text-mono-label text-ink-faint">{k - n}</span>
                <span className="h-4 text-mono-label text-link">{on && mode !== "s[i]" ? order + 1 : ""}</span>
              </div>
            );
          })}
        </div>
      </div>
      <Readout className="flex flex-col gap-1 border border-hairline bg-raised px-4 py-3">
        <span className="break-all">
          <span className="text-ink-faint">{">>> "}</span>
          {code}
        </span>
        {outcome && !outcome.ok ? (
          <span className="text-error">{outcome.error}</span>
        ) : (
          <span className="break-all">{strRepr(picked.map((k) => word[k]).join(""))}</span>
        )}
        {mode !== "s[i]" ? (
          <span className="font-sans text-ink-secondary">
            {picked.length === 0
              ? "Nothing: the slice walks from start towards stop, and here it is already there, or walking the wrong way."
              : `The numbers under the picked characters give the order the slice takes them${step < 0 ? ", walking backwards" : ""}.`}
          </span>
        ) : null}
      </Readout>
    </div>
  );
}
