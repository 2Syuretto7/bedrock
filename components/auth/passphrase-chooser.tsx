"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { Field, Input } from "@/components/ui/input";
import {
  checkPassphrase,
  generatePassphrase,
  MIN_PASSPHRASE_LENGTH,
  normalisePassphrase,
  passphraseLength,
  SUGGESTED_STRENGTH_BITS,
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

/**
 * Says whether a passphrase of your own can be used (the only rule is its
 * length) and, as a guide only, roughly how strong it is next to the
 * suggested one.
 */
function StrengthGuide({ value }: { value: string }) {
  const verdict = checkPassphrase(value);
  const bits = Math.floor(verdict.bits);
  const share = Math.min(1, verdict.bits / SUGGESTED_STRENGTH_BITS);
  const missing = MIN_PASSPHRASE_LENGTH - passphraseLength(normalisePassphrase(value));
  return (
    <div className="flex flex-col gap-2">
      <p
        data-testid="passphrase-rule"
        className="flex items-center gap-1.5 font-mono text-mono-label text-ink-secondary uppercase"
      >
        {verdict.ok ? <CheckIcon size={14} /> : <CloseIcon size={14} />}
        <span>
          {verdict.ok
            ? "Ready to use"
            : missing > 0
              ? `${missing} more ${missing === 1 ? "character" : "characters"} needed`
              : verdict.reason}
        </span>
      </p>
      <div
        role="meter"
        aria-label="Passphrase strength guide"
        aria-valuemin={0}
        aria-valuemax={SUGGESTED_STRENGTH_BITS}
        aria-valuenow={Math.min(bits, SUGGESTED_STRENGTH_BITS)}
        aria-valuetext={`About ${bits} bits; the suggested passphrase has about ${SUGGESTED_STRENGTH_BITS}`}
        className="h-1 w-full bg-muted-fill"
      >
        <div
          className="h-full bg-ink-faint transition-[width] duration-150 ease-standard"
          style={{ width: `${share * 100}%` }}
        />
      </div>
      <p className="text-small text-ink-faint">
        Strength guide: about {bits} bits. The suggested passphrase has about {SUGGESTED_STRENGTH_BITS}.
        Longer is stronger, but the choice is yours.
      </p>
    </div>
  );
}

/**
 * Offers a generated seven-word passphrase, with Copy and "Another one",
 * or a field for your own (8 characters or more) with a strength guide. Submits its choice as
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
      {/* Labelled as Axiom labels a passphrase and every field: mono capitals. */}
      <legend className="mb-3 font-mono text-mono-label text-ink-faint uppercase">{legend}</legend>

      {usingOwn ? (
        <>
          <Field
            label="Your own passphrase"
            htmlFor={ownId}
            hint={`Anything you like, ${MIN_PASSPHRASE_LENGTH} characters or more.`}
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
          <StrengthGuide value={own} />
          <div>
            <Button variant="secondary" onClick={() => setOwn(null)}>
              Use the one Bedrock made
            </Button>
          </div>
        </>
      ) : (
        <>
          <output
            data-testid="generated-passphrase"
            aria-live="polite"
            className="block border border-hairline bg-raised px-4 py-4 font-mono text-lead break-words text-ink"
          >
            {passphrase ?? "Making your passphrase"}
          </output>
          <input type="hidden" name="passphrase" value={passphrase ?? ""} />
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton value={passphrase ?? ""} />
            <Button variant="secondary" onClick={regenerate} disabled={!passphrase}>
              Another one
            </Button>
            <Button variant="secondary" onClick={() => setOwn("")}>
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
          className="mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-control border border-input bg-clip-content p-[3px] checked:border-focus checked:bg-focus"
        />
        <span>I have saved this passphrase in my password manager or notes.</span>
      </label>
    </fieldset>
  );
}
