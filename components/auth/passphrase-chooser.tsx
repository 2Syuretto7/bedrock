"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { Field, Input } from "@/components/ui/input";
import {
  BITS_PER_WORD,
  checkPassphrase,
  generatePassphrase,
  GENERATED_WORDS,
  MIN_STRENGTH_BITS,
} from "@/engine/auth/passphrase";

/*
 * The generated passphrase lives in a tiny store outside React, created on
 * the client only. The server renders a placeholder, so the passphrase is
 * never part of any HTML or cache.
 */
let generated: string | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  generated ??= generatePassphrase();
  return generated;
}

function getServerSnapshot() {
  return null;
}

function regenerate() {
  generated = generatePassphrase();
  listeners.forEach((listener) => listener());
}

function StrengthMeter({ value }: { value: string }) {
  const verdict = checkPassphrase(value);
  const bits = Math.floor(verdict.bits);
  const share = Math.min(1, verdict.bits / MIN_STRENGTH_BITS);
  return (
    <div className="flex flex-col gap-2">
      <div
        role="meter"
        aria-label="Passphrase strength"
        aria-valuemin={0}
        aria-valuemax={MIN_STRENGTH_BITS}
        aria-valuenow={Math.min(bits, MIN_STRENGTH_BITS)}
        aria-valuetext={`About ${bits} bits of ${MIN_STRENGTH_BITS} needed`}
        className="h-1 w-full bg-gray-700"
      >
        <div
          className="h-full bg-ink transition-[width] duration-150 ease-standard"
          style={{ width: `${share * 100}%` }}
        />
      </div>
      <p className="flex items-center gap-1.5 font-mono text-mono-label text-ink-secondary uppercase">
        {verdict.ok ? <CheckIcon size={14} /> : <CloseIcon size={14} />}
        <span>
          {verdict.ok ? "Strong enough" : "Not strong enough"}: about {bits} of {MIN_STRENGTH_BITS}{" "}
          bits
        </span>
      </p>
    </div>
  );
}

/**
 * Offers a generated seven-word passphrase, with Copy and "Another one",
 * or a field for your own with a strength meter. Submits its choice as
 * `passphrase`, with a required "I have saved it" box as `saved`.
 */
export function PassphraseChooser({ legend }: { legend: string }) {
  const passphrase = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [own, setOwn] = useState<string | null>(null);
  const ownId = useId();
  const savedId = useId();
  const usingOwn = own !== null;

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4 text-small font-medium text-ink-secondary">{legend}</legend>

      {usingOwn ? (
        <>
          <Field
            label="Your own passphrase"
            htmlFor={ownId}
            hint={`At least as strong as ${GENERATED_WORDS} random words: about ${Math.round(GENERATED_WORDS * BITS_PER_WORD)} bits.`}
          >
            <Input
              id={ownId}
              name="passphrase"
              type="text"
              value={own}
              onChange={(event) => setOwn(event.target.value)}
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
            />
          </Field>
          <StrengthMeter value={own} />
          <div>
            <Button variant="tertiary" size="sm" onClick={() => setOwn(null)}>
              Use the one Bedrock made
            </Button>
          </div>
        </>
      ) : (
        <>
          <output
            data-testid="generated-passphrase"
            aria-live="polite"
            className="block min-h-20 border border-hairline bg-raised px-4 py-4 font-mono text-h5 break-words text-ink"
          >
            {passphrase ?? "Making your passphrase"}
          </output>
          <input type="hidden" name="passphrase" value={passphrase ?? ""} />
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton value={passphrase ?? ""} />
            <Button variant="ghost" size="sm" onClick={regenerate} disabled={!passphrase}>
              Another one
            </Button>
            <Button variant="tertiary" size="sm" onClick={() => setOwn("")}>
              Type my own
            </Button>
          </div>
        </>
      )}

      <label htmlFor={savedId} className="flex items-start gap-3 text-small text-ink-secondary">
        <input
          id={savedId}
          name="saved"
          type="checkbox"
          required
          className="mt-0.5 size-4 shrink-0 accent-accent-500"
        />
        <span>I have saved this passphrase in my password manager or notes.</span>
      </label>
    </fieldset>
  );
}
