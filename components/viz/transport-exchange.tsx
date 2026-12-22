"use client";

import { useState } from "react";
import { exchange, type Loss, LOSSES, PIECES, type Protocol, PROTOCOLS } from "@/lib/viz/transport";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Sequence } from "./sequence";

/**
 * The same three pieces sent by TCP and by UDP, with one lost on the way or
 * none: the learner steps through what crosses the network and sees what
 * the program at the other end has been given. Built for the lesson on the
 * network stack.
 */
export function TransportExchange() {
  const [protocol, setProtocol] = useState<Protocol>("TCP");
  const [loss, setLoss] = useState<Loss>("the second");
  const [shown, setShown] = useState(0);
  const messages = exchange(protocol, loss);
  const now = shown > 0 ? messages[shown - 1] : null;
  const given = now?.given.join("") ?? "";

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Sent by"
        options={PROTOCOLS}
        value={protocol}
        onChange={(p) => {
          setProtocol(p);
          setShown(0);
        }}
      />
      <Choice
        label="Lost on the way"
        options={LOSSES}
        value={loss}
        onChange={(l) => {
          setLoss(l);
          setShown(0);
        }}
      />
      <Steps
        step={shown}
        count={messages.length + 1}
        onStep={setShown}
        where={shown === 0 ? "Not started" : `Message ${shown} of ${messages.length}`}
      />
      <Sequence
        parties={["Client", "Server"]}
        messages={messages}
        shown={shown}
        label={`Messages between the client and the server, by ${protocol}`}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="The program has read">{given === "" ? "nothing" : `"${given}"`}</Reading>
        <Reading label="Held back">{now?.held.length ? now.held.map((h) => `"${h}"`).join(" ") : "nothing"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now
          ? now.note
          : `The client sends "${PIECES.join("")}" by ${protocol}, in ${PIECES.length} pieces. Press Next to send the first message.`}
      </p>
    </div>
  );
}
