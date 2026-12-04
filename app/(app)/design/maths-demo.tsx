"use client";

import { useState } from "react";
import { MathsField } from "@/components/maths/maths-field";

/** The maths answer field, with the LaTeX it hands to the checker. */
export function MathsFieldDemo() {
  const [latex, setLatex] = useState("\\frac{x^2}{2}+C");
  return (
    <div className="grid max-w-[480px] gap-3">
      <MathsField
        label="Your answer"
        defaultValue={latex}
        onChange={setLatex}
        hint="Type / for a fraction and ^ for a power, or type LaTeX after a backslash."
      />
      <p className="flex min-w-0 gap-3 font-mono text-log">
        <span className="shrink-0 text-mono-label text-ink-faint uppercase">LaTeX</span>
        <output data-testid="maths-latex" className="min-w-0 break-all text-ink-secondary">
          {latex || " "}
        </output>
      </p>
    </div>
  );
}
