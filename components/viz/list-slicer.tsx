"use client";

import { useState } from "react";
import { itemRepr, listText, SLICE_LISTS, type SliceListName, sliceCall, sliceList } from "@/lib/viz/collections";
import { Choice, Readout, Reading, Slider, Toggle } from "./controls";

const NAMES = Object.keys(SLICE_LISTS) as SliceListName[];
const STEPS = [1, 2, 3, -1, -2] as const;

/**
 * A list with both of its indexes on every item, front and back, and a
 * slice of it chosen with start, stop and step. The items the slice takes
 * are filled and numbered in the order it takes them, and the readout shows
 * the new list it makes, as Python prints it. Built for the lesson on lists.
 */
export function ListSlicer() {
  const [name, setName] = useState<SliceListName>("letters");
  const xs = SLICE_LISTS[name];
  const n = xs.length;
  const [start, setStart] = useState(1);
  const [stop, setStop] = useState(4);
  const [startOut, setStartOut] = useState(false);
  const [stopOut, setStopOut] = useState(false);
  const [step, setStep] = useState<(typeof STEPS)[number]>(1);

  // Moving an end that is left out puts it back in, at the value moved to.
  const moveStart = (v: number) => {
    setStart(v);
    setStartOut(false);
  };
  const moveStop = (v: number) => {
    setStop(v);
    setStopOut(false);
  };

  const s = startOut ? null : Math.max(-n, Math.min(n, start));
  const e = stopOut ? null : Math.max(-n, Math.min(n, stop));
  const { taken, result } = sliceList(xs, s, e, step);
  const call = sliceCall(name, s, e, step);

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="List" options={NAMES} value={name} onChange={setName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Slider label="Start" value={s ?? 0} min={-n} max={n} onChange={moveStart} display={s ?? "left out"} />
          <Toggle on={startOut} onClick={() => setStartOut(!startOut)}>
            {startOut ? "Start left out" : "Leave start out"}
          </Toggle>
        </div>
        <div className="flex flex-col gap-2">
          <Slider label="Stop" value={e ?? 0} min={-n} max={n} onChange={moveStop} display={e ?? "left out"} />
          <Toggle on={stopOut} onClick={() => setStopOut(!stopOut)}>
            {stopOut ? "Stop left out" : "Leave stop out"}
          </Toggle>
        </div>
      </div>
      <Choice label="Step" options={STEPS} value={step} onChange={setStep} />
      <ol aria-label={`The items of ${name}`} className="flex flex-wrap gap-1">
        {xs.map((item, i) => {
          const order = taken.indexOf(i);
          const on = order !== -1;
          return (
            <li
              key={i}
              className={`flex min-w-14 flex-col items-center border px-2 py-1 font-mono text-small ${
                on ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-secondary"
              }`}
            >
              <span className="text-ink-faint">{i}</span>
              <span>{itemRepr(item)}</span>
              <span className="text-ink-faint">{i - n}</span>
              <span className="sr-only">{on ? `taken, number ${order + 1}` : "not taken"}</span>
              <span aria-hidden="true">{on ? `#${order + 1}` : " "}</span>
            </li>
          );
        })}
      </ol>
      <p className="text-small text-ink-secondary">
        Above each item is its index from the front, below it its index from the back. Filled items are the ones the
        slice takes, numbered in the order it takes them.
      </p>
      <Readout className="flex flex-col gap-1">
        <Reading code label={call}>
          {listText(result)}
        </Reading>
        <Reading code label={`len(${call})`}>
          {result.length}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {result.length === 0
          ? `The slice is empty: walking by ${step} from the start, it reaches the stop before taking anything. A slice never stops with an error, however far its ends lie.`
          : `The slice starts at index ${taken[0]}, steps by ${step}, and ${
              e === null ? `runs to the ${step > 0 ? "end" : "front"}` : `stops before index ${e}`
            }, so it takes ${result.length} item${result.length === 1 ? "" : "s"} into a new list.`}
      </p>
    </div>
  );
}
