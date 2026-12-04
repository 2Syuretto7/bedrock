"use client";

import { useState } from "react";
import { chainLines, CHAINS, runChain, type ChainName } from "@/lib/viz/control";
import { Choice, CodeLines, Label, Printed, Slider } from "./controls";

const ORDERS = Object.keys(CHAINS) as ChainName[];
const py = (v: boolean) => (v ? "True" : "False");

/**
 * An if, elif and else chain worked through as Python does: each condition
 * from the top until one is true, that branch run, and the rest never
 * looked at. Put the chain in the wrong order and a high mark falls into
 * the first branch it passes. Built for the lesson on if and elif.
 */
export function BranchPicker() {
  const [mark, setMark] = useState(72);
  const [order, setOrder] = useState<ChainName>("Narrowest first");
  const chain = CHAINS[order];
  const { checked, taken } = runChain(chain, mark);
  const lines = chainLines(chain);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="mark" value={mark} min={0} max={100} onChange={setMark} />
        <Choice label="Order of the chain" options={ORDERS} value={order} onChange={setOrder} />
      </div>
      <CodeLines
        label={`The chain, with the line Python runs for a mark of ${mark} marked`}
        lines={[`mark = ${mark}`, ...lines]}
        current={taken * 2 + 2}
        faint={(i) => i > 0 && checked[Math.floor((i - 1) / 2)] === null && Math.floor((i - 1) / 2) !== taken}
      />
      <div className="flex flex-col gap-2">
        <Label>Python&apos;s walk down the chain</Label>
        <ol aria-live="polite" className="flex flex-col border-t border-hairline">
          {chain.map((branch, i) => {
            const value = checked[i];
            const test = branch.at === null ? "else" : `mark >= ${branch.at}`;
            const what =
              i === taken
                ? branch.at === null
                  ? "Nothing above was true, so this branch runs"
                  : `${py(true)}, so this branch runs and the chain is over`
                : value === false
                  ? `${py(false)}, so Python moves on`
                  : "Never checked";
            return (
              <li
                key={i}
                aria-current={i === taken ? "step" : undefined}
                className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-hairline px-3 py-2 text-small transition-colors duration-150 ease-standard ${
                  i === taken ? "bg-active-fill text-active-ink" : value === null ? "text-ink-faint" : "text-ink"
                }`}
              >
                <span className="font-mono">{test}</span>
                <span>{what}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {order === "Widest first" && mark >= 70
          ? `A mark of ${mark} passes mark >= 50 first, so it is reported as ${chain[taken].prints}, and the tests below are never reached. Put the narrowest test first.`
          : `A mark of ${mark} gives ${chain[taken].prints}.`}
      </p>
      <Printed text={`${chain[taken].prints}\n`} />
    </div>
  );
}
