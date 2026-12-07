"use client";

/** A pair (or more) of square toggle buttons, for T and F and similar choices, as in Axiom. */
export function Segmented<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  invalid,
  disabled,
}: {
  label: string;
  options: ReadonlyArray<{ value: T; text: string; name: string }>;
  value: T | null;
  onChange: (value: T) => void;
  invalid?: boolean;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex">
      {options.map((o, i) => {
        const pressed = value === o.value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={pressed}
            aria-label={`${label}: ${o.name}`}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={`h-9 min-w-9 border px-2.5 font-mono text-small transition-colors duration-150 ease-standard ${
              i > 0 ? "-ml-px" : ""
            } ${
              pressed
                ? "relative z-10 border-focus bg-active-fill text-active-ink"
                : `text-ink-secondary hover:text-ink disabled:hover:text-ink-secondary ${invalid ? "border-error" : "border-input"}`
            }`}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

export const TRUTH = [
  { value: true, text: "T", name: "true" },
  { value: false, text: "F", name: "false" },
] as const;
