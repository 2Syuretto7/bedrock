"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CODER_LETTERS,
  CODER_MODEL_NAMES,
  CODER_MOST,
  type CoderModel,
  coderView,
  inBits,
  show,
} from "@/lib/viz/information";
import { Choice, Label, Readout, Reading } from "./controls";

const WIDTH = 340;

/**
 * An arithmetic coder. Each letter added keeps its own share of the
 * interval; the strip shows the interval as it stands, cut for the letter
 * that may come next, and the part of it that the shortest bits name.
 * Likely letters shrink it little, so they cost little. Built for the
 * lesson on compression.
 */
export function ArithmeticCoder() {
  const [model, setModel] = useState<CoderModel>(CODER_MODEL_NAMES[0]);
  const [message, setMessage] = useState("aab");
  const at = coderView(model, message);
  const full = message.length === CODER_MOST;
  const x = (share: number) => 2 + share * (WIDTH - 4);
  const starts = at.parts.map((_, i) => at.parts.slice(0, i).reduce((a, b) => a + b, 0));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Model" options={CODER_MODEL_NAMES} value={model} onChange={setModel} />
      <div className="flex flex-col gap-2">
        <Label>Add a letter</Label>
        <div className="flex flex-wrap gap-2">
          {CODER_LETTERS.map((letter) => (
            <Button
              key={letter}
              variant="secondary"
              size="sm"
              aria-disabled={full}
              onClick={() => !full && setMessage(message + letter)}
            >
              {letter}
            </Button>
          ))}
          <Button
            variant="secondary"
            size="sm"
            aria-disabled={message === ""}
            onClick={() => message !== "" && setMessage(message.slice(0, -1))}
          >
            Undo
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-disabled={message === ""}
            onClick={() => message !== "" && setMessage("")}
          >
            Start again
          </Button>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} 74`}
        role="img"
        aria-label={`The interval from ${at.low} to ${at.high}, cut in the shares ${CODER_LETTERS.map((letter, i) => `${letter} ${show(at.parts[i])}`).join(", ")} for the next letter. The part named by the bits runs from ${show(100 * at.from, 0)} to ${show(100 * at.to, 0)} per cent of the way along.`}
        className="w-full max-w-[420px]"
      >
        {CODER_LETTERS.map((letter, i) => (
          <g key={letter}>
            <rect
              x={x(starts[i])}
              y={4}
              width={x(starts[i] + at.parts[i]) - x(starts[i])}
              height={30}
              className="fill-raised stroke-ink-secondary"
            />
            <text
              x={x(starts[i] + at.parts[i] / 2)}
              y={24}
              textAnchor="middle"
              className="fill-ink font-mono text-small"
            >
              {letter}
            </text>
          </g>
        ))}
        <rect x={x(at.from)} y={40} width={Math.max(x(at.to) - x(at.from), 1)} height={8} className="fill-link" />
        <text x={2} y={66} className="fill-ink-faint font-mono text-mono-label">
          {at.low}
        </text>
        <text x={WIDTH - 2} y={66} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
          {at.high}
        </text>
      </svg>
      <Readout className="flex min-w-0 flex-col gap-2">
        <Reading label="Message">{message || "nothing yet"}</Reading>
        <Reading label="Interval">{`${at.low} to ${at.high}`}</Reading>
        <Reading label="Total surprise">{inBits(at.cost)}</Reading>
        <Reading label="Shortest bits inside">
          {at.bits ? `${at.bits} (${at.bits.length} long)` : "none needed"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {message === ""
          ? "Before any letter the interval is everything from 0 to 1."
          : `The interval's width is the message's chance under the model, so its surprise is ${inBits(at.cost)}. At most ${inBits(at.enough)} can always name a part of it, and here ${at.bits.length} ${at.bits.length === 1 ? "does" : "do"}.`}{" "}
        The strip is the whole interval, stretched to fit, and the bar under it the part the bits name.
      </p>
    </div>
  );
}
