"use client";

import { useState } from "react";
import {
  COIN_SETS,
  COINS,
  type CoinSet,
  coinsFor,
  fillFrames,
  greedyCount,
  tablePrinted,
  tableProgram,
  TARGET,
} from "@/lib/viz/coin-table";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

const shown = (n: number | null | undefined) => (n === undefined ? "" : n === null ? "–" : String(n));

/**
 * The fewest coins for every amount from 0 to 12, filled one cell at a time
 * from the cells before it: each cell is one more coin on top of the best
 * of the amounts a coin smaller. Beside it, greedy change for the same
 * amount, which with some coins uses more and with some is left stuck.
 * Built for the lesson on dynamic programming.
 */
export function CoinTable() {
  const [set, setSet] = useState<CoinSet>("1, 3 and 4");
  const [step, setStep] = useState(0);
  const frames = fillFrames(set);
  const frame = frames[Math.min(step, frames.length - 1)];
  const done = step >= frames.length - 1;
  const sources = new Set(frame.candidates.map((c) => c.from));
  const amounts = Array.from({ length: TARGET + 1 }, (_, a) => a);
  const columns = { gridTemplateColumns: `repeat(${TARGET + 1}, minmax(0, 1fr))` };
  const greedy = greedyCount(set, frame.amount);
  const best = frame.best[frame.amount];
  const coins = coinsFor(set, frame.amount);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Coins"
        options={COIN_SETS}
        value={set}
        onChange={(v) => {
          setSet(v);
          setStep(0);
        }}
      />
      <Steps step={step} count={frames.length} onStep={setStep} />
      <div className="flex flex-col gap-2">
        <p className="font-mono text-mono-label text-ink-faint uppercase">Fewest coins, by amount</p>
        <ol className="grid" style={columns} aria-label="The table of fewest coins">
          {amounts.map((a) => {
            const current = a === frame.amount;
            const source = sources.has(a);
            const value = frame.best[a];
            return (
              <li
                key={a}
                aria-label={`Amount ${a}: ${a <= frame.amount ? (value === null ? "cannot be made" : `${value} coins`) : "not filled yet"}${current ? ", just filled" : source ? ", looked at" : ""}`}
                className={`-ml-px flex flex-col items-center border py-1 font-mono first:ml-0 ${
                  current
                    ? "border-active-ink bg-active-fill text-active-ink"
                    : source
                      ? "border-ink text-ink"
                      : "border-hairline text-ink-secondary"
                }`}
              >
                <span className="text-mono-label text-ink-faint">{a}</span>
                <span className="text-small">{a <= frame.amount ? shown(value) : ""}</span>
              </li>
            );
          })}
        </ol>
        <p className="font-mono text-mono-label text-ink-faint uppercase">Greedy change, by amount</p>
        <ol className="grid" style={columns} aria-label="Greedy change for each amount">
          {amounts.map((a) => {
            const g = greedyCount(set, a);
            const worse = a <= frame.amount && g !== frame.best[a];
            return (
              <li
                key={a}
                aria-label={`Amount ${a}: ${a <= frame.amount ? (g === null ? "greedy is stuck" : `greedy uses ${g}`) : "not reached yet"}${worse ? ", worse than the table" : ""}`}
                className={`-ml-px flex flex-col items-center border border-hairline py-1 font-mono first:ml-0 ${
                  worse ? "text-ink" : "text-ink-secondary"
                }`}
              >
                <span className="text-mono-label text-ink-faint">{a}</span>
                <span className={`text-small ${worse ? "underline decoration-dotted underline-offset-4" : ""}`}>
                  {a <= frame.amount ? shown(g) : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {frame.amount === 0
          ? "Amount 0 needs no coins. Every other cell is filled from cells to its left."
          : frame.candidates.length === 0
            ? `No coin is ${frame.amount} or less, so ${frame.amount} cannot be made.`
            : `${frame.candidates
                .map((c) =>
                  c.count === null
                    ? `a coin of ${c.coin} leaves ${c.from}, which cannot be made`
                    : `a coin of ${c.coin} on top of ${c.from} gives ${c.count}`,
                )
                .join("; ")}. ${
                best === null
                  ? `So ${frame.amount} cannot be made.`
                  : `So ${frame.amount} takes ${best}, with a coin of ${frame.coin}.`
              }`}
      </p>
      <CodeLines lines={tableProgram(set)} label={`The table for coins of ${set} as a program`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Coins">{COINS[set].join(", ")}</Reading>
        <Reading label={`Fewest for ${frame.amount}`}>
          {best === null ? "none" : `${best} (${coins!.join(" + ") || "no coins"})`}
        </Reading>
        <Reading label={`Greedy for ${frame.amount}`}>{greedy === null ? "stuck" : greedy}</Reading>
        <Reading label="Prints">{done ? tablePrinted(set).trim() : "not yet"}</Reading>
      </Readout>
      <p className="text-small text-ink-secondary">
        Each cell is an amount, with the fewest coins that make it beneath. The filled cell is the one just worked out,
        and the cells with a dark outline are the ones it was worked out from. A dash means the amount cannot be made.
        In the greedy row, a dotted underline marks an amount where greedy change uses more coins than the table, or
        gets stuck.
      </p>
    </div>
  );
}
