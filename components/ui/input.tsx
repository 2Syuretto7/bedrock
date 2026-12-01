import type { ComponentProps, ReactNode } from "react";

/** 40 px, transparent, square, hairline border; focus shows the accent ring. */
export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-10 w-full border border-input bg-transparent px-3 py-2.5 text-small text-ink transition-colors placeholder:text-ink-faint hover:border-control-hover focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-error ${className}`}
      {...props}
    />
  );
}

/** A field: a mono uppercase label, as in Axiom, the control, then a hint or an error. */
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
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="block font-mono text-mono-label text-ink-faint uppercase">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-small text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-small text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
