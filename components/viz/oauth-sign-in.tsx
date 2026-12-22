"use client";

import { useState } from "react";
import { PARTIES, signIn, type Threat, THREATS } from "@/lib/viz/oauth";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Sequence } from "./sequence";

/**
 * Signing in with another service, step by step, with an attack or without.
 * Built for the lesson on authentication.
 */
export function OAuthSignIn() {
  const [threat, setThreat] = useState<Threat>(THREATS[0]);
  const [shown, setShown] = useState(0);
  const { messages, signedIn } = signIn(threat);
  const over = shown === messages.length;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="An attack"
        options={THREATS}
        value={threat}
        onChange={(t) => {
          setThreat(t);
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
        parties={PARTIES}
        messages={messages}
        shown={shown}
        label={threat === "none" ? "Signing in with a provider" : `Signing in, with ${threat}`}
      />
      <Readout>
        <Reading label="Signed in">
          {!over ? "not yet" : signedIn ? "the person, to your site" : "nobody: the attack fails"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {shown > 0
          ? messages[shown - 1].note
          : threat === "none"
            ? "Somebody presses Sign in on your site. Press Next to begin."
            : `An attacker tries ${threat}. Press Next to begin.`}
      </p>
    </div>
  );
}
