"use client";

import { useState } from "react";
import { type Access, ACCESSES, hex, mapsLine, PAGE, PROCESSES, says, translate } from "@/lib/viz/paging";
import { Choice, CodeLines, Readout, Reading } from "./controls";

const TITLES = PROCESSES.map((p) => p.title);

/**
 * Two processes running the same program, each with its own address space:
 * the regions its maps file lists, its page table, and what the processor
 * and the kernel do when it reads, writes or runs an address, from the
 * split into page and offset to the frame of real memory, a page fault
 * that brings a page in, or a segmentation fault. Built for the lesson on
 * virtual memory.
 */
export function PageTable() {
  const [title, setTitle] = useState(TITLES[0]);
  const [label, setLabel] = useState(PROCESSES[0].targets[0].label);
  const [access, setAccess] = useState<Access>("Read");
  const p = PROCESSES.find((x) => x.title === title)!;
  const target = p.targets.find((t) => t.label === label)!;
  const t = translate(p, target.address, access);
  const o = t.outcome;
  const at = t.region ? p.regions.indexOf(t.region) : null;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Process" options={TITLES} value={title} onChange={setTitle} />
      <Choice label="Address of" options={p.targets.map((x) => x.label)} value={label} onChange={setLabel} code />
      <Choice label="Access" options={[...ACCESSES]} value={access} onChange={setAccess} />
      <CodeLines lines={p.regions.map(mapsLine)} current={at} label={`/proc/${p.pid}/maps, shortened`} />
      <Readout className="flex flex-col gap-1">
        <Reading label="Address">{hex(target.address)}</Reading>
        <Reading label="Page">
          {hex(t.page)}, the address divided by {PAGE}
        </Reading>
        <Reading label="Offset">{hex(t.offset)}, its last three hex digits</Reading>
        <Reading label="Region">{t.region ? `${t.region.kind}, ${t.region.perms.slice(0, 3)}` : "none"}</Reading>
        <Reading label="Physical address">
          {o.kind === "ok" || o.kind === "loaded"
            ? `${hex(o.physical)}, frame ${hex(o.frame)} and the offset`
            : "none: the access stops here"}
        </Reading>
      </Readout>
      <div role="region" aria-label="Page table" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            {p.title}&rsquo;s page table: each virtual page it has, the frame of real memory it is in, and what it
            allows. The row in use is marked.
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              {["Page", "Frame", "Allows"].map((h) => (
                <th key={h} scope="col" className="py-1 pr-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {p.table.map((e) => {
              const used = t.entry === e;
              return (
                <tr
                  key={e.page}
                  aria-current={used ? "true" : undefined}
                  className={`border-b border-hairline transition-colors duration-150 ease-standard ${
                    used ? "bg-active-fill text-active-ink" : "text-ink"
                  }`}
                >
                  <th scope="row" className="py-1 pr-3 text-left font-normal">
                    {hex(e.page)}
                  </th>
                  <td className="py-1 pr-3">{e.frame === null ? "not in memory yet" : hex(e.frame)}</td>
                  <td className="py-1">{e.perms.slice(0, 3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {says(t, access)}
      </p>
    </div>
  );
}
