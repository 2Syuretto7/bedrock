"use client";

import { useState } from "react";
import { firstRequest, type Handshake, HANDSHAKES } from "@/lib/viz/http";
import { Choice, Readout, Reading, Slider, Steps } from "./controls";
import { Sequence } from "./sequence";

const NAMES = ["not looked up yet", "in the cache"] as const;

/**
 * Every message between pressing Enter and the first byte of a page: DNS,
 * the connection, TLS and the request, with a clock. Built for the lesson
 * on DNS, HTTP and TLS.
 */
export function FirstRequest() {
  const [kind, setKind] = useState<Handshake>(HANDSHAKES[0]);
  const [name, setName] = useState<(typeof NAMES)[number]>(NAMES[0]);
  const [trip, setTrip] = useState(100);
  const [shown, setShown] = useState(0);
  const messages = firstRequest(kind, trip, name === NAMES[1]);
  const now = shown > 0 ? messages[shown - 1] : null;
  const total = messages[messages.length - 1].at;
  const again = <T,>(set: (value: T) => void) => {
    return (value: T) => {
      set(value);
      setShown(0);
    };
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Connection" options={HANDSHAKES} value={kind} onChange={again(setKind)} />
      <Choice label="The name is" options={NAMES} value={name} onChange={again(setName)} />
      <Slider
        label="Round trip to the server"
        value={trip}
        min={20}
        max={300}
        step={20}
        onChange={setTrip}
        display={`${trip} ms`}
      />
      <Steps
        step={shown}
        count={messages.length + 1}
        onStep={setShown}
        where={shown === 0 ? "Not started" : `Message ${shown} of ${messages.length}`}
      />
      <Sequence
        parties={["Browser", "Resolver", "Server"]}
        messages={messages}
        shown={shown}
        label="Messages from pressing Enter to the first byte of the page"
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Clock">{`${now?.at ?? 0} ms`}</Reading>
        <Reading label="First byte at">{`${total} ms`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now ? now.note : "Enter has been pressed, and nothing has left yet. Press Next to send the first message."}
      </p>
    </div>
  );
}
