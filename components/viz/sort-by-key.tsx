"use client";

import { useState } from "react";
import { listRepr } from "@/lib/viz/python";
import { keyRepr, SORT_KEYS, SORT_WORDS, type SortKeyName, sortByKey, sortCall } from "@/lib/viz/depth";
import { Choice, Printed, Toggle } from "./controls";

const KEYS = Object.keys(SORT_KEYS) as SortKeyName[];

/**
 * sorted with a key: each word, the key Python works out for it, and the
 * order the keys give. Words whose keys are equal keep the order they came
 * in, even with reverse=True, because Python's sort is stable. Built for
 * the lesson on functions as values.
 */
export function SortByKey() {
  const [key, setKey] = useState<SortKeyName>("len");
  const [reverse, setReverse] = useState(false);
  const rows = sortByKey(SORT_WORDS, key, reverse);
  const ties = rows.filter((r, i) => i > 0 && keyRepr(rows[i - 1].key) === keyRepr(r.key)).length;

  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-small break-words text-ink">{`words = ${listRepr([...SORT_WORDS])}`}</p>
      <Choice label="key" code options={KEYS} value={key} onChange={setKey} />
      <div>
        <Toggle on={reverse} onClick={() => setReverse(!reverse)}>
          reverse=True
        </Toggle>
      </div>
      <p className="font-mono text-small break-words text-ink">{sortCall(key, reverse)}</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            The words in sorted order, each with its key and where it came in the list
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                Word
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                Key
              </th>
              <th scope="col" className="py-1 font-normal">
                Came in at
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.word} className="border-b border-hairline text-ink">
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {`'${r.word}'`}
                </th>
                <td className="py-1 pr-4">{keyRepr(r.key)}</td>
                <td className="py-1">{r.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Printed text={listRepr(rows.map((r) => r.word))} label="The sorted list" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {key === "none"
          ? "With no key, the words themselves are compared, letter by letter by code point, so every capital comes before every small letter: 'Date' and 'Fig' go first."
          : ties
            ? `Some words have equal keys. Look at where they came in: they keep that order${reverse ? ", even reversed, because reverse=True reverses the comparison, not the result" : ""}, because Python's sort is stable.`
            : "Every word has a different key, so the keys alone fix the order."}
      </p>
    </div>
  );
}
