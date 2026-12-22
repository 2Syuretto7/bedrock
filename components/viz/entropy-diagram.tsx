"use client";

import { useState } from "react";
import { PAIR_NAMES, pairView, inBits, show } from "@/lib/viz/information";
import { Choice, Readout, Reading } from "./controls";

const WIDTH = 340;
/** The width of the bars, in bits: no pair here has more than 2. */
const TOP = 2;
const PAD = 6;

/**
 * The entropy of a pair, split two ways. A joint table is given; below it
 * two bars, as long as H(X, Y), are cut into what X tells and what Y adds
 * to it, and the other way round. Choose a value of Y to see the entropy it
 * leaves in X, which can be more than X began with, though the average
 * never is. Built for the lesson on joint and conditional entropy.
 */
export function EntropyDiagram() {
  const [name, setName] = useState(PAIR_NAMES[0]);
  const [given, setGiven] = useState<number | null>(null);
  const at = pairView(name);
  const { xs, ys } = at.law;
  const x = (bits: number) => PAD + (bits / TOP) * (WIDTH - 2 * PAD);
  const pick = (next: string) => {
    setName(next);
    setGiven(null);
  };
  const bars = [
    { first: "H(X)", then: "H(Y | X)", cut: at.hx, rest: at.yGivenX },
    { first: "H(Y)", then: "H(X | Y)", cut: at.hy, rest: at.xGivenY },
  ];
  const heard = given === null ? null : at.given[given];
  const change =
    heard === null
      ? ""
      : Math.abs(heard - at.hx) < 1e-9
        ? "exactly what it had before"
        : heard > at.hx
          ? "more than it had before"
          : "less than it had before";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Pair" options={PAIR_NAMES} value={name} onChange={pick} />
      <Choice
        label="Learn that Y is"
        options={[-1, ...ys.keys()]}
        value={given ?? -1}
        onChange={(j) => setGiven(j < 0 ? null : j)}
        render={(j) => (j < 0 ? "Nothing yet" : ys[j])}
      />
      <p className="text-small text-ink-secondary">{at.law.words}</p>
      <div className="overflow-x-auto">
        <table className="w-full max-w-[420px] border-collapse font-mono text-small">
          <caption className="sr-only">
            The joint law of X and Y: a row for each value of X and a column for each value of Y, with the totals at the
            ends.
          </caption>
          <thead>
            <tr className="border-b border-hairline text-ink-faint">
              <th scope="col" className="py-1 pr-2 text-left font-normal">
                x \ y
              </th>
              {ys.map((word, j) => (
                <th
                  key={word}
                  scope="col"
                  className={`px-1 py-1 text-center font-normal ${given === j ? "bg-active-fill text-active-ink" : ""}`}
                >
                  {word}
                  {given === j ? <span className="sr-only"> (the value learnt)</span> : null}
                </th>
              ))}
              <th scope="col" className="py-1 pl-2 text-right font-normal">
                P(X = x)
              </th>
            </tr>
          </thead>
          <tbody>
            {xs.map((word, i) => (
              <tr key={word} className="border-b border-hairline text-ink">
                <th scope="row" className="py-1 pr-2 text-left font-normal text-ink-faint">
                  {word}
                </th>
                {at.text[i].map((cell, j) => (
                  <td
                    key={j}
                    className={`px-1 py-1 text-center ${given === j ? "bg-active-fill text-active-ink" : ""}`}
                  >
                    {cell}
                  </td>
                ))}
                <td className="py-1 pl-2 text-right text-ink-secondary">{at.pxText[i]}</td>
              </tr>
            ))}
            <tr className="text-ink-secondary">
              <th scope="row" className="py-1 pr-2 text-left font-normal text-ink-faint">
                P(Y = y)
              </th>
              {at.pyText.map((text, j) => (
                <td key={j} className="px-1 py-1 text-center">
                  {text}
                </td>
              ))}
              <td className="py-1 pl-2 text-right">1</td>
            </tr>
          </tbody>
        </table>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} 104`}
        role="img"
        aria-label={`Two bars, each ${show(at.hxy)} bits long, the entropy of the pair. ${bars.map((b) => `One is ${b.first} = ${show(b.cut)}, filled, then ${b.then} = ${show(b.rest)}, outlined`).join(". ")}.`}
        className="w-full max-w-[420px]"
      >
        {bars.map((b, i) => (
          <g key={b.first} transform={`translate(0, ${i * 50})`}>
            <rect x={x(0)} y={4} width={x(b.cut) - x(0)} height={20} className="fill-link" fillOpacity={0.45} />
            <rect
              x={x(b.cut)}
              y={4}
              width={x(b.cut + b.rest) - x(b.cut)}
              height={20}
              className="fill-none stroke-ink-secondary"
            />
            <text x={x(0)} y={40} className="fill-ink-faint font-mono text-mono-label">
              {`${b.first} ${show(b.cut)}`}
            </text>
            <text x={WIDTH - PAD} y={40} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
              {`then ${b.then} ${show(b.rest)}`}
            </text>
          </g>
        ))}
      </svg>
      <Readout className="flex min-w-0 flex-col gap-2">
        <Reading code label="H(X, Y)">
          {inBits(at.hxy)}
        </Reading>
        <Reading code label="H(X) + H(Y)">
          {inBits(at.hx + at.hy)}
        </Reading>
        {ys.map((word, j) => (
          <Reading key={word} code label={`H(X | Y = ${word})`}>
            {inBits(at.given[j])}
          </Reading>
        ))}
        <Reading code label="H(X | Y)">
          {inBits(at.xGivenY)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {given === null || heard === null
          ? "Each bar is the entropy of the pair. The filled part is what the first variable tells you, and the outlined part what the second one adds."
          : `Once Y is ${ys[given]}, X has ${inBits(heard)} left, ${change}, which was ${show(at.hx)}. Averaged over Y it is ${show(at.xGivenY)}, never more than H(X).`}
      </p>
    </div>
  );
}
