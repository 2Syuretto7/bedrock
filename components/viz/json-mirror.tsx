"use client";

import { useState } from "react";
import { JSON_VALUES, type JsonValueName, jsonDumps, jsonRoundTrip, pyEqual, pyRepr } from "@/lib/viz/files";
import { Choice, Readout, Reading, Toggle } from "./controls";

const NAMES = Object.keys(JSON_VALUES) as JsonValueName[];

/**
 * A Python value written as JSON text with json.dumps, then read back with
 * json.loads: the text, the value that comes back, and whether it equals
 * the one that went. Tuples come back as lists and keys as strings, so some
 * values change on the way. Built for the lesson on JSON.
 */
export function JsonMirror() {
  const [name, setName] = useState<JsonValueName>("shape");
  const [indent, setIndent] = useState(false);
  const value = JSON_VALUES[name];
  const back = jsonRoundTrip(value);
  const same = pyEqual(back, value);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Choice label="Value" options={NAMES} value={name} onChange={setName} />
        <Toggle on={indent} onClick={() => setIndent(!indent)}>
          indent=2
        </Toggle>
      </div>
      <Readout className="flex flex-col gap-3">
        <Reading label="value =" code>
          {pyRepr(value)}
        </Reading>
        <div className="flex flex-col gap-1">
          <span className="text-ink-faint">
            {indent ? "text = json.dumps(value, indent=2)" : "text = json.dumps(value)"}
          </span>
          <pre className="dark overflow-x-auto border border-hairline bg-code-bg px-4 py-3 text-log text-code-ink">
            {jsonDumps(value, indent ? 2 : 0)}
          </pre>
        </div>
        <Reading label="json.loads(text) =" code>
          {pyRepr(back)}
        </Reading>
        <Reading label="json.loads(text) == value" code>
          {same ? "True" : "False"}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {same
          ? "It comes back as it went: strings, numbers, True, False, None, lists and dictionaries with string keys all have a JSON form."
          : name === "shape"
            ? "JSON has no tuples. The tuple is written as a JSON array, and an array always comes back as a list, so the value is not the same."
            : 'JSON keys are always strings. The keys 1 and 2 are written as "1" and "2", and come back as strings, so the value is not the same.'}
      </p>
    </div>
  );
}
