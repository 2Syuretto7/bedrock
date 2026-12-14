"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  deadlocked,
  finished,
  lockWords,
  ORDERS,
  playLocks,
  programOf,
  WHO,
  type Order,
  type Who,
} from "@/lib/viz/locks";
import { Choice, CodeLines, Readout, Reading } from "./controls";

/**
 * Two threads, two locks: each thread takes lock_a and lock_b, does a
 * transfer and lets them go, and the learner chooses whether the second
 * thread takes them in the same order or the opposite one, and whose step
 * runs next. In the opposite order some choices leave each thread waiting
 * for the other's lock, for ever. Built for the lesson on locks.
 */
export function LockOrder() {
  const [order, setOrder] = useState<Order>(ORDERS[1]);
  const [picks, setPicks] = useState<Who[]>([]);
  const state = playLocks(picks, order);
  const stuck = deadlocked(state);
  const choose = (o: Order) => {
    setOrder(o);
    setPicks([]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Thread 2 takes the locks in the" options={ORDERS} value={order} onChange={choose} />
      <div className="grid gap-4 sm:grid-cols-2">
        {WHO.map((who) => (
          <CodeLines
            key={who}
            lines={programOf(who, order)}
            current={finished(state, who) ? null : state.done[who]}
            faint={(i) => i < state.done[who]}
            label={`Thread ${who}: its steps, the next one marked`}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {WHO.map((who) => {
          const blocked = finished(state, who) || stuck;
          return (
            <Button
              key={who}
              variant="secondary"
              size="sm"
              aria-disabled={blocked}
              onClick={() => !blocked && setPicks([...picks, who])}
            >
              Run thread {who}
            </Button>
          );
        })}
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={picks.length === 0}
          onClick={() => picks.length > 0 && setPicks(picks.slice(0, -1))}
        >
          Back
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={picks.length === 0}
          onClick={() => picks.length > 0 && setPicks([])}
        >
          Start again
        </Button>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="lock_a held by" code>
          {state.holder.lock_a ? `thread ${state.holder.lock_a}` : "nobody"}
        </Reading>
        <Reading label="lock_b held by" code>
          {state.holder.lock_b ? `thread ${state.holder.lock_b}` : "nobody"}
        </Reading>
        <Reading label="Transfers done">{state.transfers}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {lockWords(state)}
      </p>
    </div>
  );
}
