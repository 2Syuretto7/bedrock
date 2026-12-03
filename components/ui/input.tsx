import type { ComponentProps, ReactNode } from "react";
import { FormError } from "./form-error";

/**
 * As in Axiom: 40 px, transparent, square, a 1 px border, 10 by 12 px
 * padding and 14 px text. Neither the pointer nor focus changes it: Bedrock
 * shows no focus indicators.
 */
export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`block h-10 w-full border border-input bg-transparent px-3 py-2.5 text-small text-ink placeholder:text-disabled disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-error ${className}`.trim()}
      {...props}
    />
  );
}

/** A field, as in Axiom: a mono uppercase label, the control 8 px below, then a hint or an error with its icon. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block font-mono text-mono-label text-ink-faint uppercase">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <FormError id={`${htmlFor}-error`} className="mt-3">
          {error}
        </FormError>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="mt-2 text-small text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
