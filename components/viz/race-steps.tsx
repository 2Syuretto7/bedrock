"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { INCREMENT, presets, program, run, THREADS, TIMES, verdict, type Thread } from "@/lib/viz/races";
import { Choice, CodeLines, Label, Readout, Reading } from "./controls";

/**
 * Two threads, one counter: each runs `count += 1` as CPython's four
 * bytecode instructions, and the learner chooses whose instruction runs
 * next, or plays a ready-made schedule. Each thread's stack shows what it
 * has loaded, so a store of a stale value, and the addition it loses, can
 * be seen happening. Built for the lesson on threads and races.
 */
export function RaceSteps() {
  const [times, setTimes] = useState<number>(TIMES[0]);
  const [schedule, setSchedule] = useState<Thread[]>([]);
  const state = run(schedule);
  const length = INCREMENT.length * times;
  const finished = state.done.A === length && state.done.B === length;
  const choose = (t: number) => {
    setTimes(t);
    setSchedule([]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Each thread adds 1"
        options={TIMES}
        value={times}
        onChange={choose}
        render={(t) => (t === 1 ? "once" : "twice")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {THREADS.map((t) => (
          <div key={t} className="flex min-w-0 flex-col gap-2">
            <CodeLines
              lines={program(times)}
              current={state.done[t] < length ? state.done[t] : null}
              faint={(i) => i < state.done[t]}
              label={`Thread ${t}: its instructions, the next one marked`}
            />
            <Readout>
              <Reading label={`${t}'s stack`}>[{state.stack[t].join(", ")}]</Reading>
            </Readout>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {THREADS.map((t) => {
          const done = state.done[t] === length;
          return (
            <Button
              key={t}
              variant="secondary"
              size="sm"
              aria-disabled={done}
              onClick={() => !done && setSchedule([...schedule, t])}
            >
              Run {t}
            </Button>
          );
        })}
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={schedule.length === 0}
          onClick={() => schedule.length > 0 && setSchedule(schedule.slice(0, -1))}
        >
          Back
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={schedule.length === 0}
          onClick={() => schedule.length > 0 && setSchedule([])}
        >
          Start again
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Or play a schedule</Label>
        <div className="flex flex-wrap gap-2">
          {Object.entries(presets(times)).map(([name, steps]) => (
            <Button key={name} variant="secondary" size="sm" onClick={() => setSchedule(steps)}>
              {name}
            </Button>
          ))}
        </div>
      </div>
      <Readout>
        <Reading label="count" code>
          {state.count}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {finished
          ? verdict(state, times)
          : state.last
            ? `${state.last}. Schedule so far: ${schedule.join(" ")}.`
            : "Choose a thread to run its next instruction."}
      </p>
    </div>
  );
}
