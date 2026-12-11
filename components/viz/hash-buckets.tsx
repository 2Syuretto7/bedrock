"use client";

import { useState } from "react";
import {
  BUCKET_COUNTS,
  type Growth,
  GROWTHS,
  hashProgram,
  hashState,
  KEY_SET_NAMES,
  KEY_SETS,
  type KeySet,
} from "@/lib/viz/hashing";
import { Choice, CodeLines, Readout, Reading, Slider } from "./controls";

/**
 * Whole-number keys falling into the buckets of a hash table, one at a time,
 * each bucket a chain of the keys in it. Keys that share a pattern with the
 * number of buckets pile into a few chains; doubling the table when the keys
 * outnumber the buckets keeps the chains short. Built for the lesson on hash
 * tables.
 */
export function HashBuckets() {
  const [set, setSet] = useState<KeySet>("Spread out");
  const [m, setM] = useState<number>(8);
  const [growth, setGrowth] = useState<Growth>("Never grow");
  const [n, setN] = useState(8);
  const keys = KEY_SETS[set];
  const { buckets, resizes } = hashState(keys, m, growth, n);
  const longest = Math.max(...buckets.map((b) => b.length));
  const latest = n > 0 ? keys[n - 1] : null;
  const load = n / buckets.length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Keys" options={KEY_SET_NAMES} value={set} onChange={setSet} />
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <Choice label="Buckets to start" options={BUCKET_COUNTS} value={m} onChange={setM} />
        <Choice label="When keys outnumber buckets" options={GROWTHS} value={growth} onChange={setGrowth} />
      </div>
      <Slider label="Keys put in" value={n} min={0} max={keys.length} onChange={setN} />
      <ol aria-label={`${buckets.length} buckets and the keys in each`} className="flex flex-col">
        {buckets.map((chain, i) => (
          <li
            key={i}
            aria-label={`Bucket ${i}: ${chain.length === 0 ? "empty" : chain.join(", ")}`}
            className="flex items-center gap-3 border-b border-hairline py-1 first:border-t"
          >
            <span aria-hidden="true" className="w-8 shrink-0 text-right font-mono text-mono-label text-ink-faint">
              {i}
            </span>
            <span aria-hidden="true" className="flex min-w-0 flex-wrap gap-1">
              {chain.map((k) => (
                <span
                  key={k}
                  className={`border px-1.5 font-mono text-small ${
                    k === latest ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink"
                  }`}
                >
                  {k}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <CodeLines lines={hashProgram(keys, m, growth, n)} label="The table as a program" />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Prints">{`${buckets.length} ${longest}`}</Reading>
        <Reading label="Load factor">{load.toFixed(2)}</Reading>
        <Reading label="Doublings">{resizes}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each row is a bucket, numbered from 0, holding its chain of keys; the filled key is the last one put in
        {latest === null
          ? ""
          : `, ${latest}, in bucket ${latest} % ${buckets.length} = ${latest % buckets.length}`}. {n}{" "}
        {n === 1 ? "key" : "keys"} in {buckets.length} buckets is a load factor of {load.toFixed(2)}, and the longest
        chain has {longest} {longest === 1 ? "key" : "keys"}, which is what a look-up in the worst bucket must check.
      </p>
    </div>
  );
}
