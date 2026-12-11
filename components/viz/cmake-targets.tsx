"use client";

import { useState } from "react";
import { cmakeLists, EDITS, editLabel, LINK_LINE, NOTES, rebuild, type Edit } from "@/lib/viz/cmake";
import { Choice, CodeLines, Label, Printed, Readout, Reading } from "./controls";

type Row = { name: string; detail?: string; state: "Rebuilt" | "Up to date" | "Fails" | "Not linked" };

/**
 * A CMake project of two static libraries and three programs, fully built:
 * change one file, or a line of CMakeLists.txt, or the build type, and see
 * what the next `cmake --build build` compiles, archives and links again,
 * the include directories and flags each object is compiled with, and the
 * error when a header can no longer be found. Built for the lesson on builds.
 */
export function CmakeTargets() {
  const [edit, setEdit] = useState<Edit>(EDITS[0]);
  const outcome = rebuild(edit);
  const failed = new Set(outcome.failed.map((f) => f.path));
  const failedTargets = new Set(outcome.objects.filter((o) => failed.has(o.path)).map((o) => o.target));

  const objects: Row[] = outcome.objects.map((o) => ({
    name: o.name,
    detail: [...o.includes.map((d) => `-I ${d}`), o.flags].join(" "),
    state: failed.has(o.path) ? "Fails" : outcome.compiled.includes(o.path) ? "Rebuilt" : "Up to date",
  }));
  const linked = (file: string, target: string): Row["state"] =>
    failedTargets.has(target) ? "Not linked" : outcome.linked.includes(file) ? "Rebuilt" : "Up to date";
  const libraries: Row[] = outcome.libraries.map((l) => ({ name: l, state: linked(l, l.slice(3, -2)) }));
  const programs: Row[] = outcome.programs.map((p) => ({ name: p, state: linked(p, p) }));
  const rebuilt = [...objects, ...libraries, ...programs].filter((r) => r.state === "Rebuilt").length;
  const command =
    edit === "Release" ? "cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build" : "cmake --build build";

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Change" options={EDITS} value={edit} onChange={setEdit} render={editLabel} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {NOTES[edit]}
      </p>
      <CodeLines
        lines={cmakeLists(edit === "PRIVATE" ? "PRIVATE" : "PUBLIC")}
        current={edit === "PRIVATE" ? LINK_LINE : null}
        label="CMakeLists.txt"
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-1">
        <Reading label="Then">{command}</Reading>
        <Reading label="Made again">
          {rebuilt} of {objects.length + libraries.length + programs.length}
        </Reading>
      </Readout>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Group title="Object files" rows={objects} />
        <div className="flex flex-col gap-4">
          <Group title="Libraries" rows={libraries} />
          <Group title="Programs" rows={programs} />
        </div>
      </div>
      {outcome.failed.length > 0 && (
        <Printed text={[...new Set(outcome.failed.map((f) => f.error))].join("\n")} label="g++ says" />
      )}
    </div>
  );
}

function Group({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label>{title}</Label>
      <ul aria-label={title} className="flex flex-col border border-hairline">
        {rows.map((r) => (
          <li
            key={r.name}
            className={`flex min-w-0 flex-col gap-0.5 border-b border-hairline px-3 py-2 last:border-b-0 transition-colors duration-150 ease-standard ${
              r.state === "Rebuilt" ? "bg-active-fill" : ""
            }`}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className={`font-mono text-small ${r.state === "Rebuilt" ? "text-active-ink" : "text-ink"}`}>
                {r.name}
              </span>
              <span
                className={`shrink-0 font-mono text-mono-label uppercase ${
                  r.state === "Rebuilt" ? "text-active-ink" : r.state === "Up to date" ? "text-ink-faint" : "text-ink"
                }`}
              >
                {r.state}
              </span>
            </span>
            {r.detail && <span className="font-mono text-mono-label break-all text-ink-faint">{r.detail}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
