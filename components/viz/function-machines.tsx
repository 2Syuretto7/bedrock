"use client";

import { useState } from "react";
import { num } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider, Toggle } from "./controls";

type Machine = { run: (x: number) => number; undo: (y: number) => number; inverse: string; at: (x: string) => string };

const MACHINES: Record<string, Machine> = {
  "x + 3": { run: (x) => x + 3, undo: (y) => y - 3, inverse: "x − 3", at: (x) => `${x} + 3` },
  "2x": { run: (x) => 2 * x, undo: (y) => y / 2, inverse: "x ÷ 2", at: (x) => `2 × ${x}` },
  "x − 5": { run: (x) => x - 5, undo: (y) => y + 5, inverse: "x + 5", at: (x) => `${x} − 5` },
  "3x + 1": {
    run: (x) => 3 * x + 1,
    undo: (y) => (y - 1) / 3,
    inverse: "(x − 1) ÷ 3",
    at: (x) => `3 × ${x} + 1`,
  },
  "10 − x": { run: (x) => 10 - x, undo: (y) => 10 - y, inverse: "10 − x", at: (x) => `10 − ${x}` },
};
type Name = keyof typeof MACHINES;
const NAMES = Object.keys(MACHINES) as Name[];

/** A number with a minus sign in brackets, as it is put into a rule. */
const put = (x: number) => (x < 0 ? `(${num(x)})` : num(x));

/**
 * Two function machines in a row. The input goes through g and then f,
 * giving f(g(x)), and beside it the other order, g(f(x)), which is usually
 * different. Run backwards, each machine is undone in turn, f first and g
 * last, which brings the output back to the input. Built for the lesson on
 * composite and inverse functions.
 */
export function FunctionMachines() {
  const [x, setX] = useState(2);
  const [inner, setInner] = useState<Name>("x + 3");
  const [outer, setOuter] = useState<Name>("2x");
  const [backwards, setBackwards] = useState(false);
  const g = MACHINES[inner];
  const f = MACHINES[outer];
  const middle = g.run(x);
  const out = f.run(middle);
  const other = g.run(f.run(x));
  const undone = f.undo(out);
  const always = [-3, 0, 2, 5].every((t) => f.run(g.run(t)) === g.run(f.run(t)));

  return (
    <div className="flex flex-col gap-4">
      <Slider code label="x" value={x} min={-5} max={5} display={num(x)} onChange={setX} />
      <Choice code label="g(x) =" options={NAMES} value={inner} onChange={setInner} />
      <Choice code label="f(x) =" options={NAMES} value={outer} onChange={setOuter} />
      <div>
        <Toggle on={backwards} onClick={() => setBackwards(!backwards)}>
          Run it backwards
        </Toggle>
      </div>
      <Readout className="flex min-w-0 flex-col gap-2">
        <Reading code label="g first, then f">
          {`g(${num(x)}) = ${g.at(put(x))} = ${num(middle)}, then f(${num(middle)}) = ${f.at(put(middle))} = ${num(out)}`}
        </Reading>
        <Reading code label="f first, then g">
          {`f(${num(x)}) = ${num(f.run(x))}, then g(${num(f.run(x))}) = ${num(other)}`}
        </Reading>
        {backwards ? (
          <Reading code label="Undo f, then undo g">
            {`f⁻¹(x) = ${f.inverse}: f⁻¹(${num(out)}) = ${num(undone)}; g⁻¹(x) = ${g.inverse}: g⁻¹(${num(undone)}) = ${num(g.undo(undone))}`}
          </Reading>
        ) : null}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`f(g(${num(x)})) = ${num(out)} and g(f(${num(x)})) = ${num(other)}: ${
          always
            ? "the same for every input: these two machines can run in either order, though most pairs cannot."
            : out === other
              ? "the same for this input, but not for others, so the order matters."
              : "the order matters."
        }`}{" "}
        {backwards
          ? `Undoing f first and g last takes ${num(out)} back to ${num(g.undo(undone))}, the input: the last machine run is the first undone.`
          : "Run it backwards to undo the two machines."}
      </p>
    </div>
  );
}
