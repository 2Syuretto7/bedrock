"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { signIn, type FormState } from "@/lib/auth/actions";

const initial: FormState = {};

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, initial);

  function submit(formData: FormData) {
    // Where to return to, from ?next= on this page. The server checks it.
    formData.set("next", new URLSearchParams(window.location.search).get("next") ?? "/");
    formAction(formData);
  }

  return (
    <form action={submit} className="flex flex-col gap-6">
      {/* Lets password managers file the passphrase under one name. */}
      <input type="text" name="username" autoComplete="username" value="bedrock" readOnly hidden />
      <Field label="Passphrase" htmlFor="passphrase" error={state.error}>
        <Input
          id="passphrase"
          name="passphrase"
          type="password"
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          placeholder="seven words with spaces between"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "passphrase-error" : undefined}
        />
      </Field>
      <div>
        <Button type="submit" disabled={pending} data-testid="sign-in">
          {pending ? "Signing in" : "Sign in"}
        </Button>
      </div>
    </form>
  );
}
