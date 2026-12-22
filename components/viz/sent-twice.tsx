"use client";

import { useState } from "react";
import { LOST, type Lost, type Request, REQUESTS, sendTwice } from "@/lib/viz/idempotency";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Sequence } from "./sequence";

/**
 * A request sent again because no reply came: which methods leave the server
 * as one request would have, and which do the work twice. Built for the
 * lesson on REST APIs.
 */
export function SentTwice() {
  const [request, setRequest] = useState<Request>("POST");
  const [lost, setLost] = useState<Lost>("the reply");
  const [shown, setShown] = useState(0);
  const { before, messages } = sendTwice(request, lost);
  const now = shown > 0 ? messages[shown - 1] : null;
  const orders = now?.orders ?? before;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Request"
        options={REQUESTS}
        value={request}
        onChange={(r) => {
          setRequest(r);
          setShown(0);
        }}
      />
      <Choice
        label="Lost on the way"
        options={LOST}
        value={lost}
        onChange={(l) => {
          setLost(l);
          setShown(0);
        }}
      />
      <Steps
        step={shown}
        count={messages.length + 1}
        onStep={setShown}
        where={shown === 0 ? "Not started" : `Step ${shown} of ${messages.length}`}
      />
      <Sequence
        parties={["Client", "Server"]}
        messages={messages}
        shown={shown}
        label={`A ${request}, with ${lost} lost`}
      />
      <Readout>
        <Reading label="Orders on the server">{orders.length ? orders.join(", ") : "none"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {now ? now.note : "Press Next to send the request."}
      </p>
    </div>
  );
}
