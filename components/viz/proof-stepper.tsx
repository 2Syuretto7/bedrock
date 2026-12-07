"use client";

import { useState } from "react";
import { normaliseRule, RULE_NAMES } from "@/engine/assess/logic/fitch";
import { PROOFS, shown } from "@/lib/viz/logic";
import { Choice, Readout, Reading, Steps } from "./controls";

/**
 * A Fitch-style proof, a line at a time: each line's sentence, the rule
 * that allows it and the lines it cites, with why the rule applies.
 * Subproofs are indented behind a bar, from the assumption that opens one
 * to the line that closes it. Every proof shown passes the checker that
 * marks the learner's own. Built for the lesson on natural deduction.
 */
export function ProofStepper() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const proof = PROOFS[which];
  const lines = proof.steps.slice(0, step + 1);
  const current = proof.steps[step];
  const rule = normaliseRule(current.line.rule);
  const last = step === proof.steps.length - 1;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Proof"
        options={PROOFS.map((_, i) => i)}
        value={which}
        onChange={(i) => {
          setWhich(i);
          setStep(0);
        }}
        render={(i) => PROOFS[i].name}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Premises">{proof.premises.map(shown).join(", ")}</Reading>
        <Reading label="Goal">{shown(proof.goal)}</Reading>
      </Readout>
      <Steps
        step={step}
        count={proof.steps.length}
        onStep={setStep}
        next="Next line"
        where={`Line ${step + 1} of ${proof.steps.length}`}
      />
      <ol
        aria-label={`${proof.name}, lines 1 to ${lines.length}`}
        className="dark overflow-x-auto border border-hairline bg-code-bg py-3 font-mono text-log text-code-ink"
      >
        {lines.map((s, i) => {
          const here = i === step;
          const opens = normaliseRule(s.line.rule) === "AS";
          return (
            <li
              key={i}
              aria-current={here ? "step" : undefined}
              className={`flex min-w-max gap-3 pr-4 transition-colors duration-150 ease-standard ${
                here ? "bg-active-fill text-active-ink" : ""
              }`}
            >
              <span aria-hidden="true" className="w-4 shrink-0 text-right">
                {here ? "→" : ""}
              </span>
              <span className="w-4 shrink-0 text-right text-ink-faint">{i + 1}</span>
              <span className="flex min-w-40 gap-0">
                {Array.from({ length: s.line.depth }, (_, d) => (
                  <span key={d} aria-hidden="true" className="w-4 shrink-0 border-l border-ink-faint" />
                ))}
                <span className={opens ? "border-b border-ink-faint" : ""}>
                  {s.line.depth > 0 ? <span className="sr-only">{`In a subproof, ${s.line.depth} deep: `}</span> : null}
                  {shown(s.line.formula)}
                </span>
              </span>
              <span className="text-ink-faint">{`${normaliseRule(s.line.rule) ?? s.line.rule}${s.line.cites ? ` ${s.line.cites}` : ""}`}</span>
            </li>
          );
        })}
      </ol>
      <Readout className="flex flex-col gap-1">
        <Reading label="Rule">{rule ? `${rule}, ${RULE_NAMES[rule].toLowerCase()}` : current.line.rule}</Reading>
        {current.line.cites ? <Reading label="Cites">{current.line.cites}</Reading> : null}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Line ${step + 1}: ${current.why}${
          last
            ? ` The last line is the goal, ${shown(proof.goal)}, in the main proof, outside every subproof, so the proof is complete.`
            : ""
        }`}
      </p>
    </div>
  );
}
