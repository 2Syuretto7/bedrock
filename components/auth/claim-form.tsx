"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { PassphraseChooser } from "@/components/auth/passphrase-chooser";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { claim, type FormState } from "@/lib/auth/actions";

const initial: FormState = {};

/*
 * The one-time claim code arrives in the link's #fragment, which browsers
 * never send to a server, so it stays out of every log until the form
 * posts it.
 */
function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function claimCode() {
  const raw = window.location.hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function ClaimForm() {
  const code = useSyncExternalStore(subscribe, claimCode, () => null);
  const [state, formAction, pending] = useActionState(claim, initial);

  // Before hydration the code is unknown: show nothing rather than a form
  // that might not apply.
  if (code === null) return <div className="min-h-40" aria-busy="true" />;

  if (code === "") {
    return (
      <p className="text-body text-ink-secondary">
        Open the claim link you were sent. It carries a one-time code that lets you create your passphrase. Already have
        one?{" "}
        <Link href="/sign-in" className="text-link underline underline-offset-4">
          Sign in
        </Link>
        .
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-8">
      <input type="hidden" name="code" value={code} />
      <p className="text-body text-ink-secondary">
        This passphrase is the only way into Bedrock. Bedrock stores only a slow, salted hash of it, so nobody can read
        it back, including Bedrock.
      </p>
      <PassphraseChooser legend="Your passphrase" />
      {state.error ? (
        <FormError>
          {state.error}{" "}
          {state.claimed ? (
            <Link href="/sign-in" className="text-link underline underline-offset-4">
              Go to sign in
            </Link>
          ) : null}
        </FormError>
      ) : null}
      <div>
        <Button type="submit" disabled={pending} data-testid="claim">
          {pending ? "Creating your passphrase" : "Create my passphrase"}
        </Button>
      </div>
    </form>
  );
}
