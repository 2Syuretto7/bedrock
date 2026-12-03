import type { ReactNode } from "react";
import { AlertIcon } from "./icons";

/** An error under a form, as Axiom shows one: an icon and words, announced to screen readers. */
export function FormError({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className={`flex items-start gap-2 text-small text-error ${className}`.trim()}>
      <AlertIcon className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
