"use client";

import { useActionState } from "react";
import { PassphraseChooser } from "@/components/auth/passphrase-chooser";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { Field, Input } from "@/components/ui/input";
import { changePassphrase, type FormState } from "@/lib/auth/actions";

const initial: FormState = {};

export function ChangePassphraseForm() {
  const [state, formAction, pending] = useActionState(changePassphrase, initial);

  return (
    <form action={formAction} className="flex max-w-measure flex-col gap-8">
      <input type="text" name="username" autoComplete="username" value="bedrock" readOnly hidden />
      <Field label="Current passphrase" htmlFor="current-passphrase">
        <Input
          id="current-passphrase"
          name="current"
          type="password"
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
        />
      </Field>
      <PassphraseChooser legend="New passphrase" />
      <div aria-live="polite" className="empty:hidden">
        {state.error ? (
          <FormError>{state.error}</FormError>
        ) : state.notice ? (
          <p className="text-small text-ink-secondary">{state.notice}</p>
        ) : null}
      </div>
      <div>
        <Button type="submit" variant="secondary" disabled={pending} chevron={false}>
          {pending ? "Changing passphrase" : "Change passphrase"}
        </Button>
      </div>
    </form>
  );
}
