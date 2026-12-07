"use client";

import { useState } from "react";
import { Choice, Readout, Reading } from "./controls";

const SIZES = [2, 3, 4, 5] as const;
type Size = (typeof SIZES)[number];
type Mode = "both" | "either";

const MODES: Record<Mode, string> = {
  both: "a shirt and a pair of trousers",
  either: "a shirt or a pair of trousers",
};

/**
 * Shirts and trousers, a few of each. Choosing one of each gives a grid
 * of outfits, a row for each shirt and a column for each pair of trousers,
 * so the count is the product; choosing one thing from either gives a
 * single row of the shirts and the trousers together, so the count is the
 * sum. Built for the lesson on counting choices.
 */
export function ChoiceGrid() {
  const [shirts, setShirts] = useState<Size>(3);
  const [trousers, setTrousers] = useState<Size>(4);
  const [mode, setMode] = useState<Mode>("both");

  const shirtNames = Array.from({ length: shirts }, (_, k) => `S${k + 1}`);
  const trouserNames = Array.from({ length: trousers }, (_, k) => `T${k + 1}`);
  const count = mode === "both" ? shirts * trousers : shirts + trousers;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Shirts" options={[...SIZES]} value={shirts} onChange={setShirts} />
      <Choice label="Pairs of trousers" options={[...SIZES]} value={trousers} onChange={setTrousers} />
      <Choice
        label="Choose"
        options={["both", "either"] as Mode[]}
        value={mode}
        onChange={setMode}
        render={(m) => (m === "both" ? "one of each" : "one thing")}
      />
      {mode === "both" ? (
        <div className="overflow-x-auto">
          <table className="border-collapse font-mono text-small text-ink">
            <caption className="sr-only">
              Every outfit: a row for each shirt and a column for each pair of trousers.
            </caption>
            <thead>
              <tr>
                <th scope="col" className="p-1" />
                {trouserNames.map((t) => (
                  <th key={t} scope="col" className="p-1 font-normal text-ink-faint">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shirtNames.map((s) => (
                <tr key={s}>
                  <th scope="row" className="p-1 font-normal text-ink-faint">
                    {s}
                  </th>
                  {trouserNames.map((t) => (
                    <td key={t} className="border border-hairline px-2 py-1 whitespace-nowrap">
                      {`${s} ${t}`}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul aria-label="Everything there is to choose from" className="flex flex-wrap gap-1 font-mono text-small">
          {[...shirtNames, ...trouserNames].map((x) => (
            <li key={x} className="border border-hairline px-2 py-1 text-ink">
              {x}
            </li>
          ))}
        </ul>
      )}
      <Readout>
        <Reading label="Ways">
          {mode === "both" ? `${shirts} × ${trousers} = ${count}` : `${shirts} + ${trousers} = ${count}`}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {mode === "both"
          ? `Choosing ${MODES.both} is two choices, one after the other. Each of the ${shirts} shirts goes with every one of the ${trousers} pairs, a row of ${trousers} for each shirt, so there are ${shirts} rows of ${trousers}: ${count} outfits.`
          : `Choosing ${MODES.either} is one choice from two groups that share nothing, so the count is the ${shirts} shirts and the ${trousers} pairs added: ${count} things to pick from.`}
      </p>
    </div>
  );
}
