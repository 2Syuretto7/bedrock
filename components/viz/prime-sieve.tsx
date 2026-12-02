"use client";

import { useState } from "react";
import { Readout, Steps } from "./controls";

const N = 100;

/** The sieve after each round: the primes found, and what each number's state is. */
function rounds() {
  const crossedBy = new Map<number, number>();
  const found: number[] = [];
  const states: Array<{
    prime: number | null;
    found: number[];
    crossedBy: Map<number, number>;
  }> = [{ prime: null, found: [], crossedBy: new Map() }];
  for (let p = 2; p * p <= N; p += 1) {
    if (crossedBy.has(p)) continue;
    found.push(p);
    for (let m = p * p; m <= N; m += p) if (!crossedBy.has(m)) crossedBy.set(m, p);
    states.push({ prime: p, found: [...found], crossedBy: new Map(crossedBy) });
  }
  return states;
}
const ROUNDS = rounds();

/**
 * The sieve of Eratosthenes on 1 to 100, a round at a time: take the next
 * number not crossed out, which is prime, and cross out its multiples from
 * its square. After 7 every number left is prime, since 11 × 11 is past
 * 100. Built for the lesson on primes.
 */
export function PrimeSieve() {
  const [step, setStep] = useState(0);
  const state = ROUNDS[step];
  const done = step === ROUNDS.length - 1;
  const primes = Array.from({ length: N }, (_, i) => i + 1).filter((n) => n > 1 && !state.crossedBy.has(n));

  return (
    <div className="flex flex-col gap-4">
      <ol aria-label="The numbers 1 to 100" className="grid grid-cols-10 border-t border-l border-hairline">
        {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
          const by = state.crossedBy.get(n);
          const isFound = state.found.includes(n) || (done && n > 1 && by === undefined);
          const fresh = state.prime !== null && by === state.prime;
          const description =
            n === 1 ? "not prime" : by ? `crossed out, a multiple of ${by}` : isFound ? "prime" : "not yet decided";
          return (
            <li
              key={n}
              aria-label={`${n}, ${description}`}
              className={`flex aspect-square items-center justify-center border-r border-b border-hairline font-mono text-small transition-colors duration-150 ease-standard ${
                n === 1 || by
                  ? `text-ink-faint line-through ${fresh ? "bg-raised" : ""}`
                  : isFound
                    ? "bg-active-fill text-active-ink underline underline-offset-4"
                    : "text-ink"
              }`}
            >
              {n}
            </li>
          );
        })}
      </ol>
      <Steps
        step={step}
        count={ROUNDS.length}
        onStep={setStep}
        next="Cross out the next prime's multiples"
        where={state.prime === null ? "Nothing crossed out" : `Round ${step}: multiples of ${state.prime}`}
      />
      <Readout className="flex flex-col gap-1">
        <span className="font-sans text-ink-secondary">
          {state.prime === null
            ? "1 is not prime. 2 is the first number left, so it is prime: cross out its multiples."
            : `${state.prime} was not crossed out, so it is prime. Its multiples are crossed out from ${state.prime} × ${state.prime} = ${state.prime ** 2}, since the smaller ones were crossed out already.`}
          {done
            ? ` The next number left is 11, and 11 × 11 = 121 is past 100. A number up to 100 with a factor has one no bigger than 10, so it is crossed out already: every number left is prime, ${primes.length} of them.`
            : ""}
        </span>
        <span>
          Primes found: {state.found.join(", ") || "none yet"}
          {done ? `, and every number left` : ""}
        </span>
      </Readout>
    </div>
  );
}
