"use client";

import { useState } from "react";
import { type Api, APIS, callApi, type Kind, KINDS, type Says, SAYS } from "@/lib/viz/cors";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Sequence } from "./sequence";

/**
 * A page calls an API, and the browser stands between: when it asks first,
 * what it sends and what it keeps from the page. Built for the lesson on
 * authentication.
 */
export function CrossOrigin() {
  const [api, setApi] = useState<Api>(APIS[1]);
  const [kind, setKind] = useState<Kind>(KINDS[0]);
  const [says, setSays] = useState<Says>(SAYS[0]);
  const [shown, setShown] = useState(0);
  const { messages, done, read } = callApi(api, kind, says);
  const again =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setShown(0);
    };
  const over = shown === messages.length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The API is at" options={APIS} value={api} onChange={again(setApi)} />
      <Choice label="The page sends" options={KINDS} value={kind} onChange={again(setKind)} />
      <Choice label="The API says" options={SAYS} value={says} onChange={again(setSays)} />
      <Steps
        step={shown}
        count={messages.length + 1}
        onStep={setShown}
        where={shown === 0 ? "Not started" : `Step ${shown} of ${messages.length}`}
      />
      <Sequence
        parties={["Page", "Browser", "API"]}
        messages={messages}
        shown={shown}
        label={`A page of shop.example calls ${api}`}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="The API did the work">{over ? (done ? "yes" : "no") : "not yet"}</Reading>
        <Reading label="The page has the reply">{over ? (read ? "yes" : "no") : "not yet"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {shown > 0
          ? messages[shown - 1].note
          : `A page of shop.example sends ${kind === "GET" ? "a GET" : kind} to ${api}. Press Next to follow it.`}
      </p>
    </div>
  );
}
