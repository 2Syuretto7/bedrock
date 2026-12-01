"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signOutOtherDevices, type FormState } from "@/lib/auth/actions";

const initial: FormState = {};

export function SignOutOthers({ others }: { others: number }) {
  const [state, formAction, pending] = useActionState(signOutOtherDevices, initial);
  return (
    <form action={formAction} className="flex flex-col items-start gap-3">
      <Button type="submit" variant="secondary" disabled={pending || others === 0}>
        Sign out other devices
      </Button>
      <p aria-live="polite" className="text-small text-ink-secondary empty:hidden">
        {state.notice ?? ""}
      </p>
    </form>
  );
}
