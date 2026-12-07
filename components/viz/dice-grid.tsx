"use client";

import { useState } from "react";
import { Choice, Readout, Reading } from "./controls";

type Event = { name: string; holds: (a: number, b: number) => boolean };

/** Events on a throw of two dice, the first die a and the second b. */
const EVENTS: Event[] = [
  { name: "Total is 7", holds: (a, b) => a + b === 7 },
  { name: "Doubles", holds: (a, b) => a === b },
  { name: "First die is 6", holds: (a) => a === 6 },
  { name: "Total at least 10", holds: (a, b) => a + b >= 10 },
  { name: "At least one 6", holds: (a, b) => a === 6 || b === 6 },
  { name: "Total is even", holds: (a, b) => (a + b) % 2 === 0 },
  { name: "Both odd", holds: (a, b) => a % 2 === 1 && b % 2 === 1 },
  { name: "Second die below 3", holds: (_, b) => b < 3 },
];

const FACES = [1, 2, 3, 4, 5, 6];
const OUTCOMES = FACES.flatMap((a) => FACES.map((b) => [a, b] as const));

const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
/** A fraction in lowest terms, with its unsimplified form when that differs. */
function fraction(top: number, bottom: number): string {
  if (bottom === 0) return "undefined";
  if (top === 0) return `0/${bottom} = 0`;
  const g = gcd(top, bottom);
  return g === 1 ? `${top}/${bottom}` : `${top}/${bottom} = ${top / g}/${bottom / g}`;
}
const count = (holds: (a: number, b: number) => boolean) => OUTCOMES.filter(([a, b]) => holds(a, b)).length;

function Grid({ cell, caption }: { cell: (a: number, b: number) => { text: string; style: string }; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse font-mono text-small">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="p-1 font-normal">
              <span className="sr-only">First die down, second die across</span>
            </th>
            {FACES.map((b) => (
              <th key={b} scope="col" className="w-10 p-1 font-normal text-ink-faint">
                {b}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FACES.map((a) => (
            <tr key={a}>
              <th scope="row" className="p-1 text-right font-normal text-ink-faint">
                {a}
              </th>
              {FACES.map((b) => {
                const { text, style } = cell(a, b);
                return (
                  <td key={b} className={`h-9 w-10 border text-center ${style}`}>
                    {text}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const pickers = (a: number, setA: (n: number) => void, b: number, setB: (n: number) => void, bLabel: string) => (
  <>
    <Choice
      label="Event A"
      options={EVENTS.map((_, i) => i)}
      value={a}
      onChange={setA}
      render={(i) => EVENTS[i].name}
    />
    <Choice label={bLabel} options={EVENTS.map((_, i) => i)} value={b} onChange={setB} render={(i) => EVENTS[i].name} />
  </>
);

/**
 * The 36 equally likely throws of two dice, with two events marked on them.
 * The readout counts each event, the throws in both, and the throws in
 * either, by adding the two counts and taking away the overlap counted
 * twice. Built for the lesson on chance.
 */
export function DiceUnion() {
  const [ai, setA] = useState(0);
  const [bi, setB] = useState(4);
  const A = EVENTS[ai];
  const B = EVENTS[bi];
  const nA = count(A.holds);
  const nB = count(B.holds);
  const both = count((a, b) => A.holds(a, b) && B.holds(a, b));
  const either = nA + nB - both;

  return (
    <div className="flex flex-col gap-4">
      {pickers(ai, setA, bi, setB, "Event B")}
      <Grid
        caption={`Throws of two dice, marked A for ${A.name} and B for ${B.name}`}
        cell={(a, b) => {
          const inA = A.holds(a, b);
          const inB = B.holds(a, b);
          const text = inA && inB ? "AB" : inA ? "A" : inB ? "B" : "";
          const style =
            inA && inB
              ? "border-active-ink bg-active-fill text-active-ink"
              : inA || inB
                ? "border-ink text-ink"
                : "border-hairline";
          return { text, style };
        }}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="P(A)">{fraction(nA, 36)}</Reading>
        <Reading label="P(B)">{fraction(nB, 36)}</Reading>
        <Reading label="P(A and B)">{fraction(both, 36)}</Reading>
        <Reading label="P(A or B)">{`(${nA} + ${nB} − ${both})/36 = ${fraction(either, 36)}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Each square is one of the 36 throws, all equally likely: its row is the first die and its column the second. A square marked A is in "${A.name}", B is in "${B.name}", and a filled square marked AB is in both. `}
        {both === 0
          ? `No throw is in both, so the chances simply add: ${nA} + ${nB} = ${either} throws.`
          : `Adding ${nA} and ${nB} counts the ${both} ${both === 1 ? "throw" : "throws"} in both twice, so take ${both === 1 ? "it" : "them"} away once: ${either} throws are in A or B or both.`}
      </p>
    </div>
  );
}

/**
 * The same 36 throws, told that event B has happened: only the throws in B
 * are left, and the chance of A is now the share of them that are in A.
 * The readout sets that beside the chance of A with nothing known, which
 * is the same exactly when A and B are independent. Built for the lesson on
 * conditional chance.
 */
export function DiceGiven() {
  const [ai, setA] = useState(0);
  const [bi, setB] = useState(2);
  const A = EVENTS[ai];
  const B = EVENTS[bi];
  const nA = count(A.holds);
  const nB = count(B.holds);
  const both = count((a, b) => A.holds(a, b) && B.holds(a, b));
  const independent = both * 36 === nA * nB;

  return (
    <div className="flex flex-col gap-4">
      {pickers(ai, setA, bi, setB, "Given B")}
      <Grid
        caption={`Throws of two dice, given ${B.name}: those left are marked B, and AB if also in ${A.name}`}
        cell={(a, b) => {
          const inA = A.holds(a, b);
          const inB = B.holds(a, b);
          if (!inB) return { text: "", style: "border-hairline" };
          return inA
            ? { text: "AB", style: "border-active-ink bg-active-fill text-active-ink" }
            : { text: "B", style: "border-ink text-ink" };
        }}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Throws left">{`${nB} of 36`}</Reading>
        <Reading label="P(A given B)">{fraction(both, nB)}</Reading>
        <Reading label="P(A)">{fraction(nA, 36)}</Reading>
        <Reading label="Independent">
          {independent ? "Yes: knowing B leaves the chance of A as it was" : "No: knowing B changes the chance of A"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Knowing that "${B.name}" happened leaves only the ${nB} throws marked B, still equally likely. The filled ones, marked AB, are also in "${A.name}": ${both} of the ${nB}, so the chance of A given B is ${fraction(both, nB)}. With nothing known it was ${fraction(nA, 36)}.`}
      </p>
    </div>
  );
}
