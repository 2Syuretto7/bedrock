"use client";

import { useId, useState } from "react";
import { METHODS, type PyValue, repr, strRepr } from "@/lib/viz/python";
import { Button } from "@/components/ui/button";
import { Choice, Label, Readout } from "./controls";

const STARTS = ["  Hello World  ", "ada lovelace", "data.CSV", "banana"] as const;

/** Each method as you would write it, and what it does to a string. */
const CALLS: Array<{ code: string; run: (s: string) => PyValue }> = [
  { code: "strip()", run: METHODS.strip },
  { code: "lower()", run: METHODS.lower },
  { code: "upper()", run: METHODS.upper },
  { code: "title()", run: METHODS.title },
  { code: 'replace(" ", "_")', run: (s) => METHODS.replace(s, " ", "_") },
  { code: 'replace("a", "o")', run: (s) => METHODS.replace(s, "a", "o") },
  { code: 'count("a")', run: (s) => METHODS.count(s, "a") },
  { code: 'find("o")', run: (s) => METHODS.find(s, "o") },
  { code: 'endswith(".csv")', run: (s) => METHODS.endswith(s, ".csv") },
];

/**
 * A chain of string methods built a call at a time: each step's result,
 * and the original string, which never changes. A method that gives back
 * a number or a bool ends the chain, since only strings have string
 * methods. Built for the lesson on methods.
 */
export function MethodChain() {
  const [start, setStart] = useState<(typeof STARTS)[number]>("  Hello World  ");
  const [chain, setChain] = useState<string[]>(["strip()", "lower()"]);
  const results: PyValue[] = [];
  let current: PyValue = { kind: "str", value: start };
  for (const code of chain) {
    if (current.kind !== "str") break;
    current = CALLS.find((c) => c.code === code)!.run(current.value);
    results.push(current);
  }
  const ended = current.kind !== "str";
  const name = "raw";
  const id = useId();

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="raw =" options={STARTS} value={start} onChange={setStart} render={(s) => strRepr(s)} />
      <div className="flex flex-col gap-2">
        <Label id={id}>Add a method to the chain</Label>
        <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1">
          {CALLS.map((call) => (
            <button
              key={call.code}
              type="button"
              aria-disabled={ended || chain.length >= 5}
              onClick={() => !ended && chain.length < 5 && setChain([...chain, call.code])}
              className="min-h-8 rounded-control border border-hairline px-2.5 py-1 font-mono text-small text-ink-secondary transition-colors duration-150 ease-standard hover:bg-raised hover:text-ink aria-disabled:cursor-not-allowed aria-disabled:text-disabled aria-disabled:hover:bg-transparent"
            >
              .{call.code}
            </button>
          ))}
        </div>
      </div>
      <Readout className="flex flex-col gap-1 border border-hairline bg-raised px-4 py-3">
        {results.map((value, i) => (
          <span key={i} className="flex flex-col border-b border-hairline pb-1">
            <span className="break-all">
              <span className="text-ink-faint">{">>> "}</span>
              {`${name}.${chain.slice(0, i + 1).join(".")}`}
            </span>
            <span className="break-all">{repr(value)}</span>
          </span>
        ))}
        <span className="flex flex-col">
          <span>
            <span className="text-ink-faint">{">>> "}</span>
            {name}
          </span>
          <span className="break-all">{strRepr(start)}</span>
        </span>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {ended
          ? `The chain ends here: ${chain.at(-1)} gave back ${current.kind === "int" ? "an int" : "a bool"}, and ${current.kind === "int" ? "an int" : "a bool"} has no string methods. raw itself is unchanged.`
          : "Each call gives back a new string, and the next call works on that. raw itself is unchanged."}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          aria-disabled={chain.length === 0}
          onClick={() => setChain(chain.slice(0, -1))}
        >
          Remove the last call
        </Button>
        <Button variant="secondary" size="sm" aria-disabled={chain.length === 0} onClick={() => setChain([])}>
          Clear the chain
        </Button>
      </div>
    </div>
  );
}
