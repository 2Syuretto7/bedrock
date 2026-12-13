"use client";

import { useState } from "react";
import { AD_FUNCTIONS, AD_MODES, AD_NAMES, type AdMode, type AdName, adPasses, show } from "@/lib/viz/multivariable";
import { Choice, Readout, Reading, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";

/**
 * A Jacobian filled in a pass at a time: forward mode gives a column for
 * each input it seeds, reverse mode a row for each output, so the cheaper
 * mode is the one with fewer passes. Built for the lesson on automatic
 * differentiation.
 */
export function AutodiffPasses() {
  const [name, setName] = useState<AdName>("Many inputs");
  const [mode, setMode] = useState<AdMode>("Forward");
  const [step, setStep] = useState(0);
  const f = AD_FUNCTIONS[name];
  const passes = adPasses(name, mode);
  const at = passes[Math.min(step, passes.length - 1)];
  const j = f.jacobian(f.point);
  const pickName = (n: AdName) => {
    setName(n);
    setStep(0);
  };
  const pickMode = (m: AdMode) => {
    setMode(m);
    setStep(0);
  };
  const rows = j.map((r, i) => r.map((v, k) => (at.known[i][k] ? show(v, 3) : "·")));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={AD_NAMES} value={name} onChange={pickName} />
      <Choice label="Mode" options={AD_MODES} value={mode} onChange={pickMode} />
      <p className="text-small text-ink-secondary">{f.text}</p>
      <Steps
        step={step}
        count={passes.length}
        onStep={setStep}
        next="Next pass"
        where={`${step} of ${passes.length - 1} pass${passes.length === 2 ? "" : "es"}`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Jacobian so far</span>
          <MatrixGrid
            label={`The Jacobian at the point, rows for ${f.outputs.join(", ")} and columns for ${f.inputs.join(", ")}; a dot is an entry not yet worked out`}
            rows={rows}
          />
          <span className="font-mono text-small text-ink-secondary">
            {`Rows ${f.outputs.join(", ")}; columns ${f.inputs.join(", ")}`}
          </span>
        </div>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Forward passes for J">
            {String(f.inputs.length)}
          </Reading>
          <Reading code label="Reverse passes for J">
            {String(f.outputs.length)}
          </Reading>
        </Readout>
      </div>
      <p className="text-small text-ink-secondary">
        A dot is an entry no pass has worked out yet. A row belongs to an output and a column to an input.
      </p>
      <Readout>
        <span>{at.text}</span>
      </Readout>
    </div>
  );
}
