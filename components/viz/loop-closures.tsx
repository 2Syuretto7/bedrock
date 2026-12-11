"use client";

import { useState } from "react";
import { LOOP_AFTER, LOOP_MAKERS, type LoopMaker, loopProgram, loopRun } from "@/lib/viz/objects";
import { Choice, CodeLines, Printed, Slider, Toggle } from "./controls";

/**
 * Functions made in a loop, made three ways: a lambda that reads the loop's
 * i, one that keeps i as a default, and one made by a factory. The table says
 * which name each function reads and what it returns when called after the
 * loop, so the shared name shows. Built for the lesson on closures.
 */
export function LoopClosures() {
  const [maker, setMaker] = useState<LoopMaker>("lambda: i * 10");
  const [n, setN] = useState(3);
  const [after, setAfter] = useState(false);
  const code = loopProgram(maker, n, after);
  const run = loopRun(maker, n, after);
  const shared = maker === "lambda: i * 10";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Each function is made as" code options={LOOP_MAKERS} value={maker} onChange={setMaker} />
      <div className="flex flex-wrap items-end gap-4">
        <Slider label="Functions made" value={n} min={1} max={5} onChange={setN} />
        <Toggle on={after} onClick={() => setAfter(!after)}>
          {`i = ${LOOP_AFTER} after the loop`}
        </Toggle>
      </div>
      <CodeLines lines={code} label="The program: functions made in a loop, then each called" />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each function the loop made, the name it reads, and what it returns</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                Function
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                Reads
              </th>
              <th scope="col" className="py-1 font-normal">
                Returns
              </th>
            </tr>
          </thead>
          <tbody>
            {run.functions.map((f, i) => (
              <tr key={i} className="border-b border-hairline last:border-b-0">
                <td className="py-1 pr-4">{`fs[${i}]`}</td>
                <td className="py-1 pr-4 text-ink-secondary">{f.reads}</td>
                <td className="py-1">{f.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Printed text={run.printed} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {shared
          ? `Every function reads the one i the loop used, when it is called. By then i is ${after ? LOOP_AFTER : n - 1}, so all ${n} give the same answer.`
          : maker === "make(i)"
            ? "Each call of make has its own k, set to i's value at that moment, so each function keeps a different one."
            : "A default is worked out when the function is made, so each function keeps the value i had on its own pass."}
      </p>
    </div>
  );
}
