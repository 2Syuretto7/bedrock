"use client";

import { useState } from "react";
import { TYPED_CALLS, typedProgram, typedReport } from "@/lib/viz/objects";
import { Choice, CodeLines, Printed } from "./controls";

const CALLS = TYPED_CALLS.map((c) => c.call);

/**
 * A hinted function called five ways, each read by a type checker and run
 * by Python: what mypy reports before the program runs, beside what Python
 * prints when it does. Built for the lesson on type hints.
 */
export function TypeCheck() {
  const [call, setCall] = useState<string>(CALLS[2]);
  const chosen = TYPED_CALLS.find((c) => c.call === call)!;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The call" code options={CALLS} value={call} onChange={setCall} />
      <CodeLines
        lines={typedProgram(call)}
        current={3}
        label="The file: a function with type hints, and one call of it"
      />
      <Printed text={`$ mypy main.py\n${typedReport(chosen)}`} label="What mypy reports, without running it" />
      <Printed text={`$ python main.py\n${chosen.python}`} label="What Python prints when it runs it" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {chosen.why}
      </p>
    </div>
  );
}
