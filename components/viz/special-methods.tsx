"use client";

import { useState } from "react";
import { SPECIAL_METHODS, type SpecialMethod, versionClass, versionResults } from "@/lib/viz/depth";
import { CodeLines, Label, Toggle } from "./controls";

/** What the methods chosen do to equality and hashing, in a sentence. */
function equalityWords(has: (m: SpecialMethod) => boolean): string {
  if (has("__eq__") && !has("__hash__"))
    return "Defining __eq__ without __hash__ makes Python set __hash__ to None: equal objects must hash alike, and Python cannot know how, so a Version can no longer go in a set.";
  if (has("__eq__"))
    return "== now compares the numbers, and equal versions hash alike, so the set keeps one of a and Version(1, 10): two members.";
  if (has("__hash__"))
    return "A hash alone changes nothing here: == still asks whether two names are one object, so the set keeps all three.";
  return "With no __eq__, == asks whether two names are one object. Version(1, 10) is a new object, so it is not equal to a, and the set keeps all three.";
}

/**
 * A class's special methods: give Version a __repr__, __eq__, __hash__ or
 * __lt__, and see what printing, ==, a set and sorted make of it, each line
 * run on its own, as Python runs it. Built for the lesson on classes.
 */
export function SpecialMethods() {
  const [methods, setMethods] = useState<SpecialMethod[]>([]);
  const has = (m: SpecialMethod) => methods.includes(m);
  const flip = (m: SpecialMethod) => setMethods(has(m) ? methods.filter((x) => x !== m) : [...methods, m]);
  const results = versionResults(methods);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>Methods the class defines</Label>
        <div className="flex flex-wrap gap-2">
          {SPECIAL_METHODS.map((m) => (
            <Toggle key={m} on={has(m)} onClick={() => flip(m)}>
              {m}
            </Toggle>
          ))}
        </div>
      </div>
      <CodeLines lines={versionClass(methods)} label="The class Version, with the methods chosen" />
      <div role="region" aria-label="What print shows for each expression" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            Each expression, and what print shows for it, or the error it stops with
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                print(…)
              </th>
              <th scope="col" className="py-1 font-normal">
                Shows
              </th>
            </tr>
          </thead>
          <tbody aria-live="polite">
            {results.map((r) => (
              <tr key={r.expression} className="border-b border-hairline align-top text-ink">
                <th scope="row" className="py-1 pr-4 text-left font-normal whitespace-nowrap">
                  {r.expression}
                </th>
                <td className={`py-1 break-words ${r.error ? "text-ink-secondary" : ""}`}>
                  {r.error ? `Stops: ${r.shown}` : r.shown}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-small text-ink-secondary">
        {has("__repr__")
          ? "print uses __repr__ when a class has no __str__, so a Version now prints as the code that would make it."
          : "With no __repr__, print shows the class's name and where the object is in memory, which says nothing about its numbers."}{" "}
        {equalityWords(has)}{" "}
        {has("__lt__")
          ? "sorted needs only <, so __lt__ is enough to sort versions: by major, then minor, as tuples compare."
          : "sorted compares with <, and Version has no __lt__, so it stops."}
      </p>
    </div>
  );
}
