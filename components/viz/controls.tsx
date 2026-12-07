"use client";

import { type ReactNode, useId } from "react";
import { Button } from "@/components/ui/button";

/*
 * The controls the lessons' visuals share, so every visual looks and works
 * the same: sliders and choices with mono labels, steps with Back and Next,
 * code with the current line marked, and readouts that screen readers hear.
 * Everything works from the keyboard, and nothing is told by colour alone.
 */

/** A mono, uppercase label, as for all system information; a label that is code keeps its case. */
export function Label({ children, id, code = false }: { children: ReactNode; id?: string; code?: boolean }) {
  return (
    <span id={id} className={`font-mono text-mono-label text-ink-faint ${code ? "" : "uppercase"}`}>
      {children}
    </span>
  );
}

/** A slider with its name and current value above it. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
  code = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  display?: ReactNode;
  /** The label is code, such as a variable name, so keeps its case. */
  code?: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-2">
      <Label code={code}>
        {label} · {display ?? value}
      </Label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-focus"
      />
    </label>
  );
}

/** A row of buttons, one of which is chosen; the chosen one is filled and pressed. */
export function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  render,
  code = false,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  render?: (option: T) => ReactNode;
  /** The label is code, such as a variable name, so keeps its case. */
  code?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label id={id} code={code}>
        {label}
      </Label>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1">
        {options.map((option) => (
          <Toggle key={String(option)} on={option === value} onClick={() => onChange(option)}>
            {render ? render(option) : String(option)}
          </Toggle>
        ))}
      </div>
    </div>
  );
}

/** One button that is on or off. */
export function Toggle({
  on,
  onClick,
  children,
  label,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`min-h-8 rounded-control border px-2.5 py-1 font-mono text-small whitespace-pre transition-colors duration-150 ease-standard ${
        on
          ? "border-active-ink bg-active-fill text-active-ink"
          : "border-hairline text-ink-secondary hover:bg-raised hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Back, Next and Start again, for a visual that moves in steps, with where
 * it is. Buttons at either end are marked unavailable rather than disabled,
 * so the keyboard never loses its place.
 */
export function Steps({
  step,
  count,
  onStep,
  next = "Next",
  where,
}: {
  step: number;
  count: number;
  onStep: (step: number) => void;
  next?: string;
  where?: ReactNode;
}) {
  const first = step <= 0;
  const last = step >= count - 1;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" aria-disabled={first} onClick={() => !first && onStep(step - 1)}>
        Back
      </Button>
      <Button variant="secondary" size="sm" aria-disabled={last} onClick={() => !last && onStep(step + 1)}>
        {next}
      </Button>
      <Button variant="secondary" size="sm" aria-disabled={first} onClick={() => !first && onStep(0)}>
        Start again
      </Button>
      <span aria-live="polite" className="font-mono text-mono-label text-ink-faint uppercase">
        {where ?? `Step ${step + 1} of ${count}`}
      </span>
    </div>
  );
}

/** A readout that screen readers announce when it changes. */
export function Readout({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div aria-live="polite" className={`font-mono text-small text-ink ${className}`}>
      {children}
    </div>
  );
}

/** A labelled value in a readout, such as "Result 3.5". A label that is code keeps its case. */
export function Reading({ label, children, code = false }: { label: string; children: ReactNode; code?: boolean }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={code ? "text-ink-faint" : "text-ink-faint uppercase"}>{label}</span>
      <span className="break-all">{children}</span>
    </span>
  );
}

/**
 * Code, dark in both themes like the lessons' other code, with line
 * numbers. The line being run is filled and marked with an arrow in the
 * gutter; lines Python skips are faint.
 */
export function CodeLines({
  lines,
  current = null,
  faint = () => false,
  label,
}: {
  lines: string[];
  current?: number | null;
  faint?: (line: number) => boolean;
  label: string;
}) {
  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className="dark overflow-x-auto border border-hairline bg-code-bg py-3 font-mono text-log text-code-ink"
    >
      {lines.map((line, i) => {
        const here = i === current;
        return (
          <div
            key={i}
            aria-current={here ? "step" : undefined}
            className={`flex min-w-max gap-3 pr-4 transition-colors duration-150 ease-standard ${
              here ? "bg-active-fill text-active-ink" : faint(i) ? "text-ink-faint" : ""
            }`}
          >
            <span aria-hidden="true" className="w-4 shrink-0 text-right">
              {here ? "→" : ""}
            </span>
            <span aria-hidden="true" className="w-4 shrink-0 text-right text-ink-faint">
              {i + 1}
            </span>
            <code>{line || " "}</code>
          </div>
        );
      })}
    </pre>
  );
}

/** What a program has printed so far, as the output pane shows it. */
export function Printed({
  text,
  label = "Output",
  empty = "Nothing yet",
}: {
  text: string;
  label?: string;
  empty?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <pre
        tabIndex={0}
        aria-label={label}
        aria-live="polite"
        className="dark min-h-12 overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
      >
        {text || <span className="text-ink-faint">{empty}</span>}
      </pre>
    </div>
  );
}
