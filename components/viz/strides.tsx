"use client";

import { useState } from "react";
import {
  DTYPES,
  offset,
  ORDERS,
  SHAPES,
  valueAt,
  view,
  VIEWS,
  type Dtype,
  type Order,
  type ShapeName,
  type ViewName,
} from "@/lib/viz/strides";
import { Choice, Label, Readout, Reading, Toggle } from "./controls";

const ORDER_LABEL: Record<Order, string> = { C: "C, row-major", F: "F, column-major" };

/**
 * A NumPy array's elements as a grid and as the one block of memory they
 * live in, for an array in C or Fortran order and views that share its
 * block: shape, strides, whether the view is contiguous, and the byte any
 * chosen element starts at. Built for the lesson on binding C++ to Python.
 */
export function Strides() {
  const [shapeName, setShape] = useState<ShapeName>(SHAPES[0]);
  const [dtype, setDtype] = useState<Dtype>("int32");
  const [order, setOrder] = useState<Order>("C");
  const [name, setName] = useState<ViewName>("a");
  const [picked, setPicked] = useState<[number, number]>([0, 1]);
  const v = view(shapeName, dtype, order, name);
  const [i, j] = [Math.min(picked[0], v.shape[0] - 1), Math.min(picked[1], v.shape[1] - 1)];
  const count = v.base[0] * v.base[1];
  const inView = new Set<number>();
  for (let r = 0; r < v.shape[0]; r++) for (let c = 0; c < v.shape[1]; c++) inView.add(valueAt(v, r, c));
  const chosen = valueAt(v, i, j);
  const contiguous = v.cContiguous && v.fContiguous ? "C and F" : v.cContiguous ? "C" : v.fContiguous ? "F" : "neither";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="Shape of a" options={SHAPES} value={shapeName} onChange={setShape} />
        <Choice label="dtype" options={DTYPES.map((d) => d.name)} value={dtype} onChange={setDtype} code />
        <Choice label="order" options={ORDERS} value={order} onChange={setOrder} render={(o) => ORDER_LABEL[o]} code />
        <Choice label="View" options={VIEWS} value={name} onChange={setName} code />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <Label code>{`${name}, by index`}</Label>
        <div role="group" aria-label={`Elements of ${name}`} className="flex flex-col gap-1">
          {Array.from({ length: v.shape[0] }, (_, r) => (
            <div key={r} className="flex flex-wrap gap-1">
              {Array.from({ length: v.shape[1] }, (_, c) => (
                <Toggle
                  key={c}
                  on={r === i && c === j}
                  onClick={() => setPicked([r, c])}
                  label={`${name}[${r}, ${c}] is ${valueAt(v, r, c)}`}
                >
                  {String(valueAt(v, r, c)).padStart(2, " ")}
                </Toggle>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <Label>The block in memory, in order</Label>
        <div
          className="flex flex-wrap gap-1 font-mono text-small"
          role="img"
          aria-label={`The ${count} elements of the block, in memory order`}
        >
          {Array.from({ length: count }, (_, k) => (
            <span
              key={k}
              className={`min-w-8 border px-1.5 py-0.5 text-center ${
                k === chosen
                  ? "border-active-ink bg-active-fill text-active-ink"
                  : inView.has(k)
                    ? "border-hairline text-ink"
                    : "border-hairline text-ink-faint"
              }`}
            >
              {k}
            </span>
          ))}
        </div>
        <p className="text-small text-ink-secondary">
          Each value is its place in the block. Faint values are in the block but not in the view; the filled one is the
          element chosen above.
        </p>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="shape" code>
          ({v.shape.join(", ")})
        </Reading>
        <Reading label="strides" code>
          ({v.strides.join(", ")})
        </Reading>
        <Reading label="Contiguous">{contiguous}</Reading>
        <Reading label={`Byte of [${i}, ${j}]`}>
          {v.start ? `${v.start} + ` : ""}
          {i} × {v.strides[0]} + {j} × {v.strides[1]} = {offset(v, i, j)}
        </Reading>
      </Readout>
    </div>
  );
}
