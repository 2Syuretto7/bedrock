"use client";

import "katex/dist/katex.min.css";
import type { MathfieldElement } from "mathlive";
import { useEffect, useId, useRef, useState } from "react";
import { FormError } from "@/components/ui/form-error";

let loading: Promise<typeof import("mathlive")> | null = null;

/**
 * MathLive is large, so it loads on first use. Its fonts are KaTeX's, which
 * the stylesheet above already serves, and key clicks stay silent.
 */
function loadMathLive() {
  loading ??= import("mathlive").then((module) => {
    module.MathfieldElement.fontsDirectory = null;
    module.MathfieldElement.soundsDirectory = null;
    return module;
  });
  return loading;
}

export type MathsFieldProps = {
  /** Visible label for the field. */
  label: string;
  /** Starting LaTeX. */
  defaultValue?: string;
  /** Called with the LaTeX of the answer as it changes. */
  onChange?: (latex: string) => void;
  /** Called when the learner presses Enter. */
  onSubmit?: (latex: string) => void;
  hint?: string;
  disabled?: boolean;
};

/**
 * An answer box for maths. Typing works as on paper (a slash makes a
 * fraction, ^ a power) and LaTeX works too; touch screens get a maths
 * keyboard, and laptops can open it from the field.
 */
export function MathsField({ label, defaultValue = "", onChange, onSubmit, hint, disabled }: MathsFieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const callbacks = useRef({ onChange, onSubmit });
  useEffect(() => {
    callbacks.current = { onChange, onSubmit };
  });

  useEffect(() => {
    let cancelled = false;
    let element: MathfieldElement | null = null;
    loadMathLive()
      .then(({ MathfieldElement }) => {
        if (cancelled || !host.current) return;
        element = new MathfieldElement();
        element.value = defaultValue;
        element.smartMode = false;
        element.mathVirtualKeyboardPolicy = "auto";
        element.setAttribute("aria-labelledby", labelId);
        if (hint) element.setAttribute("aria-describedby", hintId);
        element.className = "maths-field";
        element.addEventListener("input", () => callbacks.current.onChange?.(element!.value));
        element.addEventListener("change", () => callbacks.current.onSubmit?.(element!.value));
        host.current.append(element);
        // The menu only exists once the field is in the page.
        element.menuItems = [];
        field.current = element;
        setStatus("ready");
      })
      .catch((error: unknown) => {
        console.error("MathLive failed to load", error);
        if (!cancelled) setStatus("failed");
      });
    return () => {
      cancelled = true;
      element?.remove();
      field.current = null;
    };
    // The field owns its value after mount; defaultValue seeds it once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labelId, hintId]);

  useEffect(() => {
    if (field.current) field.current.disabled = Boolean(disabled);
  }, [disabled]);

  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="block font-mono text-mono-label text-ink-faint uppercase">
        {label}
      </span>
      {status === "failed" ? (
        <FormError>The maths keyboard did not load. Reload the page to try again.</FormError>
      ) : null}
      {/* MathLive's element is added here by hand, so React renders no children inside. */}
      <div ref={host} data-testid="maths-field" data-status={status} hidden={status === "failed"} />
      {status === "loading" ? <div aria-hidden="true" className="h-12 border border-input" /> : null}
      {hint ? (
        <p id={hintId} className="text-small text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
