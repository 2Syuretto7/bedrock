"use client";

import { useState } from "react";
import { READERS, type Reader, readStream } from "@/lib/viz/event-stream";
import { Choice, Readout, Reading, Slider, Steps } from "./controls";

/** Text with its newlines shown, so that the blank line that ends an event can be seen. */
function Shown({ text }: { text: string }) {
  return text === "" ? (
    <span className="text-ink-faint">nothing</span>
  ) : (
    text.split(/(\n)/).map((part, i) =>
      part === "\n" ? (
        <span key={i} className="text-link">
          \n
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )
  );
}

/**
 * A stream of events cut into chunks of any size, and what a client has
 * read after each. Built for the lesson on streaming.
 */
export function EventStream() {
  const [size, setSize] = useState(16);
  const [reader, setReader] = useState<Reader>(READERS[0]);
  const [step, setStep] = useState(0);
  const steps = readStream(size, reader);
  const now = steps[Math.min(step, steps.length) - 1];

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Bytes in a chunk"
        value={size}
        min={6}
        max={40}
        onChange={(n) => {
          setSize(n);
          setStep(0);
        }}
      />
      <Choice
        label="The client"
        options={READERS}
        value={reader}
        onChange={(r) => {
          setReader(r);
          setStep(0);
        }}
      />
      <Steps
        step={step}
        count={steps.length + 1}
        onStep={setStep}
        where={step === 0 ? "Not started" : `Chunk ${step} of ${steps.length}`}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Chunk" code>
          <Shown text={now?.chunk ?? ""} />
        </Reading>
        <Reading label="Held back" code>
          <Shown text={now?.held ?? ""} />
        </Reading>
      </Readout>
      <div className="border border-hairline bg-raised px-4 py-3">
        <p className="font-mono text-mono-label text-ink-faint uppercase">Events read</p>
        <ol aria-live="polite" className="mt-2 flex min-h-24 flex-col gap-1 font-mono text-log">
          {(now?.events ?? []).map((e, i) => (
            <li key={i} className="whitespace-pre-wrap">
              <span className="text-ink-faint">{e.event}: </span>
              {JSON.stringify(e.data)}
            </li>
          ))}
        </ol>
      </div>
      <p className="text-small text-ink-secondary">
        {reader === READERS[0]
          ? "However the stream is cut, the client ends with the same four events, each as soon as its blank line has come."
          : "The network cuts where it likes, so a client that takes a chunk for an event breaks words or runs two together. It may still pass its tests, on a machine where each event happens to come in a chunk of its own."}
      </p>
    </div>
  );
}
