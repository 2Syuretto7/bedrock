"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  type Action,
  allowed,
  finished,
  litmusWords,
  MACHINES,
  type Machine,
  outcomes,
  play,
  programLines,
  type Who,
} from "@/lib/viz/litmus";
import { Choice, CodeLines, Readout, Reading } from "./controls";

const WHO: Who[] = [1, 2];

/**
 * The store-buffering test: two threads each write their own variable and
 * then read the other's, on one memory, on a machine with a store buffer
 * for each thread, or with a fence between the write and the read. The
 * learner chooses which thread runs and when buffers are flushed, and sees
 * which results the machine allows. Built for the lesson on memory models.
 */
export function StoreBuffers() {
  const [machine, setMachine] = useState<Machine>(MACHINES[1]);
  const [actions, setActions] = useState<Action[]>([]);
  const state = play(actions, machine);
  const choose = (m: Machine) => {
    setMachine(m);
    setActions([]);
  };
  const button = (action: Action, label: string) => {
    const can = allowed(state, machine, action);
    return (
      <Button
        key={action}
        variant="secondary"
        size="sm"
        aria-disabled={!can}
        onClick={() => can && setActions([...actions, action])}
      >
        {label}
      </Button>
    );
  };
  const current = (who: Who) => {
    if (state.done[who] === 2) return null;
    if (state.done[who] === 0) return 0;
    return machine === MACHINES[2] && state.buffer[who].length > 0 ? 1 : machine === MACHINES[2] ? 2 : 1;
  };
  const shown = (r: number | null) => (r === null ? "not read yet" : String(r));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The machine has" options={MACHINES} value={machine} onChange={choose} />
      <div className="grid gap-4 sm:grid-cols-2">
        {WHO.map((who) => (
          <CodeLines
            key={who}
            lines={programLines(who, machine)}
            current={current(who)}
            label={`Thread ${who}: its steps, the next one marked`}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {button("1", "Run thread 1")}
        {button("2", "Run thread 2")}
        {machine !== MACHINES[0] ? (
          <>
            {button("flush 1", "Flush buffer 1")}
            {button("flush 2", "Flush buffer 2")}
          </>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={actions.length === 0}
          onClick={() => actions.length > 0 && setActions(actions.slice(0, -1))}
        >
          Back
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={actions.length === 0}
          onClick={() => actions.length > 0 && setActions([])}
        >
          Start again
        </Button>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Memory" code>{`x = ${state.memory.x}, y = ${state.memory.y}`}</Reading>
        {machine !== MACHINES[0] ? (
          <>
            <Reading label="Buffer 1" code>
              {state.buffer[1].length ? state.buffer[1].map((v) => `${v} = 1`).join(", ") : "empty"}
            </Reading>
            <Reading label="Buffer 2" code>
              {state.buffer[2].length ? state.buffer[2].map((v) => `${v} = 1`).join(", ") : "empty"}
            </Reading>
          </>
        ) : null}
        <Reading label="r1, r2" code>{`${shown(state.r1)}, ${shown(state.r2)}`}</Reading>
        <Reading label="This machine allows">
          {outcomes(machine)
            .map((o) => `(${o.replace(" ", ", ")})`)
            .join(" ")}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {finished(state) ? "" : `${actions.length === 0 ? "Nothing has run yet. " : ""}`}
        {litmusWords(state, machine)}
      </p>
    </div>
  );
}
