"use client";

import { useState } from "react";
import { BACK_AT, CAPACITY, CLIENTS, POLICIES, type Policy, retryWaves } from "@/lib/viz/limits";
import { Choice, Readout, Reading } from "./controls";

const ALL = POLICIES.map((p) => retryWaves(p));
const END = Math.max(...ALL.map((w) => w.length));
const TOP = Math.max(...ALL.flatMap((w) => w.map((s) => s.asked)));

/**
 * A server that fails and comes back, and a hundred clients that try again:
 * in step, further and further apart, or at random moments. Built for the
 * lesson on latency and limits.
 */
export function RetryWaves() {
  const [policy, setPolicy] = useState<Policy>(POLICIES[0]);
  const waves = ALL[POLICIES.indexOf(policy)];
  const total = waves.reduce((sum, w) => sum + w.asked, 0);
  const busiest = Math.max(...waves.slice(BACK_AT).map((w) => w.asked));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Each client waits" options={POLICIES} value={policy} onChange={setPolicy} />
      <div
        role="img"
        aria-label={`Requests in each second: ${waves.map((w) => w.asked).join(", ")}. The server is down for the first ${BACK_AT} seconds and then answers up to ${CAPACITY} in each.`}
        className="flex flex-col gap-1"
      >
        <span className="font-mono text-mono-label text-ink-faint uppercase">Requests in each second</span>
        <div className="relative flex h-32 items-end gap-px border-b border-hairline">
          {Array.from({ length: END }, (_, i) => {
            const wave = waves[i] ?? { asked: 0, served: 0 };
            return (
              <span key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                <span
                  className="border border-b-0 border-ink-secondary"
                  style={{
                    height: `${((wave.asked - wave.served) / TOP) * 100}%`,
                    borderWidth: wave.asked === wave.served ? 0 : undefined,
                  }}
                />
                <span className="bg-link" style={{ height: `${(wave.served / TOP) * 100}%` }} />
              </span>
            );
          })}
          <span
            className="absolute right-0 left-0 border-t border-dashed border-ink-faint"
            style={{ bottom: `${(CAPACITY / TOP) * 100}%` }}
          />
          <span
            className="absolute top-0 bottom-0 border-l border-dashed border-ink"
            style={{ left: `${(BACK_AT / END) * 100}%` }}
          />
        </div>
        <div className="relative h-4 font-mono text-mono-label text-ink-faint">
          {Array.from({ length: Math.floor((END - 1) / 10) + 1 }, (_, i) => i * 10).map((s) => (
            <span key={s} className="absolute" style={{ left: `${(s / END) * 100}%` }}>
              {s} s
            </span>
          ))}
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small text-ink-secondary">
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-3 w-2.5 bg-link" />
          answered
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-3 w-2.5 border border-ink-secondary" />
          failed
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block w-5 border-t border-dashed border-ink-faint" />
          the most it can answer
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-4 border-l border-dashed border-ink" />
          the server is back
        </li>
      </ul>
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Requests in all">{total}</Reading>
        <Reading label="Most in a second, once back">{busiest}</Reading>
        <Reading label="Everyone answered by">{`second ${waves.length}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {policy === POLICIES[0]
          ? `All ${CLIENTS} come back together every second, whether the server is up or not, so it wakes to the whole crowd.`
          : policy === POLICIES[1]
            ? "The pauses grow, so far fewer requests are wasted, but the clients failed together and still move in step: a crowd, then nothing for seconds."
            : "Each waits a random part of the same pause. The crowd spreads out by itself, and the server is busy without being overrun."}
      </p>
    </div>
  );
}
