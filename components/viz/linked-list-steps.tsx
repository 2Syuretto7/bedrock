"use client";

import { useState } from "react";
import { fromHead, LIST_OPERATIONS, type ListOperation, listFrames, listProgram } from "@/lib/viz/linked";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

const BOX = 52;
const GAP = 26;
const TOP = 46;
const HEIGHT = 150;

/**
 * A linked list as Python holds it: nodes in the places they were made,
 * each with an arrow for its next, and the names the program has for them
 * beneath. Step through reversing the list, where every arrow turns round,
 * or inserting a value in order, where a walk finds the place and two
 * arrows change. Built for the lesson on linked lists, stacks and queues.
 */
export function LinkedListSteps() {
  const [op, setOp] = useState<ListOperation>("Reverse");
  const [step, setStep] = useState(0);
  const frames = listFrames(op);
  const frame = frames[step];
  const slots = frame.values.length;
  const width = slots * BOX + (slots - 1) * GAP + 2;
  const x = (i: number) => 1 + i * (BOX + GAP);
  const order = fromHead(frame);
  const done = step === frames.length - 1;
  const named = (i: number) =>
    Object.entries(frame.names)
      .filter(([, at]) => at === i)
      .map(([name]) => name);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Operation"
        options={LIST_OPERATIONS}
        value={op}
        onChange={(v) => {
          setOp(v);
          setStep(0);
        }}
      />
      <Steps
        step={step}
        count={frames.length}
        onStep={setStep}
        next="Next step"
        where={step === 0 ? "As built" : `Step ${step} of ${frames.length - 1}`}
      />
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={`The nodes in the places they were made. From the head the list is ${order.length ? order.join(", ") : "empty"}.`}
        className="w-full max-w-[460px]"
      >
        <defs>
          <marker id="linked-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" className="fill-ink-secondary" />
          </marker>
        </defs>
        {frame.next.map((to, i) => {
          if (to === null) return null;
          const from = x(i) + BOX / 2;
          const end = x(to) + BOX / 2;
          if (to === i + 1)
            return (
              <line
                key={i}
                x1={x(i) + BOX}
                y1={TOP + BOX / 2}
                x2={x(to) - 1}
                y2={TOP + BOX / 2}
                className="stroke-ink-secondary"
                markerEnd="url(#linked-arrow)"
              />
            );
          const above = to > i;
          const y = above ? TOP : TOP + BOX;
          const bend = above ? TOP - 34 : TOP + BOX + 34;
          return (
            <path
              key={i}
              d={`M ${from} ${y} Q ${(from + end) / 2} ${bend} ${end} ${y + (above ? -1 : 1)}`}
              fill="none"
              className="stroke-ink-secondary"
              markerEnd="url(#linked-arrow)"
            />
          );
        })}
        {frame.values.map((v, i) => {
          const isHead = frame.head === i;
          const names = named(i);
          return (
            <g key={i}>
              <rect
                x={x(i)}
                y={TOP}
                width={BOX}
                height={BOX}
                className={names.length ? "fill-active-fill stroke-active-ink" : "fill-canvas stroke-hairline"}
              />
              <text
                x={x(i) + BOX / 2}
                y={TOP + BOX / 2 + 5}
                textAnchor="middle"
                className={`font-mono text-small ${names.length ? "fill-active-ink" : "fill-ink"}`}
              >
                {v}
              </text>
              {isHead ? (
                <text
                  x={x(i) + BOX / 2}
                  y={TOP - 8}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  head
                </text>
              ) : null}
              {frame.next[i] === null ? (
                <text
                  x={x(i) + BOX / 2}
                  y={TOP + BOX + 14}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  None
                </text>
              ) : null}
              <text
                x={x(i) + BOX / 2}
                y={TOP + BOX + 30}
                textAnchor="middle"
                className="fill-active-ink font-mono text-mono-label"
              >
                {names.join(", ")}
              </text>
            </g>
          );
        })}
      </svg>
      <CodeLines
        lines={listProgram(op)}
        current={frame.line}
        label={`The program for ${op.toLowerCase()}, the line just run marked`}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="From the head">{order.length ? order.join(" → ") : "empty"}</Reading>
        {done ? <Reading label="Prints">{`[${order.join(", ")}]`}</Reading> : null}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {frame.note} Each box is a node, where it was made; an arrow is its next, and None marks a node whose next is
        None. The filled boxes are the nodes the program&apos;s names refer to, written beneath them.
      </p>
    </div>
  );
}
