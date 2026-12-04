"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { learn } from "@/app/(lesson)/lessons/actions";
import { Button } from "@/components/ui/button";
import { TimeZoneField } from "./time-zone-field";

/**
 * The primary button that sends its form. A press shows at once that the
 * request is on its way, and further presses are ignored until it is
 * answered, so one press is one request.
 */
function SubmitButton({ children, busy }: { children: ReactNode; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      data-testid="learn"
      aria-busy={pending || undefined}
      onClick={(e) => {
        if (pending) e.preventDefault();
      }}
    >
      {pending ? busy : children}
    </Button>
  );
}

/**
 * The Learn button, as in Axiom: a form that asks the server what comes
 * next (lib/learn, through the action) and goes there, with the browser's
 * time zone so the day's pace is counted from local midnight.
 */
export function LearnForm({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <form action={learn} className={className}>
      <TimeZoneField />
      <SubmitButton busy="Opening">Learn</SubmitButton>
      {children}
    </form>
  );
}
