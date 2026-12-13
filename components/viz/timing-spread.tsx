"use client";

import { useState } from "react";
import { BASE, session, speedUp, summary, timings, type Order, type Version } from "@/lib/viz/bench";
import { Choice, Readout, Reading, Toggle } from "./controls";

const ORDERS = ["All of A, then all of B", "Alternating"] as const;
type OrderName = (typeof ORDERS)[number];
const REPEATS = [5, 20, 50] as const;
const VERSIONS: Version[] = ["A", "B"];

const orderOf = (o: OrderName): Order => (o === "Alternating" ? "alternating" : "back-to-back");
const ms = (x: number) => x.toFixed(2);

/**
 * Two versions of a function timed over and over on a machine that warms
 * up, is sometimes disturbed, and slows as it heats. Each dot is one run,
 * the bar is each version's median, and the readout gives each version's
 * minimum, median and spread and how much faster B looks. B is truly 10 per
 * cent faster: choose the order of the runs, how many, and whether the
 * warm-up runs count, and see when the benchmark says so. Built for the
 * lesson on benchmarking.
 */
export function TimingSpread() {
  const [order, setOrder] = useState<OrderName>(ORDERS[0]);
  const [repeats, setRepeats] = useState<(typeof REPEATS)[number]>(20);
  const [drop, setDrop] = useState(false);
  const runs = session(orderOf(order), repeats);
  const skip = drop ? 2 : 0;
  const kept = { A: timings(runs, "A", skip), B: timings(runs, "B", skip) };
  const low = Math.floor(Math.min(...runs.map((r) => r.ms)));
  const high = Math.ceil(Math.max(...runs.map((r) => r.ms)));
  const at = (x: number) => `${((x - low) / (high - low)) * 100}%`;
  const ratio = speedUp(kept.A, kept.B);
  const truth = BASE.A / BASE.B;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="Order of runs" options={ORDERS} value={order} onChange={setOrder} />
        <Choice label="Runs of each" options={REPEATS} value={repeats} onChange={setRepeats} />
        <div className="flex flex-col gap-2">
          <span className="font-mono text-mono-label text-ink-faint uppercase">Warm-up</span>
          <div>
            <Toggle on={drop} onClick={() => setDrop((d) => !d)}>
              Drop each version&rsquo;s first 2 runs
            </Toggle>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        {VERSIONS.map((v) => {
          const mine = runs.filter((r) => r.version === v);
          const s = summary(kept[v]);
          return (
            <div key={v} className="flex items-center gap-3">
              <span className="w-4 shrink-0 font-mono text-small text-ink">{v}</span>
              <div
                role="img"
                aria-label={`Version ${v}: ${kept[v].length} runs from ${ms(s.min)} to ${ms(Math.max(...kept[v]))} ms, median ${ms(s.median)} ms`}
                className="relative h-10 min-w-0 flex-1 border-b border-hairline"
              >
                {mine.map((r, k) => {
                  const dropped = k < skip;
                  return (
                    <span
                      key={r.index}
                      style={{ left: at(r.ms) }}
                      className={`absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border ${
                        dropped ? "border-ink-faint" : "border-active-ink bg-active-fill"
                      }`}
                    />
                  );
                })}
                <span style={{ left: at(s.median) }} className="absolute inset-y-0 w-px bg-ink" />
              </div>
            </div>
          );
        })}
        <div className="flex justify-between pl-7 font-mono text-mono-label text-ink-faint">
          <span>{low} ms</span>
          <span>{high} ms</span>
        </div>
      </div>
      <p className="text-small text-ink-secondary">
        Each filled dot is one run that counts, an empty dot a warm-up run left out, and the upright line is the median
        of the runs that count. B is truly {Math.round((truth - 1) * 100)} per cent faster.
      </p>
      <Readout className="flex flex-col gap-1">
        {VERSIONS.map((v) => {
          const s = summary(kept[v]);
          return (
            <span key={v} className="flex flex-wrap gap-x-6 gap-y-1">
              <Reading label={`${v} min`}>{ms(s.min)} ms</Reading>
              <Reading label="Median">{ms(s.median)} ms</Reading>
              <Reading label="Mean">{ms(s.mean)} ms</Reading>
              <Reading label="Stdev">{ms(s.stdev)} ms</Reading>
            </span>
          );
        })}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        By the medians, B looks{" "}
        {ratio >= 1 ? `${ratio.toFixed(2)} times as fast as A` : `${(1 / ratio).toFixed(2)} times as slow as A`}
        {Math.abs(ratio - truth) < 0.03
          ? ", close to the truth."
          : ratio < 1
            ? ": the machine slowed while B ran, and the benchmark blames B."
            : ", which is not the truth: the order of the runs or the warm-up is in the result."}
      </p>
    </div>
  );
}
