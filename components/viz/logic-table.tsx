"use client";

import { useState } from "react";
import { Choice, Readout } from "./controls";

type Outcome = { value: boolean; readsB: boolean; why: string };
const py = (v: boolean) => (v ? "True" : "False");

/** Each expression, worked out as Python does: left to right, stopping as soon as the answer is known. */
const EXPRESSIONS: Record<string, (a: boolean, b: boolean) => Outcome> = {
  "a and b": (a, b) =>
    a
      ? {
          value: b,
          readsB: true,
          why: `a is True, so the answer is whatever b is, and b is ${py(b)}.`,
        }
      : {
          value: false,
          readsB: false,
          why: "a is False, so a and b is False whatever b is. Python never looks at b.",
        },
  "a or b": (a, b) =>
    a
      ? {
          value: true,
          readsB: false,
          why: "a is True, so a or b is True whatever b is. Python never looks at b.",
        }
      : {
          value: b,
          readsB: true,
          why: `a is False, so the answer is whatever b is, and b is ${py(b)}.`,
        },
  "not a": (a) => ({
    value: !a,
    readsB: false,
    why: `not turns a, which is ${py(a)}, into its opposite. b is not in it.`,
  }),
  "not a or b": (a, b) =>
    !a
      ? {
          value: true,
          readsB: false,
          why: "not comes before or, so this is (not a) or b. not a is True, so b is never looked at.",
        }
      : {
          value: b,
          readsB: true,
          why: `not comes before or, so this is (not a) or b. not a is False, so the answer is b, ${py(b)}.`,
        },
  "a and not b": (a, b) =>
    a
      ? {
          value: !b,
          readsB: true,
          why: `a is True, so the answer is not b, which is ${py(!b)}.`,
        }
      : {
          value: false,
          readsB: false,
          why: "a is False, so the whole is False, and not b is never worked out.",
        },
  "not (a and b)": (a, b) =>
    a
      ? {
          value: !b,
          readsB: true,
          why: `The brackets go first: a and b is ${py(b)}, and not makes it ${py(!b)}.`,
        }
      : {
          value: true,
          readsB: false,
          why: "The brackets go first: a is False, so a and b is False without looking at b, and not makes it True.",
        },
};
const NAMES = Object.keys(EXPRESSIONS);
const ROWS: Array<[boolean, boolean]> = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
];

/**
 * and, or and not as a truth table that follows your choices: the row for
 * a and b as they are now is marked, and each answer says whether Python
 * needed to look at b at all. Built for the lesson on bools.
 */
export function LogicTable() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [name, setName] = useState("a and b");
  const run = EXPRESSIONS[name];
  const now = run(a, b);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Expression" options={NAMES} value={name} onChange={setName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice
          code
          label="a"
          options={["True", "False"] as const}
          value={py(a)}
          onChange={(v) => setA(v === "True")}
        />
        <Choice
          code
          label="b"
          options={["True", "False"] as const}
          value={py(b)}
          onChange={(v) => setB(v === "True")}
        />
      </div>
      <table className="w-full border-y border-hairline text-left">
        <caption className="sr-only">{`The truth table for ${name}, with the row for a = ${py(a)} and b = ${py(b)} marked`}</caption>
        <thead>
          <tr className="border-b border-hairline">
            {["", "a", "b", name, "Looks at b"].map((heading, i) => (
              <th
                key={i}
                scope="col"
                className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint"
              >
                {heading === "" ? <span className="sr-only">Now</span> : heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([x, y]) => {
            const here = x === a && y === b;
            const out = run(x, y);
            return (
              <tr
                key={`${x}${y}`}
                aria-current={here ? "true" : undefined}
                className={`border-b border-hairline font-mono text-small transition-colors duration-150 ease-standard last:border-b-0 ${
                  here ? "bg-active-fill text-active-ink" : "text-ink"
                }`}
              >
                <td className="w-8 py-2 pl-2">
                  {here ? (
                    <>
                      <span className="sr-only">Now</span>
                      <span aria-hidden="true">→</span>
                    </>
                  ) : null}
                </td>
                <td className="py-2 pr-4">{py(x)}</td>
                <td className={`py-2 pr-4 ${out.readsB ? "" : "line-through"}`}>{py(y)}</td>
                <td className="py-2 pr-4">{py(out.value)}</td>
                <td className="py-2 pr-4">{out.readsB ? "Yes" : "No"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Readout className="flex flex-col gap-1">
        <span>{`${name.replace(/\ba\b/g, py(a)).replace(/\bb\b/g, py(b))}  →  ${py(now.value)}`}</span>
        <span className="font-sans text-ink-secondary">{now.why}</span>
      </Readout>
    </div>
  );
}
